// A scenario is emitted only if the method and template match the live Express registry.
const rows = [];
const v = (k) => "{{" + k + "}}";
const obj = (...names) => Object.fromEntries(names.map((k) => [k, v(k)]));
function add(folder, method, url, body, save, code = method === "POST" ? 201 : 200, check = "") {
  rows.push({ folder, method, url, body, save, code, check });
}
const get = (n, u, check) => add(n, "GET", u, null, null, 200, check);
const post = (n, u, b, k, code, check) => add(n, "POST", u, b, k, code, check);
const patch = (n, u, b = {}, k) => add(n, "PATCH", u, b, k);
const list = (n, ...urls) => urls.forEach((u) => get(n, u));
const crud = (n, u, b, k, listUrl = u) => {
  post(n, u, b, k);
  list(n, listUrl, u + "/" + v(k));
};
get(1, "/");
post(
  2,
  "auth/super-admin/login",
  { email: v("superAdminEmail"), password: v("superAdminPassword") },
  null,
  200,
  "SUPER_ADMIN",
);
get(3, "platform/dashboard");
post(
  4,
  "plans",
  {
    code: "RUN{{runId}}",
    name: "Campus {{runId}}",
    price: "100.00",
    currency: "INR",
    billingCycle: "MONTHLY",
    trialDays: 14,
    features: {},
  },
  "planId",
);
list(4, "plans?isActive=true", "plans/{{planId}}", "plans/{{planId}}/history");
post(
  5,
  "schools/requests",
  { schoolName: "Sample {{runId}}", email: "sample{{runId}}@example.invalid", phone: "9999900000" },
  null,
  202,
);
get(5, "schools/requests?status=PENDING", "requestId");
post(
  6,
  "schools/requests/{{requestId}}/approve",
  {
    adminName: "Demo Admin",
    adminEmail: "onboard{{runId}}@example.invalid",
    adminPermissions: ["school.read", "subscription.read"],
    planId: v("planId"),
    trial: true,
  },
  null,
  200,
  "onboarding",
);
list(7, "schools", "schools/{{onboardedSchoolId}}", "schools/admin-permissions");
list(8, "platform/subscriptions", "subscriptions/{{onboardedSchoolId}}/history");
list(9, "platform/revenue", "platform/transactions", "platform/audit-logs");
patch(7, "schools/{{onboardedSchoolId}}", { city: "Pune" });
patch(7, "schools/{{schoolId}}/activate-user/{{verifiedAdminId}}");
post(9, "permissions", { key: "demo.{{runId}}", description: "Temporary example" }, "demoPermissionId");
add(9, "PUT", "permissions/{{demoPermissionId}}", {
  key: "demo.{{runId}}",
  description: "Updated example",
});
add(
  9,
  "DELETE",
  "permissions/{{demoPermissionId}}",
  null,
  null,
  200,
  "notice:Permission deleted successfully",
);
post(9, "auth/logout", {}, null, 200);
post(
  10,
  "auth/login",
  { email: v("schoolAdminEmail"), password: v("schoolAdminPassword"), schoolCode: v("schoolCode") },
  null,
  200,
  "SCHOOL_ADMIN",
);
get(10, "auth/me");
post(10, "auth/refresh", {}, null, 200);
list(11, "users?page=1&limit=10", "users/{{userId}}", "users/{{userId}}/permissions");
get(12, "roles", "roleId");
get(12, "roles/{{roleId}}");
get(12, "permissions", "permissionId");
get(12, "permissions/{{permissionId}}");
list(13, "schools/me", "subscriptions/current", "subscriptions/history", "subscriptions/transactions");
crud(
  14,
  "academic-year",
  { name: "Session 2034", startDate: "2034-01-01", endDate: "2034-12-20", isActive: true },
  "academicYearId",
);
list(14, "academic-year/active", "academic-year/history");
crud(15, "grades", { name: "Primary" }, "gradeId");
crud(16, "classes", { name: "LKG", maxStudents: 35 }, "classId");
get(16, "classes/active");
crud(17, "sections", { classId: v("classId"), name: "Red", capacity: 20 }, "sectionId");
get(17, "sections/class/{{classId}}");
post(17, "sections", { classId: v("classId"), name: "Blue", capacity: 20 }, "otherSectionId");
crud(18, "subjects", { name: "Geography", code: "GEO" }, "subjectId", "subjects/all");
const place = obj("academicYearId", "classId", "sectionId");
post(
  19,
  "syllabus/offerings",
  { ...obj("academicYearId", "classId", "subjectId"), optional: false },
  "subjectOfferingId",
);
get(19, "syllabus/offerings");
crud(20, "designations", { name: "Assistant" }, "designationId");
for (const [n, u, k, name, mobile, code] of [
  [21, "teachers", "teacherId", "Teacher", "9100000011", "teacherCode"],
  [22, "staff", "staffId", "Support", "9100000012", "employeeCode"],
]) {
  crud(
    n,
    u,
    {
      userId: v(n === 21 ? "teacherUserId" : "staffUserId"),
      [code]: "EMP" + n,
      designationId: v("designationId"),
    },
    k,
  );
  get(23, u + "/" + v(k) + "/history");
}
crud(24, "parents", { name: "Guardian", mobile: "9100000013" }, "parentId");
crud(25, "students", { name: "Learner", studentCode: "C1", parentIds: [v("parentId")] }, "studentId");
const link = "parents/{{parentId}}/students/{{studentId}}";
add(25, "PUT", link, { relationship: "Legal guardian", isPrimary: true });
get(25, link + "/history");
crud(
  26,
  "admissions",
  {
    ...place,
    studentName: "Applicant",
    applicationRef: "APP1",
    email: "applicant@example.invalid",
    draft: true,
  },
  "admissionId",
);
const app = "admissions/{{admissionId}}";
for (const op of ["submit", "review", "waitlist", "review", "verify", "approve"])
  patch(26, app + "/" + op, op === "verify" ? { verified: true } : {});
