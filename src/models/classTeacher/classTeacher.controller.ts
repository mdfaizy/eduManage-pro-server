import * as intervals from "../academic/intervals.js";
import * as a from "../academic/core.js";
import * as s from "./classTeacher.service.js";
import * as db from "./classTeacher.repository.js";

export const create = a.write("classTeacher", (c, r) => s.create(c, r.body)),
  update = a.write("classTeacher", (c, r) => s.replace(c, a.key(r), r.body)),
  remove = a.write("classTeacher", (c, r) => s.replace(c, a.key(r), {}, true));
export const all = a.read((c, r) =>
    db.rows(c, r.query, r.params.teacherId ? a.param.parse(r.params.teacherId) : undefined),
  ),
  history = a.read((c, r) => intervals.history(c, r.query, false));
