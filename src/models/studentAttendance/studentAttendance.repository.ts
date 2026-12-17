// studentAttendance.repository.ts

import prisma from "../../config/prisma.js";
import { formatDate, isDateString, toDbDate, todayString } from "./attendance.utils.js";

/** Normalises a Date | "YYYY-MM-DD" into the UTC midnight Date used by @db.Date */
const asDbDate = (d: Date | string) =>
  toDbDate(typeof d === "string" && isDateString(d) ? d : formatDate(new Date(d)));

export class StudentAttendanceRepository {
  // =====================================================
  // GET STUDENTS
  // =====================================================
  async getStudents(schoolId: number, classId: number, sectionId?: number) {
    return prisma.studentAcademicRecord.findMany({
      where: {
        schoolId,
        classId,
        ...(sectionId !== undefined && sectionId !== null && { sectionId }),
        isCurrent: true,
      },
      include: { student: true },
      orderBy: { rollNumber: "asc" },
    });
  }

  // =====================================================
  // FIND SESSION (exact date match — @db.Date column)
  // =====================================================
  async findSession(
    schoolId: number,
    classId: number,
    sectionId: number | undefined | null,
    attendanceDate: Date | string
  ) {
    return prisma.studentAttendanceSession.findFirst({
      where: {
        schoolId,
        classId,
        sectionId: sectionId ?? null,
        attendanceDate: asDbDate(attendanceDate),
      },
    });
  }

  // =====================================================
  // DAILY ATTENDANCE (legacy endpoint)
  // =====================================================
  async getDailyAttendance(
    schoolId: number,
    attendanceDate: Date | string,
    classId?: number,
    sectionId?: number
  ) {
    return prisma.studentAttendanceSession.findMany({
      where: {
        schoolId,
        attendanceDate: asDbDate(attendanceDate),
        ...(classId !== undefined && { classId }),
        ...(sectionId !== undefined && { sectionId }),
      },
      include: {
        class: true,
        section: true,
        markedBy: { select: { id: true, name: true, email: true } },
        records: { include: { student: true } },
      },
      orderBy: { attendanceDate: "desc" },
    });
  }

  // =====================================================
  // MONTHLY / RANGE REPORT (legacy endpoint)
  // Uses DB aggregation instead of loading every record.
  // =====================================================
  async monthlyReport(
    schoolId: number,
    startDate: string,
    endDate: string,
    classId?: number,
    sectionId?: number
  ) {
    const sessionWhere = {
      schoolId,
      attendanceDate: { gte: asDbDate(startDate), lte: asDbDate(endDate) },
      ...(classId !== undefined && { classId }),
      ...(sectionId !== undefined && { sectionId }),
    };

    const [workingDays, grouped] = await Promise.all([
      prisma.studentAttendanceSession.count({ where: sessionWhere }),
      prisma.studentAttendanceRecord.groupBy({
        by: ["studentId", "status"],
        where: { session: sessionWhere },
        _count: { _all: true },
      }),
    ]);

    const byStudent = new Map<number, Record<string, number>>();
    for (const g of grouped) {
      const row = byStudent.get(g.studentId) ?? {};
      row[g.status] = g._count._all;
      byStudent.set(g.studentId, row);
    }
    const ids = [...byStudent.keys()];
    if (!ids.length) return [];

    const [students, lastSessions] = await Promise.all([
      prisma.student.findMany({
        where: { id: { in: ids } },
        include: {
          academicRecords: {
            where: { isCurrent: true },
            select: {
              rollNumber: true,
              admissionNo: true,
              classId: true,
              sectionId: true,
              class: { select: { name: true } },
              section: { select: { name: true } },
            },
          },
        },
      }),
      prisma.studentAttendanceSession.findFirst({
        where: sessionWhere,
        orderBy: { attendanceDate: "desc" },
        select: {
          createdAt: true,
          isLocked: true,
          markedBy: { select: { id: true, name: true } },
        },
      }),
    ]);

    return students.map((student) => {
      const c = byStudent.get(student.id) ?? {};
      const academic = student.academicRecords?.[0];
      const present = c.PRESENT ?? 0;
      const total = Object.values(c).reduce((a, b) => a + b, 0);
      return {
        student,
        rollNumber: academic?.rollNumber ?? "-",
        admissionNo: academic?.admissionNo ?? "-",
        className: academic?.class?.name ?? "-",
        sectionName: academic?.section?.name ?? "-",
        markedBy: lastSessions?.markedBy?.name ?? "-",
        markedAt: lastSessions?.createdAt ?? null,
        isLocked: lastSessions?.isLocked ?? false,
        workingDays,
        present,
        absent: c.ABSENT ?? 0,
        late: c.LATE ?? 0,
        halfDay: c.HALF_DAY ?? 0,
        leave: c.LEAVE ?? 0,
        total,
        percentage:
          workingDays > 0 ? Number(((present / workingDays) * 100).toFixed(2)) : 0,
      };
    });
  }

  // =====================================================
  // STUDENT REPORT (legacy endpoint)
  // =====================================================
  async studentReport(schoolId: number, studentId: number) {
    return prisma.studentAttendanceRecord.findMany({
      where: { studentId, session: { schoolId } },
      include: { session: { include: { class: true, section: true } } },
      orderBy: { createdAt: "desc" },
      take: 400,
    });
  }

  // =====================================================
  // CLASS REPORT (legacy endpoint)
  // =====================================================
  async classReport(schoolId: number, classId: number) {
    return prisma.studentAttendanceSession.findMany({
      where: { schoolId, classId },
      include: {
        class: true,
        section: true,
        records: { include: { student: true } },
      },
      orderBy: { attendanceDate: "desc" },
      take: 60,
    });
  }

  // =====================================================
  // STATS (legacy endpoint) — DB groupBy, no record loading
  // =====================================================
  async stats(
    schoolId: number,
    startDate?: string,
    endDate?: string,
    classId?: number,
    sectionId?: number
  ) {
    const grouped = await prisma.studentAttendanceRecord.groupBy({
      by: ["status"],
      where: {
        session: {
          schoolId,
          attendanceDate: {
            gte: asDbDate(startDate || todayString()),
            lte: asDbDate(endDate || todayString()),
          },
          ...(classId !== undefined && { classId }),
          ...(sectionId !== undefined && { sectionId }),
        },
      },
      _count: { _all: true },
    });
    const get = (s: string) => grouped.find((g) => g.status === s)?._count._all ?? 0;
    return {
      present: get("PRESENT"),
      absent: get("ABSENT"),
      late: get("LATE"),
      halfDay: get("HALF_DAY"),
      leave: get("LEAVE"),
    };
  }

  // =====================================================
  // LOCK / UNLOCK
  // =====================================================
  async setLock(sessionId: number, isLocked: boolean) {
    return prisma.studentAttendanceSession.update({
      where: { id: sessionId },
      data: { isLocked },
    });
  }
}

export default new StudentAttendanceRepository();
