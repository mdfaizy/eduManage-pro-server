// attendanceReport.service.ts
// Builds the Daily / Monthly / Half-Yearly / Yearly / Student reports and the
// analytics dashboard on top of the aggregation repository.

import prisma from "../../config/prisma.js";
import repo, { ReportScope } from "./attendanceReport.repository.js";
import {
  AttendanceAccess,
  AttendanceCounts,
  ResolvedPolicy,
  academicYearForDate,
  academicYearRange,
  addDays,
  addMonths,
  assertClassAccess,
  assertHasScope,
  buildCalendar,
  computeAttendance,
  eachMonth,
  emptyCounts,
  getDayInfo,
  getPolicy,
  httpError,
  minDate,
  monthRange,
  resolveAcademicYear,
  round2,
  sumCounts,
  todayString,
} from "./attendance.utils.js";

type Paging = { page: number; pageSize: number; skip: number };

type CommonFilters = {
  academicYearId?: number;
  classId?: number;
  sectionId?: number;
  studentId?: number;
  search?: string;
};

const paginationMeta = (total: number, paging: Paging) => ({
  page: paging.page,
  pageSize: paging.pageSize,
  total,
  totalPages: Math.max(1, Math.ceil(total / paging.pageSize)),
});

const ayInfo = (y: { id: number; name: string; startDate: Date | null; endDate: Date | null }) => ({
  id: y.id,
  name: y.name,
  startDate: y.startDate,
  endDate: y.endDate,
});

function studentRow(rec: any) {
  return {
    studentId: rec.studentId,
    name: rec.student?.name ?? "-",
    studentCode: rec.student?.studentCode ?? "",
    rollNumber: rec.rollNumber ?? null,
    admissionNo: rec.admissionNo ?? "",
    classId: rec.classId,
    className: rec.class?.name ?? "-",
    sectionId: rec.sectionId,
    sectionName: rec.section?.name ?? "-",
  };
}

export class AttendanceReportService {
  private validateFilters(access: AttendanceAccess, f: CommonFilters) {
    assertHasScope(access);
    if (f.sectionId && !f.classId) {
      throw httpError(422, "classId is required when sectionId is provided");
    }
    if (f.classId) assertClassAccess(access, f.classId, f.sectionId);
  }

  private baseScope(
    access: AttendanceAccess,
    policy: ResolvedPolicy,
    f: CommonFilters,
    from: string,
    to: string
  ): ReportScope {
    return {
      schoolId: access.schoolId,
      from,
      to,
      academicYearId: f.academicYearId,
      classId: f.classId,
      sectionId: f.sectionId,
      studentId: f.studentId,
      allowedPairs: access.allowedPairs,
      weeklyOffDays: policy.weeklyOffDays,
    };
  }

  /** Builds class-wise rows: enrolled totals merged with aggregated counts */
  private async classWise(
    access: AttendanceAccess,
    policy: ResolvedPolicy,
    scope: ReportScope,
    academicYearId?: number
  ) {
    const [counts, enrolled, names] = await Promise.all([
      repo.countsByClassSection({ ...scope, studentId: undefined, studentIds: undefined }),
      repo.enrolledCountsByClassSection({
        schoolId: access.schoolId,
        academicYearId,
        classId: scope.classId,
        sectionId: scope.sectionId,
        allowedPairs: access.allowedPairs,
      }),
      repo.classSectionNames(access.schoolId),
    ]);

    const key = (c: number, s: number | null) => `${c}:${s ?? 0}`;
    const map = new Map<string, any>();
    for (const e of enrolled) {
      map.set(key(e.classId, e.sectionId), {
        classId: e.classId,
        sectionId: e.sectionId,
        totalStudents: e.total,
        sessions: 0,
        ...emptyCounts(),
      });
    }
    for (const c of counts) {
      const k = key(c.classId, c.sectionId);
      const existing = map.get(k) || {
        classId: c.classId,
        sectionId: c.sectionId,
        totalStudents: c.students,
      };
      map.set(k, { ...existing, ...c, totalStudents: existing.totalStudents });
    }

    return [...map.values()]
      .map((r) => ({
        classId: r.classId,
        className: names.className.get(r.classId) ?? "-",
        sectionId: r.sectionId,
        sectionName: r.sectionId ? names.sectionName.get(r.sectionId) ?? "-" : "-",
        totalStudents: r.totalStudents,
        attendanceDays: r.sessions,
        ...computeAttendance(
          {
            present: r.present,
            absent: r.absent,
            late: r.late,
            halfDay: r.halfDay,
            leave: r.leave,
            workingDays: r.workingDays,
          },
          policy
        ),
      }))
      .sort((a, b) =>
        a.className === b.className
          ? String(a.sectionName).localeCompare(String(b.sectionName))
          : a.className.localeCompare(b.className, undefined, { numeric: true })
      );
  }