post(
  26,
  app + "/enroll",
  { studentCode: "A1", admissionNo: "APP1", parentIds: [v("parentId")] },
  null,
  200,
  "enrolled",
);
list(26, app + "/history", "admissions/reports");
const ep = "student-academic-record",
  record = ep + "/{{enrollmentId}}";
post(
  27,
  ep,
  { ...place, studentId: v("studentId"), admissionNo: "ADM1", rollNumber: 2 },
  "enrollmentId",
  201,
  "placement",
);
list(
  27,
  ep + "/records",
  ep + "/current/{{studentId}}",
  ep + "/history/{{studentId}}",
  ep + "/promotion-students",
);
list(28, record + "/placements", record + "/subjects?placementId={{placementId}}");
patch(29, record + "/transfer", {
  reason: "Section change",
  sectionId: v("otherSectionId"),
  expectedPlacementId: v("placementId"),
  effectiveAt: "2034-03-01T00:00:00Z",
});
get(29, record + "/placements?at=2034-02-01T00:00:00Z");
patch(29, record + "/withdraw", { reason: "Moving", effectiveAt: "2034-05-01T00:00:00Z" });
crud(
  30,
  "syllabus",
  { ...obj("subjectId", "classId", "gradeId"), chapters: [{ title: "Introduction", topics: ["Time"] }] },
  "syllabusId",
);
patch(31, "syllabus/{{syllabusId}}/publish");
list(31, "syllabus/{{syllabusId}}/history", "syllabus/all");
post(32, "day/create", { name: "Tuesday", shortName: "Tue", order: 2, maxPeriods: 6 }, "dayId");
get(32, "day");
post(
  33,
  "school-timings",
  { academicYearId: v("academicYearId"), openingTime: "08:00", closingTime: "14:00" },
  "schoolTimingId",
);
get(33, "school-timings?academicYearId={{academicYearId}}");
post(
  34,
  "period",
  { ...obj("dayId", "academicYearId"), periodNumber: 1, startTime: "09:00", endTime: "10:00" },
  "periodId",
);
get(34, "period?academicYearId={{academicYearId}}");
const duty = { ...place, teacherId: v("teacherId") };
post(35, "assign-teacher", duty, "assignmentId");
list(35, "assign-teacher", "assign-teacher/history");
post(36, "teacher-subjects", { ...duty, subjectId: v("subjectId") }, "teacherSubjectId");
list(36, "teacher-subjects", "teacher-subjects/history", "teacher-subjects/teacher/{{teacherId}}");
crud(37, "timetable", { ...duty, ...obj("subjectId", "dayId", "periodId") }, "timetableId");
patch(38, "timetable/year/{{academicYearId}}/publish");
list(38, "timetable/releases", "timetable/history", "timetable/admin-view");
post(
  39,
  "documents",
  {
    studentId: v("studentId"),
    category: "PHOTO",
    originalName: "photo.png",
    contentType: "image/png",
    content:
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  },
  "documentId",
);
get(39, "documents?studentId={{studentId}}");
patch(39, "documents/{{documentId}}/verify", { verified: true });
list(39, "documents/{{documentId}}/download", "documents/usage");
add(39, "DELETE", "documents/{{documentId}}");
for (const [u, b] of Object.entries({
  teachers: { name: "Preview", mobile: "9500000003" },
  staff: { name: "Office", mobile: "9500000002", designationId: v("designationId") },
  parents: { name: "Preview", mobile: "9500000001" },
  students: { name: "Preview", studentCode: "P01" },
  admissions: { ...place, studentName: "Preview", email: "preview@example.invalid" },
})) {
  post(40, u + "/import", { rows: [b], dryRun: true }, null, 200, "preview");
  get(40, u + "/export");
}
post(40, "students", { name: "Preview enrollment" }, "previewStudentId");
post(
  40,
  ep + "/import",
  { rows: [{ ...place, studentId: v("previewStudentId") }], dryRun: true },
  null,
  200,
  "preview",
);
get(40, ep + "/export");
get(41, "academic-dashboard");
get(42, "audit-logs", "audit");
get(42, "audit-logs/{{auditId}}", "auditDetail");
crud(
  43,
  "exams",
  {
    ...place,
    name: "First term",
    examType: "UNIT_TEST",
    startDate: "2034-03-01",
    endDate: "2034-03-03",
  },
  "examId",
);
crud(44, "fee-heads", { name: "Tuition", description: "Term fee" }, "feeHeadId");
crud(
  44,
  "fee-structures",
  {
    name: "Standard",
    ...obj("classId", "academicYearId"),
    dueDay: 5,
    items: [{ feeHeadId: v("feeHeadId"), amount: 100, frequency: "MONTHLY" }],
  },
  "feeStructureId",
);
crud(45, "transport-routes", { name: "North", pickupPoint: "Library", amount: 50 }, "transportRouteId");
crud(46, "scholarships", { name: "Merit", type: "FIXED", amount: 25 }, "scholarshipId");
get(46, "scholarships/dropdown");
crud(
  46,
  "student-scholarships",
  { studentId: v("applicantStudentId"), scholarshipId: v("scholarshipId") },
  "studentScholarshipId",
);
crud(
  47,
  "student-discounts",
  {
    studentId: v("applicantStudentId"),
    feeHeadId: v("feeHeadId"),
    type: "FIXED",
    amount: 10,
    applyType: "ONE_TIME",
  },
  "discountId",
);
get(47, "student-discounts/student/{{applicantStudentId}}");
get(47, "student-discounts/applicable-fee?studentId={{applicantStudentId}}&feeHeadId={{feeHeadId}}");
add(47, "PUT", "student-discounts/bulk", {
  studentId: v("applicantStudentId"),
  discounts: [
    { id: v("discountId"), feeHeadId: v("feeHeadId"), type: "FIXED", applyType: "ONE_TIME", amount: 12 },
  ],
});
const fee = "{{studentFeeId}}";
post(
  48,
  "student-fee/generate",
  {
    studentId: v("applicantStudentId"),
    feeStructureId: v("feeStructureId"),
    month: 3,
    year: 2034,
    dueDate: "2034-03-10",
  },
  "studentFeeId",
);
list(
  48,
  "student-fee",
  "student-fee/student/{{applicantStudentId}}",
  "student-fee/due",
  "late-fee-waivers",
  "late-fee-waivers/student-fee/" + fee,
);
post(
  49,
  "payments",
  { studentId: v("applicantStudentId"), studentFeeId: fee, amount: 10, paymentMethod: "CASH" },
  null,
  201,
  "payment",
);
list(
  49,
  "payments",
  "payments/{{paymentId}}",
  "payments/student/{{applicantStudentId}}",
  "payments/pending",
  "payments/overdue",
  "payments/stats",
  "payments/report",
  "payments/summary",
  "payments/analytics",
);
list(
  50,
  "payment-receipts",
  "payment-receipts/{{receiptId}}",
  "payment-receipts/receipt/{{receiptNo}}",
  "payment-receipts/payment/{{paymentId}}",
  "payment-receipts/student-fee/" + fee,
  "payment-receipts/{{receiptId}}/download",
);
post(50, "payments/{{paymentId}}/refund", { amount: 1, reason: "Adjustment", refundMethod: "CASH" });
get(50, "payments/{{paymentId}}/refunds");
list(
  51,
  "reports",
  "reports/summary",
  "reports/class-wise",
  "reports/fee-head-wise",
  "reports/monthly",
  "reports/students",
  "reports/payments",
  "reports/export/excel",
  "reports/export/csv",
  "reports/export/pdf",
);
const group = "classId={{classId}}&sectionId={{sectionId}}",
  year = "academicYearId={{academicYearId}}";
