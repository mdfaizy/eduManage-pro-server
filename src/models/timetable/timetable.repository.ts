import * as a from "../academic/core.js";

import * as days from "../day/day.repository.js";
import * as time from "../schoolTiming/schoolTiming.repository.js";
import { overlaps } from "../period/period.repository.js";
import type { Prisma } from "../../generated/prisma/index.js";
export const lesson = a.z
  .object({ dayId: a.id, periodId: a.id, teacherId: a.id, subjectId: a.id })
  .strict();
export const target = a.z.object({ academicYearId: a.id, classId: a.id, sectionId: a.id }).strict();
export const entry = target.merge(lesson).strict();
type Row = a.z.infer<typeof entry>;
function assignment(r: Omit<Row, "periodId" | "dayId">) {
  return [r.classId, r.sectionId, r.subjectId, r.teacherId].join("/");
}
export async function validate(
  c: a.Ctx,
  academicYearId: number,
  items: Row[],
  mode: "publish" | "save",
  id?: number,
) {
  const { schoolId, tx } = c;
  const periods = await tx.period.findMany({
    where: {
      schoolId,
      academicYearId,
      id: { in: items.map((i) => i.periodId) },
      isActive: true,
      isBreak: false,
    },
    include: { day: true },
  });
  const byId = new Map(periods.map((x) => [x.id, x]));
  const windows = await time.windows(c, academicYearId),
    zone = await time.zone(c),
    off = await days.off(c);
  const classIds = [...new Set(items.map((x) => x.classId))];
  const offerings = await tx.subjectOffering.findMany({
    where: { schoolId, academicYearId, classId: { in: classIds }, subject: { isActive: true } },
    select: { classId: true, subjectId: true },
  });
  const mapped = new Set(offerings.map((x) => x.classId + "/" + x.subjectId));
  const assignments = await tx.teacherSubject.findMany({
    where: {
      schoolId,
      academicYearId,
      classId: { in: classIds },
      teacher: a.employed(schoolId),
      class: { isActive: true, isDeleted: false },
      section: { isActive: true },
      subject: { isActive: true },
    },
  });
  const authorized = new Set(assignments.map((x) => assignment({ ...x, academicYearId })));
  const rows = items.map((item) => {
    const { classId, sectionId, subjectId, teacherId, dayId, periodId } = item;
    const p = a.requireRow(byId.get(periodId));
    a.invalid(
      dayId !== p.dayId ||
        !days.working(off, p.day) ||
        p.periodNumber > p.day.maxPeriods ||
        !time.inside(
          windows.find((w) => w.type === p.timingType),
          p,
          zone,
        ),
      "Unavailable slot",
    );
    a.invalid(
      !mapped.has(classId + "/" + subjectId) || !authorized.has(assignment(item)),
      "Unassigned lesson",
    );
    const { startTime, endTime } = p;
    if (mode === "publish")
      a.conflict(
        !(
          "startTime" in item &&
          item.startTime === startTime &&
          "endTime" in item &&
          item.endTime === endTime
        ),
        "Reconcile lesson times",
      );
    return {
      classId,
      sectionId,
      subjectId,
      teacherId,
      dayId,
      periodId,
      academicYearId,
      schoolId,
      startTime,
      endTime,
    };
  });
  const others =
    mode === "publish"
      ? []
      : await tx.timetable.findMany({
          where: {
            schoolId,
            academicYearId,
            id: id ? { not: id } : undefined,
            dayId: { in: items.map((x) => x.dayId) },
            OR: [
              { teacherId: { in: items.map((x) => x.teacherId) } },
              { sectionId: { in: items.map((x) => x.sectionId) } },
            ],
          },
        });
  const groups = new Map<string, typeof rows>();
  for (const x of [...others, ...rows]) {
    for (const key of ["T" + x.teacherId, "S" + x.sectionId]) {
      const k = x.dayId + "/" + key;
      const group = groups.get(k) ?? [];
      group.push(x);
      groups.set(k, group);
    }
  }
  for (const group of groups.values()) {
    group.sort((x, y) => x.startTime.localeCompare(y.startTime));
    for (let i = 1; i < group.length; i++)
      a.conflict(overlaps(group[i - 1], group[i]), "Teacher or section conflict");
  }
  return rows;
}
export async function list(c: a.Ctx, query: unknown, mine: boolean, id?: number) {
  const { academicYearId, classId, sectionId, teacherId, dayId, subjectId, ...q } = a.paging
    .extend({
      academicYearId: a.param.optional(),
      classId: a.param.optional(),
      sectionId: a.param.optional(),
      teacherId: a.param.optional(),
      dayId: a.param.optional(),
      subjectId: a.param.optional(),
    })
    .parse(query);
  const { schoolId, tx } = c;
  const where: Prisma.TimetableWhereInput = {
    schoolId,
    id,
    academicYearId,
    classId,
    sectionId,
    teacherId,
    dayId,
    subjectId,
  };
  if (a.family(c) || a.teacher(c) || mine) {
    const year = await tx.academicYear.findFirst({
      where: { schoolId, isActive: true, id: academicYearId },
    });
    if (
      !year ||
      year.timetableState !== "PUBLISHED" ||
      !(await tx.timetableVersion.findFirst({
        where: { schoolId, academicYearId: year.id, archivedAt: null },
        select: { id: true },
      }))
    )
      return [];
    where.academicYearId = year.id;
    if (a.family(c))
      where.section = {
        schoolId,
        isActive: true,
        academicRecords: {
          some: {
            schoolId,
            academicYearId: year.id,
            isCurrent: true,
            status: "ACTIVE",
            student: a.student(c),
          },
        },
      };
    else where.teacher = { ...a.employed(schoolId), userId: c.userId };
  }
  const label = { select: { name: true, id: true } };
  return tx.timetable.findMany({
    where,
    ...a.page(q),
    orderBy: [{ day: { order: q.direction } }, { startTime: q.direction }, { id: q.direction }],
    include: {
      class: label,
      subject: label,
      section: label,
      teacher: { select: { id: true, user: { select: { name: true } } } },
      day: label,
      period: { select: { periodNumber: true, timingType: true } },
    },
  });
}