  // =====================================================
  // DAILY REPORT
  // =====================================================
  async daily(
    access: AttendanceAccess,
    q: CommonFilters & { date: string; status?: string },
    paging: Paging
  ) {
    this.validateFilters(access, q);
    const policy = await getPolicy(access.schoolId);
    const dayInfo = await getDayInfo(access.schoolId, q.date, policy);
    const year = await academicYearForDate(access.schoolId, q.date);

    const scope: ReportScope = {
      ...this.baseScope(access, policy, q, q.date, q.date),
      academicYearId: undefined,
      includeNonWorking: true, // show whatever was recorded on that date
    };

    const [classRows, sessions] = await Promise.all([
      this.classWise(access, policy, scope, year?.id),
      repo.sessionsForDate({
        schoolId: access.schoolId,
        date: q.date,
        classId: q.classId,
        sectionId: q.sectionId,
      }),
    ]);

    const sessionMap = new Map(
      sessions.map((s) => [`${s.classId}:${s.sectionId ?? 0}`, s])
    );

    const classes = classRows
      .filter((r) => r.totalStudents > 0 || r.workingDays > 0)
      .map((r) => {
        const session = sessionMap.get(`${r.classId}:${r.sectionId ?? 0}`);
        return {
          ...r,
          markedStudents: r.workingDays,
          notMarked: Math.max(0, r.totalStudents - r.workingDays),
          isMarked: !!session,
          sessionId: session?.id ?? null,
          isLocked: session?.isLocked ?? false,
          markedBy: session?.markedBy?.name ?? null,
          markedAt: session?.createdAt ?? null,
        };
      });

    const totals = sumCounts(classes);
    const totalStudents = classes.reduce((a, c) => a + c.totalStudents, 0);

    // ---- student-wise list (paginated) ----
    const recordWhere: any = {
      session: {
        schoolId: access.schoolId,
        attendanceDate: new Date(`${q.date}T00:00:00.000Z`),
        ...(q.classId && { classId: q.classId }),
        ...(q.sectionId && { sectionId: q.sectionId }),
        ...(access.allowedPairs && {
          OR: access.allowedPairs.map((p) => ({ classId: p.classId, sectionId: p.sectionId })),
        }),
      },
      ...(q.status && { status: q.status }),
      ...(q.studentId && { studentId: q.studentId }),
      ...(q.search?.trim() && {
        student: {
          OR: [
            { name: { contains: q.search.trim() } },
            { studentCode: { contains: q.search.trim() } },
          ],
        },
      }),
    };

    const [studentTotal, records] = await Promise.all([
      prisma.studentAttendanceRecord.count({ where: recordWhere }),
      prisma.studentAttendanceRecord.findMany({
        where: recordWhere,
        select: {
          id: true,
          status: true,
          remarks: true,
          studentId: true,
          student: { select: { name: true, studentCode: true } },
          session: {
            select: {
              id: true,
              isLocked: true,
              class: { select: { name: true } },
              section: { select: { name: true } },
            },
          },
        },
        orderBy: [{ session: { classId: "asc" } }, { student: { name: "asc" } }],
        skip: paging.skip,
        take: paging.pageSize,
      }),
    ]);

    const rollMap = await repo.studentsByIds(
      access.schoolId,
      records.map((r) => r.studentId),
      year?.id
    );

    return {
      date: q.date,
      dayInfo,
      academicYear: year ? ayInfo(year) : null,
      policy,
      summary: {
        totalStudents,
        markedStudents: totals.workingDays,
        notMarked: Math.max(0, totalStudents - totals.workingDays),
        classesTotal: classes.length,
        classesMarked: classes.filter((c) => c.isMarked).length,
        ...computeAttendance(totals, policy),
      },
      classes,
      students: records.map((r) => ({
        recordId: r.id,
        sessionId: r.session.id,
        isLocked: r.session.isLocked,
        studentId: r.studentId,
        name: r.student.name,
        studentCode: r.student.studentCode,
        rollNumber: rollMap.get(r.studentId)?.rollNumber ?? null,
        className: r.session.class?.name ?? "-",
        sectionName: r.session.section?.name ?? "-",
        status: r.status,
        remarks: r.remarks,
      })),
      pagination: paginationMeta(studentTotal, paging),
    };
  }

