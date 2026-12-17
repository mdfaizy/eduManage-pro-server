// attendanceSettings.service.ts
// Holiday calendar + attendance policy management (per school).

import prisma from "../../config/prisma.js";
import { z } from "zod";
import {
  AttendanceAccess,
  DEFAULT_POLICY,
  assertAdmin,
  buildCalendar,
  formatDate,
  getPolicy,
  httpError,

  toDbDate,
} from "./attendance.utils.js";
import { holidaySchema, policySchema } from "./attendance.validation.js";

type HolidayInput = z.infer<typeof holidaySchema>;
type PolicyInput = z.infer<typeof policySchema>;

const serializeHoliday = (h: any) => ({
  ...h,
  startDate: formatDate(h.startDate),
  endDate: formatDate(h.endDate),
});

export class AttendanceSettingsService {
  // =====================================================
  // HOLIDAYS
  // =====================================================
  async listHolidays(
    access: AttendanceAccess,
    q: { from?: string; to?: string; academicYearId?: number }
  ) {
    const where: any = { schoolId: access.schoolId };
    if (q.academicYearId) {
      where.OR = [{ academicYearId: q.academicYearId }, { academicYearId: null }];
    }
    if (q.from) where.endDate = { gte: toDbDate(q.from) };
    if (q.to) where.startDate = { lte: toDbDate(q.to) };

    const rows = await prisma.schoolHoliday.findMany({
      where,
      orderBy: { startDate: "asc" },
      take: 500,
    });
    return rows.map(serializeHoliday);
  }

  /** Counts attendance sessions already recorded inside a date range */
  private async sessionsInRange(schoolId: number, from: string, to: string) {
    return prisma.studentAttendanceSession.count({
      where: {
        schoolId,
        attendanceDate: { gte: toDbDate(from), lte: toDbDate(to) },
      },
    });
  }

  private async assertYear(schoolId: number, academicYearId?: number) {
    if (!academicYearId) return;
    const y = await prisma.academicYear.findFirst({
      where: { id: academicYearId, schoolId },
      select: { id: true },
    });
    if (!y) throw httpError(404, "Academic year not found");
  }

  private async assertNoOverlap(
    schoolId: number,
    from: string,
    to: string,
    excludeId?: number
  ) {
    const overlap = await prisma.schoolHoliday.findFirst({
      where: {
        schoolId,
        startDate: { lte: toDbDate(to) },
        endDate: { gte: toDbDate(from) },
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    if (overlap) {
      throw httpError(
        409,
        `Overlaps with existing holiday "${overlap.title}" (${formatDate(
          overlap.startDate
        )} to ${formatDate(overlap.endDate)})`
      );
    }
  }

  async createHoliday(access: AttendanceAccess, input: HolidayInput) {
    assertAdmin(access);
    await this.assertYear(access.schoolId, input.academicYearId);
    await this.assertNoOverlap(access.schoolId, input.startDate, input.endDate);

    const holiday = await prisma.schoolHoliday.create({
      data: {
        schoolId: access.schoolId,
        academicYearId: input.academicYearId ?? null,
        title: input.title,
        description: input.description ?? null,
        type: input.type,
        startDate: toDbDate(input.startDate),
        endDate: toDbDate(input.endDate),
        createdById: access.userId,
      },
    });

    return {
      holiday: serializeHoliday(holiday),
      // attendance already taken on these days is excluded from reports
      existingSessions: await this.sessionsInRange(
        access.schoolId,
        input.startDate,
        input.endDate
      ),
    };
  }

  async updateHoliday(access: AttendanceAccess, id: number, input: HolidayInput) {
    assertAdmin(access);
    const existing = await prisma.schoolHoliday.findFirst({
      where: { id, schoolId: access.schoolId },
    });
    if (!existing) throw httpError(404, "Holiday not found");
    await this.assertYear(access.schoolId, input.academicYearId);
    await this.assertNoOverlap(access.schoolId, input.startDate, input.endDate, id);

    const holiday = await prisma.schoolHoliday.update({
      where: { id },
      data: {
        academicYearId: input.academicYearId ?? null,
        title: input.title,
        description: input.description ?? null,
        type: input.type,
        startDate: toDbDate(input.startDate),
        endDate: toDbDate(input.endDate),
      },
    });
    return {
      holiday: serializeHoliday(holiday),
      existingSessions: await this.sessionsInRange(
        access.schoolId,
        input.startDate,
        input.endDate
      ),
    };
  }

  async deleteHoliday(access: AttendanceAccess, id: number) {
    assertAdmin(access);
    const existing = await prisma.schoolHoliday.findFirst({
      where: { id, schoolId: access.schoolId },
    });
    if (!existing) throw httpError(404, "Holiday not found");
    await prisma.schoolHoliday.delete({ where: { id } });
    return { id };
  }

  async calendar(access: AttendanceAccess, from: string, to: string) {
    if (to < from) throw httpError(422, "to must be on or after from");
    const policy = await getPolicy(access.schoolId);
    return buildCalendar(access.schoolId, from, to, policy);
  }

  // =====================================================
  // POLICY
  // =====================================================
  async getPolicy(access: AttendanceAccess) {
    const [policy, school] = await Promise.all([
      getPolicy(access.schoolId),
      prisma.school.findUnique({
        where: { id: access.schoolId },
        select: { name: true, logo: true, address: true },
      }),
    ]);
    return { ...policy, school };
  }

  async updatePolicy(access: AttendanceAccess, input: PolicyInput) {
    assertAdmin(access);
    const { logo, address, weeklyOffDays, ...rest } = input;

    const data: any = { ...rest };
    if (weeklyOffDays) {
      data.weeklyOffDays = [...new Set(weeklyOffDays)].sort().join(",");
    }

    await prisma.$transaction(async (tx) => {
      await tx.attendancePolicy.upsert({
        where: { schoolId: access.schoolId },
        create: {
          schoolId: access.schoolId,
          weeklyOffDays: DEFAULT_POLICY.weeklyOffDays.join(","),
          ...data,
        },
        update: data,
      });
      if (logo !== undefined || address !== undefined) {
        await tx.school.update({
          where: { id: access.schoolId },
          data: {
            ...(logo !== undefined && { logo: logo || null }),
            ...(address !== undefined && { address: address || null }),
          },
        });
      }
    });

    return this.getPolicy(access);
  }
}

export default new AttendanceSettingsService();
