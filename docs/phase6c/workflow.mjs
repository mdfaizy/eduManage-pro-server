import fs from "node:fs";
import { createRequire } from "node:module";
import { fixture } from "../../unit/fixture.mjs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import path from "node:path";
const require = createRequire(new URL("../../dist/phase6c-tools/package.json", import.meta.url));
const newman = require("newman");
const dir = process.env.PHASE6B_DIR;
assert.equal(path.dirname(path.dirname(dir)), path.resolve("dist"));
assert.match(path.basename(path.dirname(dir)), /^phase6b-[a-zA-Z0-9]+$/);
const cleanup = [];
try {
  let mail = "";
  const { api, p, school, account, password, tag, server } = await fixture(
    { after: (f) => cleanup.push(f) },
    (html) => {
      mail = html;
    },
  );
  const { peopleKeys } = await import("../../dist/models/people/permissions.js");
  const { academicKeys } = await import("../../dist/models/academic/permissions.js");
  const platform = await account(null, "SUPER_ADMIN", [], tag + "platform");
  for (const key of [
    "permission.create",
    "permission.update",
    "permission.delete",
    "platform.school.update",
    "platform.school.activate",
    "plan.read",
    "platform.plan.create",
    "platform.plan.read",
    "platform.request.read",
    "platform.request.approve",
    "platform.admin.provision",
    "platform.school.read",
    "platform.school.create",
    "platform.subscription.manage",
    "platform.subscription.read",
    "platform.dashboard.read",
    "platform.revenue.read",
    "platform.billing.read",
    "platform.audit.read",
  ]) {
    const perm = await p.permission.upsert({ where: { key }, create: { key }, update: {} });
    await p.userPermission.create({
      data: { userId: platform.id, permissionId: perm.id, granted: true },
    });
  }
  async function run() {
    const runId = Math.random().toString(36).slice(2, 9).toUpperCase();
    const a = await school("ONE" + runId),
      b = await school("TWO" + runId);
    const grants = [
      ...new Set([
        ...peopleKeys,
        ...academicKeys,
        "user.read",
        "user.create",
        "user.update",
        "user.status",
        "role.create",
        "role.update",
        "role.delete",
        "role.permissions.assign",
        "user.permissions.assign",
        "user.delete",
        "role.assign",
        "role.read",
        "permission.read",
        "school.read",
        "subscription.read",
        "billing.read",
        "audit.read",
        "fees.read",
        "fees.create",
        "fees.collect",
        "fees.refund",
        "fees.create",
        "fees.update",
        "fees.delete",
        "waiver.create",
        "receipt.create",
        "report.read",
        "report.export",
        "receipt.read",
        "waiver.read",
        "attendance.read",
        "attendance.create",
        "attendance.update",
        "attendance.mark",
        "attendance.delete",
        "exam.create",
        "exam.read",
        "exam.update",
        "exam.delete",
        ...[
          "feeHead",
          "feeStructure",
          "transport",
          "scholarship",
          "studentScholarship",
          "discount",
        ].flatMap((k) => ["read", "create", "update", "delete"].map((v) => k + "." + v)),
      ]),
    ];
    const admin = await account(a, "SCHOOL_ADMIN", grants, "admin" + runId);
    const second = await account(
      b,
      "SCHOOL_ADMIN",
      ["school.read", "subscription.read"],
      "second" + runId,
    );
    await p.schoolSubscription.updateMany({ where: { schoolId: b.id }, data: { status: "TRIAL" } });
    for (const name of ["TEACHER", "PARENT", "STUDENT", "STAFF"])
      await p.role.create({ data: { schoolId: a.id, name, isSystem: true } });
    const { id: roleId } = await p.role.findFirstOrThrow({ where: { schoolId: a.id, name: "TEACHER" } });
    const login = await api("auth/login", { schoolCode: a.code, email: admin.email, password });
    assert.equal(login.status, 200);
    const members = { secondAdminEmail: second.email, secondAdminPassword: password };
    for (const name of ["principal", "accountant", "receptionist"]) {
      const person = await account(a, name.toUpperCase(), ["school.read"], name + runId);
      members[name + "Email"] = person.email;
      members[name + "Password"] = password;
    }
    const finishInvite = async (role, route, fields) => {
      mail = "";
      const email = role + runId.toLowerCase() + "@example.invalid";
      const invited = await api(route, { ...fields, email }, login.cookie);
      assert.equal(invited.status, 201, route);
      const token = mail.match(/verify\/([0-9a-f]+)/)?.[1];
      assert.ok(token);
      assert.equal((await api("users/set-password", { token, password })).status, 200);
      mail = "";
      members[role + "Email"] = email;
      members[role + "Password"] = password;
      const result = JSON.parse(invited.payload);
      return (result.user ?? result.data).id;
    };
    const staffRole = await p.role.findFirstOrThrow({ where: { schoolId: a.id, name: "STAFF" } });
    members.teacherUserId = String(
      await finishInvite("teacher", "users", { name: "Demo Teacher", roleId }),
    );
    members.secondTeacherUserId = String(
      await finishInvite("alternate", "users", { name: "Alternate Teacher", roleId }),
    );
    members.staffUserId = String(
      await finishInvite("staff", "users", { name: "Demo Staff", roleId: staffRole.id }),
    );
    const parentId = await finishInvite("parent", "parents", { name: "Demo Parent" });
    await finishInvite("student", "students", {
      name: "Demo Child",
      invite: true,
      parentIds: [parentId],
    });
    await api("auth/logout", {}, login.cookie);
    const env = {
      ...members,
      runId,
      baseUrl: "http://127.0.0.1:" + server.address().port,
      schoolCode: a.code,
      schoolId: String(a.id),
      verifiedAdminId: String(admin.id),
      secondSchoolCode: b.code,
      secondSchoolId: String(b.id),
      schoolAdminEmail: admin.email,
      schoolAdminPassword: password,
      superAdminEmail: platform.email,
      superAdminPassword: password,
    };
    const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
    const environment = read("postman/School-ERP-Disposable.postman_environment.json");
    for (const x of environment.values) x.value = env[x.key] ?? "";
    if (process.argv.includes("--manual")) {
      const file = path.join(path.dirname(dir), "local.postman_environment.json");
      fs.writeFileSync(file, JSON.stringify(environment), { mode: 0o600 });
      console.log("Manual fixture ready for 15 minutes", file);
      try {
        for (let i = 0; i < 900 && !fs.existsSync(path.join(path.dirname(dir), "finish")); i++)
          await wait(1000);
      } finally {
        fs.unlinkSync(file);
      }
      return true;
    }
    const collection = read("postman/School-ERP-SaaS.postman_collection.json");
    const result = await new Promise((resolve, reject) =>
      newman.run(
        {
          collection,
          environment,
          ignoreRedirects: true,
          timeoutRequest: 12000,
          timeout: 180000,
          reporters: [],
          insecure: false,
        },
        (e, r) => (e ? reject(e) : resolve(r)),
      ),
    );
    const shape = (x) =>
      Array.isArray(x) ? "array" : x && typeof x === "object" ? Object.keys(x).join(", ") : typeof x;
    function responseShape(x) {
      if (!x.response) return "no response";
      if (!x.response.headers.get("Content-Type")?.includes("json"))
        return x.response.headers.get("Content-Type") ?? "file";
      const j = x.response.json();
      return shape(j) + (j?.data ? " / data (" + shape(j.data) + ")" : "");
    }
    const summary = {
      stats: result.run.stats,
      cases: result.run.executions.map((x) => ({
        name: x.item.name,
        status: x.response?.code,
        assertions: x.assertions?.length,
        fields: responseShape(x),
      })),
      failures: result.run.failures.map((f) => ({
        name: f.source?.name || f.parent?.name,
        assertion: f.error?.test || f.error?.name,
      })),
    };
    fs.writeFileSync("docs/phase6e/newman.json", JSON.stringify(summary, null, 2));
    console.log(
      "Newman",
      summary.stats.requests,
      summary.stats.assertions,
      "Failures",
      summary.failures.length,
    );
    return (
      !summary.failures.length &&
      summary.cases.length ===
        collection.item.flatMap((x) => x.item).flatMap((x) => x.item ?? [x]).length
    );
  }
  let passed = await run();
  if (process.argv.includes("--iterate"))
    for (let i = 0; i < 300 && !passed; i++) {
      await wait(1000);
      if (fs.existsSync("dist/phase6c-retry")) {
        fs.unlinkSync("dist/phase6c-retry");
        passed = await run();
      }
    }
  assert.ok(passed, "See docs/phase6e/newman.json");
} finally {
  for (const fn of cleanup) await fn();
}
