import * as intervals from "../academic/intervals.js";
import * as a from "../academic/core.js";
import * as s from "./teacherSubject.service.js";
import * as db from "./teacherSubject.repository.js";

export const create = a.write("teacherSubject", (c, r) => s.create(c, r.body)),
  update = a.write("teacherSubject", (c, r) => s.replace(c, a.key(r), r.body)),
  remove = a.write("teacherSubject", (c, r) => s.replace(c, a.key(r), {}, true));
export const all = a.read((c, r) =>
    db.rows(c, r.query, r.params.teacherId ? a.param.parse(r.params.teacherId) : undefined),
  ),
  history = a.read((c, r) => intervals.history(c, r.query, true));
