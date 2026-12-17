# Phase Six rollout

Production is blocked. No database migration, production grant, backfill or real email delivery is authorized by these instructions.

## Local verification

The harness requires a disposable MySQL 8 instance bound to 127.0.0.1 port 45493 with the exact dist/phase3/db directory and phase3_test database. It checks the selected database, data directory and application table count before running HTTP fixtures. Only supply the disposable password through PHASE3_TEST_PASSWORD. Run Prisma format, validate and generate, npm run typecheck, npm run build and npm test. Without this variable database suites skip. Each suite starts a fresh application process with its own login limiter and mock transport. Keep the production limit unchanged.

Use the 64-table Prisma target plus both packages' SQL guards for the API fixture. Rehearse the Phase Two and Phase 5B sequences separately on a definitions-only legacy copy with the existing synthetic data, mapping files and negative reconciliation test. Do not use real learner data or point test variables at a live database. Shut down and clean up after verification. See test-results.txt.

## Controls to review

1. Require verified backup, matching generated client, Phase Two and Phase 5B reconciliation and deployment approval. Review the Phase Six proposal separately. The SQL is an unapplied design draft and must be validated on a clone before approval for rollout. Never run it as part of these tests.
2. Preserve the current Phase Four policy. Every nondeleted teacher and staff member counts, including leave, resignation, termination and disabled login. Every nondeleted student counts, including suspension and withdrawal. Archive restoration rechecks reserve. A regular reactivation already occupies a slot. Only school administrator provisioning uses the administrator cap. No Phase Six endpoint creates an administrator. Plans with explicit modules must enable the corresponding resource keys. The existing staffLimit is in plan features. School-row locking serializes capacity-sensitive transactions. Draft admissions do not reserve seats or subscription slots.
3. Verify each school's protected role set, permission denials and feature map. New administrator selection keys are opt-in. No automatic grants. Review existing unlinked accounts before assignment. Invitation mail is outside the transaction. Retry explicitly after failed delivery. Confirm SMTP, sender, frontend setup URL and expiry in staging. Test competing status changes, withdrawal, leave, departures and account recovery.
4. Check directory filtering, page sizes, CSV downloads, reasons and audit data against retention policy. No unrestricted document links, photo upload, public file URLs or stored identity scans were added. File-specific authorization testing must wait for a private store. The unmounted document-route test proves denial only.
5. Deploy backend and UI together after approval. Verify manual admission conversion and its separate permissions, guardian link ownership, yearly roll/number rules and the status transition contract. Monitor unique conflicts, mail failures and lock waits. Roll back readers only after reconciling writes and preserving new rows and invitation state. Do not restore older mutation handlers against unreconciled data.

## Proposed roles only

- School administrators may receive reviewed people and enrollment keys. User creation and role assignment require the corresponding authority and grant subset. Keep platform keys separate.
- Principals may receive operational read, assignment, approval and closure keys. Require independent decisions for provisioning, bulk operations and access to guardian details.
- Teachers may receive student.read and enrollment.read limited to current assignments. Keep administrative exports off. Students and parents may receive student.read and enrollment.read for their own or linked records. The syllabus feature governs compulsory offering reads.
- Receptionists may receive admission.create, admission.read and admission.update for pending applications. Keep approval and conversion separate. Accountants should receive only limited student.read where necessary. No default document or bulk grants.

## Outstanding work

Dedicated staff APIs are local only. Production still requires Phase Two deployment, Phase 5B deployment, historical reconciliation, approved production role mappings, payment gateway integration, real SMTP verification, storage metering, final commercial policies, distributed rate limiting, infrastructure, scheduled-job reliability, chapter-level progress, elective registration and remaining business authorization. Review the schema gaps and operational decisions before approving the next phase. Attendance, fees, payroll and examination implementation remain outside this phase.
