import * as a from "../academic/core.js";

export const where = (schoolId: number, id?: number) => ({ schoolId, id, isDeleted: false });
export async function one(c: a.Ctx, id: number) {
  return a.requireRow(await c.tx.class.findFirst({ where: where(c.schoolId, id) }));
}
export async function used(c: a.Ctx, id: number) {
  const record = a.requireRow(
    await c.tx.class.findFirst({ where: where(c.schoolId, id), select: { _count: true } }),
  );
  return a.occupied(record._count);
}
