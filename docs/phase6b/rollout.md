# Phase 6B migration and recovery

**Local rehearsal only. Production BLOCKED.** No deployment or production data conversion is authorized. Use MySQL 8.0.45 with enforced CHECKs and functional indexes. Keep the existing Prisma migration and the Phase Two and 5B packages intact. The Phase Six proposal is superseded. Do not apply proposed.sql alongside this package.

## Rehearsal

From the project root on Windows with MySQL Server 8.0 installed, run the following after installing the locked dependencies. The rehearsal requires the existing definitions-only dist/phase3/base.sql artifact, outside source control. Supply a reviewed schema-only baseline if rebuilding the workspace. Never substitute a school backup or production records.

```powershell
npm.cmd run prisma -- validate
npm.cmd run prisma -- generate
npm.cmd run build
node docs/phase6b/tests/run.mjs
```

The runner creates a unique dist/phase6b-* directory, starts a separate server on loopback port 45496 and checks the version, port and absolute data directory before creating phase3_test. It uses an ephemeral test password, loads baseline definitions, runs Phase Two 00 through 05 and 5B 00 through 04 with synthetic rows and reviewed test mappings, then runs 6B. The eleven Phase Two review tables and Prisma bookkeeping are excluded from application counts. The 5B package retains its original legacy reconciliation logic. No new module reads AuditLog for current business state.

The negative trial deliberately omits dates and rolls back. The positive trial uses tests/mappings.sql, checks preservation, commits and installs guards. A temporary fixture trigger simulates a document metadata failure only during API tests. The disposable instance shuts down after tests. Its synthetic files remain under the printed directory until cleaned up. Never reuse the test mappings, trigger or test storage unit elsewhere.

## Change ledger

The full column types, key order, named indexes and referential actions are in [01-expand.sql](01-expand.sql) and [04-guards.sql](04-guards.sql). Expansion adds 21 foreign keys and 17 explicit indexes, excluding implicit FK indexes and primary keys. Guards add nine CHECKs and five functional unique indexes.

| Existing state | Additions and purpose | Legacy handling and risks |
|---|---|---|
| Designation has scoped name and timestamps | isActive, archivedAt, school/activity index and archive check | Initially available. Confirm retired names before opening writes. Keep original IDs and unique names. |
| Teacher and Staff carry current state. User holds access | employmentType on both, User.suspendedAt, EmploymentPeriod with one employee FK, designation ID and name snapshot, type, start, end, opening and closing statuses, actors and reason. School/employee/time indexes and one open period per employee | Require reviewed start, prior status and any end. Only the evidenced baseline is imported. Reconcile inconsistencies with joining, leaving, archived and current state. No inferred gaps, earlier designations, suspensions or employment types. |
| StudentParent holds an existing pair | relationship, isPrimary, isEmergency, authorized, isActive, tenant pair key and GuardianChange snapshots indexed by school, child, parent and ID | Preserve previously linked access. No primary or emergency default, no global label copied. Review active grants against evidence before release. One active primary at most. |
| Admission has six legacy states | Append DRAFT, UNDER_REVIEW, WAITLISTED, REJECTED to the enum. Add applicationRef unique per school, documentsVerified, tenant identity key and AdmissionDecision with operation, status, reason, actor, verification and time | Preserve original status and store a BASELINE event. Unknown actors, references and reviews stay null. Creation time of the baseline is capture time. Do not infer rejection or historical approval time. |
| StudentAcademicRecord identifies a learner/year | closedAt, closureReason, tenant/year reference key and EnrollmentPlacement referencing record, class, section, starting/ending users. Index by record/time and class/section/time. Unique open record and open roll including unsectioned classes | Reviewed dates only. A current row cannot reveal earlier moves. Reconcile duplicate rolls, unresolved years, invalid sections and old attendance, marks or fees contradicting a placement. Keep annual uniqueness. |
| Legacy photo strings lack trusted metadata | PrivateDocument with one explicit school-bound owner, category, name, MIME, bytes, unique opaque key, checksum, uploader, verification and deletion metadata. School/owner/deletion indexes | No automatic file import. Review each photo, source, ownership, checksum and access before controlled ingestion. An unresolved photo blocks verification. Keep original references. |

## Release gates for a separately approved deployment

1. Restore and validate a backup on an isolated clone. Compare migration history, SQL mode, schema definitions, collations, timezone, table counts, foreign keys, checks, triggers and row totals. Freeze writers, workers and scheduled tasks during cutover. Budget rebuild space and metadata locks. Complete [Phase Two](../mysql-phase2/README.md) and [5B](../phase5b/rollout.md) first.
2. Run [00-preflight.sql](00-preflight.sql) in a dedicated session. Expect 64 application tables, 41 checks and four triggers. Review all output including duplicates, dates and photo references. Retain the same session for the temporary review tables. Reconcile every missing or contradictory source record before proceeding.
3. Apply [01-expand.sql](01-expand.sql) once. MySQL DDL implicitly commits. Load independently approved ReviewedEmployment and ReviewedPlacement rows using the types in 00. The fixture files illustrate column order only. Do not use row creation dates as evidence. If multiple undocumented intervals or ownership conflicts require conversion, stop for review.
4. Run [02-backfill.sql](02-backfill.sql) then [03-verify.sql](03-verify.sql) in that same session. The transaction remains open. Require zero issues, compare each source and destination count, verify references, history samples, school totals and payroll/payment balances. Roll back on any mismatch. Baseline checks assume one snapshot per source before new writes. Commit only after reconciliation.
5. Install 04 guards once. Verify 69 application tables, 50 checks, four original triggers and all named keys. Recheck schema parity and run scoped acceptance tests. Deploy the matching generated client and API together. Review role grants independently. Keep production documents disabled.
6. MySQL does not exclude arbitrary overlapping closed ranges. Service writes lock the school row within a transaction, validate transitions, ownership, eligible years, dates, seats and retained history, then audit. Direct writes must remain restricted. Check for drift after any exceptional maintenance.

## Recovery

On preflight failure stop before DDL. On DML failure roll back the open transaction and retain review evidence. On partial DDL, stop writers and compare installed objects to the ledger before a reviewed forward repair. Never rerun all ALTERs blindly. Retain additive objects and history. After cutover, stop writes and capture deltas including files. Roll back readers only if they can understand all stored states. Otherwise restore to a separate instance, reconcile committed changes and validate counts and checksums before switching. Do not truncate enum values, delete history or undo previous packages. Restore drills and production data reconciliation remain outstanding.