for (const suffix of [
  "students?" + group,
  "sheet?date=2034-02-07&" + group,
  "daily?attendanceDate=2034-02-07",
  "monthly-report?startDate=2034-02-01&endDate=2034-02-07",
  "student/{{applicantStudentId}}",
  "class-report?classId={{classId}}",
  "stats",
  "reports/header?" + year,
  "reports/daily?date=2034-02-07&" + year,
  "reports/monthly?month=2&year=2034&" + year,
  "reports/half-yearly?" + year,
  "reports/yearly?" + year,
  "reports/student/{{applicantStudentId}}?" + year,
  "analytics/dashboard?" + year,
  "holidays?" + year,
  "calendar?from=2034-02-01&to=2034-02-07",
  "policy",
])
  get(52, "attendance-router/" + suffix);
list(
  42,
  "audit-logs/user/{{userId}}",
  "audit-logs/entity/Student/{{studentId}}",
  "audit-logs/action/student.create",
);
add(14, "PUT", "academic-year/{{academicYearId}}", { name: "Academic term 2034" });
patch(32, "day/{{dayId}}", { maxPeriods: 7 });
patch(33, "school-timings/{{schoolTimingId}}", { openingTime: "08:00", closingTime: "15:00" });
patch(34, "period/{{periodId}}", { endTime: "09:55" });
post(34, "period/bulk", {
  academicYearId: v("academicYearId"),
  periods: [{ dayId: v("dayId"), periodNumber: 2, startTime: "10:00", endTime: "11:00" }],
});
post(
  49,
  "payments",
  { studentId: v("applicantStudentId"), studentFeeId: fee, amount: 5, paymentMethod: "CASH" },
  null,
  201,
  "secondPayment",
);
post(49, "payments/{{reversalId}}/cancel", {}, null, 200, "cancelled");
add(49, "PUT", "payments/{{reversalId}}", { remarks: "Reversed entry" }, null, 200, "cancelledUpdate");
post(
  53,
  "late-fee-waivers",
  { studentFeeId: fee, amount: 1, reason: "No accrued late fee" },
  null,
  400,
  "error:No late fee is available for waiver",
);
post(
  53,
  "payment-receipts",
  { paymentId: v("paymentId"), receiptNo: "EXTRA{{runId}}" },
  null,
  400,
  "error:Receipt already exists for this payment",
);
post(
  50,
  "payments",
  { studentId: v("applicantStudentId"), studentFeeId: fee, amount: 2, paymentMethod: "CASH" },
  null,
  201,
  "retainedPayment",
);
add(53, "DELETE", "payments/{{retainedPaymentId}}", null, null, 400, "protectedPayment");
post(53, "classes", {}, null, 400);
post(53, "designations", { name: "Assistant" }, null, 409);
post(
  53,
  "documents",
  {
    studentId: v("studentId"),
    originalName: "image.png",
    contentType: "image/png",
    content: "AAAA",
    category: "PHOTO",
  },
  null,
  400,
);
post(53, "auth/logout", {}, null, 200);
for (const role of [
  "teacher",
  "staff",
  "parent",
  "student",
  "principal",
  "accountant",
  "receptionist",
]) {
  post(
    54,
    "auth/login",
    { schoolCode: v("schoolCode"), email: v(role + "Email"), password: v(role + "Password") },
    null,
    200,
    role.toUpperCase(),
  );
  get(54, "auth/me", role.toUpperCase() + "_ME");
  if (["principal", "accountant", "receptionist"].includes(role)) get(54, "schools/me", "profile");
  post(54, "auth/logout", {}, null, 200);
}
patch(14, "academic-year/{{academicYearId}}", { name: "Academic 2034" });
add(15, "PUT", "grades/{{gradeId}}", { name: "Junior" });
patch(16, "classes/{{classId}}", { name: "Lower Kindergarten" });
patch(17, "sections/{{sectionId}}", { capacity: 21 });
patch(18, "subjects/{{subjectId}}", { name: "World Geography" });
patch(20, "designations/{{designationId}}", { description: "School personnel" });
patch(21, "teachers/{{teacherId}}", { qualification: "Education" });
patch(22, "staff/{{staffId}}", { employmentType: "Regular" });
for (const u of ["teachers/{{teacherId}}", "staff/{{staffId}}"]) {
  patch(23, u + "/access", { suspended: true });
  patch(23, u + "/access", { suspended: false });
  patch(23, u + "/status", { status: "ON_LEAVE", reason: "Study" });
  patch(23, u + "/status", { status: "ACTIVE" });
}
patch(24, "parents/{{parentId}}", { name: "Guardian One" });
patch(25, "students/{{studentId}}", { name: "Learner One" });
get(25, "students?search=Learner&page=1&limit=5&direction=asc");
add(44, "PUT", "fee-heads/{{feeHeadId}}", { description: "Monthly tuition" });
for (const [n, base, k] of [
  [44, "fee-heads", "feeHeadId"],
  [45, "transport-routes", "transportRouteId"],
  [46, "scholarships", "scholarshipId"],
  [46, "student-scholarships", "studentScholarshipId"],
  [47, "student-discounts", "discountId"],
]) {
  for (let i = 0; i < 2; i++) {
    patch(
      n,
      base + "/toggle/" + v(k),
      [45, 47].includes(n) || base === "student-scholarships" ? { isActive: i === 1 } : {},
    );
    if (["fee-heads", "scholarships", "student-scholarships"].includes(base))
      get(n, base + "/" + v(k), i === 0 ? "off" : "on");
  }
}
crud(15, "grades", { name: "Archive example" }, "spareGradeId");
for (let i = 0; i < 2; i++) patch(15, "grades/{{spareGradeId}}/toggle");
add(15, "DELETE", "grades/{{spareGradeId}}");
post(16, "classes", { name: "Archive example" }, "spareClassId");
add(16, "DELETE", "classes/{{spareClassId}}");
post(17, "sections", { name: "Archive example", classId: v("classId") }, "spareSectionId");
add(17, "DELETE", "sections/{{spareSectionId}}");
post(20, "designations", { name: "Archive example" }, "spareDesignationId");
add(20, "DELETE", "designations/{{spareDesignationId}}");
post(25, "students", { name: "Archive example", studentCode: "TEMP" }, "spareStudentId");
patch(25, "students/{{spareStudentId}}/status", { isActive: false });
patch(25, "students/{{spareStudentId}}/status", { isActive: true });
add(25, "DELETE", "students/{{spareStudentId}}");
patch(25, "students/{{spareStudentId}}/status", { isActive: true });
post(
  26,
  "admissions",
  { ...place, studentName: "Cancelled applicant", email: "cancelled@example.invalid" },
  "cancelId",
);
patch(26, "admissions/{{cancelId}}", { studentName: "Applicant two" });
patch(26, "admissions/{{cancelId}}/cancel", { reason: "Request withdrawn" });
post(
  26,
  "admissions",
  { ...place, studentName: "Review applicant", email: "review@example.invalid" },
  "reviewId",
);
patch(26, "admissions/{{reviewId}}/reject", { reason: "Incomplete" });
for (let i = 0; i < 2; i++) {
  patch(17, "sections/toggle-status/{{otherSectionId}}");
  patch(18, "subjects/{{subjectId}}/toggle");
}
post(27, ep, { ...place, studentId: v("spareStudentId"), admissionNo: "CLOSE1" }, "closeRecordId");
patch(27, ep + "/{{closeRecordId}}/close", { reason: "Completed", effectiveAt: "2034-04-10T00:00:00Z" });
post(
  34,
  "period",
  { ...obj("academicYearId", "dayId"), periodNumber: 3, startTime: "11:00", endTime: "12:00" },
  "unusedPeriodId",
);
add(34, "DELETE", "period/{{unusedPeriodId}}");
add(43, "PUT", "exams/{{examId}}", { name: "First assessment" });
add(43, "DELETE", "exams/{{examId}}");
patch(44, "fee-structures/toggle/{{feeStructureId}}", { isActive: false });
patch(44, "fee-structures/toggle/{{feeStructureId}}", { isActive: true });
post(24, "parents", { name: "Invitation example", mobile: "9100000077" }, "inviteParentId");
post(24, "parents/{{inviteParentId}}/invite", { email: "guardian{{runId}}@example.invalid" }, null, 200);
patch(24, "parents/{{inviteParentId}}/status", { isActive: false });
post(
  43,
  "exams",
  {
    ...place,
    name: "Second term",
    examType: "UNIT_TEST",
    startDate: "2034-04-01",
    endDate: "2034-04-03",
  },
  "secondExamId",
);
post(
  43,
  "exams/subject",
  {
    examId: v("secondExamId"),
    subjectId: v("subjectId"),
    examDate: "2034-04-02T00:00:00Z",
    totalMarks: 100,
    passingMarks: 40,
  },
  "examSubjectId",
  200,
);
post(
  43,
  "exams/marks",
  {
    examSubjectId: v("examSubjectId"),
    studentId: v("applicantStudentId"),
    obtainedMarks: 81,
    remarks: "Term assessment",
  },
  "examMarkId",
  200,
);
add(44, "PUT", "fee-structures/{{feeStructureId}}", {
  name: "Updated standard",
  ...obj("classId", "academicYearId"),
  dueDay: 6,
  items: [{ feeHeadId: v("feeHeadId"), amount: 100, frequency: "MONTHLY" }],
});
add(45, "PUT", "transport-routes/{{transportRouteId}}", {
  name: "North",
  pickupPoint: "Main library",
  amount: 55,
});
add(46, "PUT", "scholarships/{{scholarshipId}}", { name: "Merit award" });
add(46, "PUT", "student-scholarships/{{studentScholarshipId}}", { isActive: true });
add(47, "PUT", "student-discounts/{{discountId}}", { amount: 11 });
for (const [url, message] of [
  ["transport-routes/{{transportRouteId}}", "Route deleted successfully"],
  ["student-scholarships/{{studentScholarshipId}}", "Student scholarship deleted successfully"],
  ["scholarships/{{scholarshipId}}", "Scholarship deleted successfully"],
  ["student-discounts/{{discountId}}", "Student discount deleted successfully."],
  ["fee-structures/{{feeStructureId}}", "Fee structure deactivated successfully"],
  ["fee-heads/{{feeHeadId}}", "Fee head deactivated successfully"],
])
  add(51, "DELETE", url, null, null, 200, "message:" + message);
