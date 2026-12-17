import * as places from "../people/placements.js";
import * as a from "../people/core.js";
import { status as accountStatus } from "../people/accounts.js";

import { randomUUID } from "node:crypto";
export async function currentYear(c: a.Reader, id: number) {
  const year = a.requireRow(await c.tx.academicYear.findFirst({ where: { schoolId: c.schoolId, id } }));
  a.conflict(!year.isActive || year.lifecycle !== "ACTIVE", "Current open year required");
  return year;
}
type Place = { classId: number; sectionId?: number | null; academicYearId: number };
export async function capacity(c: a.Reader, data: Place, except?: number) {
  const year = await currentYear(c, data.academicYearId);
  await checkSeats(c, data, except);
  return year;
}
async function checkSeats(c: a.Reader, data: Place, except?: number) {
  const { classId, sectionId, academicYearId } = data,
    { tx, schoolId } = c;
  const group = a.requireRow(
    await tx.class.findFirst({
      where: { schoolId, id: classId, isActive: true, isDeleted: false, archivedAt: null },
    }),
  );
  const section = sectionId
    ? a.requireRow(
        await tx.section.findFirst({
          where: { schoolId, classId, id: sectionId, isActive: true, archivedAt: null },
        }),
      )
    : null;
  const where = {
    schoolId,
    academicYearId,
    classId,
    isCurrent: true,
    id: except ? { not: except } : undefined,
  };
  if (group.maxStudents !== null)
    a.conflict((await tx.studentAcademicRecord.count({ where })) >= group.maxStudents, "Class full");
  if (section?.capacity != null)
    a.conflict(
      (await tx.studentAcademicRecord.count({ where: { ...where, sectionId } })) >= section.capacity,
      "Section full",
    );
}
const placement = a.z
  .object({ classId: a.id, sectionId: a.id.nullable().optional(), academicYearId: a.id })
  .strict();
