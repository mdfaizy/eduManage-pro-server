import * as a from "../academic/core.js";
import * as s from "./section.service.js";
import * as db from "./section.repository.js";

export const create = a.write("section", (c, r) => s.create(c, r.body)),
  update = a.write("section", (c, r) => s.change(c, a.key(r), r.body));
export const archive = a.write("section", (c, r) => s.change(c, a.key(r), {}, "archive"));
export const toggle = a.write("section", (c, r) => s.change(c, a.key(r), {}, "toggle"));
export const one = a.read((c, r) => db.one(c, a.key(r)));
export const all = a.read(async (c, r) => {
  const q = a.search
    .extend({ sort: a.z.enum(["name", "id", "displayOrder"]).default("name") })
    .extend({ classId: a.param.optional() })
    .parse(r.query);
  const classId = r.params.classId ? a.param.parse(r.params.classId) : q.classId;
  if (classId)
    a.requireRow(await c.tx.class.findFirst({ where: { schoolId: c.schoolId, id: classId } }));

  const filter = a.list({ ...q, sort: q.sort === "displayOrder" ? "id" : q.sort });
  return c.tx.section.findMany({
    ...filter,
    ...(q.sort === "displayOrder"
      ? { orderBy: [{ displayOrder: q.direction }, { id: q.direction }] }
      : {}),
    where: { ...db.where(c.schoolId), ...filter.where, classId },
  });
});
