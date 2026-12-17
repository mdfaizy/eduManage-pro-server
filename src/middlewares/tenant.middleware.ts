import { current, enabled } from "../models/plan/entitlements.js";
import type { RequestHandler } from "express";
import { scope } from "../config/scope.js";
import prisma from "../config/prisma.js";
import { schoolActor } from "./permission.middleware.js";
import { ApiError } from "./error.middleware.js";

export const resources: Record<string, string> = {
  "school-timings": "schoolTiming",
  "academic-dashboard": "academicDashboard",
  grades: "grade",
  classes: "class",
  documents: "document",
  teachers: "teacher",
  staff: "staff",
  parents: "parent",
  designations: "designation",
  sections: "section",
  subjects: "subject",
  syllabus: "syllabus",
  "assign-teacher": "classTeacher",
  "teacher-subjects": "teacherSubject",
  "academic-year": "academicYear",
  day: "day",
  period: "period",
  students: "student",
  admissions: "admission",
  timetable: "timetable",
  "student-academic-record": "enrollment",
  "attendance-router": "attendance",
  exams: "exam",
  "fee-structures": "feeStructure",
  "fee-heads": "feeHead",
  "student-fee": "fees",
  "transport-routes": "transport",
  "student-scholarships": "studentScholarship",
  scholarships: "scholarship",
  "student-discounts": "discount",
  payments: "fees",
  reports: "report",
  "late-fee-waivers": "waiver",
  "payment-receipts": "receipt",
  "audit-logs": "audit",
};
const deny = () => new ApiError(403, "Permission denied");
function checkInput(value: unknown, id: number, depth = 0) {
  if (!value || typeof value !== "object") return;
  if (depth > 20) throw deny();
  for (const [key, field] of Object.entries(value)) {
    if (key === "schoolId" && String(field) !== String(id)) throw deny();
    if (
      [
        "create",
        "update",
        "delete",
        "connect",
        "connectOrCreate",
        "disconnect",
        "upsert",
        "createMany",
        "updateMany",
        "deleteMany",
        "set",
        "school",
        "roles",
        "userPermissions",
        "password",
        "tokenHash",
      ].includes(key)
    )
      throw deny();
    checkInput(field, id, depth + 1);
  }
}
export const tenantGuard: RequestHandler = async (req, res, next) => {
  const a = schoolActor(res);
  if (
    req.query.limit !== undefined &&
    (!/^\d{1,3}$/.test(String(req.query.limit)) ||
      Number(req.query.limit) < 1 ||
      Number(req.query.limit) > 500)
  )
    throw new ApiError(400, "Invalid page size");
  checkInput(req.body, a.schoolId);
  checkInput(req.query, a.schoolId);
  const [, prefix, part, action, transition] = req.path.toLowerCase().split("/");
  const resource = resources[prefix];
  if (!resource) throw deny();
  const read = req.method === "GET" || req.method === "HEAD";
  let verb = read
    ? "read"
    : req.method === "DELETE"
      ? "delete"
      : req.method === "POST"
        ? "create"
        : "update";
  if (
    resource === "attendance" &&
    !read &&
    ["mark", "update", "session"].includes(part) &&
    req.method !== "DELETE"
  )
    verb = "mark";
  if (prefix === "payments" && !read) verb = action === "refund" ? "refund" : !part ? "collect" : verb;
  if (prefix === "reports" && part === "export") verb = "export";

  if (["teacher", "staff", "parent", "student", "enrollment", "admission"].includes(resource)) {
    if (part === "import" || part === "export") verb = part;
    else if (
      !read &&
      [
        "status",
        "invite",
        "approve",
        "reject",
        "cancel",
        "submit",
        "review",
        "verify",
        "waitlist",
        "rejoin",
        "enroll",
      ].includes(action)
    )
      verb = action;
    if (!read && action === "access") verb = "status";
    if (resource === "parent" && action === "students") verb = "linkStudent";
    if (resource === "student" && ["enable-login", "link-parent"].includes(part)) verb = "invite";
  }
  if (resource === "document") {
    if (part === "usage") verb = "usage";
    else if (req.method === "POST") verb = "upload";
    else if (action === "verify" && !read) verb = "verify";
  }
  if (resource === "enrollment" && !read) {
    if (["close", "transfer"].includes(action)) verb = action;
    if (action === "withdraw" && !a.permissions.includes("student.withdraw")) throw deny();
    if (action === "withdraw") verb = "close";
    if (part === "promote" || part === "bulk-promote") verb = "promote";
    if (part === "revert-promotion") verb = "revert";
  }
  if (!read && resource === "academicYear" && ["toggle", "close"].includes(action))
    verb = action === "toggle" ? "activate" : "close";
  if (!read && resource === "syllabus" && ["publish", "withdraw"].includes(action)) verb = "publish";
  if (!read && resource === "timetable" && part === "year")
    verb = transition === "archive" ? "archive" : "publish";
  if (resource === "syllabus" && action === "progress" && !read) verb = "progress";
  if (!a.permissions.includes(resource + "." + verb)) throw deny();
  const restricted = a.roles.some((r) => r === "STUDENT" || r === "PARENT");
  const teacher = a.roles.includes("TEACHER");
  if (restricted || teacher) {
    const scopedRead =
      read &&
      ((resource === "student" && !restricted && teacher && (!part || /^\d+$/.test(part))) ||
        (resource === "enrollment" &&
          (["current", "history"].includes(part) ||
            (!restricted && part === "records") ||
            (restricted && ["subjects", "placements"].includes(action)))) ||
        (resource === "syllabus" && part !== "offerings" && action !== "history") ||
        resource === "subject" ||
        (resource === "timetable" && (!part || part === "my-timetable" || /^\d+$/.test(part))) ||
        (!restricted && ["classTeacher", "teacherSubject"].includes(resource) && part !== "history"));
    if (
      scopedRead ||
      (!restricted &&
        teacher &&
        resource === "syllabus" &&
        req.method === "PATCH" &&
        /^\d+$/.test(part) &&
        (!action || action === "progress"))
    ) {
      /* The academic repository applies the actor predicate inside its read transaction. */
    } else if (prefix === "students" && read && /^\d+$/.test(part)) {
      const student = await prisma.student.findFirst({
        where: {
          id: Number(part),
          schoolId: a.schoolId,
          isDeleted: false,
          OR: [
            ...(a.roles.includes("STUDENT") ? [{ userId: a.id }] : []),
            ...(a.roles.includes("PARENT")
              ? [
                  {
                    parents: {
                      some: {
                        isActive: true,
                        authorized: true,
                        parent: { userId: a.id, schoolId: a.schoolId },
                      },
                    },
                  },
                ]
              : []),
          ],
        },
        select: { id: true },
      });
      if (!student) throw deny();
    } else if (teacher && !restricted && prefix === "classes" && read && /^\d+$/.test(part)) {
      const assignment = await prisma.classTeacher.findFirst({
        where: {
          schoolId: a.schoolId,
          classId: Number(part),
          teacher: { userId: a.id, status: "ACTIVE", deletedAt: null },
          OR: [{ academicYearId: null }, { yearRecord: { isActive: true } }],
        },
      });
      if (
        !assignment &&
        !(await prisma.teacherSubject.findFirst({
          where: {
            schoolId: a.schoolId,
            classId: Number(part),
            teacher: { userId: a.id, status: "ACTIVE", deletedAt: null },
            yearRecord: { isActive: true },
          },
        }))
      )
        throw deny();
    } else if (
      restricted ||
      !(resource === "attendance" || (prefix === "timetable" && part === "my-timetable" && read))
    )
      throw deny();
  }
  const { plan } = await current(a.schoolId);
  if (!enabled(plan.features, resource)) throw new ApiError(403, "Feature unavailable");
  scope.run(a.schoolId, next);
};