const input = placement.extend({
  effectiveAt: places.effective,
  studentId: a.id,
  rollNumber: a.id.optional(),
  admissionNo: a.name.optional(),
});
export async function create(c: a.Ctx, body: unknown, promotedFromId?: number) {
  const row = input.parse(body);
  const { schoolId, tx } = c,
    { studentId, classId, academicYearId } = row,
    sectionId = row.sectionId ?? null;
  await a.feature(c, "student");
  const year = await capacity(c, row);
  a.requireRow(
    await tx.student.findFirst({ where: { id: studentId, schoolId, isActive: true, isDeleted: false } }),
  );
  a.conflict(
    await tx.studentAcademicRecord.findFirst({
      where: { schoolId, studentId, OR: [{ isCurrent: true }, { academicYearId }] },
    }),
    "Existing enrollment",
  );
  const rollNumber =
    row.rollNumber ??
    ((
      // A transfer changes the annual record's section. Include departed rolls
      // so an earlier effective date cannot collide with the prior placement.
      await tx.enrollmentPlacement.aggregate({
        where: { schoolId, academicYearId, classId, sectionId },
        _max: { rollNumber: true },
      })
    )._max.rollNumber ?? 0) + 1;
  const admissionNo = row.admissionNo ?? "ADM-" + randomUUID();
  a.conflict(
    await tx.admission.findFirst({ where: { schoolId, admissionNo } }),
    "Admission number already allocated",
  );
  const saved = await tx.studentAcademicRecord.create({
    data: {
      schoolId,
      classId,
      sectionId,
      studentId,
      academicYearId,
      rollNumber: a.id.parse(rollNumber),
      admissionNo,
      promotedFromId,
    },
  });
  await a.event(c, "Enrollment", saved.id, "create", {
    studentId,
    academicYearId,
    classId,
    sectionId,
    rollNumber,
  });
  const placement = await places.begin(c, saved, year, row.effectiveAt);
  return { ...saved, placementId: placement.id };
}
export async function close(c: a.Ctx, id: number, body: unknown, withdraw = false) {
  const { reason, status, effectiveAt } = a.z
    .object({
      effectiveAt: places.effective,
      reason: a.name,
      status: a.z.enum(["DROPPED", "TRANSFERRED", "COMPLETED"]).optional(),
    })
    .strict()
    .parse(body);
  const next = withdraw ? (status ?? "DROPPED") : "COMPLETED";
  a.invalid(withdraw ? next === "COMPLETED" : status && status !== "COMPLETED");
  const { tx, schoolId } = c;
  const old = a.requireRow(
    await tx.studentAcademicRecord.findFirst({
      where: { schoolId, id, isCurrent: true, status: "ACTIVE" },
    }),
  );
  const year = a.requireRow(
    await tx.academicYear.findFirst({ where: { schoolId, id: old.academicYearId } }),
  );
  a.conflict(year.lifecycle !== "ACTIVE" || !year.isActive, "Locked year");
  const closedAt = await places.finish(c, old, year, effectiveAt);
  const saved = await tx.studentAcademicRecord.update({
    where: { schoolId, id },
    data: { isCurrent: false, status: next, closedAt, closureReason: reason },
  });
  const admission = await tx.admission.findFirst({
    where: {
      schoolId,
      studentId: old.studentId,
      academicYearId: old.academicYearId,
      status: "ACTIVE",
      admissionNo: old.admissionNo,
    },
  });
  if (admission) {
    const status =
      next === "TRANSFERRED" ? "TRANSFERRED" : next === "COMPLETED" ? "COMPLETED" : "CANCELLED";
    await tx.admission.update({ where: { schoolId, id: admission.id }, data: { status } });
    await tx.admissionDecision.create({
      data: {
        schoolId,
        actorId: c.userId,
        admissionId: admission.id,
        status,
        operation: withdraw ? "withdraw" : "close",
        reason,
      },
    });
  }
  if (withdraw) {
    await a.feature(c, "student");
    const student = await tx.student.update({
      where: { schoolId, id: old.studentId },
      data: { isActive: false },
    });
    if (student.userId) await accountStatus(c, student.userId, false);
  }
  await a.event(c, "Enrollment", id, "close", { status: next });
  return saved;
}
export async function transfer(c: a.Ctx, id: number, body: unknown) {
  const d = a.z
    .object({
      classId: a.id.optional(),
      sectionId: a.id.nullable().optional(),
      reason: a.name,
      rollNumber: a.id.optional(),
      expectedPlacementId: a.id.optional(),
      effectiveAt: places.effective,
    })
    .strict()
    .parse(body);
  const { schoolId, tx } = c;
  const row = a.requireRow(
    await tx.studentAcademicRecord.findFirst({
      where: { id, schoolId, isCurrent: true, status: "ACTIVE" },
    }),
  );
  const classId = d.classId ?? row.classId,
    sectionId =
      d.sectionId === undefined ? (classId === row.classId ? row.sectionId : null) : d.sectionId,
    rollNumber = d.rollNumber ?? row.rollNumber;
  a.conflict(
    classId === row.classId && sectionId === row.sectionId && rollNumber === row.rollNumber,
    "Placement unchanged",
  );
  a.conflict(
    !d.expectedPlacementId && (row.sectionId !== null || classId !== row.classId || sectionId === null),
    "Expected placement required",
  );
  const year = await capacity(c, { ...row, classId, sectionId }, id);
  const at = await places.finish(c, row, year, d.effectiveAt, d.expectedPlacementId, false);
  const placement = await places.begin(
    c,
    { ...row, classId, sectionId, rollNumber },
    year,
    at,
    d.reason,
  );
  const saved = await tx.studentAcademicRecord.update({
    where: { schoolId, id },
    data: { classId, sectionId, rollNumber },
  });
  await a.event(c, "Enrollment", id, "transfer", { classId, sectionId, placementId: placement.id });
  return { ...saved, placementId: placement.id };
}
export async function promote(c: a.Ctx, body: unknown, bulk = false) {
  const data = bulk
    ? placement.extend({ studentIds: a.z.array(a.id).min(1).max(50) }).parse(body)
    : input.parse(body);
  const { tx, schoolId } = c;
  const rows = [];
  for (const studentId of "studentIds" in data ? data.studentIds : [data.studentId]) {
    const old = a.requireRow(
      await tx.studentAcademicRecord.findFirst({
        where: { schoolId, studentId, isCurrent: true, status: "ACTIVE" },
        include: { academicYear: true },
      }),
    );
    const year = await currentYear(c, data.academicYearId);
    a.conflict(
      old.academicYear.lifecycle !== "ACTIVE" ||
        !old.academicYear.endDate ||
        !year.startDate ||
        old.academicYear.endDate >= year.startDate,
      "Cannot change previous year",
    );
    await tx.studentAcademicRecord.update({
      where: { schoolId, id: old.id },
      data: {
        isCurrent: false,
        status: "PROMOTED",
        closedAt: await places.finish(c, old, old.academicYear),
      },
    });
    rows.push(
      await create(
        c,
        { studentId, academicYearId: year.id, classId: data.classId, sectionId: data.sectionId },
        old.id,
      ),
    );
  }
  return bulk ? rows : rows[0];
}
export async function revert(c: a.Ctx, body: unknown) {
  const { recordId: id } = a.z.object({ recordId: a.id }).strict().parse(body);
  const { tx, schoolId } = c;
  const row = a.requireRow(
    await tx.studentAcademicRecord.findFirst({
      where: { id, schoolId, isCurrent: true, status: "ACTIVE" },
      include: { _count: true },
    }),
  );
  const year = await currentYear(c, row.academicYearId);
  a.conflict(!row.promotedFromId || row._count.progress, "Cannot revert");
  const previous = a.requireRow(
    await tx.studentAcademicRecord.findFirst({
      where: {
        schoolId,
        id: a.requireRow(row.promotedFromId),
        studentId: row.studentId,
        status: "PROMOTED",
        academicYear: { lifecycle: "ACTIVE" },
      },
    }),
  );
  await checkSeats(c, previous, id);
  await tx.studentAcademicRecord.update({
    where: { schoolId, id },
    data: { status: "REVERTED", isCurrent: false, closedAt: await places.finish(c, row, year) },
  });
  const last = a.requireRow(
    await tx.enrollmentPlacement.findFirst({
      where: { schoolId, recordId: previous.id },
      orderBy: { id: "desc" },
    }),
  );
  a.conflict(
    !previous.closedAt || last.endedAt?.getTime() !== previous.closedAt?.getTime(),
    "Missing promotion boundary",
  );
  await tx.enrollmentPlacement.update({
    where: { schoolId, id: last.id },
    data: { endedAt: null, endedById: null },
  });
  await a.event(c, "Enrollment", id, "revert", { previousId: previous.id });
  return tx.studentAcademicRecord.update({
    where: { schoolId, id: previous.id },
    data: { status: "ACTIVE", isCurrent: true, closedAt: null },
  });
}