  // =====================================================
  // MONTHLY REPORT
  // =====================================================
  async monthly(
    access: AttendanceAccess,
    q: CommonFilters & { year: number; month: number; from?: string; to?: string },
    paging: Paging
  ) {
    this.validateFilters(access, q);
    if (q.month < 1 || q.month > 12) throw httpError(422, "month must be 1-12");

    const policy = await getPolicy(access.schoolId);
    // custom date range (max 92 days) overrides month/year
    let { from, to } = monthRange(q.year, q.month);
    if (q.from || q.to) {
      if (!q.from || !q.to) throw httpError(422, "Both from and to are required for a date range");
      if (q.to < q.from) throw httpError(422, "to must be on or after from");
      if (addDays(q.from, 92) < q.to) throw httpError(422, "Date range cannot exceed 92 days");
      from = q.from;
      to = q.to;
    }
    const today = todayString();

    const year = q.academicYearId
      ? await resolveAcademicYear(access.schoolId, q.academicYearId)
      : await academicYearForDate(access.schoolId, from);

    const filters = { ...q, academicYearId: year?.id };
    const scope = this.baseScope(access, policy, filters, from, to);

    const [calendar, { total, records }, allStudentCounts, markedDates] =
      await Promise.all([
        buildCalendar(access.schoolId, from, to, policy),
        repo.listEnrolledStudents({
          schoolId: access.schoolId,
          academicYearId: year?.id,
          classId: q.classId,
          sectionId: q.sectionId,
          studentId: q.studentId,
          search: q.search,
          allowedPairs: access.allowedPairs,
          skip: paging.skip,
          take: paging.pageSize,
        }),
        repo.countsByStudent(scope),
        repo.markedDates(scope),
      ]);

    const pageIds = records.map((r) => r.studentId);
    const dayRows = await repo.dayStatuses({
      ...scope,
      studentIds: pageIds,
      includeNonWorking: true, // calendar shows everything recorded
    });

    const daysByStudent = new Map<number, Record<string, { status: string; remarks: string | null }>>();
    for (const d of dayRows) {
      if (!daysByStudent.has(d.studentId)) daysByStudent.set(d.studentId, {});
      daysByStudent.get(d.studentId)![d.date] = { status: d.status, remarks: d.remarks };
    }

    const students = records.map((rec) => {
      const counts = allStudentCounts.get(rec.studentId) ?? emptyCounts();
      return {
        ...studentRow(rec),
        days: daysByStudent.get(rec.studentId) ?? {},
        ...computeAttendance(counts, policy),
      };
    });

    // class-level summary across ALL matching students (not only this page)
    const computedAll = [...allStudentCounts.values()].map((c) => computeAttendance(c, policy));
    const totals = sumCounts([...allStudentCounts.values()]);

    const calendarOut = calendar.map((d) => ({
      ...d,
      isFuture: d.date > today,
      isMarked: markedDates.includes(d.date),
    }));

    return {
      period: { year: q.year, month: q.month, from, to, isCustomRange: !!(q.from && q.to) },
      academicYear: year ? ayInfo(year) : null,
      policy,
      calendar: calendarOut,
      summary: {
        calendarWorkingDays: calendarOut.filter((d) => d.type === "WORKING" && !d.isFuture).length,
        holidays: calendarOut.filter((d) => d.type === "HOLIDAY").length,
        weeklyOffs: calendarOut.filter((d) => d.type === "WEEKLY_OFF").length,
        attendanceDays: markedDates.length,
        studentsWithAttendance: allStudentCounts.size,
        averagePercentage: computedAll.length
          ? round2(computedAll.reduce((a, c) => a + c.percentage, 0) / computedAll.length)
          : 0,
        lowAttendanceCount: computedAll.filter((c) => c.isLow).length,
        ...computeAttendance(totals, policy),
      },
      students,
      pagination: paginationMeta(total, paging),
    };
  }

