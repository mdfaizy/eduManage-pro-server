import {roster,schoolToday} from "./eligibility.js";
// studentAttendance.service.ts

import prisma from "../../config/prisma.js";
import { z } from "zod";
import StudentAttendanceRepository from "./studentAttendance.repository.js";
import {
  AttendanceAccess,
  ResolvedPolicy,
  academicYearForDate,
  addDays,
  assertAdmin,
  assertSheetAccess,
  formatDate,
  getDayInfo,
  getPolicy,
  httpError,
  resolveAcademicYear,
  toDbDate,
} from "./attendance.utils.js";
import {
  markAttendanceSchema,
  updateRecordSchema,
  updateSessionSchema,
} from "./attendance.validation.js";

type MarkInput = z.infer<typeof markAttendanceSchema>;
type SessionUpdateInput = z.infer<typeof updateSessionSchema>;
type RecordUpdateInput = z.infer<typeof updateRecordSchema>;



export class StudentAttendanceService {
  private repo = StudentAttendanceRepository;

  // =====================================================
  // GET STUDENTS (existing endpoint)
  // =====================================================
  async getStudents(schoolId: number, classId: number, sectionId?: number) {
    return this.repo.getStudents(schoolId, classId, sectionId);
  }

  // =====================================================
  // EDIT PERMISSION
  // =====================================================
  private async editPermission(
    access: AttendanceAccess,
    policy: ResolvedPolicy,
    session: { isLocked: boolean; attendanceDate: Date }
  ): Promise<{ canEdit: boolean; reason?: string }> {
    if (access.isAdmin) return { canEdit: true };
    if (session.isLocked) {
      return { canEdit: false, reason: "Attendance is locked. Ask an administrator to unlock it." };
    }
    const date = formatDate(session.attendanceDate);
    const lastEditable = addDays(date, policy.teacherEditWindowDays);
    if (await schoolToday(access.schoolId) > lastEditable) {
      return {
        canEdit: false,
        reason:
          policy.teacherEditWindowDays === 0
            ? "Attendance can only be edited on the same day. Contact an administrator."
            : `Edit window of ${policy.teacherEditWindowDays} day(s) has passed. Contact an administrator.`,
      };
    }
    return { canEdit: true };
  }

  private async assertMarkableDate(
    schoolId: number,
    date: string,
    policy: ResolvedPolicy
  ) {
    if (date > await schoolToday(schoolId)) {
      throw httpError(422, "Attendance cannot be marked for a future date");
    }
    const info = await getDayInfo(schoolId, date, policy);
    if (info.type === "HOLIDAY") {
      throw httpError(422, `${date} is a holiday (${info.holidayTitle}). Attendance cannot be marked.`);
    }
    if (info.type === "WEEKLY_OFF") {
      throw httpError(422, `${date} is a weekly off day. Attendance cannot be marked.`);
    }
    return info;
  }

  /** Ensures every studentId belongs to the class/section in this school */
  private async assertStudentsEnrolled(
    schoolId: number,
    classId: number,
    sectionId: number | null | undefined,
    studentIds: number[],
    date:string,
    academicYearId?: number | null
  ) {
    const rows=await roster(schoolId,date,classId,sectionId,academicYearId,studentIds);
    const found = new Set(rows.map((r) => r.studentId));
    const missing = studentIds.filter((id) => !found.has(id));
    if (missing.length) {
      throw httpError(
        422,
        `${missing.length} student(s) do not belong to the selected class/section: ${missing
          .slice(0, 10)
          .join(", ")}`
      );
    }
  }

