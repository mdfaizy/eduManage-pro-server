import * as a from "./core.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import type { RequestHandler } from "express";
class Preview extends Error {
  constructor(public count: number) {
    super();
  }
}
export function bulk(
  resource: string,
  create: (c: a.Ctx, body: unknown) => Promise<unknown>,
): RequestHandler {
  const handler = a.write(resource, async (c, r) => {
    a.allow(c, resource + ".create");
    const { rows, dryRun } = a.z
      .object({ rows: a.z.array(a.z.unknown()).min(1).max(20), dryRun: a.z.boolean().default(true) })
      .strict()
      .parse(r.body);
    for (const [i, row] of rows.entries()) {
      try {
        await create(c, row);
      } catch (err) {
        if (err instanceof ApiError)
          throw new ApiError(err.status, "Row " + (i + 1) + " " + err.message);
        if (err instanceof a.z.ZodError) throw new ApiError(400, "Invalid row " + (i + 1));
        if (err && typeof err === "object" && "code" in err && err.code === "P2002")
          throw new ApiError(409, "Duplicate row " + (i + 1));
        throw err;
      }
    }
    if (dryRun) throw new Preview(rows.length);
    await a.event(c, resource, c.schoolId, "import", { count: rows.length });
    return { count: rows.length, dryRun };
  });
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (e) {
      if (!(e instanceof Preview)) throw e;
      res.json({ success: true, data: { count: e.count, dryRun: true } });
    }
  };
}
function cell(value: string | number) {
  const raw = String(value).replace(/[\r\n\t]/g, " ");
  return '"' + (/^[\s\uFEFF]*[=+@-]/.test(raw) ? "'" : "") + raw.replace(/"/g, '""') + '"';
}
type Row = {
  id: number;
  name?: string;
  user?: { name: string };
  studentName?: string;
  student?: { name: string };
  admissionNo?: string | null;
  studentCode?: string;
  teacherCode?: string;
  employeeCode?: string;
};
export function exportRows(
  resource: string,
  list: (c: a.Reader, q: unknown) => Promise<Row[]>,
): RequestHandler {
  return async (req, res, next) => {
    let body = "";
    await a.write(
      resource,
      async (c) => {
        a.allow(c, resource + ".read");
        const rows = await list(c, req.query);
        body = [
          "id,code,name",
          ...rows.map((x) =>
            [
              x.id,
              x.studentCode ?? x.employeeCode ?? x.teacherCode ?? x.admissionNo ?? "",
              x.name ?? x.user?.name ?? x.studentName ?? x.student?.name ?? "",
            ]
              .map(cell)
              .join(","),
          ),
        ].join("\r\n");
        await a.event(c, resource, c.schoolId, "export", { count: rows.length });
      },
      200,
      () => {
        res
          .set("Cache-Control", "no-store")
          .attachment(resource + ".csv")
          .type("text/csv")
          .send(body);
      },
    )(req, res, next);
  };
}