  // =====================================================
  // HALF-YEARLY REPORT
  // =====================================================
  async halfYearly(access: AttendanceAccess, q: CommonFilters, paging: Paging) {
    this.validateFilters(access, q);
    const policy = await getPolicy(access.schoolId);
    const year = await resolveAcademicYear(access.schoolId, q.academicYearId);
    const { from, to } = academicYearRange(year);
    const today = todayString();

    const h1To = minDate(addDays(addMonths(from, 6), -1), to);
    const h2From = addDays(h1To, 1);
    const periods = [
      { key: "firstHalf", label: "First Half", from, to: h1To },
      { key: "secondHalf", label: "Second Half", from: h2From, to },
    ];

    const filters = { ...q, academicYearId: year.id };

    const { total, records } = await repo.listEnrolledStudents({
      schoolId: access.schoolId,
      academicYearId: year.id,
      classId: q.classId,
      sectionId: q.sectionId,
      studentId: q.studentId,
      search: q.search,
      allowedPairs: access.allowedPairs,
      skip: paging.skip,
      take: paging.pageSize,
    });
    const pageIds = records.map((r) => r.studentId);

    const perPeriod = await Promise.all(
      periods.map(async (p) => {
        const scope = this.baseScope(access, policy, filters, p.from, p.to);
        const elapsedTo = minDate(p.to, today);
        const [pageCounts, totals, classes, calendar, allStudents] = await Promise.all([
          repo.countsByStudent({ ...scope, studentIds: pageIds }),
          repo.totals(scope),
          this.classWise(access, policy, scope, year.id),
          p.from <= elapsedTo
            ? buildCalendar(access.schoolId, p.from, elapsedTo, policy)
            : Promise.resolve([]),
          repo.countsByStudent(scope),
        ]);
        const computedAll = [...allStudents.values()].map((c) => computeAttendance(c, policy));
        return {
          ...p,
          pageCounts,
          classes,
          summary: {
            calendarWorkingDays: calendar.filter((d) => d.type === "WORKING").length,
            lowAttendanceCount: computedAll.filter((c) => c.isLow).length,
            ...computeAttendance(totals, policy),
          },
        };
      })
    );

    const [h1, h2] = perPeriod;

    const students = records.map((rec) => {
      const a = computeAttendance(h1.pageCounts.get(rec.studentId) ?? emptyCounts(), policy);
      const b = computeAttendance(h2.pageCounts.get(rec.studentId) ?? emptyCounts(), policy);
      const overall = computeAttendance(
        sumCounts([
          h1.pageCounts.get(rec.studentId) ?? emptyCounts(),
          h2.pageCounts.get(rec.studentId) ?? emptyCounts(),
        ]),
        policy
      );
      return {
        ...studentRow(rec),
        firstHalf: a,
        secondHalf: b,
        overall,
        change:
          a.effectiveWorkingDays > 0 && b.effectiveWorkingDays > 0
            ? round2(b.percentage - a.percentage)
            : null,
      };
    });

    // merge class-wise rows of both halves
    const classKey = (r: any) => `${r.classId}:${r.sectionId ?? 0}`;
    const classMap = new Map<string, any>();
    for (const r of h1.classes) classMap.set(classKey(r), { ...pick(r), firstHalf: r, secondHalf: null });
    for (const r of h2.classes) {
      const existing = classMap.get(classKey(r)) ?? { ...pick(r), firstHalf: null };
      classMap.set(classKey(r), { ...existing, secondHalf: r });
    }
    const classes = [...classMap.values()].map((c) => ({
      ...c,
      change:
        c.firstHalf?.effectiveWorkingDays && c.secondHalf?.effectiveWorkingDays
          ? round2(c.secondHalf.percentage - c.firstHalf.percentage)
          : null,
    }));

    return {
      academicYear: ayInfo(year),
      policy,
      periods: periods.map((p) => ({ key: p.key, label: p.label, from: p.from, to: p.to })),
      summary: {
        firstHalf: h1.summary,
        secondHalf: h2.summary,
        change:
          h1.summary.effectiveWorkingDays > 0 && h2.summary.effectiveWorkingDays > 0
            ? round2(h2.summary.percentage - h1.summary.percentage)
            : null,
      },
      classes,
      students,
      pagination: paginationMeta(total, paging),
    };
  }