  // =====================================================
  // ATTENDANCE SHEET (students + existing attendance for a date)
  // =====================================================
  async getSheet(
    access: AttendanceAccess,
    q: { classId: number; sectionId?: number; date: string }
  ) {
    assertSheetAccess(access, q.classId, q.sectionId);
    const policy = await getPolicy(access.schoolId);
    const dayInfo = await getDayInfo(access.schoolId, q.date, policy);
    const year = await academicYearForDate(access.schoolId, q.date);

    const session = await prisma.studentAttendanceSession.findFirst({
      where: {
        schoolId: access.schoolId,
        classId: q.classId,
        sectionId: q.sectionId ?? null,
        attendanceDate: toDbDate(q.date),
      },
      include: {
        markedBy: { select: { id: true, name: true } },
        records: { select: { id: true, studentId: true, status: true, remarks: true } },
      },
    });

    const enrolled=year ? await roster(access.schoolId,q.date,q.classId,q.sectionId,year.id) : [];

    const recordMap = new Map((session?.records ?? []).map((r) => [r.studentId, r]));

    // include students that have a record but are no longer active (history)
    const enrolledIds = new Set(enrolled.map((e) => e.student.id));
    const extraIds = [...recordMap.keys()].filter((id) => !enrolledIds.has(id));
    const extras = extraIds.length
      ? await prisma.student.findMany({
          where: { schoolId:access.schoolId, id: { in: extraIds } },
          select: { id: true, name: true, studentCode: true, gender: true, profilePhoto: true },
        })
      : [];

    const students = [
      ...enrolled.map((e) => ({ rollNumber: e.rollNumber, admissionNo: e.admissionNo, student: e.student })),
      ...extras.map((s) => ({ rollNumber: null, admissionNo: "", student: s })),
    ].map((s) => ({
      ...s,
      record: recordMap.get(s.student.id) ?? null,
    }));

    const today = await schoolToday(access.schoolId);
    const isFuture = q.date > today;
    const permission = session
      ? await this.editPermission(access, policy, session)
      : { canEdit: false };

    return {
      date: q.date,
      dayInfo,
      isFuture,
      academicYear: year ? { id: year.id, name: year.name } : null,
      policy,
      canMark: !!year && !session && !isFuture && dayInfo.type === "WORKING",
      session: session
        ? {
            id: session.id,
            isLocked: session.isLocked,
            markedBy: session.markedBy,
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
            ...permission,
          }
        : null,
      students,
    };
  }

  // =====================================================
  // MARK ATTENDANCE (bulk, duplicate-safe)
  // =====================================================
  async markAttendance(access: AttendanceAccess, input: MarkInput) {
    const { classId, sectionId, attendanceDate, records } = input;
    assertSheetAccess(access, classId, sectionId);

    const policy = await getPolicy(access.schoolId);
    await this.assertMarkableDate(access.schoolId, attendanceDate, policy);

    const cls = await prisma.class.findFirst({
      where: { id: classId, schoolId: access.schoolId, isDeleted: false },
      select: { id: true },
    });
    if (!cls) throw httpError(404, "Class not found");
    if (sectionId) {
      const sec = await prisma.section.findFirst({
        where: { id: sectionId, classId, schoolId: access.schoolId },
        select: { id: true },
      });
      if (!sec) throw httpError(404, "Section not found for this class");
    }

    const year = input.academicYearId
      ? await resolveAcademicYear(access.schoolId, input.academicYearId)
      : await academicYearForDate(access.schoolId, attendanceDate);

    await this.assertStudentsEnrolled(
      access.schoolId,
      classId,
      sectionId,
      records.map((r) => r.studentId),
      attendanceDate,
      year?.id
    );

    // fast duplicate check (the unique index + transaction below is the real guard)
    const existing = await this.repo.findSession(access.schoolId, classId, sectionId, attendanceDate);
    if (existing) {
      throw httpError(409, "Attendance has already been marked for this class on this date. Use edit instead.");
    }

    try {
      const session = await prisma.$transaction(async (tx) => {
        const s = await tx.studentAttendanceSession.create({
          data: {
            schoolId: access.schoolId,
            academicYearId: year?.id ?? null,
            classId,
            sectionId: sectionId ?? null,
            markedById: access.userId,
            attendanceDate: toDbDate(attendanceDate),
          },
        });
        await tx.studentAttendanceRecord.createMany({
          data: records.map((r) => ({
            schoolId: access.schoolId, sessionId: s.id,
            studentId: r.studentId,
            status: r.status,
            remarks: r.remarks ?? null,
          })),
        });
        return s;
      });

      return {
        success: true,
        message: "Attendance marked successfully",
        data: { sessionId: session.id, total: records.length },
      };
    } catch (e: any) {
      if (e?.code === "P2002") {
        throw httpError(409, "Attendance has already been marked for this class on this date.");
      }
      throw e;
    }
  }

