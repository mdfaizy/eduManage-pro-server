import * as a from "../academic/core.js";

export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
export async function off(c: a.Ctx) {
  const policy = await c.tx.attendancePolicy.findFirst({ where: { schoolId: c.schoolId } });
  return new Set(
    policy?.weeklyOffDays
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  );
}
export function working(offDays: Set<string>, day: { name: string; isActive: boolean }) {
  const n = days.findIndex((d) => d.toLowerCase() === day.name.toLowerCase());
  return day.isActive && n >= 0 && !offDays.has(String(n));
}
