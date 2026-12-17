import * as a from "../academic/core.js";
import * as s from "./grade.service.js";
import * as db from "./grade.repository.js";

export const create = a.write("grade", (c, r) => s.create(c, r.body)),
  update = a.write("grade", (c, r) => s.change(c, a.key(r), r.body));
export const archive = a.write("grade", (c, r) => s.change(c, a.key(r), {}, "archive"));
export const toggle = a.write("grade", (c, r) => s.change(c, a.key(r), {}, "toggle"));
export const one = a.read((c, r) => db.one(c, a.key(r)));
export const all = a.read(async (c, r) => {
  const q = a.search.parse(r.query);

  const filter = a.list(q);
  return c.tx.grade.findMany({ ...filter, where: { ...db.where(c.schoolId), ...filter.where } });
});
