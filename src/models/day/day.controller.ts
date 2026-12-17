import * as a from "../academic/core.js";
import * as s from "./day.service.js";
import * as db from "./day.repository.js";

export const all = a.read(async (c, r) => {
  const q = a.paging.parse(r.query),
    off = await db.off(c);
  return (
    await c.tx.day.findMany({
      where: { schoolId: c.schoolId },
      orderBy: { order: q.direction },
      ...a.page(q),
    })
  ).map((d) => ({ ...d, working: db.working(off, d) }));
});
export const create = a.write("day", (c, r) => s.save(c, r.body)),
  update = a.write("day", (c, r) => s.save(c, r.body, a.key(r)));
