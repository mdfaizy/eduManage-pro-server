import * as a from "../people/core.js";
import * as s from "./admission.service.js";
import * as db from "./admission.repository.js";
import { bulk } from "../people/bulk.js";
export const all = a.read((c, r) => db.list(c, r.query)),
  one = a.read((c, r) => db.one(c, a.key(r)));
export const reports = a.read((c, r) => {
  const q = a.z.object({ academicYearId: a.param.optional() }).strict().parse(r.query);
  return c.tx.admission.groupBy({ by: ["status"], where: { schoolId: c.schoolId, ...q }, _count: true });
});
export const create = a.write("admission", (c, r) => s.save(c, r.body)),
  update = a.write("admission", (c, r) => s.save(c, r.body, a.key(r)));
export const approve = a.write("admission", (c, r) => s.decision(c, a.key(r), "approve", r.body)),
  reject = a.write("admission", (c, r) => s.decision(c, a.key(r), "reject", r.body)),
  cancel = a.write("admission", (c, r) => s.decision(c, a.key(r), "cancel", r.body));
export const enroll = a.write("admission", (c, r) => s.enroll(c, a.key(r), r.body), 200);
export const upload = bulk("admission", s.save);
export const submit = a.write("admission", (c, r) => s.decision(c, a.key(r), "submit", r.body));
export const review = a.write("admission", (c, r) => s.decision(c, a.key(r), "review", r.body));
export const waitlist = a.write("admission", (c, r) => s.decision(c, a.key(r), "waitlist", r.body));
export const verify = a.write("admission", (c, r) => s.decision(c, a.key(r), "verify", r.body));
export const history = a.read((c, r) => {
  const q = a.paging.parse(r.query);
  return c.tx.admissionDecision.findMany({
    where: { schoolId: c.schoolId, admissionId: a.key(r) },
    orderBy: { id: "desc" },
    ...a.page(q),
  });
});
import { exportRows } from "../people/bulk.js";
export const csv = exportRows("admission", db.list);