post(
  21,
  "teachers",
  { userId: v("secondTeacherUserId"), teacherCode: "ALT1", designationId: v("designationId") },
  "secondTeacherId",
);
patch(23, "teachers/{{secondTeacherId}}/status", { status: "TERMINATED", reason: "Term ended" });
patch(23, "teachers/{{secondTeacherId}}/rejoin");
get(23, "teachers/{{secondTeacherId}}/history");
post(
  25,
  "students/enable-login",
  { studentId: v("studentId"), email: "learner{{runId}}@example.invalid" },
  null,
  200,
);
post(
  25,
  "students/link-parent",
  { parentId: v("parentId"), email: "family{{runId}}@example.invalid" },
  null,
  200,
);
post(
  36,
  "teacher-subjects",
  { ...duty, sectionId: v("otherSectionId"), subjectId: v("subjectId") },
  "alternateDutyId",
);
patch(36, "teacher-subjects/{{alternateDutyId}}", { teacherId: v("secondTeacherId") });
add(36, "DELETE", "teacher-subjects/{{alternateDutyId}}");
patch(37, "timetable/{{timetableId}}", { periodId: v("periodId") });
add(37, "DELETE", "timetable/{{timetableId}}");
post(37, "timetable", { ...duty, ...obj("subjectId", "dayId", "periodId") }, "timetableId");
post(12, "roles", { name: "Archive example" }, null, 201, "newRole:unusedRoleId");
add(12, "PUT", "roles/{{unusedRoleId}}", { name: "Unused example" }, null, 200, "renamedRole");
add(12, "DELETE", "roles/{{unusedRoleId}}", null, null, 200, "notice:Role deleted successfully");
post(12, "roles", { name: "Library reader" }, null, 201, "newRole:readerId");
post(12, "roles", { name: "Library helper" }, null, 201, "newRole:helperId");
post(
  12,
  "roles/assign-permissions",
  { roleId: v("readerId"), permissionIds: [v("readPermissionId")] },
  null,
  200,
  "rolePermission",
);
post(
  12,
  "users",
  { roleId: v("helperId"), name: "Library invitation", email: "library{{runId}}@example.invalid" },
  null,
  201,
  "library",
);
patch(12, "users/{{libraryUserId}}", { name: "Library assistant" });
post(
  12,
  "users/assign-role",
  { userId: v("libraryUserId"), roleId: v("readerId") },
  null,
  200,
  "message:Role assigned",
);
for (const op of ["grant", "revoke"])
  post(
    12,
    "users/{{libraryUserId}}/permissions/" + op,
    { permissionId: v("readPermissionId") },
    null,
    200,
    "message:Permission " + (op === "grant" ? "granted" : "revoked"),
  );
