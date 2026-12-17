import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fixture } from "./fixture.mjs";

const read = (name) => JSON.parse(readFileSync("postman/" + name + ".json", "utf8"));
test("Postman template has no saved identity, host, session or credentials", () => {
  const env = read("School-ERP-Disposable.postman_environment");
  const collection = read("School-ERP-SaaS.postman_collection");
  const keys = new Set(env.values.map((x) => x.key));
  assert.equal(keys.size, env.values.length);
  for (const v of env.values) {
    assert.equal(v.value, "");
    if (v.key.endsWith("Password")) assert.equal(v.type, "secret");
  }
  for (const m of JSON.stringify(collection).matchAll(/\{\{(\w+)\}\}/g)) assert.ok(keys.has(m[1]), m[1]);
  function check(items) {
    for (const row of items) {
      if (row.item) check(row.item);
      else {
        assert.match(row.request.url, /^\{\{baseUrl\}\}\//);
        assert.equal(
          row.request.header.some((h) => /^(authorization|cookie)$/i.test(h.key)),
          false,
        );
      }
    }
  }
  check(collection.item);
});

test(
  "plan limits preserve nullable capacities and the approved module list",
  { skip: !process.env.PHASE6B_DIR },
  async () => {
    assert.equal(process.env.DATABASE_NAME, "phase3_test");
    assert.equal(process.env.DATABASE_PORT, "45496");
    const { enabled, limits } = await import("../dist/models/plan/entitlements.js");
    const features = { staffLimit: 4, modules: { teacher: true, student: false } };
    assert.equal(enabled(features, "teacher"), true);
    assert.equal(enabled(features, "student"), false);
    assert.equal(enabled(features, "class"), false);
    assert.deepEqual(
      limits({ features, adminLimit: 1, classLimit: 2, studentLimit: null, teacherLimit: 3 }),
      { student: null, teacher: 3, staff: 4, class: 2, admin: 1 },
    );
  },
);

test(
  "disposable school subscription reconciles expiry once and preserves the other active school",
  { skip: !process.env.PHASE6B_DIR },
  async (t) => {
    const { p, school, tag, account, plan } = await fixture(t);
    const a = await school(tag + "EXP"),
      b = await school(tag + "LIVE");
    await account(a, "SCHOOL_ADMIN", [], "a");
    const { checkFit, usage } = await import("../dist/models/plan/entitlements.js");
    assert.equal((await usage(p, a.id)).admin, 1);
    await checkFit(p, a.id, { ...plan, adminLimit: 1 });
    await assert.rejects(checkFit(p, a.id, { ...plan, adminLimit: 0 }), /admin limit exceeded/);
    const { processSchool } = await import("../dist/models/subscription/subscription.service.js");
    await p.schoolSubscription.updateMany({
      where: { schoolId: a.id },
      data: { endDate: new Date(Date.now() - 1000) },
    });
    await processSchool(a.id, null);
    await processSchool(a.id, null);
    assert.equal(await p.schoolSubscription.count({ where: { schoolId: a.id, status: "EXPIRED" } }), 1);
    assert.equal(await p.schoolSubscription.count({ where: { schoolId: b.id, status: "ACTIVE" } }), 1);
  },
);
