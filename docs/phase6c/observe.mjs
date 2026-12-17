// Opt-in metadata only for local synthetic integration tests.
import express from "express";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const dir = path.dirname(process.env.PHASE6B_DIR);
assert.equal(path.dirname(dir), path.resolve("dist"));
assert.match(path.basename(dir), /^phase6b-[a-zA-Z0-9]+$/);
function shape(x, d = 0) {
  if (x == null) return null;
  if (Array.isArray(x)) return x.length ? [shape(x[0], d + 1)] : [];
  if (typeof x !== "object" || d > 4) return typeof x;
  return Object.fromEntries(
    Object.keys(x)
      .filter((k) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(k))
      .map((k) => [k, shape(x[k], d + 1)]),
  );
}
const send = express.response.send;
express.response.send = function (body) {
  const r = this.req;
  if (r.route && r.baseUrl.startsWith("/api")) {
    let response = Buffer.isBuffer(body) ? "binary" : "text";
    if (typeof body === "string" && body.startsWith("{")) response = shape(JSON.parse(body));
    const item = {
      method: r.method,
      path: (r.baseUrl + r.route.path).replace(/\/$/, ""),
      status: this.statusCode,
      body: shape(r.body),
      query: Object.keys(r.query),
      response,
    };
    fs.appendFileSync(
      "dist/phase6c-observed-" + path.basename(dir) + "-" + process.pid + ".jsonl",
      JSON.stringify(item) + "\n",
    );
  }
  return send.call(this, body);
};
