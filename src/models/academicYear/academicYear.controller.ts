import * as a from "../academic/core.js";
import * as s from "./academicYear.service.js";
import * as db from "./academicYear.repository.js";

const write = (fn: Parameters<typeof a.write>[1]) => a.write("academicYear", fn);
export const create = write((c, r) => s.create(c, r.body)),
  update = write((c, r) => s.update(c, a.key(r), r.body));
export const activate = write((c, r) => s.transition(c, a.key(r), "activate")),
  close = write((c, r) => s.transition(c, a.key(r), "close")),
  archive = write((c, r) => s.transition(c, a.key(r), "archive"));
export const one = a.read((c, r) => db.one(c, a.key(r))),
  all = a.read((c, r) => {
    const filter = a.list(a.search.parse(r.query));
    return c.tx.academicYear.findMany({ ...filter, where: { schoolId: c.schoolId, ...filter.where } });
  }),
  active = a.read((c) =>
    c.tx.academicYear.findFirst({ where: { schoolId: c.schoolId, isActive: true } }),
  ),
  history = a.read((c, r) => a.history(c, "AcademicYear", r));
