import * as a from "../people/core.js";
import * as s from "./studentAcademicRecord.service.js";
import * as db from "./studentAcademicRecord.repository.js";

export const all = a.read((c, r) => db.rows(c, r.query)),
  current = a.read(async (c, r) =>
    a.requireRow((await db.rows(c, {}, a.param.parse(r.params.studentId), true))[0]),
  ),
  history = a.read((c, r) => db.rows(c, r.query, a.param.parse(r.params.studentId))),
  candidates = a.read((c, r) => db.rows(c, r.query, undefined, true));
export const subjects = a.read((c, r) => db.offerings(c, a.key(r), r.query));
export const create = a.write("enrollment", (c, r) => s.create(c, r.body)),
  close = a.write("enrollment", (c, r) => s.close(c, a.key(r), r.body)),
  withdraw = a.write("enrollment", (c, r) => s.close(c, a.key(r), r.body, true)),
  transfer = a.write("enrollment", (c, r) => s.transfer(c, a.key(r), r.body));
export const promote = a.write("enrollment", (c, r) => s.promote(c, r.body)),
  batch = a.write("enrollment", (c, r) => s.promote(c, r.body, true)),
  revert = a.write("enrollment", (c, r) => s.revert(c, r.body), 200);

import { exportRows, bulk as batchImport } from "../people/bulk.js";
export const csv = exportRows("enrollment", db.rows);
export const upload = batchImport("enrollment", s.create),
  placements = a.read((c, r) => db.placements(c, a.key(r), r.query));
