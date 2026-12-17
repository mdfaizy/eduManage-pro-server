import * as a from "../people/core.js";
import * as s from "./document.service.js";
import * as db from "./document.repository.js";
import type { RequestHandler } from "express";
import * as disk from "./storage.js";
export const list = a.read((c, r) => db.list(c, r.query)),
  upload = a.write("document", (c, r) => s.upload(c, r.body)),
  usage = a.write("document", (c) => disk.usage(c)),
  verify = a.write("document", (c, r) => s.review(c, a.key(r), r.body)),
  remove = a.write("document", (c, r) => s.remove(c, a.key(r)));
export const download: RequestHandler = async (req, res, next) => {
  let bytes: Buffer | undefined;
  await a.write(
    "document",
    async (c, r) => {
      a.z.object({}).strict().parse(r.query);
      const row = await db.one(c, a.key(r));
      bytes = await disk.load(c, row);
      await a.event(c, "Document", row.id, "download");
    },
    200,
    () => {
      res
        .set({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" })
        .attachment("document.png")
        .type("image/png")
        .send(bytes);
    },
  )(req, res, next);
};
