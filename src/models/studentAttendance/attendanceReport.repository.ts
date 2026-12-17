// attendanceReport.repository.ts
// Aggregation queries for attendance reports. Every query groups in the
// database (SUM/COUNT ... GROUP BY) so reports never load all raw records.

import prisma from "../../config/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import {
  AttendanceCounts,
  ClassSectionPair,
  toDbDate,
} from "./attendance.utils.js";

export type ReportScope = {
  schoolId: number;
  from: string; // YYYY-MM-DD inclusive
  to: string; // YYYY-MM-DD inclusive
  academicYearId?: number;
  classId?: number;
  sectionId?: number;
  studentId?: number;
  studentIds?: number[];
  allowedPairs?: ClassSectionPair[] | null;
  weeklyOffDays: number[];
  /** When true, holidays / weekly offs are NOT excluded (e.g. daily view) */
  includeNonWorking?: boolean;
};

const COUNT_COLUMNS = Prisma.sql`
  SUM(CASE WHEN r.status = 'PRESENT'  THEN 1 ELSE 0 END) AS present,
  SUM(CASE WHEN r.status = 'ABSENT'   THEN 1 ELSE 0 END) AS absent,
  SUM(CASE WHEN r.status = 'LATE'     THEN 1 ELSE 0 END) AS late,
  SUM(CASE WHEN r.status = 'HALF_DAY' THEN 1 ELSE 0 END) AS halfDay,
  SUM(CASE WHEN r.status = 'LEAVE'    THEN 1 ELSE 0 END) AS \`leave\`,
  COUNT(r.id) AS workingDays
`;

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(String(v)));

const toCounts = (row: any): AttendanceCounts => ({
  present: num(row.present),
  absent: num(row.absent),
  late: num(row.late),
  halfDay: num(row.halfDay),
  leave: num(row.leave),
  workingDays: num(row.workingDays),
});

function buildWhere(scope: ReportScope, opts: { withStudent?: boolean } = {}) {
  const withStudent = opts.withStudent ?? true;
  const parts: Prisma.Sql[] = [
    Prisma.sql`s.schoolId = ${scope.schoolId}`,
    Prisma.sql`s.attendanceDate BETWEEN ${scope.from} AND ${scope.to}`,
  ];

  if (scope.academicYearId) {
    // legacy sessions (created before academicYearId existed) are matched by date range
    parts.push(
      Prisma.sql`(s.academicYearId = ${scope.academicYearId} OR s.academicYearId IS NULL)`
    );
  }
  if (scope.classId) parts.push(Prisma.sql`s.classId = ${scope.classId}`);
  if (scope.sectionId) parts.push(Prisma.sql`s.sectionId = ${scope.sectionId}`);

  if (withStudent && scope.studentId) {
    parts.push(Prisma.sql`r.studentId = ${scope.studentId}`);
  }
  if (withStudent && scope.studentIds) {
    parts.push(
      scope.studentIds.length
        ? Prisma.sql`r.studentId IN (${Prisma.join(scope.studentIds)})`
        : Prisma.sql`1 = 0`
    );
  }

  if (scope.allowedPairs) {
    parts.push(
      scope.allowedPairs.length
        ? Prisma.sql`(${Prisma.join(
            scope.allowedPairs.map((p) =>
              p.sectionId === null
                ? Prisma.sql`(s.classId = ${p.classId})`
                : Prisma.sql`(s.classId = ${p.classId} AND s.sectionId = ${p.sectionId})`
            ),
            " OR "
          )})`
        : Prisma.sql`1 = 0`
    );
  }

  if (!scope.includeNonWorking) {
    if (scope.weeklyOffDays.length) {
      // DAYOFWEEK: 1 = Sunday ... 7 = Saturday  => minus 1 = JS weekday
      parts.push(
        Prisma.sql`(DAYOFWEEK(s.attendanceDate) - 1) NOT IN (${Prisma.join(scope.weeklyOffDays)})`
      );
    }
    parts.push(Prisma.sql`NOT EXISTS (
      SELECT 1 FROM SchoolHoliday h
      WHERE h.schoolId = s.schoolId
        AND s.attendanceDate BETWEEN h.startDate AND h.endDate
    )`);
  }

  return Prisma.join(parts, " AND ");
}

export class AttendanceReportRepository {
  // -----------------------------------------------------
  // Totals for the whole scope
  // -----------------------------------------------------
  async totals(scope: ReportScope): Promise<AttendanceCounts> {
    const rows: any[] = await prisma.$queryRaw`
      SELECT ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
    `;
    return toCounts(rows[0] || {});
  }

