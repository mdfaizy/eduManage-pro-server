import documents from "../models/document/document.routes.js"
import staffRoutes from "../models/staff/staff.routes.js";
import parentRoutes from "../models/parent/parent.routes.js";
import designationRoutes from "../models/designation/designation.routes.js";
import {dashboard} from "../models/academic/dashboard.js";
import timings from "../models/schoolTiming/schoolTiming.routes.js";
import platform from "../models/school/platform.routes.js";
import schools from "../models/school/school.routes.js";
import plans from "../models/plan/plan.route.js";
import subscriptions from "../models/subscription/subscription.route.js";
import {authMiddleware} from "../middlewares/auth.js";
import {tenantGuard} from "../middlewares/tenant.middleware.js";
import express from "express";

import authRoutes from "../models/auth/auth.routes.js";
import roleRoutes from "../models/role/role.routes.js";
import permissionRoutes from "../models/permission/permission.routes.js";
import userRoutes from "../models/user/user.rotes.js";
import gradeRoute from '../models/grade/grade.routes.js'
// import masterSubject from "../models/masterSubject/masterSubject.routes.js"
import classRoutes from "../models/class/class.routes.js";
import sectionRoutes from "../models/section/section.routes.js"; 
import subjectRoutes from "../models/subject/subject.routes.js";
import assignTeacherToClassRoutes from "../models/classTeacher/classTeacher.routes.js";
import teacherSubjectRoutes from "../models/teacherSubject/teacherSubject.routes.js";
import teachersRoute from "../models/teacher/teacher.routes.js"
import studentRoutes from "../models/student/student.routes.js";
import syllabusRoutes from "../models/syllabus/syllabus.routes.js"
import timetableRoutes from "../models/timetable/timetable.routes.js";
import academicYearRoutes from "../models/academicYear/academicYear.route.js"
import dayRoutes from "../models/day/day.routes.js"
import periodRoutes from "../models/period/period.routes.js"
import admissionRoutes from "../models/admission/admission.routes.js";
import studentAcademicRecordRoutes from '../models/studentAcademicRecord/studentAcademicRecord.routes.js'
import studentAttendanceRouter from '../models/studentAttendance/studentAttendance.routes.js'
import exameRouter from "../models/exam/exam.routes.js"

import feeHeadRoutes
from "../models/feeHead/feeHead.routes.js";
import feeStructureRoutes
from "../models/feeStructure/feeStructure.routes.js";
import studentFeeRoutes
from "../models/studentFee/studentFee.routes.js";
import transportRouteRoutes
from "../models/transportRoute/transportRoute.routes.js";
import studentScholarshipRoutes from "../models/studentScholarship/studentScholarship.routes.js";
import scholarshipRoutes
from "../models/scholarship/scholarship.routes.js";
import studentDiscountRoutes
from "../models/studentDiscount/studentDiscount.routes.js";
import paymentRoutes from "../models/payment/payment.routes.js";
import reportRoutes from "../models/report/report.routes.js";
import lateFeeWaiverRoutes  from "../models/lateFeeWaiver/lateFeeWaiver.routes.js";
import paymentReceiptRoutes
  from "../models/paymentReceipt/paymentReceipt.routes.js";
import auditLogs from "../models/auditLog/auditLog.routes.js"
const router = express.Router();

router.use("/auth", authRoutes);
router.use("/roles", roleRoutes);
router.use("/permissions", permissionRoutes);
router.use("/users", userRoutes);
router.use("/platform",platform);
router.use("/schools",schools);
router.use("/plans",plans);
router.use("/subscriptions",subscriptions);
router.use(authMiddleware,tenantGuard);router.use("/documents",documents);
router.use("/designations",designationRoutes);
router.use("/staff",staffRoutes);
router.use("/parents",parentRoutes);
router.get("/academic-dashboard",dashboard);
router.use("/school-timings",timings);
router.use('/grades',gradeRoute)
// router.use("/master-subject",masterSubject);
router.use("/classes", classRoutes);
router.use("/teachers", teachersRoute);
router.use("/sections", sectionRoutes);
router.use("/subjects", subjectRoutes);
router.use('/syllabus',syllabusRoutes);
router.use("/assign-teacher", assignTeacherToClassRoutes);
router.use("/teacher-subjects", teacherSubjectRoutes);
// router.use("/api/day", dayRoutes);

router.use("/academic-year", academicYearRoutes);
router.use("/day", dayRoutes);
router.use("/period", periodRoutes);

router.use("/students", studentRoutes);
router.use("/admissions", admissionRoutes);
router.use("/timetable", timetableRoutes);
router.use("/student-academic-record",studentAcademicRecordRoutes);
router.use("/attendance-router",studentAttendanceRouter)
router.use("/exams",exameRouter)
router.use("/fee-structures",feeStructureRoutes);
router.use("/fee-heads",feeHeadRoutes);
router.use("/student-fee",studentFeeRoutes);
router.use("/transport-routes", transportRouteRoutes);
router.use("/student-scholarships", studentScholarshipRoutes);
router.use("/scholarships", scholarshipRoutes);
router.use("/student-discounts",
  studentDiscountRoutes
);
router.use("/payments", paymentRoutes);
router.use("/reports", reportRoutes);
router.use(
  "/late-fee-waivers",
  lateFeeWaiverRoutes
);

router.use(
  "/payment-receipts",
  paymentReceiptRoutes
);

router.use("/audit-logs",auditLogs);
export default router;
