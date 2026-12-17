import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";

export async function phaseFour(t, { api, p, platform, password, A, B, admin, login, ok, expect, tag }) {
  const { endOfTerm, prorate } = await import("../dist/models/subscription/subscription.service.js");
  const global = await ok(api("auth/super-admin/login", { email: platform.email, password }));
  const local = await ok(login());
  await expect(api("platform/dashboard", null, global), 403);
  const grant = async (userId, key) => {
    const permission = await p.permission.upsert({ where: { key }, create: { key }, update: {} });
    await p.userPermission.create({ data: { userId, permissionId: permission.id, granted: true } });
  };
  for (const key of [
    "dashboard.read",
    "subscription.read",
    "revenue.read",
    "billing.read",
    "audit.read",
    "request.read",
    "request.approve",
    "request.reject",
    "school.create",
    "school.read",
    "school.block",
    "school.activate",
    "school.unblock",
    "school.delete",
    "school.restore",
    "admin.provision",
    "subscription.manage",
    "billing.record",
    "billing.refund",
    "plan.read",
    "plan.create",
    "plan.update",
  ])
    await grant(platform.id, "platform." + key);
  await grant(platform.id, "plan.read");
  const call = async (path, body, method, code = 200, cookie = global) => {
    const result = await api(path, body, cookie, method);
    assert.equal(result.status, code, path + " " + result.status);
    assert.ok(!/rawPayload|gatewayPaymentId/.test(result.payload));
    return JSON.parse(result.payload).data;
  };
  const post = (path, data) => call(path, data, "POST", 201);
  const plan = async (suffix, price) =>
    post("plans", {
      name: tag + suffix,
      code: tag + suffix,
      price,
      billingCycle: "MONTHLY",
      currency: "INR",
      trialDays: 14,
      classLimit: 1,
      features: { modules: { class: true, student: false }, staffLimit: 2 },
    });
  const base = await plan("BASE", "100.00");
  const big = await plan("BIG", "200.00");
  const payload = { name: "Example", email: tag + "-direct@example.invalid", code: tag + "DIRECT" };
  const direct = await post("schools", payload);
  await t.test("platform-only search, school creation, duplicate and status transitions", async () => {
    await expect(api("platform/dashboard", null, local), 403);
    await expect(api("plans", { name: "Other" }, local), 403);
    await expect(api("schools/" + B.id, null, local), 403);
    await expect(api("schools", payload, global), 409);
    assert.equal((await call("schools?search=" + direct.code)).length, 1);
    for (const action of ["activate", "block", "unblock", "delete", "restore"]) {
      if (action === "delete") await call("schools/" + direct.id, null, "DELETE");
      else
        await call(
          "schools/" + direct.id + "/" + action,
          action === "block" ? { reason: "test" } : {},
          "PATCH",
        );
    }
    assert.equal((await call("schools/" + direct.id)).status, "ACTIVE");
  });
  const email = tag + "-request@example.invalid";
  const submit = async (address) => {
    await expect(api("schools/requests", { schoolName: tag, email: address, phone: "9999900000" }), 202);
    return (await call("schools/requests")).find((r) => r.email === address.toLowerCase()).id;
  };
  const requestId = await submit(email);
  const approval = {
    adminPermissions: [
      "school.read",
      "school.update",
      "subscription.read",
      "billing.read",
      "class.create",
      "student.read",
    ],
    adminName: "Admin",
    adminEmail: tag + "-admin@example.invalid",
    planId: base.id,
    trial: true,
  };
  const directAdmin = {
    adminName: "Direct",
    adminEmail: tag + "-direct-admin@example.invalid",
    adminPermissions: ["school.read"],
  };
  await expect(
    api(
      "schools/" + direct.id + "/admins",
      { ...directAdmin, adminPermissions: ["platform.school.read"] },
      global,
    ),
    400,
  );
  await post("schools/" + direct.id + "/admins", directAdmin);
  await expect(api("schools/" + direct.id + "/admins", directAdmin, global), 409);
  const approve = "schools/requests/" + requestId + "/approve";
  await t.test("request rejection and rollback on invalid subscription", async () => {
    const rejected = await submit("rejected" + email);
    await call("schools/requests/" + rejected + "/reject", { reason: "Testing" });
    await expect(api("schools/requests/" + rejected + "/approve", approval, global), 409);
    await expect(api(approve, { ...approval, planId: 2147483647 }, global), 409);
    assert.equal(await p.school.count({ where: { email } }), 0);
    assert.equal(await p.user.count({ where: { email: approval.adminEmail } }), 0);
  });
  let deliveries = 0;
  nodemailer.createTransport = () => ({
    sendMail: async () => {
      deliveries++;
      throw new Error("offline");
    },
  });
  const [one, two] = await Promise.all([call(approve, approval), call(approve, approval)]);
  const schoolId = one.schoolId;
  const userId = one.userId ?? two.userId;
  const school = await call("schools/" + schoolId);
  const path = "subscriptions/" + schoolId;
  let session;
  await t.test("simultaneous approvals, single school, roles, delivery failure and retry", async () => {
    assert.equal(one.schoolId, two.schoolId);
    assert.equal(deliveries, 1);
    assert.equal(await p.role.count({ where: { schoolId } }), 8);
    assert.equal(await p.user.count({ where: { schoolId } }), 1);
    let html = "";
    nodemailer.createTransport = () => ({
      sendMail: async (message) => {
        html = message.html;
      },
    });
    await call("schools/" + schoolId + "/admins/" + userId + "/invite", {});
    const token = html.match(/verify\/([0-9a-f]+)/)?.[1];
    await ok(api("users/set-password", { token, password }));
    session = await ok(
      api("auth/login", { email: approval.adminEmail, password, schoolCode: school.code }),
    );
    await expect(api("schools/me", { schoolId: B.id }, session, "PATCH"), 400);
    await expect(api("schools/me", { timezone: "Asia/Kolkata", board: "CBSE" }, session, "PATCH"), 200);
    await expect(api("subscriptions/history?schoolId=" + B.id, null, session), 400);
    await expect(api("subscriptions/" + A.id + "/history", null, session), 403);
    const entitlement = await call("subscriptions/current", null, "GET", 200, session);
    assert.equal(entitlement.subscription.status, "TRIAL");
    assert.equal(entitlement.limits.staff, 2);
    await expect(api(path, { planId: base.id, trial: true }, global), 409);
  });
  await t.test("RBAC plus features and serialized final capacity slot", async () => {
    await expect(api("users", null, session), 403);
    await expect(api("students", null, session), 403);
    const attempts = await Promise.all(["X", "Y"].map((name) => api("classes", { name }, session)));
    assert.equal(attempts.filter((x) => x.status === 201).length, 1);
    assert.equal(await p.class.count({ where: { schoolId } }), 1);
  });
  const term = async () =>
    (await call(path + "/history")).terms.find((t) => ["ACTIVE", "TRIAL"].includes(t.status));
  const change = async (type, planId) => ({
    changeType: type,
    planId,
    fromSubscriptionId: (await term()).id,
  });
  const manual = (invoice, school = schoolId) =>
    "subscriptions/" + school + "/transactions/" + invoice.id + "/manual";
  const evidence = (invoice) => ({
    reference: invoice.reference,
    subscriptionId: invoice.subscriptionId,
    paymentId: randomUUID(),
    amount: invoice.amount,
    currency: invoice.currency,
    status: "SUCCESS",
  });
  const conversion = await post(path + "/changes", await change("TRIAL_CONVERSION", base.id));
  const invoice = conversion.transaction;
  const proof = evidence(invoice);
  await t.test("trial conversion, independent manual settlement and duplicate payment", async () => {
    await expect(api(manual(invoice), proof, session), 403);
    await expect(api(manual(invoice, A.id), proof, global), 404);
    for (const patch of [{ amount: "1.00" }, { currency: "USD" }, { reference: randomUUID() }]) {
      await expect(api(manual(invoice), { ...proof, ...patch }, global), 409);
    }
    await Promise.all([call(manual(invoice), proof), call(manual(invoice), proof)]);
    await expect(api(manual(invoice), { ...proof, paymentId: randomUUID() }, global), 409);
    assert.equal((await term()).status, "ACTIVE");
    assert.equal(await p.subscriptionTransaction.count({ where: { schoolId, status: "SUCCESS" } }), 1);
  });
  await t.test("historical price, monthly calendar and proration", async () => {
    await call("plans/" + base.id, { price: "110.25" }, "PUT");
    assert.equal((await term()).priceAtPurchase, "100");
    assert.equal((await call("plans/" + base.id + "/history")).length, 2);
    assert.equal(endOfTerm(new Date("2024-01-31T00:00:00Z"), "MONTHLY").getUTCDate(), 29);
    const old = await p.schoolSubscription.findUniqueOrThrow({ where: { id: (await term()).id } });
    const at = new Date((old.startDate.getTime() + old.endDate.getTime()) / 2);
    assert.equal(prorate(old, old.priceAtPurchase.mul(2), at).amount.toFixed(2), "50.00");
  });
  await t.test("concurrent upgrades, renewal scheduling and expiry", async () => {
    const input = await change("UPGRADE", big.id);
    const attempts = await Promise.all([
      api(path + "/changes", input, global),
      api(path + "/changes", input, global),
    ]);
    assert.deepEqual(attempts.map((r) => r.status).sort(), [201, 409]);
    const upgrade = JSON.parse(attempts.find((r) => r.status === 201).payload).data.transaction;
    await call(manual(upgrade), evidence(upgrade));
    assert.equal((await term()).planId, big.id);
    const renewal = await post(path + "/changes", await change("RENEWAL", big.id));
    const tx = renewal.transaction;
    await call(manual(tx), evidence(tx));
    assert.notEqual((await term()).id, tx.subscriptionId);
    const past = new Date(Date.now() - 10000);
    await p.schoolSubscription.update({
      where: { id: (await term()).id },
      data: { startDate: new Date(Date.now() - 86400000), endDate: past },
    });
    await p.schoolSubscription.update({ where: { id: tx.subscriptionId }, data: { startDate: past } });
    await p.subscriptionChange.update({ where: { id: renewal.change.id }, data: { effectiveAt: past } });
    await call(path + "/reconcile", {});
    assert.equal((await term()).id, tx.subscriptionId);
    const down = await post(path + "/changes", await change("DOWNGRADE", base.id));
    await call(manual(down.transaction), evidence(down.transaction));
    assert.equal((await term()).planId, big.id);
    assert.equal((await call(path + "/history")).changes[0].status, "SCHEDULED");
  });
  await t.test(
    "failed billing, cancellation, refund reconciliation and platform reporting",
    async () => {
      const d = "subscriptions/" + direct.id;
      const failed = (await post(d, { planId: base.id, trial: false })).transaction;
      await call(manual(failed, direct.id), { ...evidence(failed), status: "FAILED" });
      const paid = (await post(d, { planId: base.id, trial: false })).transaction;
      const receipt = evidence(paid);
      await call(manual(paid, direct.id), receipt);
      await call(d + "/" + paid.subscriptionId + "/cancel", { reason: "Test" });
      const { status, ...fields } = receipt;
      await call(d + "/transactions/" + paid.id + "/refund", { ...fields, reason: "Reviewed" });
      for (const endpoint of ["dashboard", "revenue", "transactions", "audit-logs", "subscriptions"])
        await call("platform/" + endpoint);
      await call("schools/" + schoolId + "/block", { reason: "Test" }, "PATCH");
      await expect(api("auth/me", null, session), 401);
      await call("schools/" + schoolId + "/unblock", {}, "PATCH");
      await expect(api("auth/me", null, session), 401);
    },
  );
  await t.test(
    "plan deactivation, school assignment rules and concurrent staff, teacher and student capacity",
    async () => {
      const capped = await post("plans", {
        code: tag + "LIMIT",
        name: tag + "Limit",
        price: "0",
        billingCycle: "YEARLY",
        studentLimit: 1,
        teacherLimit: 1,
        features: { staffLimit: 1 },
      });
      await call("plans/" + capped.id + "/status", { isActive: false }, "PATCH");
      await expect(api("subscriptions/" + direct.id, { planId: capped.id, trial: false }, global), 409);
      await call("plans/" + capped.id + "/status", { isActive: true }, "PATCH");
      const sub = await post("subscriptions/" + direct.id, { planId: capped.id, trial: false });
      assert.equal(sub.subscription.status, "ACTIVE");
      const schoolId = direct.id;
      const { reserve } = await import("../dist/models/plan/entitlements.js");
      const { StudentRepository } = await import("../dist/models/student/student.repository.js");
      const { TeacherRepository } = await import("../dist/models/teacher/teacher.repository.js");
      const designation = await p.designation.create({ data: { schoolId, name: "Support" } });
      for (const kind of ["staff", "teacher", "student"]) {
        const workers = await Promise.all(
          [1, 2].map((n) =>
            p.user.create({
              data: {
                schoolId,
                name: kind,
                email: randomUUID() + "@example.invalid",
                password: platform.password,
                isActive: false,
              },
            }),
          ),
        );
        const results = await Promise.allSettled(
          workers.map(async ({ id: userId }, index) => {
            const code = kind + index;
            if (kind === "teacher")
              return new TeacherRepository().create({ schoolId, userId, teacherCode: code });
            return p.$transaction(async (tx) => {
              if (kind === "student")
                return new StudentRepository().create(tx, {
                  schoolId,
                  userId,
                  name: code,
                  studentCode: code,
                });
              await reserve(tx, schoolId, "staff");
              return tx.staff.create({
                data: { schoolId, userId, employeeCode: code, designationId: designation.id },
              });
            });
          }),
        );
        assert.equal(results.filter((r) => r.status === "fulfilled").length, 1, kind);
        assert.equal(results.find((r) => r.status === "rejected").reason.status, 409, kind);
      }
    },
  );
}