  // =====================================================
  // YEARLY REPORT
  // =====================================================
  async yearly(access: AttendanceAccess, q: CommonFilters, paging: Paging) {
    this.validateFilters(access, q);
    const policy = await getPolicy(access.schoolId);
    const year = await resolveAcademicYear(access.schoolId, q.academicYearId);
    const { from, to } = academicYearRange(year);
    const today = todayString();
    const elapsedTo = minDate(to, today);

    const filters = { ...q, academicYearId: year.id };
    const scope = this.baseScope(access, policy, filters, from, to);

    const [{ total, records }, byMonth, classes, allStudents, calendar] = await Promise.all([
      repo.listEnrolledStudents({
        schoolId: access.schoolId,
        academicYearId: year.id,
        classId: q.classId,
        sectionId: q.sectionId,
        studentId: q.studentId,
        search: q.search,
        allowedPairs: access.allowedPairs,
        skip: paging.skip,
        take: paging.pageSize,
      }),
      repo.countsByMonth(scope),
      this.classWise(access, policy, scope, year.id),
      repo.countsByStudent(scope),
      from <= elapsedTo
        ? buildCalendar(access.schoolId, from, elapsedTo, policy)
        : Promise.resolve([]),
    ]);

    const pageIds = records.map((r) => r.studentId);
    const studentMonths = await repo.countsByStudentMonth({ ...scope, studentIds: pageIds });
    const months = eachMonth(from, to);

    const workingByMonth = new Map<string, number>();
    for (const d of calendar) {
      if (d.type !== "WORKING") continue;
      const m = d.date.slice(0, 7);
      workingByMonth.set(m, (workingByMonth.get(m) ?? 0) + 1);
    }

    const monthly = months.map((m) => {
      const c = byMonth.get(m);
      return {
        month: m,
        calendarWorkingDays: workingByMonth.get(m) ?? 0,
        attendanceDays: c?.markedDays ?? 0,
        ...computeAttendance(c ?? emptyCounts(), policy),
      };
    });

    const students = records.map((rec) => {
      const perMonth = studentMonths.get(rec.studentId) ?? new Map();
      return {
        ...studentRow(rec),
        ...computeAttendance(allStudents.get(rec.studentId) ?? emptyCounts(), policy),
        months: Object.fromEntries(
          months.map((m) => [m, computeAttendance(perMonth.get(m) ?? emptyCounts(), policy)])
        ),
      };
    });

    // low attendance across the whole scope
    const computedAll = [...allStudents.entries()].map(([id, c]) => ({
      studentId: id,
      ...computeAttendance(c, policy),
    }));
    const low = computedAll
      .filter((c) => c.isLow)
      .sort((a, b) => a.percentage - b.percentage)
      .slice(0, 200);
    const lowInfo = await repo.studentsByIds(access.schoolId, low.map((l) => l.studentId), year.id);

    const totals = sumCounts([...allStudents.values()]);

    return {
      academicYear: ayInfo(year),
      policy,
      months,
      summary: {
        calendarWorkingDays: calendar.filter((d) => d.type === "WORKING").length,
        holidays: calendar.filter((d) => d.type === "HOLIDAY").length,
        studentsWithAttendance: allStudents.size,
        averagePercentage: computedAll.length
          ? round2(computedAll.reduce((a, c) => a + c.percentage, 0) / computedAll.length)
          : 0,
        lowAttendanceCount: computedAll.filter((c) => c.isLow).length,
        ...computeAttendance(totals, policy),
      },
      monthly,
      classes,
      lowAttendance: low.map((l) => ({
        ...l,
        name: lowInfo.get(l.studentId)?.student?.name ?? "-",
        studentCode: lowInfo.get(l.studentId)?.student?.studentCode ?? "",
        rollNumber: lowInfo.get(l.studentId)?.rollNumber ?? null,
        className: lowInfo.get(l.studentId)?.class?.name ?? "-",
        sectionName: lowInfo.get(l.studentId)?.section?.name ?? "-",
      })),
      students,
      pagination: paginationMeta(total, paging),
    };
  }

