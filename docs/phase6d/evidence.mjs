import fs from "node:fs";
import assert from "node:assert/strict";
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const routes = read("dist/phase6c-routes.json");
const scenarios = read("dist/phase6c-scenario.json");
const nw = read("docs/phase6d/newman.json");
const collection = read("postman/School-ERP-SaaS.postman_collection.json");
const matrix = fs.readFileSync("docs/phase6d/ROLE-MATRIX.md", "utf8");
const inventory = fs.readFileSync("docs/phase6d/ENDPOINTS.md", "utf8");
assert.equal(nw.cases.length, scenarios.length);
assert.equal(nw.failures.length, 0);
const key = (x) => x.method + " " + x.path;
assert.equal(new Set(routes.map(key)).size, routes.length);
const roleMap = new Map();
const pathMap = new Map();
let session;
for (const [i, x] of scenarios.entries()) {
  const result = nw.cases[i];
  assert.equal(result.name, x.method + " " + x.url);
  assert.equal(result.status, x.code);
  if (x.url.endsWith("/login")) session = x.check;
  const actor = session || "NO SESSION";
  if (!roleMap.has(actor)) roleMap.set(actor, { n: 0, paths: new Set() });
  const stats = roleMap.get(actor);
  stats.n++;
  if (x.code >= 200 && x.code < 300) {
    stats.paths.add(key(x));
    if (!pathMap.has(key(x))) pathMap.set(key(x), new Set());
    pathMap.get(key(x)).add(actor);
  }
  if (x.url === "auth/logout") session = null;
}
assert.equal(session, null);
const lines = [
  "# Ordered Newman evidence",
  "",
  "Identities are grouped by the preceding successful login through sign-out. This includes login, health and public calls made in that session. It does not establish that the role is required or that the server checked a specific grant. A dash indicates no positive Newman example. Node regression results are separate. The second school session is counted under SCHOOL_ADMIN.",
  "",
  "| Session | Requests including expected errors | Distinct 2xx routes |",
  "|---|---|---|",
  ...[...roleMap].map(([k, v]) => "| " + k + " | " + v.n + " | " + v.paths.size + " |"),
  "",
  "| Registered route | Declared scope | Successful Newman session labels |",
  "|---|---|---|",
];
for (const r of routes) {
  assert(matrix.includes("| " + key(r) + " |"), key(r));
  assert(inventory.includes("| " + r.method + " | " + r.path + " |"), key(r));
  lines.push(
    "| " +
      key(r) +
      " | " +
      r.scope +
      " | " +
      ([...(pathMap.get(key(r)) || [])].join(", ") || "-") +
      " |",
  );
}
fs.writeFileSync("docs/phase6d/SESSIONS.md", lines.join("\n") + "\n");
console.log(
  routes.length,
  scenarios.length,
  collection.item.length,
  nw.stats.assertions,
  lines.slice(6, 16),
);
