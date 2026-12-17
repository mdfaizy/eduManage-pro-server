import * as a from "../academic/core.js";
import * as s from "./timetable.service.js";
import * as db from "./timetable.repository.js";

export const all = a.read((c, r) => db.list(c, r.query, false)),
  mine = a.read((c, r) => db.list(c, r.query, true)),
  one = a.read(async (c, r) => a.requireRow((await db.list(c, {}, false, a.key(r)))[0]));
export const create = a.write("timetable", (c, r) => s.create(c, r.body)),
  bulk = a.write("timetable", (c, r) => s.create(c, r.body, true));
export const update = a.write("timetable", (c, r) => s.change(c, a.key(r), r.body)),
  remove = a.write("timetable", (c, r) => s.change(c, a.key(r), {}, true));
export const publish = a.write("timetable", (c, r) => s.release(c, a.key(r), "publish")),
  unpublish = a.write("timetable", (c, r) => s.release(c, a.key(r), "unpublish")),
  archive = a.write("timetable", (c, r) => s.release(c, a.key(r), "archive"));
export const history = a.read((c, r) => a.history(c, "Timetable", r)),
  releases = a.read((c, r) => {
    const { entityId, academicYearId, ...q } = a.paging
      .extend({ entityId: a.param.optional(), academicYearId: a.param.optional() })
      .parse(r.query);
    return c.tx.timetableVersion.findMany({
      where: { schoolId: c.schoolId, academicYearId: academicYearId ?? entityId },
      ...a.page(q),
      orderBy: { id: "desc" },
    });
  });
