import * as a from "../academic/core.js";
import * as db from "./schoolTiming.repository.js";

const range = db.hours.omit({ timezone: true }).strict();
export async function create(c: a.Ctx, body: unknown) {
  const { academicYearId, type, openingTime, closingTime } = range
    .extend({ academicYearId: a.id, type: db.type.default("REGULAR") })
    .parse(body);
  const year = await a.draft(c, academicYearId);
  a.invalid(openingTime >= closingTime);
  const timezone = await db.zone(c);
  a.conflict(
    await c.tx.schoolTiming.findFirst({ where: { schoolId: c.schoolId, academicYearId, type } }),
    "Duplicate timing",
  );
  const row = await c.tx.schoolTiming.create({
    data: {
      schoolId: c.schoolId,
      academicYearId,
      type,
      academicYear: year.name,
      openingTime,
      closingTime,
      timezone,
    },
  });
  return a.log(c, "SchoolTiming", "create", { ...row, openingTime, closingTime, timezone });
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const data = range.parse(body);
  a.invalid(data.openingTime >= data.closingTime);
  const { schoolId, tx } = c;
  const row = a.requireRow(await tx.schoolTiming.findFirst({ where: { schoolId, id } }));
  const academicYearId = a.requireRow(row.academicYearId);
  await a.draft(c, academicYearId);
  a.conflict(
    await tx.period.findFirst({
      where: {
        schoolId,
        academicYearId,
        timingType: row.type,
        OR: [{ startTime: { lt: data.openingTime } }, { endTime: { gt: data.closingTime } }],
      },
    }),
    "Period outside new hours",
  );
  return a.log(
    c,
    "SchoolTiming",
    "update",
    await tx.schoolTiming.update({
      where: { id, schoolId },
      data: { ...data, timezone: await db.zone(c) },
    }),
    row,
  );
}
