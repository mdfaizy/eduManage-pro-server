import * as a from "../academic/core.js";

export const clock = a.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const type = a.z.enum(["REGULAR", "WINTER", "RAMADAN", "EXAM"]);
export const hours = a.z.object({ openingTime: clock, closingTime: clock, timezone: a.name });
export async function zone(c: a.Ctx) {
  const { timezone } = a.requireRow(
    await c.tx.school.findFirst({ where: { id: c.schoolId }, select: { timezone: true } }),
  );
  try {
    new Intl.DateTimeFormat("en", { timeZone: timezone });
  } catch {
    a.conflict(true, "Invalid school timezone");
  }
  return timezone;
}
export async function windows(c: a.Ctx, academicYearId?: number) {
  const rows = await c.tx.schoolTiming.findMany({ where: { schoolId: c.schoolId, academicYearId } });
  return rows;
}
export type Window = Awaited<ReturnType<typeof windows>>[number];
export function inside(w: Window | undefined, p: { startTime: string; endTime: string }, zone: string) {
  return (
    w?.timezone === zone &&
    !!w.openingTime &&
    !!w.closingTime &&
    p.startTime >= w.openingTime &&
    p.endTime <= w.closingTime &&
    p.startTime < p.endTime
  );
}
