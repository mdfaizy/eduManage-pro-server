import * as a from "../people/core.js";
export const user = { select: { id: true, name: true, isActive: true } };
export async function one(c: a.Reader, id: number) {
  return a.requireRow(
    await c.tx.parent.findFirst({
      where: { id, schoolId: c.schoolId },
      include: {
        user,
        students: {
          where: { schoolId: c.schoolId, isActive: true },
          select: {
            studentId: true,
            relationship: true,
            isEmergency: true,
            isPrimary: true,
            authorized: true,
          },
        },
      },
    }),
  );
}
export async function list(c: a.Reader, query: unknown) {
  const q = a.directory.parse(query);
  return c.tx.parent.findMany({
    where: { schoolId: c.schoolId, user: { name: { contains: q.search }, isDeleted: false } },
    select: { id: true, user },
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