patch(12, "users/{{libraryUserId}}/status", { isActive: false });
add(12, "DELETE", "users/{{libraryUserId}}", null, null, 200, "message:User deleted");
add(52, "DELETE", "syllabus/{{syllabusId}}");
post(52, "students", { name: "Next year", studentCode: "NEXT1" }, "nextStudentId");
post(52, ep, { ...place, studentId: v("nextStudentId") }, "nextRecordId");
post(
  52,
  "academic-year",
  { name: "Session 2035", startDate: "2035-01-01", endDate: "2035-12-20", isActive: true },
  "nextYearId",
);
const target = { ...place, academicYearId: v("nextYearId") };
post(52, ep + "/promote", { ...target, studentId: v("applicantStudentId") }, "promotionId");
post(52, ep + "/revert-promotion", { recordId: v("promotionId") }, null, 200, "reverted");
post(
  52,
  ep + "/bulk-promote",
  { ...target, studentIds: [v("nextStudentId")] },
  null,
  201,
  "batchPromotion",
);
// Exercise only the already mounted legacy API, using an unambiguous past placement.
post(
  52,
  "academic-year",
  { name: "History 2024", startDate: "2024-01-01", endDate: "2024-12-20", isActive: true },
  "pastYearId",
);
post(52, "students", { name: "History example", studentCode: "PAST1" }, "pastStudentId");
const past = { ...place, academicYearId: v("pastYearId") };
post(
  52,
  ep,
  { ...past, studentId: v("pastStudentId"), effectiveAt: "2024-01-10T00:00:00Z" },
  "pastEnrollmentId",
);
const legacy = "attendance-router/";
add(52, "PUT", legacy + "policy", { weeklyOffDays: [0], minAttendancePercent: 75 });
const holiday = { academicYearId: v("pastYearId"), title: "School holiday", startDate: "2024-02-12" };
post(52, legacy + "holidays", holiday, "holidayId");
add(52, "PUT", legacy + "holidays/{{holidayId}}", { ...holiday, title: "Staff development" });
add(52, "DELETE", legacy + "holidays/{{holidayId}}");
const historyRecord = { studentId: v("pastStudentId"), status: "PRESENT" };
post(
  52,
  legacy + "mark",
  { ...past, attendanceDate: "2024-02-06", records: [historyRecord] },
  null,
  201,
  "session",
);
get(52, legacy + "sheet?date=2024-02-06&" + group, "sheet");
add(52, "PUT", legacy + "session/{{sessionId}}", { records: [{ ...historyRecord, status: "ABSENT" }] });
add(52, "PUT", legacy + "update", { recordId: v("recordId"), status: "LATE", remarks: "Bus delay" });
for (const action of ["lock", "unlock"])
  add(52, "PUT", legacy + action + "/{{sessionId}}", {}, null, 200, action);
const logout = rows.findIndex((x) => x.folder === 53 && x.url === "auth/logout");
rows.splice(
  logout,
  0,
  { folder: 53, method: "DELETE", url: legacy + "session/{{sessionId}}", code: 400, check: "retained" },
  {
    folder: 53,
    method: "GET",
    url: legacy + "sheet?date=2024-02-06&" + group,
    code: 200,
    check: "persistedSheet",
  },
);
post(
  55,
  "auth/login",
  {
    schoolCode: v("secondSchoolCode"),
    email: v("secondAdminEmail"),
    password: v("secondAdminPassword"),
  },
  null,
  200,
  "SCHOOL_ADMIN",
);
get(55, "auth/me", "SCHOOL_ADMIN_ME");
get(55, "schools/me", "profile");
get(55, "subscriptions/current");
post(55, "auth/logout", {}, null, 200);
export default rows.sort((a, b) => a.folder - b.folder);
