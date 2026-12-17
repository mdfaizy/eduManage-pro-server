import {schoolToday} from "./eligibility.js";
// studentAttendance.controller.ts

import { Request, Response } from "express";
import service from "./studentAttendance.service.js";
import reportService from "./attendanceReport.service.js";
import settingsService from "./attendanceSettings.service.js";
import {
  assertSheetAccess,
  canMarkAttendance,
  getAttendanceAccess,
  httpError,
  optDate,
  optInt,
  parsePaging,
  ATTENDANCE_STATUSES,
} from "./attendance.utils.js";
import {
  holidaySchema,
  markAttendanceSchema,
  policySchema,
  updateRecordSchema,
  updateSessionSchema,
} from "./attendance.validation.js";

const requireInt = (v: unknown, field: string) => {
  const n = optInt(v);
  if (!n) throw httpError(422, `${field} is required`);
  return n;
};

const requireDate = (v: unknown, field: string) => {
  const d = optDate(v, field);
  if (!d) throw httpError(422, `${field} is required`);
  return d;
};

const commonFilters = (q: any) => ({
  academicYearId: optInt(q.academicYearId),
  classId: optInt(q.classId),
  sectionId: optInt(q.sectionId),
  studentId: optInt(q.studentId),
  search: typeof q.search === "string" ? q.search.slice(0, 100) : undefined,
});

export class StudentAttendanceController {
  // =====================================================
  // MARKING
  // =====================================================

  getStudents = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    const classId = requireInt(req.query.classId, "classId");
    const sectionId = optInt(req.query.sectionId);
    assertSheetAccess(access,classId,sectionId);
    return service.getStudents(access.schoolId, classId, sectionId);
  };

  getSheet = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.getSheet(access, {
      classId: requireInt(req.query.classId, "classId"),
      sectionId: optInt(req.query.sectionId),
      date: optDate(req.query.date, "date") ?? await schoolToday(access.schoolId),
    });
  };

  markAttendance = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    if (!canMarkAttendance(access, req)) {
      throw httpError(403, "You are not allowed to mark attendance");
    }
    const input = markAttendanceSchema.parse(req.body);
    const result = await service.markAttendance(access, input);
    res.status(201).json(result);
  };

  updateSession = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    if (!canMarkAttendance(access, req)) {
      throw httpError(403, "You are not allowed to edit attendance");
    }
    const input = updateSessionSchema.parse(req.body);
    const data = await service.updateSession(access, requireInt(req.params.sessionId, "sessionId"), input);
    res.json({ success: true, message: "Attendance updated successfully", data });
  };

  updateAttendance = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    if (!canMarkAttendance(access, req)) {
      throw httpError(403, "You are not allowed to edit attendance");
    }
    const input = updateRecordSchema.parse(req.body);
    const data = await service.updateAttendance(access, input);
    res.json({ success: true, message: "Attendance updated successfully", data });
  };

  lockAttendance = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await service.setLock(access, requireInt(req.params.sessionId, "sessionId"), true);
    res.json({ success: true, message: "Attendance locked successfully", data });
  };

  unlockAttendance = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await service.setLock(access, requireInt(req.params.sessionId, "sessionId"), false);
    res.json({ success: true, message: "Attendance unlocked successfully", data });
  };

  deleteSession = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await service.deleteSession(access, requireInt(req.params.sessionId, "sessionId"));
    res.json({ success: true, message: "Attendance deleted", data });
  };

  // =====================================================
  // LEGACY READ ENDPOINTS (response shape unchanged)
  // =====================================================

  dailyAttendance = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.getDailyAttendance(
      access.schoolId,
      requireDate(req.query.attendanceDate, "attendanceDate"),
      optInt(req.query.classId),
      optInt(req.query.sectionId)
    );
  };

  monthlyReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.monthlyReport(
      access.schoolId,
      requireDate(req.query.startDate, "startDate"),
      requireDate(req.query.endDate, "endDate"),
      optInt(req.query.classId),
      optInt(req.query.sectionId)
    );
  };

  studentReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.studentReport(access.schoolId, requireInt(req.params.studentId, "studentId"));
  };

  classReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.classReport(access.schoolId, requireInt(req.query.classId, "classId"));
  };

  stats = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return service.stats(
      access.schoolId,
      optDate(req.query.startDate, "startDate"),
      optDate(req.query.endDate, "endDate"),
      optInt(req.query.classId),
      optInt(req.query.sectionId)
    );
  };

  // =====================================================
  // REPORTS
  // =====================================================

  dailyReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    const status = req.query.status ? String(req.query.status) : undefined;
    if (status && !(ATTENDANCE_STATUSES as readonly string[]).includes(status)) {
      throw httpError(422, "Invalid status filter");
    }
    return reportService.daily(
      access,
      { ...commonFilters(req.query), date: optDate(req.query.date, "date") ?? await schoolToday(access.schoolId), status },
      parsePaging(req.query)
    );
  };

  monthlyReportV2 = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    const now = new Date();
    const year = optInt(req.query.year) ?? now.getFullYear();
    const month = optInt(req.query.month) ?? now.getMonth() + 1;
    return reportService.monthly(
      access,
      {
        ...commonFilters(req.query),
        year,
        month,
        from: optDate(req.query.from, "from"),
        to: optDate(req.query.to, "to"),
      },
      parsePaging(req.query)
    );
  };

  halfYearlyReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return reportService.halfYearly(access, commonFilters(req.query), parsePaging(req.query));
  };

  yearlyReport = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return reportService.yearly(access, commonFilters(req.query), parsePaging(req.query));
  };

  studentReportV2 = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return reportService.student(
      access,
      requireInt(req.params.studentId, "studentId"),
      optInt(req.query.academicYearId)
    );
  };

  dashboard = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return reportService.dashboard(access, commonFilters(req.query));
  };

  reportHeader = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return reportService.header(access, optInt(req.query.academicYearId));
  };

  // =====================================================
  // HOLIDAYS / CALENDAR / POLICY
  // =====================================================

  listHolidays = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return settingsService.listHolidays(access, {
      from: optDate(req.query.from, "from"),
      to: optDate(req.query.to, "to"),
      academicYearId: optInt(req.query.academicYearId),
    });
  };

  createHoliday = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await settingsService.createHoliday(access, holidaySchema.parse(req.body));
    res.status(201).json({ success: true, message: "Holiday added", data });
  };

  updateHoliday = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await settingsService.updateHoliday(
      access,
      requireInt(req.params.id, "id"),
      holidaySchema.parse(req.body)
    );
    res.json({ success: true, message: "Holiday updated", data });
  };

  deleteHoliday = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await settingsService.deleteHoliday(access, requireInt(req.params.id, "id"));
    res.json({ success: true, message: "Holiday deleted", data });
  };

  calendar = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return settingsService.calendar(
      access,
      requireDate(req.query.from, "from"),
      requireDate(req.query.to, "to")
    );
  };

  getPolicy = async (req: Request) => {
    const access = await getAttendanceAccess(req);
    return settingsService.getPolicy(access);
  };

  updatePolicy = async (req: Request, res: Response) => {
    const access = await getAttendanceAccess(req);
    const data = await settingsService.updatePolicy(access, policySchema.parse(req.body));
    res.json({ success: true, message: "Attendance policy saved", data });
  };
}

export default new StudentAttendanceController();
