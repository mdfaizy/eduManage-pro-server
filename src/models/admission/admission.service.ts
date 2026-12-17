import { status as accountStatus } from "../people/accounts.js";
import * as a from "../people/core.js";
import * as db from "./admission.repository.js";

import * as enrollment from "../studentAcademicRecord/studentAcademicRecord.service.js";
import * as students from "../student/student.service.js";
import { link } from "../parent/parent.service.js";
const input = a.z
  .object({
    studentName: a.name,
    applicationRef: a.name.max(120).optional(),
    academicYearId: a.id,
    classId: a.id,
    sectionId: a.id.nullable().optional(),
    studentId: a.id.optional(),
    dob: a.dob.optional(),
    gender: a.gender.optional(),
    address: a.name.optional(),
    email: a.email.optional(),
    phoneNumber: a.phone.optional(),
    admissionType: a.z.enum(["NEW", "TRANSFER", "READMISSION"]).optional(),
    previousSchool: a.name.optional(),
    previousBoard: a.name.optional(),
    previousClass: a.name.optional(),
    previousPercentage: a.z.number().min(0).max(100).optional(),
    guardianName: a.name.optional(),
    guardianEmail: a.email.optional(),
    guardianRelation: a.name.optional(),
    guardianPhone: a.phone.optional(),
    fatherName: a.name.optional(),
    fatherPhone: a.phone.optional(),
    fatherEmail: a.email.optional(),
    fatherOccupation: a.name.optional(),
    motherName: a.name.optional(),
    motherPhone: a.phone.optional(),
    motherEmail: a.email.optional(),
    motherOccupation: a.name.optional(),
  })
  .strict();
export async function save(c: a.Ctx, body: unknown, id?: number) {
  const { schoolId, tx } = c;
  const old = id ? await db.one(c, id) : null;
  a.conflict(old && !["PENDING", "DRAFT"].includes(old.status), "Application locked");
  const parsed = id
    ? input.partial().parse(body)
    : input.extend({ draft: a.z.boolean().optional() }).parse(body);
  const draft = "draft" in parsed && parsed.draft;
  const patch = input.partial().strip().parse(parsed);
  a.invalid(!Object.keys(patch).length);
  const data = old ? { ...old, ...patch } : input.strip().parse(body);
  await enrollment.capacity(c, data);
  a.invalid(data.admissionType === "READMISSION" && !data.studentId);
  if (data.studentId) {
    a.allow(c, "student.read");
    await a.feature(c, "student");
    a.requireRow(
      await tx.student.findFirst({
        where: {
          schoolId,
          id: data.studentId,
          isDeleted: false,
          isActive: data.admissionType === "READMISSION" ? false : true,
        },
      }),
    );
  }
  const contacts = [
    data.email,
    data.phoneNumber,
    data.guardianEmail,
    data.guardianPhone,
    data.fatherPhone,
    data.motherPhone,
  ];
  const duplicate = await tx.admission.findFirst({
    where: {
      schoolId,
      academicYearId: data.academicYearId,
      id: id ? { not: id } : undefined,
      status: { notIn: ["REJECTED", "CANCELLED"] },
      OR: [
        ...(data.studentId ? [{ studentId: data.studentId }] : []),
        {
          studentName: data.studentName,
          dob: data.dob ?? null,
          ...(contacts.some(Boolean)
            ? {
                OR: [
                  { email: data.email ?? undefined },
                  { phoneNumber: data.phoneNumber ?? undefined },
                  { guardianEmail: data.guardianEmail ?? undefined },
                  { guardianPhone: data.guardianPhone ?? undefined },
                  { fatherPhone: data.fatherPhone ?? undefined },
                  { motherPhone: data.motherPhone ?? undefined },
                ],
              }
            : { classId: data.classId }),
        },
      ],
    },
  });
  a.conflict(duplicate, "Possible duplicate application");
  const row = id
    ? await tx.admission.update({ where: { id, schoolId }, data: { ...patch, documentsVerified: null } })
    : await tx.admission.create({
        data: { ...input.strip().parse(body), schoolId, status: draft ? "DRAFT" : "PENDING" },
      });
  await record(c, row, id ? "update" : draft ? "draft" : "submit");
  return db.one(c, row.id);
}

