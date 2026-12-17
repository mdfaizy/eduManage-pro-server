import * as employment from "../people/employment.js";
import * as a from "../people/core.js";
import * as s from "./teacher.service.js";
import * as db from "./teacher.repository.js";
import { bulk, exportRows } from "../people/bulk.js";
export const create = a.write("teacher", (c, r) => s.create(c, r.body)),
  update = a.write("teacher", (c, r) => s.update(c, a.key(r), r.body)),
  status = a.write("teacher", (c, r) => s.status(c, a.key(r), r.body)),
  invite = a.write("teacher", (c, r) => s.invite(c, a.key(r), r.body), 200);
export const all = a.read((c, r) => db.list(c, r.query)),
  one = a.read((c, r) => db.one(c, a.key(r)));
export const upload = bulk("teacher", s.create),
  download = exportRows("teacher", db.list);

export const history = a.read((c, r) => employment.history(c, "teacher", a.key(r), r.query));
export const access = a.write("teacher", async (c, r) =>
  employment.suspend(c, await db.one(c, a.key(r)), r.body),
);
export const rejoin = a.write("teacher", (c, r) => s.rejoin(c, a.key(r), r.body));
