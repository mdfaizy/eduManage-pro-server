# Phase Five rollout gates

## Production remains blocked

Keep Phase Two migration deployment and historical data reconciliation open. Do not run legacy SQL resets, deploy migrations, provision production permissions or seed production. Review the [schema proposal](schema-proposal.md) and take tested backups before any separate deployment decision. Reconcile null-year assignments, overlaps, legacy day names, clock strings, curricula, class and subject references, existing publication state and timezone changes school by school. Audit events currently drive lifecycle locks, section archives, timing bounds and timetable release status. Purging them could lose state. Require durable storage and retention controls first. Check direct writers in upcoming modules before relying on academic locks globally.

## Proposed role mappings

Review the endpoint table in README.md per school. Use only approved keys from academic/permissions.ts. New onboarding accepts an explicit subset. No default grants were applied.

- School administrator may receive the full school academic set after approval. Keep platform operations separate.
- Principal may receive read and operational CRUD keys. Approve activation, closure, deletion and publication individually.
- Teacher may receive class.read for assigned class detail, classTeacher.read and teacherSubject.read for own assignments, subject.read, syllabus.read and timetable.read. No history endpoints for restricted users. Current assigned lessons are visible after publication.
- Student and parent may receive subject.read, syllabus.read and timetable.read for current enrollment or linked children. No draft or administrative access. Class and section names appear in lesson details.
- Explicit denials and subscription features continue to apply. Verify new module keys for plans using explicit module maps. Legacy empty feature objects retain Phase Four behavior. No pricing or commercial policy changes.

## Validation and follow-up

Run Prisma validate and generate, npm run typecheck, npm run build and the Node test files named in package.json. The isolated suite requires its disposable loopback MySQL instance on port 45493, schema phase3_test, exact data directory dist/phase3/db, 59 tables from the corrected schema and Phase Two guards. The harness checks directory and table count before using synthetic schools. Without PHASE3_TEST_PASSWORD the integration suite skips. Never supply credentials for existing databases. Use a new verified disposable instance per run and confirm shutdown before cleanup.

Outstanding production work also includes payment gateway integration, real SMTP delivery, storage metering, staff APIs, final subscription rules, deployment infrastructure, distributed rate limiting, job reliability and complete business-module authorization. No external delivery or production deployment was tested. Recommend review of the schema decisions first, then teacher and staff management under separate approval. No downstream module started.
