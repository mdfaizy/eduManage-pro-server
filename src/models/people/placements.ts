import * as a from "./core.js";
type Row = {
  id: number;
  academicYearId: number;
  classId: number;
  sectionId: number | null;
  rollNumber: number;
};
type Year = { startDate: Date | null; endDate: Date | null };
export const effective = a.z.iso
  .datetime({ offset: true })
  .transform((d) => new Date(d))
  .optional();
function instant(year: Year, at?: Date, last?: Date, closing = false) {
  const lo = a.requireRow(year.startDate).getTime(),
    hi = a.requireRow(year.endDate).getTime() + 86400000;
  a.invalid(lo >= hi, "Invalid academic year");
  const time =
    at?.getTime() ??
    Math.max(lo, Math.min(Date.now(), hi - (closing ? 0 : 1)), last ? last.getTime() + 1 : 0);
  a.invalid(
    time < lo || time > hi || (!closing && time === hi) || (last && time <= last.getTime()),
    "Invalid placement date",
  );
  return new Date(time);
}
export async function begin(c: a.Ctx, row: Row, year: Year, at?: Date, reason?: string) {
  const { schoolId, tx } = c,
    { id: recordId, academicYearId, classId, sectionId, rollNumber } = row;
  const startedAt = instant(year, at);
  const scope = { schoolId, academicYearId, classId, sectionId, rollNumber };
  a.conflict(
    await tx.enrollmentPlacement.findFirst({
      where: {
        schoolId,
        AND: [
          { OR: [{ recordId }, scope] },
          { OR: [{ endedAt: null }, { endedAt: { gt: startedAt } }] },
        ],
      },
    }),
    "Conflicting placement or roll",
  );
  return tx.enrollmentPlacement.create({
    data: { ...scope, recordId, startedAt, reason, actorId: c.userId },
  });
}
export async function finish(
  c: a.Ctx,
  row: Row,
  year: Year,
  at?: Date,
  expected?: number,
  closing = true,
) {
  const { schoolId, tx } = c;
  const old = a.requireRow(
    await tx.enrollmentPlacement.findFirst({ where: { schoolId, recordId: row.id, endedAt: null } }),
  );
  a.conflict(
    (expected !== undefined && expected !== old.id) ||
      old.classId !== row.classId ||
      old.sectionId !== row.sectionId ||
      old.rollNumber !== row.rollNumber,
    "Stale placement",
  );
  const endedAt = instant(year, at, old.startedAt, closing);
  await tx.enrollmentPlacement.update({
    where: { schoolId, id: old.id, endedAt: null },
    data: { endedAt, endedById: c.userId },
  });
  return endedAt;
}
