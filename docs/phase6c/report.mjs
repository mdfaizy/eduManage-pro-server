import { inputs } from "./fields.mjs";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const read = (f) => fs.readFileSync(f, "utf8");
const json = (f) => JSON.parse(read(f));
const save = (f, s) => fs.writeFileSync(f, s + "\n");
const routes = json("dist/phase6c-routes.json"),
  requests = json("dist/phase6c-scenario.json");
const nw = json("docs/phase6e/newman.json");
assert.equal(nw.cases.length, requests.length);
assert.deepEqual(
  nw.cases.map((x) => x.name),
  requests.map((x) => x.method + " " + x.url),
);
assert.equal(nw.failures.length, 0, "Review failing Newman cases before publishing successful coverage");
assert.equal(nw.stats.requests.pending, 0);
assert.equal(nw.stats.assertions.pending, 0);
const files = fs
  .readdirSync("dist")
  .filter((x) => /^phase6c-observed-phase6b-\w+-\d+.jsonl$/.test(x))
  .sort((a, b) => fs.statSync("dist/" + b).mtimeMs - fs.statSync("dist/" + a).mtimeMs);
assert(files.length > 0);
const observations = files
  .filter((x) => x.startsWith(files[0].replace(/\d+.jsonl$/, "")))
  .flatMap((f) =>
    read("dist/" + f)
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line)),
  );
const fmt = (x) => JSON.stringify(x)?.replaceAll("|", "/").replaceAll("\n", " ") ?? "-";
const key = (x) => x.method + " " + x.path;
const matches = (a, b) => key(a) === key(b);
const unique = (xs) => [...new Set(xs)];
const count = (xs) => unique(xs.map(key)).length;
const failures = nw.failures.map((f) => f.name);
const executed = requests.filter(
  (x, i) => nw.cases[i]?.status === x.code && !failures.includes(nw.cases[i].name),
);
const success = observations.filter((x) => x.status < 300);
const ok = [...success, ...executed.filter((x) => x.code < 300)];
const table = (heads, rows) =>
  [
    "| " + heads.join(" | ") + " |",
    "|" + heads.map(() => "---").join("|") + "|",
    ...rows.map((cols) => "| " + cols.join(" | ") + " |"),
  ].join("\n");
const rows = [],
  matrix = [],
  details = [];
