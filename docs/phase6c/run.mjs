import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import mariadb from "mariadb";
const root = fs.mkdtempSync(path.resolve("dist/phase6b-"));
const originalRoot = fs.realpathSync(root);
assert.equal(path.dirname(originalRoot), path.resolve("dist"));
assert.match(path.basename(originalRoot), /^phase6b-[a-zA-Z0-9]+$/);
const dir = path.join(root, "db"),
  password = randomUUID(),
  port = 45496;
const exe = "C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe";
const args = ["--no-defaults", "--datadir=" + dir, "--console"];
const read = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "");
const base = read("dist/phase3/base.sql");
assert.doesNotMatch(base, /^\s*(USE|INSERT|DROP|REPLACE)\b/im);
execFileSync(exe, [...args, "--initialize-insecure"], { windowsHide: true, stdio: "pipe" });
const init = path.join(root, "init.sql");
fs.writeFileSync(init, "ALTER USER 'root'@'localhost' IDENTIFIED BY '" + password + "';\n");
const server = spawn(
  exe,
  [
    ...args,
    "--bind-address=127.0.0.1",
    "--mysqlx=OFF",
    "--port=" + port,
    "--init-file=" + init,
    "--skip-log-bin",
    "--innodb-flush-log-at-trx-commit=2",
  ],
  { windowsHide: true, stdio: "inherit" },
);
let c,
  verified = false;
