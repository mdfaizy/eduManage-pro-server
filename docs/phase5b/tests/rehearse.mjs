import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import mariadb from "mariadb";
const read = (f) => fs.readFileSync("docs/phase5b/" + f + ".sql", "utf8");
const db = {
  host: "127.0.0.1",
  port: 45493,
  user: "root",
  password: process.env.PHASE3_TEST_PASSWORD,
  database: "trial5b",
  multipleStatements: true,
};
assert.ok(db.password);
async function rehearse(negative) {
  const c = await mariadb.createConnection(db);
  try {
    const [r] = await c.query("SELECT @@datadir dir,DATABASE() db");
    assert.equal(path.resolve(r.dir), path.resolve("dist/phase3/db"));
    assert.equal(r.db, db.database);
    assert.equal(Number((await c.query("SELECT COUNT(*) n FROM AuditLog"))[0].n), 11);
    const script = read("02-backfill");
    await c.query(
      negative
        ? script.replace(
            "START TRANSACTION;",
            `START TRANSACTION;
 INSERT INTO AuditLog(schoolId,userId,entity,entityId,action,newData) VALUES
 (1,1,'AcademicYear',1,'academic.activate',JSON_OBJECT('id',1)),
 (1,1,'SchoolTiming',1,'academic.update',JSON_OBJECT('id',1)),
 (1,1,'TimetableYear',2,'academic.unpublish',JSON_OBJECT('id',2));`,
          )
        : script,
    );
    await c.query(read("tests/mappings"));
    const errors = (await c.query(read("03-verify"))).flat();
    if (negative) {
      assert.ok(errors.some((x) => x.year === "year" && x.id === 1));
      assert.ok(errors.some((x) => x.year === "year" && x.id === 2));
      assert.ok(errors.some((x) => x.timing === "timing" && x.id === 1));
      await c.rollback();
      console.log(
        "Reconciliation gate caught conflicting closure, incomplete timing and unverifiable release. Rolled back.",
      );
      return;
    }
    assert.deepEqual(errors, []);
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
