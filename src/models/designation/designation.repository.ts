import * as a from "../people/core.js";
export async function one(c: a.Reader, id: number) {
  return a.requireRow(await c.tx.designation.findFirst({ where: { schoolId: c.schoolId, id } }));
}
