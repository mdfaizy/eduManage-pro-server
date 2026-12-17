import * as a from "../academic/core.js";
import * as s from "./syllabus.service.js";
import * as db from "./syllabus.repository.js";

export const create = a.write("syllabus", (c, r) => s.create(c, r.body)),
  update = a.write("syllabus", (c, r) => s.change(c, a.key(r), "update", r.body));
export const publish = a.write("syllabus", (c, r) => s.change(c, a.key(r), "publish", r.body ?? {})),
  withdraw = a.write("syllabus", (c, r) => s.change(c, a.key(r), "withdraw", r.body ?? {})),
  archive = a.write("syllabus", (c, r) => s.change(c, a.key(r), "archive", r.body ?? {}));
export const all = a.read((c, r) => db.rows(c, r.query)),
  one = a.read(async (c, r) => a.requireRow((await db.rows(c, r.query, a.key(r)))[0]));

export const history = a.read((c, r) => db.rows(c, r.query, a.key(r), true));
export const offer = a.write("syllabus", (c, r) =>
  db.offering(
    c,
    a.z
      .object({
        academicYearId: a.id,
        classId: a.id,
        subjectId: a.id,
        optional: a.z.boolean().optional(),
      })
      .strict()
      .parse(r.body),
  ),
);
export const offerings = a.read(async (c, r) => {
  const { academicYearId, classId, subjectId, ...q } = a.paging
    .extend({
      academicYearId: a.param.optional(),
      classId: a.param.optional(),
      subjectId: a.param.optional(),
    })
    .parse(r.query);
  return c.tx.subjectOffering.findMany({
    where: {
      schoolId: c.schoolId,
      academicYearId: await db.yearId(c, academicYearId),
      classId,
      subjectId,
    },
    orderBy: { id: q.direction },
    ...a.page(q),
  });
});
export const record = a.write("syllabus", (c, r) => s.progress(c, a.key(r), r.body));
export const progress = a.read(async (c, r) => {
  const { recordId, editionId, ...q } = a.paging
    .extend({ recordId: a.param.optional(), editionId: a.param.optional() })
    .parse(r.query);
  return c.tx.syllabusProgress.findMany({
    where: {
      schoolId: c.schoolId,
      recordId,
      editionId,
      edition: {
        syllabusId: a.key(r),
        ...(a.family(c) || a.teacher(c)
          ? { status: "PUBLISHED" as const, year: { isActive: true } }
          : {}),
      },
      record: a.family(c) ? { isCurrent: true, status: "ACTIVE", student: a.student(c) } : undefined,
      teacher: a.teacher(c) ? { ...a.employed(c.schoolId), userId: c.userId } : undefined,
    },
    select: { recordId: true, editionId: true, percent: true, updatedAt: true },
    ...a.page(q),
    orderBy: { id: q.direction },
  });
});
