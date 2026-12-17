import * as a from "../people/core.js";
import * as s from "./student.service.js";
import * as db from "./student.repository.js";
import { bulk, exportRows } from "../people/bulk.js";
import { invite } from "../parent/parent.service.js";
export const create = a.write("student", (c, r) => s.create(c, r.body)),
  update = a.write("student", (c, r) => s.update(c, a.key(r), r.body)),
  status = a.write("student", (c, r) => s.status(c, a.key(r), r.body)),
  archive = a.write("student", (c, r) => s.status(c, a.key(r), {}, true));
export const login = a.write("student", (c, r) => s.login(c, r.body), 200);
export const parent = a.write(
  "student",
  (c, r) => {
    a.allow(c, "parent.invite");
    const { parentId, email } = a.z.object({ parentId: a.id, email: a.email }).strict().parse(r.body);
    return invite(c, parentId, email);
  },
  200,
);
export const all = a.read((c, r) => db.list(c, r.query)),
  one = a.read((c, r) => db.one(c, a.key(r)));
export const upload = bulk("student", s.create),
  download = exportRows("student", db.list);
