import * as a from "../people/core.js";
import * as db from "./document.repository.js";
import * as disk from "./storage.js";
export async function upload(c: a.Ctx, body: unknown) {
  const { content, originalName, category, contentType, ...owner } = a.z
    .object({
      studentId: a.id.optional(),
      teacherId: a.id.optional(),
      staffId: a.id.optional(),
      parentId: a.id.optional(),
      admissionId: a.id.optional(),
      content: a.z.string().min(1).max(87384),
      originalName: a.z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,90}\.png$/i),
      category: a.name,
      contentType: a.z.literal("image/png"),
    })
    .strict()
    .parse(body);
  await db.authorize(c, owner, category);
  const file = await disk.store(c, disk.png(content));
  const row = await c.tx.privateDocument.create({
    data: {
      schoolId: c.schoolId,
      ...owner,
      category,
      contentType,
      originalName,
      ...file,
      actorId: c.userId,
    },
    select: db.fields,
  });
  await a.event(c, "Document", row.id, "upload", { sizeBytes: file.sizeBytes });
  return row;
}
export async function review(c: a.Ctx, id: number, body: unknown) {
  const { verified } = a.z.object({ verified: a.z.boolean() }).strict().parse(body);
  await disk.load(c, await db.one(c, id));
  const row = await c.tx.privateDocument.update({
    where: { schoolId: c.schoolId, id },
    data: { verified, verifiedAt: new Date(), verifiedById: c.userId },
    select: db.fields,
  });
  await a.event(c, "Document", id, "verify", { verified });
  return row;
}
export async function remove(c: a.Ctx, id: number) {
  const row = await db.one(c, id);
  await disk.retire(c, row.storageKey);
  await c.tx.privateDocument.update({
    where: { schoolId: c.schoolId, id },
    data: { deletedAt: new Date() },
  });
  await a.event(c, "Document", id, "delete");
  return { id };
}
