import "dotenv/config";
import mariadb from "mariadb";
import fs from "node:fs";
import assert from "node:assert/strict";
const env = process.env;
const url = new URL(env.DATABASE_URL);
const names = ["school_saas", "school_saas_v2"];
assert(names.includes(env.DATABASE_NAME));
assert.equal(url.pathname.slice(1), env.DATABASE_NAME);
assert(["localhost", "127.0.0.1"].includes(env.DATABASE_HOST));
assert(["localhost", "127.0.0.1"].includes(url.hostname));
assert.equal(Number(url.port || 3306), Number(env.DATABASE_PORT || 3306));
const expected = JSON.parse(fs.readFileSync("docs/phase6c/database.json"))[0].map((x) =>
  x.name.toLowerCase(),
);
const c = await mariadb.createConnection({
  host: env.DATABASE_HOST,
  port: Number(env.DATABASE_PORT || 3306),
  user: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
});
try {
  await c.query("START TRANSACTION READ ONLY");
  const result = { configured: env.DATABASE_NAME, schemas: {} };
  for (const name of names) {
    const q = (sql) => c.query(sql, [name]);
    if (!(await q("SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=?")).length) {
      result.schemas[name] = { visible: false };
      continue;
    }
    const tables = (
      await q("SELECT LOWER(TABLE_NAME) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA=?")
    ).map((x) => x.n);
    const migrations = tables.includes("_prisma_migrations")
      ? (
          await c.query(
            "SELECT migration_name, finished_at IS NOT NULL AS finished, rolled_back_at IS NOT NULL AS rolledBack FROM " +
              name +
              "._prisma_migrations",
          )
        ).map((x) => [x.migration_name, !!x.finished, !!x.rolledBack])
      : [];
    result.schemas[name] = {
      visible: true,
      tableCount: tables.length,
      missing: expected.filter((n) => !tables.includes(n)),
      extra: tables.filter((n) => !expected.includes(n)),
      checks: (
        await q(
          "SELECT CONSTRAINT_NAME FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=?",
        )
      ).length,
      triggers: (await q("SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=?"))
        .length,
      migrations,
    };
  }
  fs.writeFileSync("docs/phase6d/local-state.json", JSON.stringify(result, null, 2) + "\n");
  console.log(result);
} finally {
  await c.rollback();
  await c.end();
}
