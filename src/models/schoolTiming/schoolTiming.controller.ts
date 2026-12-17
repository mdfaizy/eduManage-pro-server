import * as a from "../academic/core.js";
import * as s from "./schoolTiming.service.js";
import * as db from "./schoolTiming.repository.js";

export const all = a.read((c, r) =>
  db.windows(c, a.z.object({ academicYearId: a.param }).strict().parse(r.query).academicYearId),
);
export const create = a.write("schoolTiming", (c, r) => s.create(c, r.body)),
  update = a.write("schoolTiming", (c, r) => s.update(c, a.key(r), r.body));