for (const r of routes) {
  const traces = observations.filter((x) => matches(x, r)),
    good = traces.filter((x) => x.status < 300);
  const examples = requests.filter((x) => matches(x, r));
  const valid = examples.filter((x) => x.code < 300);
  const status = ok.some((x) => matches(x, r))
    ? "PASS"
    : traces.length || examples.length
      ? "PARTIAL"
      : "BLOCKED";
  const params = r.path.match(/:\w+/g)?.join(", ") || "-";
  const query = unique([
    ...good.flatMap((x) => x.query),
    ...valid.flatMap((x) => [...new URLSearchParams(x.url.split("?")[1] || "").keys()]),
  ]);
  const staticInput = inputs[key(r).replace(" /api/", " ")];
  const body = unique([
    ...good.flatMap((x) => Object.keys(x.body || {})),
    ...valid.flatMap((x) => Object.keys(x.body || {})),
  ]);
  const codes = unique([...good.map((x) => x.status), ...valid.map((x) => x.code)]);
  const errors = unique([
    ...traces.filter((x) => x.status >= 400).map((x) => x.status),
    ...examples.filter((x) => x.code >= 400).map((x) => x.code),
  ]);
  const desc = good[0]?.response;
  const i = requests.findIndex((x) => x.code < 300 && matches(x, r));
  const structure =
    nw.cases[i]?.fields ??
    (typeof desc === "object" && desc
      ? Object.keys(desc).join(", ")
      : desc || (valid.length ? "Postman assertion" : "?"));
  const source = "[" + r.group + "](../../" + r.file + ")";
  rows.push([
    source,
    r.method,
    r.path,
    params,
    query.join(", ") || (good.length || valid.length ? "-" : "?"),
    body.join(", ") ||
      (staticInput
        ? "Source: " + staticInput
        : ["GET", "DELETE"].includes(r.method) || good.length || valid.length
          ? "-"
          : "?"),
    codes.join("/") || "?",
    structure,
    errors.join("/") || "-",
    status,
  ]);
  const signed = r.scope === "Signed in",
    school = r.scope === "School";
  const specifics =
    school &&
    [
      "students",
      "timetable",
      "student-academic-record",
      "syllabus",
      "subjects",
      "assign-teacher",
      "teacher-subjects",
      "attendance-router",
    ].includes(r.group);
  const attendanceAdmin =
    r.group === "attendance-router" &&
    r.method !== "GET" &&
    (r.method === "DELETE" || /\/(lock|unlock|holidays|policy)(\/|$)/.test(r.path));
  matrix.push([
    key(r),
    r.scope,
    r.key,
    r.feature,
    r.scope === "SUPER_ADMIN" || signed ? "Grant" : "-",
    ...[
      "School admin",
      "Principal",
      "Teacher",
      "Staff",
      "Parent",
      "Student",
      "Accountant",
      "Receptionist",
    ].map((role) =>
      signed
        ? "Grant"
        : !school
          ? "-"
          : attendanceAdmin && role !== "School admin"
            ? "Admin only"
            : ["Teacher", "Parent", "Student"].includes(role)
              ? specifics
                ? "Scoped"
                : "Restricted"
              : "Grant",
    ),
  ]);
  details.push({
    ...r,
    params,
    query,
    staticInput,
    examples: valid.map((x) => ({ url: x.url, body: x.body, expected: x.code })),
    negativeExamples: examples
      .filter((x) => x.code >= 400)
      .map((x) => ({
        url: x.url,
        body: x.body,
        expected: x.code,
      })),
    observed: unique(
      traces.map((t) => fmt({ status: t.status, body: t.body, query: t.query, response: t.response })),
    ).map((x) => JSON.parse(x)),
    status,
  });
}
save("docs/phase6e/contracts.json", JSON.stringify(details, null, 2));
save(
  "docs/phase6e/ENDPOINTS.md",
  "# Mounted HTTP contracts\n\nExpress registration order. Each route links to its source module. See [role requirements](ROLE-MATRIX.md) and [typed examples and observed shapes](contracts.json). PASS means at least one successful example. PARTIAL means only limited or unsuccessful evidence. BLOCKED means no successful contract example was established. A question mark means unconfirmed. A dash means absent in the observed example or inapplicable. Body keys marked Source come from code inspection only. Other input keys are observed examples. These are not exhaustive DTOs. Error codes include business and validation outcomes. POST and PATCH requests may have empty bodies. HEAD and OPTIONS generated by Express are excluded.\n\n" +
    table(
      [
        "Module",
        "Method",
        "Path",
        "Path keys",
        "Query",
        "Body keys",
        "Success",
        "Response keys or type",
        "Errors seen",
        "Evidence",
      ],
      rows,
    ),
);
save(
  "docs/phase6e/ROLE-MATRIX.md",
  "# Endpoint permission requirements\n\nThe permission column is the router or tenant middleware requirement. Nested service actions can require additional rights. Grant means a grant is required where a key is listed and does not assert that this role holds it. Scoped means the resource has role-specific restrictions, including read-only operations and assignment or family checks. Restricted means the tenant guard limits that role. A dash makes no assignment. Refer to the scope column for public and invitation flows. Platform actions require the platform identity. School actions require an eligible identity and current subscription in its school. Feature names refer to the module in the current plan. Explicit denial takes precedence. These are contract notes, not an executed role matrix or approved role mapping.\n\n" +
    table(
      [
        "Route",
        "Scope",
        "Permission",
        "Feature",
        "Platform",
        "School admin",
        "Principal",
        "Teacher",
        "Staff",
        "Parent",
        "Student",
        "Accountant",
        "Receptionist",
      ],
      matrix,
    ),
);
const moduleRows = unique(routes.map((x) => x.group)).map((g) => {
  const rs = routes.filter((x) => x.group === g),
    n = (xs) => rs.filter((r) => xs.some((x) => matches(x, r))).length;
  return [
    g,
    rs.length,
    n(requests),
    n(success),
    n(executed),
    n(ok),
    n(ok) === rs.length ? "PASS" : n(ok) ? "PARTIAL" : "BLOCKED",
  ];
});
const missing = details.filter((r) => r.status !== "PASS");
save(
  "docs/phase6e/REMAINING.md",
  "# Routes without successful evidence\n\n" +
    missing.length +
    " mounted routes lack a successful example. Other gaps include historical eligibility, role-by-role behavior and exhaustive lifecycle and validation combinations. BLOCKED here describes coverage only. See [contracts](ENDPOINTS.md) for known inputs.\n\n" +
    table(
      ["Method", "Path", "Coverage", "Source"],
      missing.map((r) => [r.method, r.path, r.status, "[" + r.group + "](../../" + r.file + ")"]),
    ),
);
const counts = {
  registered: routes.length,
  distinct: count(routes),
  requests: requests.length,
  postmanPaths: count(requests),
  postmanPassed: count(executed),
  integrationSuccess: count(success),
  combinedSuccess: routes.filter((r) => ok.some((x) => matches(x, r))).length,
  observed: routes.filter((r) => [...observations, ...executed].some((x) => matches(x, r))).length,
};
save(
  "postman/API-COVERAGE.md",
  "# API coverage by mounted module\n\nCounts use distinct method and path pairs. Newman includes expected validation responses. Combined success requires a 2xx example from either suite. PASS means all paths in that module have a successful example, PARTIAL means some and BLOCKED means no successful examples. This does not certify complete role, field or lifecycle coverage.\n\n" +
    table(
      ["Module", "Registered", "Collection", "Node 2xx", "Newman passed", "Combined 2xx", "Status"],
      moduleRows,
    ) +
    "\n\n" +
    table(["Measure", "Count"], Object.entries(counts)) +
    "\n\n[Endpoint inventory](../docs/phase6e/ENDPOINTS.md) and [permission requirements](../docs/phase6e/ROLE-MATRIX.md).",
);
save("docs/phase6e/counts.json", JSON.stringify(counts, null, 2));
console.log(counts);
