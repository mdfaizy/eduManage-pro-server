import * as a from "../academic/core.js";
import * as db from "./subject.repository.js";

import { input } from "./subject.validation.js";
export async function create(c: a.Ctx, body: unknown) {
  const data = input.parse(body);
  db.marks(data);
  return a.log(
    c,
    "Subject",
    "create",
    await c.tx.subject.create({ data: { ...data, schoolId: c.schoolId } }),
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
  if (
    action === "archive" ||
    (data.name && data.name !== old.name) ||
    data.isActive === false ||
    (data.code && data.code !== old.code)
  )
    a.conflict(await db.used(c, id));
  db.marks({ ...old, ...data });

  return a.log(
    c,
    "Subject",
    action,
    await c.tx.subject.update({ where: { id, schoolId: c.schoolId }, data: data }),
    old,
  );
}