try {
  for (let i = 0; i < 60 && !c; i++) {
    await wait(500);
    if (server.exitCode !== null) throw Error("startup failed");
    try {
      c = await mariadb.createConnection({
        host: "127.0.0.1",
        port,
        checkDuplicate: false,
        cachingRsaPublicKey: path.join(dir, "public_key.pem"),
        user: "root",
        password,
        multipleStatements: true,
      });
    } catch (e) {
      if (i === 59) throw e;
    }
  }
  const [v] = await c.query("SELECT @@datadir dir,VERSION() ver,@@port port");
  assert.equal(path.resolve(v.dir), dir);
  assert.match(v.ver, /^8\./);
  assert.equal(Number(v.port), port);
  verified = true;
  console.log(v.ver, root);
  await c.query(
    "CREATE DATABASE phase3_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE phase3_test;",
  );
  const [selected] = await c.query("SELECT DATABASE() AS name");
  assert.equal(selected.name, "phase3_test");
  await c.query(base);
  const run = async (f) => {
    console.log(f);
    const [sql, triggers] = read("docs/" + f + ".sql").split("DELIMITER //");
    const result = await c.query(sql);
    if (triggers)
      for (const s of triggers.split("DELIMITER ;")[0].split("//")) if (s.trim()) await c.query(s);
    return result;
  };
  const a = "mysql-phase2/",
    b = "phase5b/",
    d = "phase6b/";
  for (const f of [
    "tests/legacy",
    "00-preflight",
    "01-expand",
    "tests/mappings",
    "02-backfill",
    "03-verify",
    "04-contract",
    "05-guards",
  ]) {
    const rows = await run(a + f);
    if (f === "03-verify") assert.deepEqual(rows.flat(), []);
  }
  for (const f of ["tests/legacy", "00-preflight", "01-expand", "02-backfill", "tests/mappings"])
    await run(b + f);
  assert.deepEqual((await run(b + "03-verify")).flat(), []);
  await c.commit();
  await run(b + "04-guards");
  await run(d + "tests/legacy");
  const counts = async (expected) => {
    const r = await run(d + "00-preflight");
    await c.query("DROP TEMPORARY TABLE ReviewedEmployment,ReviewedPlacement");
    console.log(r.slice(0, 3));
    assert.deepEqual(
      r.slice(0, 3).map((x) => Number(Object.values(x[0])[0])),
      expected,
    );
  };
  await counts([64, 41, 4]);
  await run(d + "01-expand");
  Object.assign(process.env, {
    // Set both connection formats before importing any app code or starting workers.
    DATABASE_HOST: "127.0.0.1",
    DATABASE_PORT: String(port),
    DATABASE_USER: "root",
    DATABASE_PASSWORD: password,
    DATABASE_NAME: "phase3_test",
    DATABASE_URL: "mysql://root:" + encodeURIComponent(password) + "@127.0.0.1:" + port + "/phase3_test",
    NODE_ENV: "test",
    PHASE6B_DIR: dir,
    PHASE3_TEST_PASSWORD: password,
    LOCAL_DOCUMENT_ROOT: path.join(root, "files"),
    TEST_BYTES_PER_UNIT: "100",
  });
  fs.mkdirSync(process.env.LOCAL_DOCUMENT_ROOT);
  await import("../phase6b/tests/rehearse.mjs");
  await run(d + "04-guards");
  await counts([69, 50, 4]);
  await assert.rejects(
    c.query("UPDATE EnrollmentPlacement SET endedAt=startedAt WHERE recordId=1"),
    (e) => e.errno === 3819,
  );
  await assert.rejects(
    c.query(
      "INSERT INTO EmploymentPeriod (schoolId,staffId,status,startedAt) VALUES (1,1,'ACTIVE',NOW())",
    ),
    (e) => e.errno === 1062,
  );
  console.log("Rejected invalid placement boundary and duplicate open employment");
  await c.query(
    "CREATE TRIGGER fixture_failure BEFORE INSERT ON PrivateDocument FOR EACH ROW BEGIN IF NEW.originalName='rollback.png' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='fixture'; END IF; END",
  );
  process.env.PHASE6B_FAILURE_FIXTURE = "1";
  if (!process.argv.includes("--workflow-only"))
    execFileSync(
      process.execPath,
      [
        "--import",
        "./docs/phase6c/observe.mjs",
        "--test",
        "unit/isolation.test.mjs",
        "unit/access.test.mjs",
        "unit/phase3.test.mjs",
        "unit/phase6.test.mjs",
        "unit/phase6c.test.mjs",
        "unit/phase6d.test.mjs",
        "unit/phase6e.test.mjs",
        "unit/school-activation.test.mjs",
      ],
      { stdio: "inherit", windowsHide: true },
    );
  await c.query("DROP TRIGGER fixture_failure");
  const schema = await c.query(
    "SELECT table_name name FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name<>'_prisma_migrations' AND LEFT(table_name,7)<>'review_' ORDER BY name; SELECT constraint_name name,check_clause ruleText FROM information_schema.check_constraints WHERE constraint_schema=DATABASE() ORDER BY name; SELECT trigger_name name,action_timing timing,event_manipulation eventType,event_object_table ownerTable FROM information_schema.triggers WHERE trigger_schema=DATABASE()",
  );
  fs.writeFileSync("docs/phase6e/disposable-schema.json", JSON.stringify(schema, null, 2));
  if (!process.argv.includes("--regression-only")) {
    await import("./workflow.mjs");
  }
} catch (e) {
  console.error(
    e.message.slice(0, 650),
    e.stack.split("\n").filter((s) => s.includes("run.mjs")),
  );
  process.exitCode = 1;
} finally {
  if (verified) {
    await c.query("SHUTDOWN").catch(() => {});
    await c.end().catch(() => {});
  } else server.kill();
  fs.unlinkSync(init);
  // Only this invocation's freshly created directory, after the child exits.
  for (let i = 0; i < 120 && server.exitCode === null && server.signalCode === null; i++)
    await wait(250);
  if (server.exitCode !== 0)
    throw new Error("Check disposable instance shutdown before cleanup: " + originalRoot);
  assert.equal(fs.realpathSync(root), originalRoot);
  assert(!fs.lstatSync(root).isSymbolicLink());
  assert(verified && path.dirname(originalRoot) === path.resolve("dist"));
  fs.rmSync(originalRoot, { recursive: true, maxRetries: 3, retryDelay: 500 });
}
