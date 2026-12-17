import { disposableTarget } from "../dist/config/testTarget.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import path from "node:path";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import mariadb from "mariadb";
export async function fixture(t, receive = () => {}) {
  const db = disposableTarget(process.env);
  const connection = await mariadb.createConnection(db);
  try {
    const [info] = await connection.query("SELECT @@datadir AS dir, DATABASE() AS dbName");
    assert.equal(path.resolve(info.dir), path.resolve(process.env.PHASE6B_DIR));
    assert.equal(info.dbName, db.database);
    const [tables] = await connection.query(
      "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name <> '_prisma_migrations' AND LEFT(table_name,7)<>'review_'",
    );
    assert.equal(Number(tables.n), 69);
  } finally {
    await connection.end();
  }
  Object.assign(process.env, {
    DATABASE_HOST: db.host,
    DATABASE_USER: db.user,
    DATABASE_PASSWORD: db.password,
    DATABASE_PORT: String(db.port),
    DATABASE_NAME: db.database,
    JWT_SECRET: randomUUID(),
    FRONTEND_URL: "http://localhost:3000",
    NODE_ENV: "test",
  });

  nodemailer.createTransport = () => ({
    sendMail: async (message) => {
      receive(message.html);
    },
  });
  const { default: app } = await import("../dist/app.js");
  const { default: p } = await import("../dist/config/prisma.js");
  // Check the actual Prisma pool too, including a client cached by an earlier import.
  const [actual] = await p.$queryRaw`SELECT DATABASE() AS dbName, @@datadir AS dir, @@port AS port`;
  assert.equal(actual.dbName, db.database);
  assert.equal(Number(actual.port), db.port);
  assert.equal(path.resolve(actual.dir), path.resolve(process.env.PHASE6B_DIR));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.close();
    await p.$disconnect();
  });
  const api = async (route, body, cookies = "", method = body ? "POST" : "GET", headers = {}) => {
    const r = await fetch("http://127.0.0.1:" + server.address().port + "/api/" + route, {
      method,
      headers: { "content-type": "application/json", cookie: cookies, ...headers },
      body: body && JSON.stringify(body),
    });
    const payload = await r.text();
    assert.ok(!/"(password|tokenHash|tempPassword)":/.test(payload));
    return {
      status: r.status,
      cookie: r.headers
        .getSetCookie()
        .map((s) => s.split(";")[0])
        .join("; "),
      payload,
    };
  };
  const tag = randomUUID().slice(0, 8).toUpperCase(),
    password = randomUUID() + "a1",
    hash = await bcrypt.hash(password, 10);
  const plan = await p.plan.create({ data: { name: tag, price: "100.25", features: {} } });
  const school = async (code) => {
    const s = await p.school.create({
      data: { code, email: code + "@example.invalid", name: code, status: "ACTIVE" },
    });
    await p.schoolSubscription.create({
      data: {
        schoolId: s.id,
        planId: plan.id,
        startDate: new Date(Date.now() - 86400000),
        endDate: new Date(Date.now() + 86400000),
        priceAtPurchase: plan.price,
        status: "ACTIVE",
      },
    });
    return s;
  };
  const account = async (s, name, keys = [], local = name) => {
    const schoolId = s?.id ?? null;
    const role =
      (!s && (await p.role.findFirst({ where: { schoolId: null, name } }))) ||
      (await p.role.create({ data: { schoolId, name, isSystem: true } }));
    for (const key of keys) {
      const perm = await p.permission.upsert({ where: { key }, update: {}, create: { key } });
      await p.rolePermission.create({ data: { roleId: role.id, permissionId: perm.id } });
    }
    const u = await p.user.create({
      data: {
        name,
        schoolId,
        email: local.toLowerCase() + tag.toLowerCase() + "@example.invalid",
        mobile: name === "SCHOOL_ADMIN" ? "9999900000" : null,
        password: hash,
        emailVerified: true,
      },
    });
    await p.userRole.create({ data: { userId: u.id, roleId: role.id } });
    return { ...u, role };
  };
  return { api, p, account, school, password, tag, plan, hash, server };
}
