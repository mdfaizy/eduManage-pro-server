// studentAttendance.routes.ts
// Mounted at /api/attendance-router

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.js";
import c from "./studentAttendance.controller.js";
import { handle } from "./attendance.utils.js";

const router = Router();

router.use(authMiddleware);

// ---------------------------------------------------------------
// MARKING
// ---------------------------------------------------------------
router.get("/students", handle(c.getStudents));
router.get("/sheet", handle(c.getSheet));
router.post("/mark", handle(c.markAttendance));
router.put("/session/:sessionId", handle(c.updateSession));
router.delete("/session/:sessionId", handle(c.deleteSession));
router.put("/update", handle(c.updateAttendance));
router.put("/lock/:sessionId", handle(c.lockAttendance));
router.put("/unlock/:sessionId", handle(c.unlockAttendance));

// ---------------------------------------------------------------
// LEGACY READ ENDPOINTS (used by existing pages)
// ---------------------------------------------------------------
router.get("/daily", handle(c.dailyAttendance));
router.get("/monthly-report", handle(c.monthlyReport));
router.get("/student/:studentId", handle(c.studentReport));
router.get("/class-report", handle(c.classReport));
router.get("/stats", handle(c.stats));

// ---------------------------------------------------------------
// REPORTS & ANALYTICS
// ---------------------------------------------------------------
router.get("/reports/header", handle(c.reportHeader));
router.get("/reports/daily", handle(c.dailyReport));
router.get("/reports/monthly", handle(c.monthlyReportV2));
router.get("/reports/half-yearly", handle(c.halfYearlyReport));
router.get("/reports/yearly", handle(c.yearlyReport));
router.get("/reports/student/:studentId", handle(c.studentReportV2));
router.get("/analytics/dashboard", handle(c.dashboard));

// ---------------------------------------------------------------
// HOLIDAYS / CALENDAR / POLICY
// ---------------------------------------------------------------
router.get("/holidays", handle(c.listHolidays));
router.post("/holidays", handle(c.createHoliday));
router.put("/holidays/:id", handle(c.updateHoliday));
router.delete("/holidays/:id", handle(c.deleteHoliday));
router.get("/calendar", handle(c.calendar));
router.get("/policy", handle(c.getPolicy));
router.put("/policy", handle(c.updatePolicy));

export default router;
