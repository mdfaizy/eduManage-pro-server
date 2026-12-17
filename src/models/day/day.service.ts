import * as a from "../academic/core.js";
import * as db from "./day.repository.js";

const input = a.z
  .object({
    name: a.name
      .transform((x) => x.slice(0, 1).toUpperCase() + x.slice(1).toLowerCase())
      .pipe(a.z.enum(db.days)),
    shortName: a.name.max(12),
    order: a.z.number().int().min(0).max(7),
    maxPeriods: a.id.max(100),
    isActive: a.z.boolean().optional(),
    isHalfDay: a.z.boolean().optional(),
  })
  .strict();
export async function save(c: a.Ctx, body: unknown, id?: number) {
  const { schoolId, tx } = c;
  const old = id ? a.requireRow(await tx.day.findFirst({ where: { schoolId, id } })) : undefined;
  const data = input.parse(
    old ? { ...input.parse({ ...select(old) }), ...input.partial().parse(body) } : body,
  );
  if (data.isActive !== false)
    a.invalid(!db.working(await db.off(c), { name: data.name, isActive: true }), "Weekly holiday");
  a.conflict(
    await tx.day.findFirst({ where: { schoolId, order: data.order, id: id ? { not: id } : undefined } }),
    "Duplicate order",
  );
  if (id && old)
    a.conflict(
      await tx.period.findFirst({
        where: {
          schoolId,
          dayId: id,
          ...(old.name !== data.name || data.isActive === false
            ? {}
            : { periodNumber: { gt: data.maxPeriods } }),
        },
      }),
    );
  const row = id
    ? await tx.day.update({ where: { schoolId, id }, data })
    : await tx.day.create({ data: { schoolId, ...data } });
  return a.log(c, "Day", id ? "update" : "create", row, old);
}
function select({
  name,
  shortName,
  order,
  maxPeriods,
  isActive,
  isHalfDay,
}: import("../../generated/prisma/index.js").Day) {
  return { name, shortName, order, maxPeriods, isActive, isHalfDay };
}
