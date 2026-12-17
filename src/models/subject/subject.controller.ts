import * as a from "../academic/core.js";
import * as s from "./subject.service.js";
import * as db from "./subject.repository.js";

export const create = a.write("subject", (c, r) => s.create(c, r.body)),
  update = a.write("subject", (c, r) => s.change(c, a.key(r), r.body));

export const toggle = a.write("subject", (c, r) => s.change(c, a.key(r), {}, "toggle"));
export const one = a.read((c, r) => db.one(c, a.key(r)));
export const all = a.read(async (c, r) => {
  const q = a.search.parse(r.query);

  const filter = a.list(q);
  return c.tx.subject.findMany({
    ...filter,
    where: { ...db.where(c.schoolId), ...filter.where, ...db.visible(c) },
  });
});
