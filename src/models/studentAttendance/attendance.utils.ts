import { logFailure } from "../../utils/diagnostics.js";
// attendance.utils.ts
// Shared helpers for the attendance module: access control, date handling,
// attendance policy and percentage calculation.

import { Request, Response, NextFunction } from "express";
import prisma from "../../config/prisma.js";
import { AppError } from "../../constants/AppError.js";

// =====================================================
// TYPES
// =====================================================

export type AttendanceCounts = {
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  leave: number;
  /** Number of marked days (records) on working dates */
  workingDays: number;
};

export type ResolvedPolicy = {
  weeklyOffDays: number[];
  lateWeight: number;
  latesPerAbsent: number;
  halfDayWeight: number;
  leaveTreatment:
    | "EXCLUDE_FROM_WORKING_DAYS"
    | "COUNT_AS_ABSENT"
    | "COUNT_AS_PRESENT";
  minAttendancePercent: number;
  teacherEditWindowDays: number;
};

export type ClassSectionPair = {
  classId: number;
  sectionId: number | null;
};

export type AttendanceAccess = {
  schoolId: number;
  userId: number;
  roles: string[];
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isTeacher: boolean;
  /**
   * null  => unrestricted (admin / staff with report permission)
   * array => restricted to these class-section pairs (teacher)
   */
  allowedPairs: ClassSectionPair[] | null;
};

export const DEFAULT_POLICY: ResolvedPolicy = {
  weeklyOffDays: [0],
  lateWeight: 1,
  latesPerAbsent: 0,
  halfDayWeight: 0.5,
  leaveTreatment: "EXCLUDE_FROM_WORKING_DAYS",
  minAttendancePercent: 75,
  teacherEditWindowDays: 0,
};

export const ATTENDANCE_STATUSES = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "HALF_DAY",
  "LEAVE",
] as const;

// =====================================================
// ERRORS / CONTROLLER WRAPPER
// =====================================================

export const httpError = (status: number, message: string) =>
  new AppError(status, message);

/**
 * Wraps an async controller and converts thrown errors into JSON responses
 * with the right status code (AppError.statusCode, zod => 422, else 400).
 */
export const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, _next: NextFunction) => {
    try {
      const data = await fn(req, res);
      if (!res.headersSent) {
        res.json({ success: true, data });
      }
    } catch (e: any) {
      if (e?.name === "ZodError") {
        const issues = e.issues ?? [];
        return res.status(422).json({
          success: false,
          message:
            issues
              .map((i: any) => `${i.path?.join(".") || "field"}: ${i.message}`)
              .join(", ") || "Validation failed",
          errors: issues,
        });
      }
      const status =
        typeof e?.statusCode === "number" ? e.statusCode : 400;
      if (status >= 500) logFailure("[attendance]", e);
      res.status(status).json({
        success: false,
        message: e?.message || "Something went wrong",
      });
    }
  };

// =====================================================
// DATE HELPERS (all dates are handled as UTC "YYYY-MM-DD")
// =====================================================

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isDateString = (v: unknown): v is string =>
  typeof v === "string" && DATE_RE.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;

/** "2026-11-09" => Date at 2026-11-09T00:00:00.000Z (matches @db.Date) */
export const toDbDate = (s: string) => new Date(`${s}T00:00:00.000Z`);

export const formatDate = (d: Date) => d.toISOString().slice(0, 10);

/** Today's date in the server's local timezone, as YYYY-MM-DD */
export const todayString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const addDays = (s: string, n: number) => {
  const d = toDbDate(s);
  d.setUTCDate(d.getUTCDate() + n);
  return formatDate(d);
};

export const addMonths = (s: string, n: number) => {
  const d = toDbDate(s);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const lastDay = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)
  ).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return formatDate(d);
};

export const minDate = (a: string, b: string) => (a < b ? a : b);
export const maxDate = (a: string, b: string) => (a > b ? a : b);

