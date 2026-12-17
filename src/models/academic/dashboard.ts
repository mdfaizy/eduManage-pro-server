import * as a from "./core.js";
import { current, enabled } from "../plan/entitlements.js";
export const dashboard = a.read(async (c, r) => {
  a.empty.parse(r.query);
  const { schoolId, tx } = c;
  const { plan } = await current(schoolId, tx);
  const can = (key: string) => enabled(plan.features, key) && c.permissions.includes(key + ".read");
  const where = { schoolId, isActive: true };
  const year = await tx.academicYear.findFirst({ where });
  return {
    year: can("academicYear") ? year : undefined,
    classes: can("class") ? await tx.class.count({ where: { ...where, isDeleted: false } }) : undefined,
    sections: can("section") ? await tx.section.count({ where }) : undefined,
    subjects: can("subject") ? await tx.subject.count({ where }) : undefined,
    publishedSyllabi: can("syllabus")
      ? await tx.syllabusEdition.count({
          where: { schoolId, status: "PUBLISHED", year: { isActive: true } },
        })
      : undefined,
    lessons:
      can("timetable") && year
        ? await tx.timetable.count({ where: { schoolId, academicYearId: year.id } })
        : undefined,
  };
});
