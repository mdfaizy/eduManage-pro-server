import * as a from "../academic/core.js";
import * as db from "./timetable.repository.js";

export async function create(c: a.Ctx, body: unknown, bulk = false) {
  const items = bulk ? batch(body) : [db.entry.parse(body)];
  const { academicYearId } = items[0];
  await a.draft(c, academicYearId);
  const rows = await db.validate(c, academicYearId, items, "save");
  if (!bulk) return a.log(c, "Timetable", "create", await c.tx.timetable.create({ data: rows[0] }));
  await c.tx.timetable.createMany({ data: rows });
  const saved = await c.tx.timetable.findMany({
    where: {
      schoolId: c.schoolId,
      academicYearId,
      sectionId: items[0].sectionId,
      periodId: { in: items.map((x) => x.periodId) },
    },
  });
  await c.tx.auditLog.createMany({
    data: saved.map((p) => ({
      schoolId: c.schoolId,
      userId: c.userId,
      entity: "Timetable",
      entityId: p.id,
      action: "academic.create",
      newData: { ...p },
    })),
  });
  return saved;
}
function batch(body: unknown) {
  const { schedule, ...target } = db.target
    .extend({ schedule: a.z.array(db.lesson).min(1).max(100) })
    .parse(body);
  return schedule.map((x) => ({ ...target, ...x }));
}
export async function change(c: a.Ctx, id: number, body: unknown, remove = false) {
  const where = { id, schoolId: c.schoolId };
  const old = a.requireRow(await c.tx.timetable.findFirst({ where }));
  await a.draft(c, old.academicYearId);
  if (remove)
    return a.log(
      c,
      "Timetable",
      "remove",
      { id, removed: true },
      await c.tx.timetable.delete({ where }),
    );
  const patch = db.lesson.partial().parse(body);
  a.invalid(!Object.keys(patch).length);
  const [data] = await db.validate(c, old.academicYearId, [{ ...old, ...patch }], "save", id);
  return a.log(c, "Timetable", "update", await c.tx.timetable.update({ where, data }), old);
}
export async function release(c: a.Ctx, id: number, action: "publish" | "unpublish" | "archive") {
  const { schoolId, tx } = c;
  const year = a.requireRow(await tx.academicYear.findFirst({ where: { schoolId, id } }));
  const state = year.timetableState;
  a.conflict(!state || state === "ARCHIVED", "Reconcile or inspect archived timetable");
  const scope = { schoolId, academicYearId: id };
  const now = new Date();
  const prior = await tx.timetableVersion.findFirst({ where: scope, orderBy: { version: "desc" } });
  if (action === "publish") {
    await a.draft(c, id);
    const rows = await tx.timetable.findMany({ where: scope, orderBy: { id: "asc" } });
    a.invalid(!rows.length, "Empty timetable");
    await db.validate(c, id, rows, "publish");
    await tx.timetableVersion.create({
      data: {
        ...scope,
        version: (prior?.version ?? 0) + 1,
        publishedById: c.userId,
        publishedAt: now,
        snapshot: rows.map(({ createdAt, updatedAt, ...lesson }) => lesson),
      },
    });
  } else {
    if (action === "unpublish") {
      await a.openYear(c, id);
      a.conflict(state !== "PUBLISHED", "No published timetable");
    } else a.conflict(!(await tx.timetable.count({ where: scope })), "Empty timetable");
    if (state === "PUBLISHED") {
      const archived = await tx.timetableVersion.updateMany({
        where: { ...scope, archivedAt: null },
        data: { archivedAt: now },
      });
      a.conflict(archived.count !== 1, "Reconcile publication history");
    }
  }
  const next = action === "publish" ? "PUBLISHED" : action === "archive" ? "ARCHIVED" : "DRAFT";
  await tx.academicYear.update({ where: { schoolId, id }, data: { timetableState: next } });
  return a.log(c, "TimetableYear", action, { id, status: action }, { previous: state });
}
