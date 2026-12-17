import * as a from "../people/core.js";
import * as s from "./designation.service.js";
import * as db from "./designation.repository.js";
export const create = a.write("designation", (c, r) => s.save(c, r.body)),
  update = a.write("designation", (c, r) => s.save(c, r.body, a.key(r)));
export const one = a.read((c, r) => db.one(c, a.key(r))),
  all = a.read((c, r) => {
    const q = a.directory.parse(r.query);
    return c.tx.designation.findMany({
      where: { schoolId: c.schoolId, name: { contains: q.search } },
      orderBy: { name: q.direction },
      ...a.page(q),
    });
  });

export const archive = a.write("designation", async (c, r) => {
  const id = a.key(r),
    schoolId = c.schoolId;
  const old = await db.one(c, id);
  a.conflict(
    old.archivedAt ||
      (await c.tx.teacher.count({
        where: { schoolId, designationId: id, status: { in: ["ACTIVE", "ON_LEAVE"] } },
      })) ||
      (await c.tx.staff.count({
        where: { schoolId, designationId: id, status: { in: ["ACTIVE", "ON_LEAVE"] } },
      })),
  );
  const row = await c.tx.designation.update({
    where: { id, schoolId },
    data: { isActive: false, archivedAt: new Date() },
  });
  await a.event(c, "Designation", id, "archive");
  return row;
});
