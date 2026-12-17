import * as a from "../academic/core.js";
import * as db from "./syllabus.repository.js";

import { marks } from "../subject/subject.repository.js";
const topic = a.z.union([a.name, a.z.object({ title: a.name }).strict()]);
const chapter = a.z.union([
  a.name,
  a.z.object({ title: a.name, topics: a.z.array(topic).max(100).optional() }).strict(),
]);
const content = a.z
  .object({
    description: a.named.shape.description,
    type: a.z.enum(["CORE", "EXTRA", "THEORY", "PRACTICAL", "BOTH"]).optional(),
    maxMarks: a.id.nullable().optional(),
    passMarks: a.id.or(a.z.literal(0)).nullable().optional(),
    chapters: a.z.array(chapter).max(200),
  })
  .strict();
const annual = a.z.object({ academicYearId: a.id.optional() }).strict();
export async function create(c: a.Ctx, body: unknown) {
  const {
    subjectId,
    gradeId,
    classId,
    academicYearId: requested,
    ...values
  } = content
    .extend({
      subjectId: a.id,
      gradeId: a.id.optional(),
      classId: a.id.optional(),
      academicYearId: a.id.optional(),
      chapters: content.shape.chapters.default([]),
    })
    .parse(body);
  const academicYearId = await db.yearId(c, requested);
  await a.openYear(c, academicYearId);
  const { schoolId, tx } = c;
  const target = { schoolId, classId: classId ?? null, gradeId: gradeId ?? null, subjectId };
  await db.target(c, target);
  marks(values);
  if (classId) await db.offering(c, { academicYearId, classId, subjectId }, true);
  const existing = await tx.syllabus.findFirst({ where: target });
  a.conflict(existing?.isDeleted, "Archived target requires review");
  const base =
    existing ?? (await tx.syllabus.create({ data: { ...target, ...values, isActive: false } }));
  const last = await tx.syllabusEdition.findFirst({
    where: { schoolId, syllabusId: base.id, academicYearId },
    orderBy: { version: "desc" },
  });
  a.conflict(last && last.status !== "ARCHIVED", "Duplicate syllabus");
  const edition = await tx.syllabusEdition.create({
    data: {
      schoolId,
      academicYearId,
      syllabusId: base.id,
      ...values,
      version: (last?.version ?? 0) + 1,
    },
  });
  return a.log(c, "Syllabus", "create", {
    ...base,
    ...edition,
    id: base.id,
    editionId: edition.id,
    isActive: false,
  });
}
export async function change(c: a.Ctx, id: number, action: string, body: unknown = {}) {
  const { schoolId, tx } = c;
  const input =
    action === "update" ? content.partial().merge(annual).strict().parse(body) : annual.parse(body);
  const { academicYearId: requested, ...data } = input;
  const academicYearId = await db.yearId(c, requested);
  await a.openYear(c, academicYearId);
  const target = a.requireRow(
    await tx.syllabus.findFirst({
      where: { schoolId, id, isDeleted: false, ...(await db.visibility(c, academicYearId)) },
    }),
  );
  const scope = { schoolId, academicYearId, syllabusId: id };
  const old = a.requireRow(
    await tx.syllabusEdition.findFirst({ where: { ...scope, status: { not: "ARCHIVED" } } }),
  );
  const where = { schoolId, id: old.id };
  const now = new Date();
  if (action === "update") {
    a.invalid(!Object.keys(data).length);
    a.conflict(old.status !== "DRAFT", "Withdraw before editing");
    marks({ ...old, ...data });
  } else if (action === "publish") {
    a.conflict(old.status !== "DRAFT", "Already published");
    await db.target(c, target);
    a.invalid(!Array.isArray(old.chapters) || !old.chapters.length, "Chapters required");
  } else if (action === "withdraw") a.conflict(old.status !== "PUBLISHED", "No publication");
  const edition = await tx.syllabusEdition.update({
    where,
    data:
      action === "update"
        ? data
        : action === "publish"
          ? { status: "PUBLISHED", publishedAt: now, publishedById: c.userId }
          : { status: "ARCHIVED", archivedAt: now },
  });
  if (action === "withdraw") {
    const { description, type, maxMarks, passMarks } = old;
    await tx.syllabusEdition.create({
      data: {
        ...scope,
        description,
        type,
        maxMarks,
        passMarks,
        version: old.version + 1,
        chapters: content.shape.chapters.parse(old.chapters),
      },
    });
  }
  return a.log(
    c,
    "Syllabus",
    action,
    { ...target, ...edition, id, editionId: edition.id, isActive: edition.status === "PUBLISHED" },
    old,
  );
}
export async function progress(c: a.Ctx, id: number, body: unknown) {
  const { recordId, percent, editionId } = a.z
    .object({ recordId: a.id, editionId: a.id, percent: a.z.number().int().min(0).max(100) })
    .strict()
    .parse(body);
  const { tx, schoolId } = c;
  const edition = a.requireRow(
    await tx.syllabusEdition.findFirst({
      where: { id: editionId, schoolId, syllabusId: id, status: "PUBLISHED", year: { isActive: true } },
      include: { syllabus: true },
    }),
  );
  const { academicYearId } = edition,
    { classId, subjectId } = edition.syllabus;
  const record = a.requireRow(
    await tx.studentAcademicRecord.findFirst({
      where: {
        schoolId,
        id: recordId,
        academicYearId,
        classId: a.requireRow(classId),
        isCurrent: true,
        status: "ACTIVE",
        student: { isDeleted: false },
      },
    }),
  );
  const { teacherId } = a.requireRow(
    await tx.teacherSubject.findFirst({
      where: {
        schoolId,
        academicYearId,
        classId: record.classId,
        sectionId: a.requireRow(record.sectionId),
        subjectId,
        teacher: { ...a.employed(schoolId), userId: c.userId },
      },
    }),
  );
  const old = await tx.syllabusProgress.findFirst({ where: { schoolId, editionId, recordId } });
  const row = await tx.syllabusProgress.upsert({
    where: { editionId_recordId: { editionId, recordId } },
    create: { schoolId, editionId, academicYearId, teacherId, recordId, percent },
    update: { teacherId, percent },
  });
  return a.log(c, "SyllabusProgress", "record", row, old ?? undefined);
}
