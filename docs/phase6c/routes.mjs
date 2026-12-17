import fs from "node:fs";
import assert from "node:assert/strict";
import { resources } from "../../dist/middlewares/tenant.middleware.js";
import app from "../../dist/app.js";
const read = (f) => fs.readFileSync(f, "utf8");
const index = read("src/routes/index.ts").replace(/\/\/[^\n]*/g, "");
const imports = Object.fromEntries(
  [...index.matchAll(/import\s+(\w+)\s+from\s+["']\.\.\/(.*?)\.js["']/g)].map((m) => [
    m[1],
    "src/" + m[2] + ".ts",
  ]),
);
const mounts = [...index.matchAll(/router\.use\(\s*["']\/(.*?)["'],\s*(\w+)/g)].map((m) => [
  m[1],
  imports[m[2]],
]);
const stack = app._router.stack.find((l) => l.name === "router").handle.stack;
const routes = [];
function permission(group, path, method, src) {
  const resource = resources[group],
    read = method === "GET";
  const [, part, action, transition] = path.split("/");
  if (!resource) {
    const def = src
      .split(/router\./)
      .find((v) => v.startsWith(method.toLowerCase() + "(") && v.match(/["'](.*?)["']/)?.[1] === path);
    const keys = def?.match(/allow\(\[([\s\S]+?)\]\)/)?.[1].match(/[\w]+\.[\w.]+/g);
    if (keys) return keys.join(" + ");
    if (group === "schools" && method === "PATCH" && action) return "platform.school." + action;
    return "-";
  }
  let v = read ? "read" : method === "POST" ? "create" : method === "DELETE" ? "delete" : "update";
  if (
    group === "attendance-router" &&
    !read &&
    method !== "DELETE" &&
    ["mark", "update", "session"].includes(part)
  )
    v = "mark";
  if (group === "payments" && !read) v = action === "refund" ? "refund" : !part ? "collect" : v;
  if (group === "reports" && part === "export") v = "export";
  if (["teacher", "staff", "parent", "student", "enrollment", "admission"].includes(resource)) {
    if (["import", "export"].includes(part)) v = part;
    else if (
      !read &&
      "status invite approve reject cancel submit review verify waitlist rejoin enroll"
        .split(" ")
        .includes(action)
    )
      v = action;
    if (!read && action === "access") v = "status";
    if (resource === "parent" && action === "students") v = "linkStudent";
    if (resource === "student" && ["enable-login", "link-parent"].includes(part)) v = "invite";
  }
  if (resource === "document")
    v =
      part === "usage"
        ? "usage"
        : method === "POST"
          ? "upload"
          : action === "verify" && !read
            ? "verify"
            : v;
  if (!read && resource === "enrollment")
    v =
      { withdraw: "close + student.withdraw", transfer: "transfer", close: "close" }[action] ??
      { "bulk-promote": "promote", promote: "promote", "revert-promotion": "revert" }[part] ??
      v;
  if (!read && resource === "academicYear") v = { toggle: "activate", close: "close" }[action] ?? v;
  if (!read && resource === "syllabus")
    v = { publish: "publish", withdraw: "publish", progress: "progress" }[action] ?? v;
  if (!read && resource === "timetable" && part === "year")
    v = transition === "archive" ? "archive" : "publish";
  return resource + "." + v;
}
function add(group, file, r) {
  const src = read(file).replace(/\/\/[^\n]*/g, "");
  for (const verb of Object.keys(r.methods)) {
    const method = verb.toUpperCase(),
      path = group ? ("/api/" + group + r.path).replace(/\/$/, "") : r.path;
    const key = permission(group, r.path, method, src);
    const scope = !group
      ? "Public"
      : group === "auth"
        ? ["/me", "/logout-all", "/change-password"].includes(r.path)
          ? "Signed in"
          : ["/refresh", "/logout"].includes(r.path)
            ? "Cookie"
            : "Public / redemption"
        : group === "users" && r.path === "/set-password"
          ? "Invitation"
          : path === "/api/schools/requests" && method === "POST"
            ? "Public"
            : key.startsWith("platform.") ||
                group === "platform" ||
                (group === "permissions" && method !== "GET")
              ? "SUPER_ADMIN"
              : group === "plans" || group === "permissions"
                ? "Signed in"
                : "School";
    routes.push({
      method,
      path,
      group: group || "health",
      scope,
      key,
      feature: resources[group] || "-",
      file,
      handler: r.stack.at(-1).name,
    });
  }
}
for (const l of app._router.stack) if (l.route) add("", "src/app.ts", l.route);
let i = 0;
for (const l of stack) {
  if (l.route) {
    add("academic-dashboard", "src/routes/index.ts", { ...l.route, path: "/" });
    continue;
  }
  if (l.name !== "router") continue;
  const [group, file] = mounts[i++];
  assert(l.regexp.test("/" + group), group);
  for (const sub of l.handle.stack) if (sub.route) add(group, file, sub.route);
}
assert.equal(i, mounts.length);
export default routes;
