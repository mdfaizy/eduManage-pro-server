import type { RequestHandler } from "express";
import type { ZodType } from "zod";
export const validate = (schema: ZodType, source: "body" | "params" = "body"): RequestHandler =>
  async (req, res, next) => {
    const parsed = await schema.safeParseAsync(req[source]);
    if (!parsed.success) return res.status(400).json({ success:false, message:parsed.error.issues[0]?.message });
    if (source === "body") req.body = parsed.data;
    next();
  };
