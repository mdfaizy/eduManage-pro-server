import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import mariadb from "mariadb";
const read = (f) => fs.readFileSync("docs/phase6b/" + f + ".sql", "utf8");
const db = {
  host: "127.0.0.1",
  port: 45496,
  user: "root",
  password: process.env.PHASE3_TEST_PASSWORD,
  database: "phase3_test",
  multipleStatements: true,
};
assert.ok(db.password);
async function rehearse(negative) {
  const c = await mariadb.createConnection(db);
  try {
    const [r] = await c.query("SELECT @@datadir dir,DATABASE() db");
    assert.equal(path.resolve(r.dir), process.env.PHASE6B_DIR);
    assert.equal(r.db, db.database);
    assert.equal(Number((await c.query("SELECT COUNT(*) n FROM AuditLog"))[0].n), 11);
    await c.query(read("00-preflight"));
    if (!negative) await c.query(read("tests/mappings"));
    await c.query(read("02-backfill"));
    const errors = (await c.query(read("03-verify"))).flat();
    if (negative) {
      assert.deepEqual(
        errors.map((e) => e.issue),
        ["teacher", "staff", "placement"],
      );
      await c.rollback();
      console.log("Missing teacher, staff and enrollment evidence detected. Rolled back.");
      return;
    }
    assert.deepEqual(errors, []);
    for (const [table, n] of Object.entries({
      EmploymentPeriod: 2,
      GuardianChange: 1,
      EnrollmentPlacement: 1,
      AdmissionDecision: 1,
      Student: 1,
      StudentParent: 1,
      Admission: 1,
      StudentAcademicRecord: 1,
    })) {
      assert.equal(Number((await c.query("SELECT COUNT(*) n FROM " + table))[0].n), n);
    }
    const [y] = await c.query("SELECT lifecycle,timetableState FROM AcademicYear WHERE id=1");
    assert.equal(y.lifecycle, "ARCHIVED");
    assert.equal(y.timetableState, "DRAFT");
    const [s] = await c.query("SELECT openingTime,closingTime FROM SchoolTiming WHERE id=1");
    assert.equal(s.openingTime, "08:00");
    assert.equal(s.closingTime, "15:00");
    assert.equal(Number((await c.query("SELECT COUNT(*) n FROM AuditLog"))[0].n), 11);
    assert.equal(Number((await c.query("SELECT COUNT(*) n FROM AssignmentInterval"))[0].n), 2);
    assert.equal(
      Number(
        (await c.query("SELECT priceAtPurchase FROM SchoolSubscription WHERE id=1"))[0].priceAtPurchase,
      ),
      200.25,
    );
    assert.ok((await c.query("SELECT archivedAt FROM Section WHERE id=1"))[0].archivedAt);
    const [release] = await c.query(
      "SELECT y.timetableState,JSON_LENGTH(v.snapshot) n FROM TimetableVersion v JOIN AcademicYear y ON y.id=v.academicYearId WHERE y.id=2",
    );
    assert.equal(release.timetableState, "PUBLISHED");
    assert.equal(Number(release.n), 1);
    await c.commit();
    console.log(
      "Backfill verified on disposable fixture. Preserved 11 events and historical price, restored two intervals and one timetable.",
    );
  } catch (error) {
    await c.rollback();
    throw error;
  } finally {
    await c.end();
  }
}
await rehearse(true);
await rehearse(false);
