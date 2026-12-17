import * as a from "../academic/core.js";
import * as s from "./class.service.js";
import * as db from "./class.repository.js";

export const create = a.write("class", (c, r) => s.create(c, r.body)),
  update = a.write("class", (c, r) => s.change(c, a.key(r), r.body));
export const archive = a.write("class", (c, r) => s.change(c, a.key(r), {}, "archive"));

export const one = a.read((c, r) => db.one(c, a.key(r)), true);
export const all = a.read(async (c, r) => {
  const q = a.search
    .extend({ sort: a.z.enum(["name", "id", "displayOrder"]).default("name") })
    .parse(r.query);

  if (r.path.startsWith("/active")) q.active = true;
  const filter = a.list({ ...q, sort: q.sort === "displayOrder" ? "id" : q.sort });
  return c.tx.class.findMany({
    ...filter,
    ...(q.sort === "displayOrder"
      ? { orderBy: [{ displayOrder: q.direction }, { id: q.direction }] }
      : {}),
    where: { ...db.where(c.schoolId), ...filter.where },
  });
}, true);