export const monthRange = (year: number, month: number) => {
  const from = `${year}-${String(month).padStart(2, "0")}-01`;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const to = `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { from, to };
};

export const eachDay = (from: string, to: string) => {
  const days: string[] = [];
  let cur = from;
  // hard cap protects against bad input (≈ 2 years)
  while (cur <= to && days.length < 800) {
    days.push(cur);
    cur = addDays(cur, 1);
  }
  return days;
};

export const weekdayOf = (s: string) => toDbDate(s).getUTCDay();

/** Inclusive list of YYYY-MM month keys between two dates */
export const eachMonth = (from: string, to: string) => {
  const months: string[] = [];
  let cur = from.slice(0, 7) + "-01";
  while (cur.slice(0, 7) <= to.slice(0, 7) && months.length < 36) {
    months.push(cur.slice(0, 7));
    cur = addMonths(cur, 1);
  }
  return months;
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

// =====================================================
// QUERY PARSING
// =====================================================

export const optInt = (v: unknown): number | undefined => {
  if (v === undefined || v === null || v === "" || v === "undefined" || v === "null") {
    return undefined;
  }
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) {
    throw httpError(422, `Invalid numeric value: ${String(v)}`);
  }
  return n;
};

export const optDate = (v: unknown, field: string): string | undefined => {
  if (v === undefined || v === null || v === "") return undefined;
  if (!isDateString(v)) {
    throw httpError(422, `${field} must be in YYYY-MM-DD format`);
  }
  return v;
};

export const parsePaging = (q: any) => {
  const exportAll = q.export === "true" || q.export === "1";
  const page = Math.max(1, Number(q.page) || 1);
  const pageSize = exportAll
    ? 5000
    : Math.min(200, Math.max(1, Number(q.pageSize) || 25));
  return { page: exportAll ? 1 : page, pageSize, skip: exportAll ? 0 : (page - 1) * pageSize };
};

// =====================================================
// ACCESS CONTROL
// =====================================================

const ADMIN_ROLES = ["SUPER_ADMIN", "SCHOOL_ADMIN"];
const NON_STAFF_ROLES = ["STUDENT", "PARENT"];

export async function getAttendanceAccess(
  req: Request
): Promise<AttendanceAccess> {
  const user = (req as any).user;
  if (!user) throw httpError(401, "Unauthorized");

  const roles: string[] = (user.roles || []).map((r: string) =>
    String(r).toUpperCase()
  );
  const permissions: string[] = user.permissions || [];

  const isSuperAdmin = roles.includes("SUPER_ADMIN");
  const isAdmin = roles.some((r) => ADMIN_ROLES.includes(r));
  const isTeacher = roles.includes("TEACHER");

  const schoolId = Number(user.schoolId);
  if (!schoolId) throw httpError(400, "School context is missing");

  const onlyNonStaff =
    roles.length > 0 && roles.every((r) => NON_STAFF_ROLES.includes(r));
  if (onlyNonStaff) {
    throw httpError(403, "You are not allowed to access attendance");
  }

  let allowedPairs: ClassSectionPair[] | null = null;

  // A teacher without an admin role (and without an explicit report
  // permission) only sees the classes they are class teacher of.
  if (
    isTeacher
  ) {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: Number(user.userId), schoolId },
      select: {
        classTeachers: { where: {schoolId, OR:[{academicYearId:null},{yearRecord:{isActive:true}}]}, select: { classId: true, sectionId: true } },
      },
    });
    allowedPairs = (teacher?.classTeachers || []).map((ct) => ({
      classId: ct.classId,
      sectionId: ct.sectionId,
    }));
  }

  return {
    schoolId,
    userId: Number(user.userId),
    roles,
    isAdmin,
    isSuperAdmin,
    isTeacher,
    allowedPairs,
  };
}

export function canMarkAttendance(access: AttendanceAccess, req: Request) {
  const permissions: string[] = (req as any).user?.permissions || [];
  return (
    access.isAdmin ||
    access.isTeacher ||
    permissions.includes("attendance.mark")
  );
}

export function assertAdmin(access: AttendanceAccess) {
  if (!access.isAdmin) {
    throw httpError(403, "Only school administrators can perform this action");
  }
}

/** Throws if a teacher tries to touch a class-section they are not assigned to */
export function assertClassAccess(
  access: AttendanceAccess,
  classId: number,
  sectionId?: number | null
) {
  if (!access.allowedPairs) return;
  const ok = access.allowedPairs.some(
    (p) =>
      p.classId === classId &&
      (sectionId === undefined || sectionId === null || p.sectionId === sectionId)
  );
  if (!ok) {
    throw httpError(403, "You are not assigned to this class / section");
  }
}

/** Teachers with no assignment get an explicit error instead of empty reports */
// Sheet and roster queries otherwise interpret an omitted section as every section.
export function assertSheetAccess(access: AttendanceAccess,classId:number,sectionId?:number|null) {
  if(access.allowedPairs && sectionId==null) throw httpError(403,"An assigned section is required");
  assertClassAccess(access,classId,sectionId);
}

export function assertHasScope(access: AttendanceAccess) {
  if (access.allowedPairs && access.allowedPairs.length === 0) {
    throw httpError(403, "No class has been assigned to you yet");
  }
}

// =====================================================
// POLICY
// =====================================================

export async function getPolicy(schoolId: number): Promise<ResolvedPolicy> {
  const p = await prisma.attendancePolicy.findUnique({ where: { schoolId } });
  if (!p) return { ...DEFAULT_POLICY };
  return {
    weeklyOffDays: parseWeeklyOff(p.weeklyOffDays),
    lateWeight: p.lateWeight,
    latesPerAbsent: p.latesPerAbsent,
    halfDayWeight: p.halfDayWeight,
    leaveTreatment: p.leaveTreatment,
    minAttendancePercent: p.minAttendancePercent,
    teacherEditWindowDays: p.teacherEditWindowDays,
  };
}

export const parseWeeklyOff = (s: string | null | undefined) =>
  String(s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);

/**
 * Converts raw status counts into the attendance figures used everywhere:
 *  attended  = present + late*lateWeight + halfDay*halfDayWeight
 *              (+ leave when COUNT_AS_PRESENT) - floor(late / latesPerAbsent)
 *  effective = workingDays (- leave when EXCLUDE_FROM_WORKING_DAYS)
 *  percent   = attended / effective * 100
 */
export function computeAttendance(c: AttendanceCounts, policy: ResolvedPolicy) {
  let attended =
    c.present + c.late * policy.lateWeight + c.halfDay * policy.halfDayWeight;

  if (policy.latesPerAbsent > 0) {
    attended -= Math.floor(c.late / policy.latesPerAbsent);
  }

  let effectiveDays = c.workingDays;
  if (policy.leaveTreatment === "EXCLUDE_FROM_WORKING_DAYS") {
    effectiveDays -= c.leave;
  } else if (policy.leaveTreatment === "COUNT_AS_PRESENT") {
    attended += c.leave;
  }

  attended = Math.max(0, attended);
  effectiveDays = Math.max(0, effectiveDays);

  const percentage =
    effectiveDays > 0 ? round2(Math.min(100, (attended / effectiveDays) * 100)) : 0;

  return {
    ...c,
    attendedDays: round2(attended),
    effectiveWorkingDays: effectiveDays,
    percentage,
    isLow: effectiveDays > 0 && percentage < policy.minAttendancePercent,
  };
}

export const emptyCounts = (): AttendanceCounts => ({
  present: 0,
  absent: 0,
  late: 0,
  halfDay: 0,
  leave: 0,
  workingDays: 0,
});

export const sumCounts = (rows: AttendanceCounts[]) =>
  rows.reduce((acc, r) => {
    acc.present += r.present;
    acc.absent += r.absent;
    acc.late += r.late;
    acc.halfDay += r.halfDay;
    acc.leave += r.leave;
    acc.workingDays += r.workingDays;
    return acc;
  }, emptyCounts());

// =====================================================
// ACADEMIC YEAR
// =====================================================

export async function resolveAcademicYear(
  schoolId: number,
  academicYearId?: number
) {
  const year = academicYearId
    ? await prisma.academicYear.findFirst({
        where: { id: academicYearId, schoolId },
      })
    : await prisma.academicYear.findFirst({
        where: { schoolId, isActive: true },
        orderBy: { startDate: "desc" },
      });

  if (!year) {
    throw httpError(
      404,
      academicYearId
        ? "Academic year not found"
        : "No active academic year found. Please set one first."
    );
  }
  return year;
}

/** Academic year range as strings; requires start/end dates to be set */
export function academicYearRange(year: {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}) {
  if (!year.startDate || !year.endDate) {
    throw httpError(
      422,
      `Academic year "${year.name}" has no start / end date configured`
    );
  }
  return { from: formatDate(year.startDate), to: formatDate(year.endDate) };
}

/** Finds the academic year that contains the given date */
export async function academicYearForDate(schoolId: number, date: string) {
  const d = toDbDate(date);
  const years=await prisma.academicYear.findMany({where:{schoolId,startDate:{lte:d},endDate:{gte:d}},take:2});
  if(years.length>1)throw httpError(409,"Overlapping academic years");
  return years[0]??null;
}

// =====================================================
// CALENDAR (holidays + weekly offs)
// =====================================================

export type DayInfo = {
  date: string;
  type: "WORKING" | "WEEKLY_OFF" | "HOLIDAY";
  holidayTitle?: string;
  holidayType?: string;
};

export async function getHolidaysInRange(
  schoolId: number,
  from: string,
  to: string
) {
  return prisma.schoolHoliday.findMany({
    where: {
      schoolId,
      startDate: { lte: toDbDate(to) },
      endDate: { gte: toDbDate(from) },
    },
    orderBy: { startDate: "asc" },
  });
}

/** Builds a day-by-day calendar with WORKING / WEEKLY_OFF / HOLIDAY flags */
export async function buildCalendar(
  schoolId: number,
  from: string,
  to: string,
  policy: ResolvedPolicy
): Promise<DayInfo[]> {
  const holidays = await getHolidaysInRange(schoolId, from, to);
  const holidayMap = new Map<string, { title: string; type: string }>();
  for (const h of holidays) {
    for (const d of eachDay(
      maxDate(formatDate(h.startDate), from),
      minDate(formatDate(h.endDate), to)
    )) {
      if (!holidayMap.has(d)) holidayMap.set(d, { title: h.title, type: h.type });
    }
  }

  return eachDay(from, to).map((date) => {
    const h = holidayMap.get(date);
    if (h) {
      return { date, type: "HOLIDAY", holidayTitle: h.title, holidayType: h.type };
    }
    if (policy.weeklyOffDays.includes(weekdayOf(date))) {
      return { date, type: "WEEKLY_OFF" };
    }
    return { date, type: "WORKING" };
  });
}

export async function getDayInfo(
  schoolId: number,
  date: string,
  policy: ResolvedPolicy
): Promise<DayInfo> {
  const [info] = await buildCalendar(schoolId, date, date, policy);
  return info;
}