  // -----------------------------------------------------
  // Per student
  // -----------------------------------------------------
  async countsByStudent(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT r.studentId AS studentId, ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
      GROUP BY r.studentId
    `;
    return new Map<number, AttendanceCounts>(
      rows.map((r) => [num(r.studentId), toCounts(r)])
    );
  }

  // -----------------------------------------------------
  // Per month (YYYY-MM)
  // -----------------------------------------------------
  async countsByMonth(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT DATE_FORMAT(s.attendanceDate, '%Y-%m') AS month,
             COUNT(DISTINCT s.attendanceDate) AS markedDays,
             ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
      GROUP BY DATE_FORMAT(s.attendanceDate, '%Y-%m')
      ORDER BY month ASC
    `;
    return new Map<string, AttendanceCounts & { markedDays: number }>(
      rows.map((r) => [String(r.month), { ...toCounts(r), markedDays: num(r.markedDays) }])
    );
  }

  // -----------------------------------------------------
  // Per student per month
  // -----------------------------------------------------
  async countsByStudentMonth(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT r.studentId AS studentId,
             DATE_FORMAT(s.attendanceDate, '%Y-%m') AS month,
             ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
      GROUP BY r.studentId, DATE_FORMAT(s.attendanceDate, '%Y-%m')
    `;
    const map = new Map<number, Map<string, AttendanceCounts>>();
    for (const r of rows) {
      const sid = num(r.studentId);
      if (!map.has(sid)) map.set(sid, new Map());
      map.get(sid)!.set(String(r.month), toCounts(r));
    }
    return map;
  }

  // -----------------------------------------------------
  // Per class + section
  // -----------------------------------------------------
  async countsByClassSection(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT s.classId AS classId, s.sectionId AS sectionId,
             COUNT(DISTINCT s.id) AS sessions,
             COUNT(DISTINCT r.studentId) AS students,
             ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
      GROUP BY s.classId, s.sectionId
    `;
    return rows.map((r) => ({
      classId: num(r.classId),
      sectionId: r.sectionId === null ? null : num(r.sectionId),
      sessions: num(r.sessions),
      students: num(r.students),
      ...toCounts(r),
    }));
  }

