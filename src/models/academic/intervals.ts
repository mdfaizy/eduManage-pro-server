import * as a from "./core.js";
type Slot = {
  id: number;
  academicYearId: number | null;
  teacherId: number;
  classId: number;
  sectionId: number;
  subjectId?: number;
};
export async function start(c: a.Ctx, slot: Slot, startedAt = new Date()) {
  const { id: slotId, classId, sectionId, subjectId, teacherId } = slot;
  await c.tx.assignmentInterval.create({
    data: {
      schoolId: c.schoolId,
      academicYearId: a.requireRow(slot.academicYearId),
      slotId,
      classId,
      sectionId,
      teacherId,
      subjectId,
      startedAt,
    },
  });
  return slot;
}
export async function finish(c: a.Ctx, slot: Slot) {
  const endedAt = new Date();
  const result = await c.tx.assignmentInterval.updateMany({
    where: {
      schoolId: c.schoolId,
      academicYearId: a.requireRow(slot.academicYearId),
      slotId: slot.id,
      classId: slot.classId,
      sectionId: slot.sectionId,
      subjectId: slot.subjectId ?? null,
      teacherId: slot.teacherId,
      endedAt: null,
    },
    data: { endedAt },
  });
  a.conflict(result.count !== 1, "Reconcile assignment history first");
  return endedAt;
}
export async function history(c: a.Ctx, query: unknown, subject: boolean) {
  const { entityId, academicYearId, ...q } = a.paging
    .extend({ entityId: a.param.optional(), academicYearId: a.param.optional() })
    .parse(query);
  const rows = await c.tx.assignmentInterval.findMany({
    where: {
      schoolId: c.schoolId,
      academicYearId,
      slotId: entityId,
      subjectId: subject ? { not: null } : null,
    },
    orderBy: { id: "desc" },
    ...a.page(q),
  });
  const previous = await c.tx.assignmentInterval.findMany({
    where: {
      schoolId: c.schoolId,
      slotId: { in: rows.map((x) => x.slotId) },
      subjectId: subject ? { not: null } : null,
      endedAt: { in: rows.map((x) => x.startedAt) },
    },
  });
  return rows.map((x) => ({
    ...x,
    active: x.endedAt === null,
    oldData: previous.find(
      (p) => p.slotId === x.slotId && p.endedAt?.getTime() === x.startedAt.getTime() && p.id < x.id,
    ),
  }));
}
