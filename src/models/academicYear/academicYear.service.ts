import * as a from "../academic/core.js";
import * as db from "./academicYear.repository.js";

const date = a.z.iso.date().transform((d) => new Date(d));
const year = a.z.object({ name: a.name, startDate: date, endDate: date }).strict();
export async function create(c: a.Ctx, body: unknown) {
  const { isActive, ...data } = year.extend({ isActive: a.z.boolean().optional() }).parse(body);
  if (isActive) a.allow(c, "academicYear.activate");
  await db.range(c, data.startDate, data.endDate);
  const row = await a.log(
    c,
    "AcademicYear",
    "create",
    await c.tx.academicYear.create({
      data: {
        ...data,
        schoolId: c.schoolId,
        isActive: false,
        lifecycle: "DRAFT",
        timetableState: "DRAFT",
        changedById: c.userId,
      },
    }),
  );
  return isActive ? transition(c, row.id, "activate") : row;
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const data = year.partial().parse(body);
  a.invalid(!Object.keys(data).length);
  const old = await a.openYear(c, id);
  const where = { id, schoolId: c.schoolId };
  const ref = a.requireRow(await c.tx.academicYear.findFirst({ where, select: { _count: true } }));
  a.conflict(a.occupied(ref._count));
  await db.range(c, data.startDate ?? old.startDate, data.endDate ?? old.endDate, id);
  return a.log(c, "AcademicYear", "update", await c.tx.academicYear.update({ where, data }), old);
}
export async function transition(c: a.Ctx, id: number, action: "activate" | "close" | "archive") {
  const { tx, schoolId } = c;
  const old = await db.one(c, id);
  if (action === "archive") a.conflict(old.lifecycle !== "CLOSED", "Close year before archiving");
  else await a.openYear(c, id, true);
  if (action === "activate") {
    await db.range(c, old.startDate, old.endDate, id);
    const previous = await tx.academicYear.findMany({
      where: { schoolId, isActive: true, id: { not: id } },
    });
    await tx.academicYear.updateMany({
      where: { schoolId, isActive: true, id: { not: id } },
      data: { isActive: false, changedById: c.userId },
    });
    for (const row of previous)
      await a.log(c, "AcademicYear", "deactivate", { ...row, isActive: false }, row);
  }
  return a.log(
    c,
    "AcademicYear",
    action,
    await tx.academicYear.update({
      where: { schoolId, id },
      data: {
        isActive: action === "activate",
        changedById: c.userId,
        ...(action === "activate"
          ? { lifecycle: "ACTIVE" as const, activatedAt: new Date() }
          : action === "close"
            ? { lifecycle: "CLOSED" as const, closedAt: new Date() }
            : { lifecycle: "ARCHIVED" as const, archivedAt: new Date() }),
      },
    }),
    old,
  );
}
