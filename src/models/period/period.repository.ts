import * as a from "../academic/core.js";

import * as day from "../day/day.repository.js";
import * as time from "../schoolTiming/schoolTiming.repository.js";
export const slot = a.z
  .object({
    dayId: a.id,
    periodNumber: a.id,
    timingType: time.type.default("REGULAR"),
    startTime: time.clock,
    endTime: time.clock,
    isBreak: a.z.boolean().default(false),
    isActive: a.z.boolean().default(true),
  })
  .strict();
type Slot = a.z.infer<typeof slot>;
export function overlaps(
  x: Pick<Slot, "startTime" | "endTime">,
  y: Pick<Slot, "startTime" | "endTime">,
) {
  return x.startTime < y.endTime && y.startTime < x.endTime;
}
export async function validate(c: a.Ctx, academicYearId: number, slots: Slot[], id?: number) {
  const { tx, schoolId } = c;
  await a.draft(c, academicYearId);
  const dayIds = [...new Set(slots.map((p) => p.dayId))];
  const days = await tx.day.findMany({ where: { schoolId, id: { in: dayIds } } });
  const off = await day.off(c),
    windows = await time.windows(c, academicYearId),
    zone = await time.zone(c);
  const others: Slot[] = await tx.period.findMany({
    where: { schoolId, academicYearId, dayId: { in: dayIds }, id: id ? { not: id } : undefined },
  });
  for (const p of slots) {
    const d = a.requireRow(days.find((x) => x.id === p.dayId));
    a.invalid(!day.working(off, d) || p.periodNumber > d.maxPeriods, "Unavailable day or period number");
    a.invalid(
      !time.inside(
        windows.find((w) => w.type === p.timingType),
        p,
        zone,
      ),
      "Check school hours and period range",
    );
    a.conflict(
      others.some(
        (x) =>
          x.dayId === p.dayId &&
          x.timingType === p.timingType &&
          (x.periodNumber === p.periodNumber || (x.isActive && p.isActive && overlaps(p, x))),
      ),
      "Duplicate or overlapping period",
    );
    others.push(p);
  }
}
