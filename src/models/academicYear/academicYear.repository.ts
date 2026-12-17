import { ApiError } from "../../middlewares/error.middleware.js";
import * as a from "../academic/core.js";

export async function range(c: a.Ctx, startDate: Date | null, endDate: Date | null, id?: number) {
  if (!startDate || !endDate || startDate >= endDate) throw new ApiError(400, "Invalid year dates");
  a.conflict(
    await c.tx.academicYear.findFirst({
      where: {
        schoolId: c.schoolId,
        id: id ? { not: id } : undefined,
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    }),
    "Overlapping academic year",
  );
}
export async function one(c: a.Ctx, id: number) {
  const row = a.requireRow(await c.tx.academicYear.findFirst({ where: { schoolId: c.schoolId, id } }));
  return row;
}
