import * as a from "../academic/core.js";
import * as s from "./period.service.js";

import { type as timing } from "../schoolTiming/schoolTiming.repository.js";
export const all = a.read((c, r) => {
  const { academicYearId, dayId, timingType, ...q } = a.paging
    .extend({ academicYearId: a.param, dayId: a.param.optional(), timingType: timing.optional() })
    .parse(r.query);
  return c.tx.period.findMany({
    where: { schoolId: c.schoolId, academicYearId, dayId, timingType },
    orderBy: [{ dayId: "asc" }, { timingType: "asc" }, { periodNumber: q.direction }],
    ...a.page(q),
  });
});
export const create = a.write("period", (c, r) => s.create(c, r.body)),
  bulk = a.write("period", (c, r) => s.create(c, r.body, true)),
  update = a.write("period", (c, r) => s.update(c, a.key(r), r.body)),
  remove = a.write("period", (c, r) => s.update(c, a.key(r), { isActive: false }));
