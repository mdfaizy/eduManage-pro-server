// attendance.validation.ts
import { z } from "zod";
import { ATTENDANCE_STATUSES, isDateString } from "./attendance.utils.js";

const dateString = z
  .string()
  .refine(isDateString, { message: "must be a valid date in YYYY-MM-DD format" });

const positiveId = z.coerce.number().int().positive();

const optionalId = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : v),
  positiveId.optional()
);

export const attendanceRecordSchema = z.object({
  studentId: positiveId,
  status: z.enum(ATTENDANCE_STATUSES),
  remarks: z
    .string()
    .trim()
    .max(255, "remarks can be at most 255 characters")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
});

const uniqueStudents = (records: { studentId: number }[]) =>
  new Set(records.map((r) => r.studentId)).size === records.length;

export const markAttendanceSchema = z.object({
  classId: positiveId,
  sectionId: optionalId,
  academicYearId: optionalId,
  attendanceDate: dateString,
  records: z
    .array(attendanceRecordSchema)
    .min(1, "At least one student record is required")
    .max(500, "Too many records in one request")
    .refine(uniqueStudents, { message: "Duplicate students in records" }),
});

export const updateSessionSchema = z.object({
  records: z
    .array(attendanceRecordSchema)
    .min(1, "At least one student record is required")
    .max(500)
    .refine(uniqueStudents, { message: "Duplicate students in records" }),
});

export const updateRecordSchema = z.object({
  recordId: positiveId,
  status: z.enum(ATTENDANCE_STATUSES),
  remarks: z.string().trim().max(255).optional().nullable(),
});

export const holidaySchema = z
  .object({
    title: z.string().trim().min(2, "title is required").max(120),
    description: z.string().trim().max(500).optional().nullable(),
    type: z.enum(["HOLIDAY", "VACATION", "EXAM_BREAK", "OTHER"]).default("HOLIDAY"),
    startDate: dateString,
    endDate: dateString.optional(),
    academicYearId: optionalId,
  })
  .transform((v) => ({ ...v, endDate: v.endDate ?? v.startDate }))
  .refine((v) => v.endDate >= v.startDate, {
    message: "endDate must be on or after startDate",
    path: ["endDate"],
  });

export const policySchema = z.object({
  weeklyOffDays: z
    .array(z.coerce.number().int().min(0).max(6))
    .max(6, "At least one working day per week is required")
    .optional(),
  lateWeight: z.coerce.number().min(0).max(1).optional(),
  latesPerAbsent: z.coerce.number().int().min(0).max(31).optional(),
  halfDayWeight: z.coerce.number().min(0).max(1).optional(),
  leaveTreatment: z
    .enum(["EXCLUDE_FROM_WORKING_DAYS", "COUNT_AS_ABSENT", "COUNT_AS_PRESENT"])
    .optional(),
  minAttendancePercent: z.coerce.number().min(0).max(100).optional(),
  teacherEditWindowDays: z.coerce.number().int().min(0).max(365).optional(),
  // school branding for printed reports
  logo: z.string().trim().max(60000, "logo is too large (use a URL or an image under ~40KB)").optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
});
