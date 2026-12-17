import * as a from "../academic/core.js";
import * as db from "./period.repository.js";

export async function create(c: a.Ctx, body: unknown, bulk = false) {
  const { academicYearId, periods } = bulk
    ? a.z
        .object({ academicYearId: a.id, periods: a.z.array(db.slot).min(1).max(100) })
        .strict()
        .parse(body)
    : single(body);
  await db.validate(c, academicYearId, periods);
  const rows = periods.map((p) => ({ ...p, schoolId: c.schoolId, academicYearId }));
  await c.tx.period.createMany({ data: rows });
  const saved = await c.tx.period.findMany({
    where: {
      schoolId: c.schoolId,
      academicYearId,
      OR: periods.map(({ dayId, timingType, periodNumber }) => ({ dayId, timingType, periodNumber })),
    },
  });
  await c.tx.auditLog.createMany({
    data: saved.map((p) => ({
      schoolId: c.schoolId,
      userId: c.userId,
      entity: "Period",
      entityId: p.id,
      action: "academic.create",
      newData: { ...p },
    })),
  });
  return bulk ? saved : saved[0];
}
function single(body: unknown) {
  const { academicYearId, ...row } = db.slot.extend({ academicYearId: a.id }).parse(body);
  return { academicYearId, periods: [row] };
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const where = { schoolId: c.schoolId, id };
  const old = a.requireRow(await c.tx.period.findFirst({ where }));
  a.conflict(await c.tx.timetable.findFirst({ where: { schoolId: c.schoolId, periodId: id } }));
  const patch = db.slot
    .extend({
      isActive: a.z.boolean(),
      isBreak: a.z.boolean(),
      timingType: db.slot.shape.timingType.removeDefault(),
    })
    .partial()
    .parse(body);
  a.invalid(!Object.keys(patch).length);
  const data = db.slot.strip().parse({ ...old, ...patch });
  await db.validate(c, old.academicYearId, [data], id);
  return a.log(c, "Period", "update", await c.tx.period.update({ where, data }), old);
}
