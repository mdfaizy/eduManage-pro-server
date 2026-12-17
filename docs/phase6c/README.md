# Phase 6C | Local API verification

**PARTIAL** on 16 December 2026. Phase Seven has not started. The local results do not establish production readiness.

## Scope and evidence

| Measure | Result |
|---|---|
| Explicit Express registrations including health | 360 method and path pairs, all distinct |
| Implemented handlers | 360 mounted handlers with at least one successful HTTP example each. |
| Postman v2.1 | 390 requests across 54 folders, 318 distinct routes |
| Node regression suite | 54 tests passed including parent tests, 151 distinct routes with a 2xx |
| Combined | 360/360 (100%) with at least one successful response |
| Database rehearsal | MySQL 8.0.45, 69 application tables, 50 CHECK constraints, four triggers |

[Module results](../../postman/API-COVERAGE.md) count each pair once. [All routes](ENDPOINTS.md) link to source. [Contract evidence](contracts.json) includes request examples, observed keys and statuses. [Remaining routes](REMAINING.md) tracks missing positive examples. A single successful request does not establish that every lifecycle, error, filter, sort or pagination option works. All 44 route groups pass the minimum path check. Postman covers 318 distinct routes including negative cases. Node supplies the other 42 and the positive cases for four negative-only Postman routes. Unknown contract details remain marked. No exact duplicate registrations were found. Complete client usage, unused routes, registration order conflicts and an exhaustive review of every implementation layer remain unconfirmed.

[Frontend comparison](FRONTEND.md) classified 174 service calls. Twenty-three dynamic calls remain unresolved. Nineteen literal method/path combinations need review, including legacy singular forms and user creation paths. In studentDiscountService.ts line 175 the client uses POST and feeHeadIds. The working server contract is PUT /api/student-discounts/bulk with studentId and a discounts array. No client edits or compatibility aliases were added. The report export named pdf returned HTML in the local workflow. Do not assume it produces a PDF binary.

## Confirmed defects corrected

| Problem | Change | Regression |
|---|---|---|
| Automatic roll allocation could reuse a number left behind by a transfer | Use the section's placement history for the maximum assigned roll | unit/phase6.mjs covers enrollment after a move |
| December payment summaries built an invalid thirteenth month | Calculate calendar boundaries with UTC arithmetic using the existing Indian reporting offset | unit/phase6c.test.mjs covers December rollover and leap day. Newman exercises the payment reports. |
| Ten report and filter operations failed without a schoolId query value | Derive the school from the authenticated actor in the report controller | Folder 51 exercises all ten without a tenant query override |
| A fee waiver reduced the balance without updating the stored cumulative amount | Persist lateFeeWaived with the balance inside the existing transaction | On a base fee of 100, adding 10 in late fees and subtracting 20 paid and 4 waived leaves 86 due |

## Access and subscription evidence

| Area | Result | Evidence and limits |
|---|---|---|
| Authentication | PARTIAL | Newman runs six identity types with the HttpOnly cookie jar, sign-out and identity checks. The existing Node suite covers invitation redemption, eligibility, reset, expiry and session lifecycle. No manual token extraction. |
| Roles | PARTIAL | [Permission matrix](ROLE-MATRIX.md) derives requirements from route definitions and middleware conventions. Role columns are estimates of applicable scope. No approved principal, accountant or receptionist mapping was supplied. Existing tests cover explicit deny, protected roles, linked learners and assignments. No production grants were changed. |
| Tenant boundaries | PARTIAL | Two independent synthetic schools. Existing regressions cover selected foreign records, school queries, related academic data, guardian links, documents and scoped exports. Coverage of every direct, nested, bulk and export operation is incomplete. |
| Subscription limits | PARTIAL | Node covers trial conversion, expiry, feature checks, billing transitions and concurrent capacity including teachers, staff and students. Full administrator, restoration, reactivation and bulk limit combinations remain open. Sequential Newman calls provide no concurrency guarantee. |
| Documents | PARTIAL | Existing tests cover validated PNG, invalid and oversized content, unsupported MIME, name validation, failed-write rollback, cross-school scope, quota race, verification, download and retirement. Only local test accounting with synthetic units was checked. |
| Other document formats | NOT IMPLEMENTED | No JPEG, PDF or DOCX private upload support. [Optional format proposal](document-formats.md). |
| Production validation | BLOCKED | External services, production mappings, data reconciliation and deployment remain outstanding. |

[Access evidence](../../postman/SECURITY-TESTING.md) is limited to existing regression results and normal workflow contracts. No penetration testing, exhaustive security assessment or independently executed role-by-endpoint matrix was performed. The collection separates ordinary validation errors from successful requests. Dedicated adversarial folders are outside this delivery.

The late-fee check verifies a sequential waiver. Concurrent waiver requests and reconciliation of historical balances remain unverified. No historical data repair was attempted.

## Data safety and files

The runner verified the random data directory, server version and loopback port before loading definitions and synthetic records. It rehearsed Phase Two, 5B and 6B with their reviewed fixtures, checked verification results and removed the temporary failure trigger before the [catalog snapshot](database.json). The existing database received no migrations, backfills, seeds or test writes. No schema or migration package was edited. Disposable instances were shut down and their directories and temporary credentials removed.

- Changed src/models/studentAcademicRecord/studentAcademicRecord.service.ts, src/models/paymentReport/paymentReport.repository.ts, src/models/report/report.controller.ts and src/models/lateFeeWaiver/lateFeeWaiver.repository.ts. Added src/models/paymentReport/collectionDates.ts.
- Removed payment debug output from src/models/payment/payment.controller.ts and src/models/payment/payment.repository.ts. Updated unit/phase6.mjs and added unit/phase6c.test.mjs.
- Added the files under docs/phase6c and postman, including the generator, isolated runner, scenario definitions, route and frontend comparison scripts, captured results and guides. [Run instructions](../../postman/README.md) describe ignored local dependencies. [Detailed results](../../postman/TEST-RESULTS.md) separate Node and Newman. Pre-existing workspace changes are excluded.

## Decision before attendance

[Attendance readiness](attendance.md) is **PARTIAL**. Legacy reads, edits, policy and calendar operations were exercised in a single-placement example. Deletion of a populated session is restricted. A retention and correction policy remains open. Date-specific placement and employee eligibility are not reliably resolved by those workflows. Decide school-local cutoffs, leave and suspension treatment, working-day precedence and historical editing rights. Reconcile legacy interval gaps before relying on attendance results. No additional DDL is required for interval lookup. Immutable attribution would need separate approval.

Keep Phase Two, 5B and 6B deployment, historical reconciliation, production role mappings, gateway integration, SMTP verification, private production storage, storage metering, final subscription policies, distributed rate limiting, infrastructure, scheduled-job reliability, individual elective registration and chapter-level syllabus progress open.

Recommended next work is to close the remaining policy and test-depth gaps in 6C, reconcile the client contracts and approve attendance rules before authorizing Phase Seven.
