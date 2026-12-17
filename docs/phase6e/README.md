# Phase 6E | 17 December 2026

**PARTIAL overall.** Local setup and regression passed. Production authorization policy and full historical reconstruction remain open. Phase Seven has not started.

Start with the [manual Postman guide](POSTMAN.md), [MySQL rotation and logging review](MYSQL-ROTATION.md), [local installation notes](SETUP.md) and [full historical attendance proposal](ATTENDANCE-PROPOSAL.md). The application listener returned HTTP 200 on GET http://localhost:8000/. Its process started after the configuration change. Login and business creation on v2 are reserved for the operator.

**Credential notice.** During enum inspection a driver error printed the local MySQL connection URL. The transient log was cleared and the script now uses separate connection options. Rotate the local MySQL credential in coordination with other users of the server. No Super Admin password or cookie was printed. No database account password was changed.

## Results

| # | Area | Status | Evidence and limits |
|---|---|---|---|
| 1 | Automated write isolation | PASS | [Six preflight cases](isolation.txt) and final suite. Explicit random test credentials, URL and adapter agreement, connected database, port and data directory verification. Both persistent names rejected. Cleanup scoped to the verified disposable instance. |
| 2 | Local school_saas_v2 | PASS | MySQL 8.0.45 localhost port 3306. Initialized only after checking for existing objects. Ignored local configuration switched after verification. Prisma CLI and runtime independently selected v2. |
| 3 | Application tables | PASS | [69](database.json), plus Prisma history. 69 primary keys, 197 foreign keys, 468 indexes including 196 unique indexes counting primary keys. |
| 4 | CHECK constraints | PASS | 50, matching the reference. |
| 5 | Custom triggers | PASS | 4, matching the reference. No count differences. |
| 6 | Migration history | PASS | Four completed checksummed migrations in the fresh chain. Prisma status up to date. Existing migrations unchanged. [Reproduction](SETUP.md). |
| 7 | Administrator | PASS | Faizy Super Admin, mdgmfaizy512@gmail.com. Verified active, schoolId null, system SUPER_ADMIN, one role membership, hashed password and required change. Repeated bootstrap preserved the account. No demo rows. |
| 8 | Platform grants | PASS | [28 mapped permission keys](bootstrap.json) derived from the registered platform, plan and permission routes. Production sign-off remains open. |
| 9 | Scheduler | PASS | Both change enums matched the generated client. Direct processDue and cleanup succeeded on empty v2. Observed 06:05 and 06:06 UTC, repeated at [10:31 and 10:32 UTC](scheduler.json) with zero logged failures. No P2021. Disposable checks exercised expiry reconciliation, removal of an expired token and retention of a live session. |
| 10 | Platform login | PASS | POST /api/auth/super-admin/login. Disposable global login requires no subscription. HttpOnly access and refresh cookies accompany the user object. First login on v2 remains manual. |
| 11 | Manual Postman | PASS | [Instructions and payloads](POSTMAN.md). Import [Manual](../../postman/School-ERP-Manual.postman_collection.json) and [Local](../../postman/School-ERP-Local.postman_environment.json). Postman v2.1 collection schemas validated. No desktop import or business writes on v2. |
| 12 | Frontend TypeScript | PASS | [204 initial errors](client-before.json) to zero. Strict project configuration retained. [Groups and remaining UI caveats](FRONTEND.md). |
| 13 | Builds and Prisma | PASS | [Verification](verification.txt). Prisma validate and generate, backend type check and build, client type check and Next production build with 105 static pages. |
| 14 | RBAC | PARTIAL | [Nine role examples](ACCESS.md). Recheck role changes after locking, protect reserved roles, require teacher section scope. Production mappings and exhaustive authorization combinations remain open. |
| 15 | Tenant isolation | PASS | Tested two schools, scoped directories, records, role delegation, explicit denial, calendars, family and teacher examples. Coverage is limited to executed cases. |
| 16 | Historical eligibility | PARTIAL | [Resolver, decisions and schema proposal](ATTENDANCE.md). July and August transfer, withdrawal, readmission, leave, rejoin, suspension, assignment, timezone, calendar and year boundaries tested. No new attendance API. Missing audit and past policy evidence cannot be recovered reliably. |
| 17 | Backend Node suite | PASS | [76 passed](node-results.txt), zero failed, cancelled or skipped. The final run used a new disposable instance after correcting test teardown and the student directory expectation. |
| 18 | Newman and route coverage | PASS | [407 requests and 1,347 assertions](newman.json), zero failures or pending requests. [318 distinct Newman routes, 360/360 successful across both suites](counts.json). [Inventory](ENDPOINTS.md), [sessions](SESSIONS.md) and [matrix](ROLE-MATRIX.md). |
| 19 | Frontend contracts | PASS | [22 passed](frontend-results.txt), including the previous 19 service corrections. Mocked service coverage only. |
| 20 | Production dependencies | BLOCKED | See open items below. |
| 21 | Files | PASS | See change inventory below and [frontend paths](CLIENT-FILES.md). |
| 22 | Previous database and backup | PASS | No Phase 6E writes, resets or migrations on school_saas. Existing backup preserved. No historical data copied. |
| 23 | Phase Seven readiness | BLOCKED | Approval required. Phase Seven implementation is NOT IMPLEMENTED. |

## Open items

- Production payment gateway, SMTP, document storage, storage metering, distributed rate limiting and deployment infrastructure remain unverified.
- Historical data reconciliation, production role mappings, commercial subscription policies and scheduled-job reliability remain open. Local cron observations cannot establish production reliability.
- Individual elective registration and chapter-level syllabus progress remain unimplemented or unverified. Production migration rollout is separate.
- Review the [historical evidence proposal](ATTENDANCE.md) before authorizing any schema work. Confirm local day cutoff, leave and suspension semantics, calendar precedence and correction rights. No new DDL for historical eligibility was applied.

## Change inventory

- Configuration and database work includes the ignored .env, prisma.config.ts, prisma/fresh-migrations with four SQL packages and lock file, src/config/testTarget.ts, src/config/prisma.ts, scripts/fresh-local.mjs, scripts/bootstrap-local.mjs, scripts/bootstrap-local.ps1 and scripts/observe-local.mjs. Prisma generated artifacts were refreshed.
- Authorization and attendance work under src/models includes auth/auth.repository.ts, role/role.service.ts, people/core.ts, academic/core.ts and studentAttendance/{attendance.utils,eligibility,studentAttendance.controller,studentAttendance.service}.ts.
- Tests and tooling include unit/{fixture,access.test,isolation.test,phase6,phase6d.test,phase6e.test}.mjs, docs/phase6c/{generate,workflow,run,report}.mjs and docs/phase6e/evidence.mjs.
- Postman files include both collections, Local and Disposable environments, README, TEST-RESULTS and API-COVERAGE. This directory contains the evidence, generated contracts, matrix, counts, session coverage and implementation notes. Generated build output and credential material are excluded.