  // -----------------------------------------------------
  // Per date (trend lines)
  // -----------------------------------------------------
  async countsByDate(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT DATE_FORMAT(s.attendanceDate, '%Y-%m-%d') AS date, ${COUNT_COLUMNS}
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
      GROUP BY DATE_FORMAT(s.attendanceDate, '%Y-%m-%d')
      ORDER BY date ASC
    `;
    return rows.map((r) => ({ date: String(r.date), ...toCounts(r) }));
  }

  // -----------------------------------------------------
  // Distinct marked (working) dates for the scope's sessions
  // -----------------------------------------------------
  async markedDates(scope: ReportScope): Promise<string[]> {
    const rows: any[] = await prisma.$queryRaw`
      SELECT DISTINCT DATE_FORMAT(s.attendanceDate, '%Y-%m-%d') AS date
      FROM StudentAttendanceSession s
      WHERE ${buildWhere(scope, { withStudent: false })}
      ORDER BY date ASC
    `;
    return rows.map((r) => String(r.date));
  }

  // -----------------------------------------------------
  // Raw day statuses for a bounded set of students (calendar view).
  // Callers must pass studentIds (one page) and a short range (one month).
  // -----------------------------------------------------
  async dayStatuses(scope: ReportScope) {
    const rows: any[] = await prisma.$queryRaw`
      SELECT r.studentId AS studentId,
             DATE_FORMAT(s.attendanceDate, '%Y-%m-%d') AS date,
             r.status AS status,
             r.remarks AS remarks
      FROM StudentAttendanceRecord r
      INNER JOIN StudentAttendanceSession s ON s.id = r.sessionId
      WHERE ${buildWhere(scope)}
    `;
    return rows.map((r) => ({
      studentId: num(r.studentId),
      date: String(r.date),
      status: String(r.status),
      remarks: r.remarks ?? null,
    }));
  }

  // -----------------------------------------------------
  // Enrolled students (paginated) — the base list for student-wise reports
  // -----------------------------------------------------
  async listEnrolledStudents(args: {
    schoolId: number;
    academicYearId?: number;
    classId?: number;
    sectionId?: number;
    studentId?: number;
    search?: string;
    allowedPairs?: ClassSectionPair[] | null;
    skip: number;
    take: number;
  }) {
    const where = this.enrolledWhere(args);

    const [total, records] = await Promise.all([
      prisma.studentAcademicRecord.count({ where }),
      prisma.studentAcademicRecord.findMany({
        where,
        select: {
          studentId: true,
          rollNumber: true,
          admissionNo: true,
          classId: true,
          sectionId: true,
          class: { select: { name: true } },
          section: { select: { name: true } },
          student: { select: { id: true, name: true, studentCode: true } },
        },
        orderBy: [{ classId: "asc" }, { sectionId: "asc" }, { rollNumber: "asc" }],
        skip: args.skip,
        take: args.take,
      }),
    ]);

    return { total, records };
  }

  enrolledWhere(args: {
    schoolId: number;
    academicYearId?: number;
    classId?: number;
    sectionId?: number;
    studentId?: number;
    search?: string;
    allowedPairs?: ClassSectionPair[] | null;
  }) {
    const where: any = {
      schoolId: args.schoolId,
      status: { notIn: ["DROPPED", "TRANSFERRED", "REVERTED"] },
      student: { isDeleted: false },
    };
    if (args.academicYearId) where.academicYearId = args.academicYearId;
    else where.isCurrent = true;
    if (args.classId) where.classId = args.classId;
    if (args.sectionId) where.sectionId = args.sectionId;
    if (args.studentId) where.studentId = args.studentId;
    if (args.search?.trim()) {
      const q = args.search.trim();
      where.OR = [
        { student: { name: { contains: q } } },
        { student: { studentCode: { contains: q } } },
        { admissionNo: { contains: q } },
        ...(Number.isInteger(Number(q)) ? [{ rollNumber: Number(q) }] : []),
      ];
    }
    if (args.allowedPairs) {
      where.AND = [
        {
          OR: args.allowedPairs.length
            ? args.allowedPairs.map((p) => ({ classId: p.classId, sectionId: p.sectionId }))
            : [{ id: -1 }],
        },
      ];
    }
    return where;
  }

  async enrolledCountsByClassSection(args: {
    schoolId: number;
    academicYearId?: number;
    classId?: number;
    sectionId?: number;
    allowedPairs?: ClassSectionPair[] | null;
  }) {
    const rows = await prisma.studentAcademicRecord.groupBy({
      by: ["classId", "sectionId"],
      where: this.enrolledWhere(args),
      _count: { _all: true },
    });
    return rows.map((r) => ({
      classId: r.classId,
      sectionId: r.sectionId,
      total: r._count._all,
    }));
  }

  async classSectionNames(schoolId: number) {
    const [classes, sections] = await Promise.all([
      prisma.class.findMany({
        where: { schoolId },
        select: { id: true, name: true },
      }),
      prisma.section.findMany({
        where: { schoolId },
        select: { id: true, name: true },
      }),
    ]);
    return {
      className: new Map(classes.map((c) => [c.id, c.name])),
      sectionName: new Map(sections.map((s) => [s.id, s.name])),
    };
  }

  async studentsByIds(schoolId: number, ids: number[], academicYearId?: number) {
    if (!ids.length) return new Map<number, any>();
    const records = await prisma.studentAcademicRecord.findMany({
      where: {
        schoolId,
        studentId: { in: ids },
        ...(academicYearId ? { academicYearId } : { isCurrent: true }),
      },
      select: {
        studentId: true,
        rollNumber: true,
        admissionNo: true,
        class: { select: { name: true } },
        section: { select: { name: true } },
        student: { select: { name: true, studentCode: true } },
      },
    });
    return new Map(records.map((r) => [r.studentId, r]));
  }

  async sessionsForDate(args: {
    schoolId: number;
    date: string;
    classId?: number;
    sectionId?: number;
  }) {
    return prisma.studentAttendanceSession.findMany({
      where: {
        schoolId: args.schoolId,
        attendanceDate: toDbDate(args.date),
        ...(args.classId && { classId: args.classId }),
        ...(args.sectionId && { sectionId: args.sectionId }),
      },
      select: {
        id: true,
        classId: true,
        sectionId: true,
        isLocked: true,
        createdAt: true,
        updatedAt: true,
        markedBy: { select: { id: true, name: true } },
      },
    });
  }
}

export default new AttendanceReportRepository();