  // =====================================================
  // STUDENT REPORT (printable)
  // =====================================================
  async student(access: AttendanceAccess, studentId: number, academicYearId?: number) {
    assertHasScope(access);
    const policy = await getPolicy(access.schoolId);
    const year = await resolveAcademicYear(access.schoolId, academicYearId);
    const { from, to } = academicYearRange(year);

    const record = await prisma.studentAcademicRecord.findFirst({
      where: { schoolId: access.schoolId, studentId, academicYearId: year.id },
      select: {
        studentId: true,
        rollNumber: true,
        admissionNo: true,
        classId: true,
        sectionId: true,
        class: { select: { name: true } },
        section: { select: { name: true } },
        student: {
          select: {
            id: true,
            name: true,
            studentCode: true,
            gender: true,
            dob: true,
            phoneNumber: true,
          },
        },
      },
    });
    if (!record) {
      throw httpError(404, "Student is not enrolled in the selected academic year");
    }
    assertClassAccess(access, record.classId, record.sectionId);

    const scope: ReportScope = {
      schoolId: access.schoolId,
      from,
      to,
      academicYearId: year.id,
      studentId,
      weeklyOffDays: policy.weeklyOffDays,
    };

    const [totals, byMonth, days] = await Promise.all([
      repo.totals(scope),
      repo.countsByMonth(scope),
      repo.dayStatuses({ ...scope, includeNonWorking: true }), // ≤ 1 row per day
    ]);

    return {
      academicYear: ayInfo(year),
      policy,
      student: { ...studentRow(record), ...record.student },
      summary: computeAttendance(totals, policy),
      monthly: eachMonth(from, to).map((m) => ({
        month: m,
        ...computeAttendance(byMonth.get(m) ?? emptyCounts(), policy),
      })),
      days: days.sort((a, b) => a.date.localeCompare(b.date)),
    };
  }

