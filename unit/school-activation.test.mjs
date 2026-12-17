import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.mjs";

test("platform school lifecycle", async (t) => {
  const { api, p, account, school, password, tag } = await fixture(t);
  const other = await school(tag + "B");
  const target = await p.school.create({
    data: { code: tag, name: tag, email: tag + "@example.invalid" },
  });
  const global = await account(null, "SUPER_ADMIN", [], "activation");
  const admin = await account(other, "SCHOOL_ADMIN", ["school.read"]);
  const login = async (user, schoolCode) => {
    const result = await api(schoolCode ? "auth/login" : "auth/super-admin/login",
      { email: user.email, password, schoolCode });
    assert.equal(result.status, 200);
    return result.cookie;
  };
  const owner = await login(global);
  const tenant = await login(admin, other.code);
  const path = "schools/" + target.id + "/";
  const request = (cookie, action = "activate", method = "PATCH", body = null) =>
    api(path + action, body, cookie, method);
  const status = async (id) => (await p.school.findUniqueOrThrow({ where: { id } })).status;
  const where = { schoolId: target.id, action: "SAAS.school.activate" };
  const permission = async (action, granted) => {
    const key = "platform." + action;
    const { id } = await p.permission.upsert({ where: { key }, create: { key }, update: {} });
    const pair = { userId: global.id, permissionId: id };
    await p.userPermission.upsert({
      where: { userId_permissionId: pair }, create: { ...pair, granted }, update: { granted },
    });
  };
  await permission("school.activate", false);
  await t.test("authentication, platform identity and activation grant are required", async () => {
    assert.equal((await request("")).status, 401);
    for (const [cookie, message] of [[tenant, "Platform account required"], [owner, "Permission denied"]]) {
      const r = await request(cookie);
      assert.equal(r.status, 403);
      assert.equal(JSON.parse(r.payload).message, message);
    }
    assert.equal(await status(target.id), "PENDING");
    assert.equal(await p.auditLog.count({ where }), 0);
  });
  await permission("school.activate", true);
  await t.test("unmatched school paths and methods never enter tenant middleware", async () => {
    for (const [action, method] of [["activate%0A", "PATCH"], ["activate", "POST"], ["block%20", "PATCH"]]) {
      const r = await request(owner, action, method);
      assert.equal(r.status, 404, r.payload);
      assert.equal(JSON.parse(r.payload).message, "School route not found");
    }
    assert.equal(await status(target.id), "PENDING");
  });
  await t.test("bodyless global activation changes only the pending school", async () => {
    const r = await request(owner);
    assert.equal(r.status, 200, r.payload);
    const { success, data } = JSON.parse(r.payload);
    assert.equal(success, true);
    assert.equal(data.id, target.id);
    assert.equal(data.status, "ACTIVE");
    assert.equal(await status(target.id), "ACTIVE");
    assert.equal(await status(other.id), "ACTIVE");
  });
  await t.test("activation audit records the global actor and transition", async () => {
    const rows = await p.auditLog.findMany({ where });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].userId, global.id);
    assert.equal(rows[0].entity, "School");
    assert.equal(rows[0].entityId, target.id);
    assert.deepEqual(rows[0].newData, { previous: "PENDING", status: "ACTIVE", userId: null });
  });
  await t.test("tenant profile stays scoped and global accounts cannot use tenant APIs", async () => {
    const me = await api("schools/me", null, tenant);
    assert.equal(JSON.parse(me.payload).data.id, other.id);
    assert.equal((await api("schools/" + target.id, null, tenant)).status, 403);
    const r = await api("students", null, owner);
    assert.equal(r.status, 403);
    assert.equal(JSON.parse(r.payload).message, "School account required");
  });
  await t.test("other lifecycle routes retain separate grants", async () => {
    for (const action of ["block", "unblock", "restore", "activate-user/" + admin.id, ""]) {
      const method = action ? "PATCH" : "DELETE";
      const r = await api(action ? path + action : path.slice(0, -1), null, owner, method);
      assert.equal(r.status, 403);
      assert.equal(JSON.parse(r.payload).message, "Permission denied");
    }
  });
});