import type { AdmissionStatus } from "../../generated/prisma/index.js";
export async function record(
  c: a.Ctx,
  row: { id: number; status: AdmissionStatus; documentsVerified?: boolean | null },
  operation: string,
  reason?: string,
) {
  await c.tx.admissionDecision.create({
    data: {
      schoolId: c.schoolId,
      admissionId: row.id,
      actorId: c.userId,
      operation,
      status: row.status,
      reason,
      verified: row.documentsVerified,
    },
  });
  await a.event(c, "Admission", row.id, operation, { status: row.status });
}
const transitions = {
  submit: ["DRAFT"],
  review: ["PENDING", "WAITLISTED"],
  waitlist: ["UNDER_REVIEW", "PENDING"],
  verify: ["PENDING", "UNDER_REVIEW", "WAITLISTED"],
  approve: ["PENDING", "UNDER_REVIEW"],
  reject: ["PENDING", "UNDER_REVIEW", "WAITLISTED"],
  cancel: ["PENDING", "DRAFT", "APPROVED", "WAITLISTED", "UNDER_REVIEW"],
};
const states: Partial<Record<keyof typeof transitions, AdmissionStatus>> = {
  submit: "PENDING",
  review: "UNDER_REVIEW",
  waitlist: "WAITLISTED",
  approve: "APPROVED",
  reject: "REJECTED",
  cancel: "CANCELLED",
};
export async function decision(
  c: a.Ctx,
  id: number,
  operation: keyof typeof transitions,
  body: unknown,
) {
  const row = await db.one(c, id);
  const { reason, verified } = a.z
    .object({ reason: a.name.optional(), verified: a.z.boolean().optional() })
    .strict()
    .parse(body ?? {});
  a.invalid((operation === "verify") !== (verified !== undefined));
  if (operation === "approve" && ["APPROVED", "ACTIVE"].includes(row.status)) return row;
  a.conflict(!transitions[operation].includes(row.status), "Invalid admission transition");
  if (operation === "approve" || operation === "submit") await enrollment.capacity(c, row);
  else await enrollment.currentYear(c, row.academicYearId);
  a.conflict(operation === "approve" && row.documentsVerified === false, "Document review failed");
  const saved = await c.tx.admission.update({
    where: { schoolId: c.schoolId, id },
    data: {
      status: states[operation] ?? row.status,
      documentsVerified: verified,
      approvedAt: operation === "approve" ? new Date() : undefined,
    },
  });
  await record(c, saved, operation, reason);
  return db.one(c, id);
}
const convert = a.z
  .object({
    studentCode: a.name.optional(),
    rollNumber: a.id.optional(),
    admissionNo: a.name.optional(),
    parentIds: a.z.array(a.id).max(10).default([]),
    invite: a.z.boolean().default(false),
  })
  .strict();
export async function enroll(c: a.Ctx, id: number, body: unknown) {
  const data = convert.parse(body ?? {});
  const { tx, schoolId } = c;
  const row = await db.one(c, id);
  a.allow(c, "enrollment.create");
  await a.feature(c, "enrollment");
  await a.feature(c, "student");
  if (row.status === "ACTIVE")
    return {
      id,
      studentId: row.studentId,
      admissionNo: row.admissionNo,
      rollNumber: row.rollNumber,
      status: row.status,
    };
  a.conflict(row.status !== "APPROVED", "Approval required");
  await enrollment.capacity(c, row);
  let studentId = row.studentId;
  if (!studentId) {
    a.allow(c, "student.create");
    const student = await students.create(c, {
      studentCode: data.studentCode,
      name: row.studentName,
      dob: row.dob?.toISOString().slice(0, 10),
      gender: row.gender ?? undefined,
      address: row.address ?? undefined,
      phoneNumber: row.phoneNumber ?? undefined,
      email: row.email ?? undefined,
    });
    studentId = student.id;
  } else {
    a.allow(c, "student.read");
    a.invalid(data.studentCode);
    if (row.admissionType === "READMISSION") {
      a.allow(c, "student.status");
      const prior = a.requireRow(
        await tx.studentAcademicRecord.findFirst({
          where: { schoolId, studentId },
          include: { academicYear: true },
          orderBy: { academicYear: { startDate: "desc" } },
        }),
      );
      const year = await enrollment.currentYear(c, row.academicYearId);
      a.conflict(
        !["TRANSFERRED", "DROPPED"].includes(prior.status) ||
          !prior.academicYear.endDate ||
          !year.startDate ||
          prior.academicYear.endDate >= year.startDate,
        "Later year required",
      );
      a.conflict(!prior.closedAt || prior.isCurrent, "Withdrawal must be reconciled");
      const student = a.requireRow(
        await tx.student.findFirst({
          where: { id: studentId, schoolId, isDeleted: false, isActive: false },
          select: { userId: true },
        }),
      );
      await tx.student.update({ where: { id: studentId, schoolId }, data: { isActive: true } });
      if (student.userId) await accountStatus(c, student.userId, true);
    }
  }
  for (const parentId of new Set(data.parentIds)) await link(c, parentId, studentId);
  const enrollmentRow = await enrollment.create(c, {
    studentId,
    academicYearId: row.academicYearId,
    classId: row.classId,
    sectionId: row.sectionId,
    rollNumber: data.rollNumber,
    admissionNo: data.admissionNo,
  });
  if (data.invite) await students.login(c, { studentId, email: row.email });
  const saved = await tx.admission.update({
    where: { id, schoolId },
    data: {
      studentId,
      status: "ACTIVE",
      admissionNo: enrollmentRow.admissionNo,
      rollNumber: enrollmentRow.rollNumber,
    },
    select: db.fields,
  });
  await record(c, saved, "enroll");
  return saved;
}
