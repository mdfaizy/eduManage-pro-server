import * as a from "../people/core.js";
import * as db from "./designation.repository.js";
const input = a.z
  .object({
    name: a.name,
    isActive: a.z.boolean().optional(),
    description: a.name.nullable().optional(),
  })
  .strict();
export async function save(c: a.Ctx, body: unknown, id?: number) {
  const schoolId = c.schoolId;
  if (id) a.conflict((await db.one(c, id)).archivedAt, "Archived designation");
  const row = id
    ? await c.tx.designation.update({
        where: { id, schoolId },
        data: input
          .partial()
          .refine((x) => Object.keys(x).length > 0)
          .parse(body),
      })
    : await c.tx.designation.create({ data: { ...input.parse(body), schoolId } });
  await a.event(c, "Designation", row.id, id ? "update" : "create");
  return row;
}