  // =====================================================
  // ANALYTICS DASHBOARD
  // =====================================================
  async dashboard(access: AttendanceAccess, q: CommonFilters) {
    this.validateFilters(access, q);
    const policy = await getPolicy(access.schoolId);
    const year = await resolveAcademicYear(access.schoolId, q.academicYearId);
    const { from, to } = academicYearRange(year);
    const today = todayString();
    const elapsedTo = minDate(to, today);

    const filters = { ...q, academicYearId: year.id };
    const scope = this.baseScope(access, policy, filters, from, to);
    const todayScope: ReportScope = {
      ...this.baseScope(access, policy, { ...q, academicYearId: undefined }, today, today),
      includeNonWorking: true,
    };

    const [totals, byMonth, classRows, allStudents, todayClasses, todayInfo, last30] =
      await Promise.all([
        repo.totals(scope),
        repo.countsByMonth(scope),
        this.classWise(access, policy, scope, year.id),
        repo.countsByStudent(scope),
        this.classWise(access, policy, todayScope, year.id),
        getDayInfo(access.schoolId, today, policy),
        repo.countsByDate({ ...scope, from: maxStr(from, addDays(today, -30)), to: elapsedTo }),
      ]);

    // --- today ---
    const todayTotals = sumCounts(todayClasses);
    const todayEnrolled = todayClasses.reduce((a, c) => a + c.totalStudents, 0);

    // --- per-class comparison (sections merged) ---
    const byClass = new Map<number, { className: string; counts: AttendanceCounts; students: number }>();
    for (const r of classRows) {
      const e = byClass.get(r.classId) ?? { className: r.className, counts: emptyCounts(), students: 0 };
      e.counts = sumCounts([e.counts, r]);
      e.students += r.totalStudents;
      byClass.set(r.classId, e);
    }

    // --- students ---
    const computed = [...allStudents.entries()]
      .map(([id, c]) => ({ studentId: id, ...computeAttendance(c, policy) }))
      .filter((c) => c.effectiveWorkingDays > 0);
    const low = computed.filter((c) => c.isLow).sort((a, b) => a.percentage - b.percentage);
    const top = [...computed]
      .sort((a, b) => b.percentage - a.percentage || b.attendedDays - a.attendedDays)
      .slice(0, 10);
    const info = await repo.studentsByIds(
      access.schoolId,
      [...new Set([...low.slice(0, 10), ...top].map((s) => s.studentId))],
      year.id
    );
    const withInfo = (s: any) => ({
      ...s,
      name: info.get(s.studentId)?.student?.name ?? "-",
      studentCode: info.get(s.studentId)?.student?.studentCode ?? "",
      rollNumber: info.get(s.studentId)?.rollNumber ?? null,
      className: info.get(s.studentId)?.class?.name ?? "-",
      sectionName: info.get(s.studentId)?.section?.name ?? "-",
    });

    return {
      academicYear: ayInfo(year),
      policy,
      overall: {
        ...computeAttendance(totals, policy),
        studentsTracked: computed.length,
        averagePercentage: computed.length
          ? round2(computed.reduce((a, c) => a + c.percentage, 0) / computed.length)
          : 0,
      },
      today: {
        date: today,
        dayInfo: todayInfo,
        totalStudents: todayEnrolled,
        markedStudents: todayTotals.workingDays,
        classesTotal: todayClasses.filter((c) => c.totalStudents > 0).length,
        classesMarked: todayClasses.filter((c) => c.workingDays > 0).length,
        ...computeAttendance(todayTotals, policy),
      },
      monthlyTrend: eachMonth(from, elapsedTo).map((m) => {
        const c = byMonth.get(m) ?? { ...emptyCounts(), markedDays: 0 };
        return { month: m, attendanceDays: c.markedDays, ...computeAttendance(c, policy) };
      }),
      dailyTrend: last30.map((d) => ({ date: d.date, ...computeAttendance(d, policy) })),
      classComparison: [...byClass.entries()]
        .map(([classId, e]) => ({
          classId,
          className: e.className,
          totalStudents: e.students,
          ...computeAttendance(e.counts, policy),
        }))
        .sort((a, b) => a.className.localeCompare(b.className, undefined, { numeric: true })),
      lowAttendance: {
        count: low.length,
        threshold: policy.minAttendancePercent,
        students: low.slice(0, 10).map(withInfo),
      },
      topStudents: top.map(withInfo),
    };
  }

  // =====================================================
  // REPORT HEADER (school branding for print / export)
  // =====================================================
  async header(access: AttendanceAccess, academicYearId?: number) {
    const school = await prisma.school.findUnique({
      where: { id: access.schoolId },
      select: { id: true, name: true, email: true, phone: true, logo: true, address: true },
    });
    if (!school) throw httpError(404, "School not found");
    const year = academicYearId
      ? await prisma.academicYear.findFirst({ where: { id: academicYearId, schoolId: access.schoolId } })
      : await prisma.academicYear.findFirst({ where: { schoolId: access.schoolId, isActive: true } });
    return { school, academicYear: year ? ayInfo(year) : null };
  }
}

const maxStr = (a: string, b: string) => (a > b ? a : b);

const pick = (r: any) => ({
  classId: r.classId,
  className: r.className,
  sectionId: r.sectionId,
  sectionName: r.sectionName,
  totalStudents: r.totalStudents,
});

export default new AttendanceReportService();
