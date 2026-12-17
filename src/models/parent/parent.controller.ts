import * as a from "../people/core.js";
import * as s from "./parent.service.js";
import * as db from "./parent.repository.js";
import { bulk } from "../people/bulk.js";
export const all = a.read((c, r) => db.list(c, r.query)),
  one = a.read((c, r) => db.one(c, a.key(r)));
export const create = a.write("parent", (c, r) => s.create(c, r.body)),
  update = a.write("parent", (c, r) => s.update(c, a.key(r), r.body)),
  status = a.write("parent", (c, r) => s.status(c, a.key(r), r.body));
export const invite = a.write(
  "parent",
  (c, r) =>
    s.invite(
      c,
      a.key(r),
      a.z
        .object({ email: a.email.optional() })
        .strict()
        .parse(r.body ?? {}).email,
    ),
  200,
);
export const link = a.write(
  "parent",
  (c, r) => s.link(c, a.key(r), a.param.parse(r.params.studentId), r.method === "DELETE", r.body ?? {}),
  200,
);
export const upload = bulk("parent", s.create);

export const history = a.read(async (c, r) => {
  a.allow(c, "student.read");
  await a.feature(c, "student");
  const q = a.paging.parse(r.query);
  return c.tx.guardianChange.findMany({
    where: { schoolId: c.schoolId, parentId: a.key(r), studentId: a.param.parse(r.params.studentId) },
    orderBy: { id: "desc" },
    ...a.page(q),
  });
});
import { exportRows } from "../people/bulk.js";
export const csv = exportRows("parent", db.list);
