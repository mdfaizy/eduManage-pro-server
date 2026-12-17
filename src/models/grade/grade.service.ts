import * as a from "../academic/core.js";
import * as db from "./grade.repository.js";

import { input } from "./grade.validation.js";
export async function create(c: a.Ctx, body: unknown) {
  const data = input.parse(body);

  return a.log(
    c,
    "Grade",
    "create",
    await c.tx.grade.create({ data: { ...data, schoolId: c.schoolId } }),
  );
}
export async function change(c: a.Ctx, id: number, body: unknown, action = "update") {
  const old = await db.one(c, id);

  const data = input
    .partial()
    .parse(
      action === "archive"
        ? { isActive: false }
        : action === "toggle"
          ? { isActive: !old.isActive }
          : body,
    );
  a.invalid(!Object.keys(data).length);
  if (action === "archive" || (data.name && data.name !== old.name) || data.isActive === false)
    a.conflict(await db.used(c, id));

  return a.log(
    c,
    "Grade",
    action,
    await c.tx.grade.update({
      where: { id, schoolId: c.schoolId },
      data: { ...data, isDeleted: action === "archive" },
    }),
    old,
  );
}