  // =====================================================
  // EDIT A WHOLE SESSION (bulk upsert)
  // =====================================================
  async updateSession(access: AttendanceAccess, sessionId: number, input: SessionUpdateInput) {
    const session = await prisma.studentAttendanceSession.findFirst({
      where: { id: sessionId, schoolId: access.schoolId },
    });
    if (!session) throw httpError(404, "Attendance session not found");
    assertSheetAccess(access, session.classId, session.sectionId);

    const policy = await getPolicy(access.schoolId);
    const perm = await this.editPermission(access, policy, session);
    if (!perm.canEdit) throw httpError(403, perm.reason || "You cannot edit this attendance");

    // students already in the session are always allowed; new ones must be enrolled
    const existingIds = new Set(
      (
        await prisma.studentAttendanceRecord.findMany({
          where: { sessionId },
          select: { studentId: true },
        })
      ).map((r) => r.studentId)
    );
    const newIds = input.records.map((r) => r.studentId).filter((id) => !existingIds.has(id));
    if (newIds.length) {
      await this.assertStudentsEnrolled(
        access.schoolId,
        session.classId,
        session.sectionId,
        newIds,
        formatDate(session.attendanceDate),
        session.academicYearId
      );
    }

    await prisma.$transaction([
      ...input.records.map((r) =>
        prisma.studentAttendanceRecord.upsert({
          where: { sessionId_studentId: { sessionId, studentId: r.studentId } },
          create: { schoolId: access.schoolId, sessionId, studentId: r.studentId, status: r.status, remarks: r.remarks ?? null },
          update: { status: r.status, remarks: r.remarks ?? null },
        })
      ),
      prisma.studentAttendanceSession.update({
        where: { id: sessionId },
        data: { updatedById: access.userId },
      }),
    ]);

    return { sessionId, updated: input.records.length };
  }

  // =====================================================
  // EDIT A SINGLE RECORD (existing endpoint, now permission-checked)
  // =====================================================
  async updateAttendance(access: AttendanceAccess, input: RecordUpdateInput) {
    const record = await prisma.studentAttendanceRecord.findFirst({
      where: { id: input.recordId, session: { schoolId: access.schoolId } },
      include: { session: true },
    });
    if (!record) throw httpError(404, "Attendance record not found");
    assertSheetAccess(access, record.session.classId, record.session.sectionId);

    const policy = await getPolicy(access.schoolId);
    const perm = await this.editPermission(access, policy, record.session);
    if (!perm.canEdit) throw httpError(403, perm.reason || "You cannot edit this attendance");

    const [updated] = await prisma.$transaction([
      prisma.studentAttendanceRecord.update({
        where: { id: record.id },
        data: { status: input.status, remarks: input.remarks ?? null },
      }),
      prisma.studentAttendanceSession.update({
        where: { id: record.sessionId },
        data: { updatedById: access.userId },
      }),
    ]);
    return updated;
  }

  // =====================================================
  // LOCK / UNLOCK (admin only)
  // =====================================================
  async setLock(access: AttendanceAccess, sessionId: number, isLocked: boolean) {
    assertAdmin(access);
    const session = await prisma.studentAttendanceSession.findFirst({
      where: { id: sessionId, schoolId: access.schoolId },
      select: { id: true },
    });
    if (!session) throw httpError(404, "Attendance session not found");
    return this.repo.setLock(sessionId, isLocked);
  }

  // =====================================================
  // DELETE SESSION (admin only, e.g. marked on wrong date)
  // =====================================================
  async deleteSession(access: AttendanceAccess, sessionId: number) {
    assertAdmin(access);
    const session = await prisma.studentAttendanceSession.findFirst({
      where: { id: sessionId, schoolId: access.schoolId },
      select: { id: true, isLocked: true },
    });
    if (!session) throw httpError(404, "Attendance session not found");
    if (session.isLocked) throw httpError(409, "Unlock the attendance before deleting it");
    await prisma.studentAttendanceSession.delete({ where: { id: sessionId } });
    return { sessionId };
  }

  // =====================================================
  // LEGACY READ ENDPOINTS (kept for existing pages)
  // =====================================================
  async getDailyAttendance(schoolId: number, attendanceDate: string, classId?: number, sectionId?: number) {
    return this.repo.getDailyAttendance(schoolId, attendanceDate, classId, sectionId);
  }

  async monthlyReport(schoolId: number, startDate: string, endDate: string, classId?: number, sectionId?: number) {
    return this.repo.monthlyReport(schoolId, startDate, endDate, classId, sectionId);
  }

  async studentReport(schoolId: number, studentId: number) {
    return this.repo.studentReport(schoolId, studentId);
  }

  async classReport(schoolId: number, classId: number) {
    return this.repo.classReport(schoolId, classId);
  }

  async stats(schoolId: number, startDate?: string, endDate?: string, classId?: number, sectionId?: number) {
    return this.repo.stats(schoolId, startDate, endDate, classId, sectionId);
  }
}

export default new StudentAttendanceService();
