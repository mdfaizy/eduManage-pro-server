# Phase Four review

**Local implementation and validation complete. Production rollout remains blocked.** No existing database changes, seeds, backfills, migration edits, real payments or outbound email. Prisma models and migrations are unchanged. See [Phase Two](../mysql-phase2/README.md), [Phase Three](../phase3/README.md) and [the test summary](test-results.txt).

## Status

Area | Status | Result
---|---|---
Super Admin | PASS | Protected dashboard, school search, subscription monitor, transaction and revenue views, SaaS audit history.
Schools | PASS | Profile, branding URL, address, settings, timezone, block, unblock, activation, soft deletion and restoration.
Requests and onboarding | PASS | Request locking, repeat approval, transactional provisioning and post-commit invitation retry tested.
Administrator provisioning | PARTIAL | Explicit permissions for new schools. Production mapping, SMTP and durable delivery automation remain pending.
Plans | PASS | Decimal prices, finite monthly through annual terms, feature configuration, status changes and audit history.
Usage and features | PARTIAL | Serialized capacity checks for class, teacher and student creation. Staff helper tested directly. No staff API or metered storage backend exists.
Subscription lifecycle | PARTIAL | Trial, activation, expiry, renewal, trial conversion, immediate upgrade and scheduled downgrade implemented. Commercial timing, proration and post-expiry policies need approval.
Manual billing | PARTIAL | Server-created invoices, explicit operator settlement, duplicate rejection, full offline refund recording and transaction history. No external verification or fund movement.
Gateway and webhooks | NOT IMPLEMENTED | No existing provider or webhook implementation was found. Provider adoption requires approval.
History and audit | PASS | SaaS mutations produce scoped audit records in their transactions. History starts with these writes. Existing legacy changes are not reconstructed.
Entitlement and isolation | PARTIAL | Separate RBAC and feature gates. Endpoint and capacity tests passed. Remaining business workflows need their own reviews.
Validation | PASS | Prisma validate and generate, from-empty diff, npm run typecheck, npm run build and isolated tests passed. No lint script is configured.
Deployment | BLOCKED | The Phase Two migration, production role mapping and environment checks are outstanding.

## Endpoint inventory

All paths are relative to /api. P means an authenticated global system SUPER_ADMIN plus every listed key. S means an authenticated, eligible school user with the listed permission. A permits either authenticated scope. There is no blanket administrator override. Only platform routes take an explicit tenant identifier.

Method | Path | Scope | Required keys
---|---|---|---
GET | /platform/dashboard | P | platform.dashboard.read
GET | /platform/subscriptions | P | platform.subscription.read
GET | /platform/revenue | P | platform.revenue.read
GET | /platform/transactions | P | platform.billing.read
GET | /platform/audit-logs | P | platform.audit.read
POST | /schools/requests | Public | Rate limited
GET | /schools/requests | P | platform.request.read
POST | /schools/requests/:id/approve | P | platform.request.approve, platform.school.create, platform.admin.provision, platform.subscription.manage
POST | /schools/requests/:id/reject | P | platform.request.reject
GET | /schools/admin-permissions | P | platform.admin.provision
POST | /schools/:id/admins | P | platform.admin.provision
POST | /schools/:id/admins/:userId/invite | P | platform.admin.provision
GET | /schools/me | S | school.read
PATCH | /schools/me | S | school.update
GET | /schools | P | platform.school.read
POST | /schools | P | platform.school.create
GET | /schools/:id | P | platform.school.read
PATCH | /schools/:id | P | platform.school.update
PATCH | /schools/:id/activate-user/:userId | P | platform.school.activate, platform.admin.provision
PATCH | /schools/:id/activate | P | platform.school.activate
PATCH | /schools/:id/block | P | platform.school.block
PATCH | /schools/:id/unblock | P | platform.school.unblock
PATCH | /schools/:id/restore | P | platform.school.restore
DELETE | /schools/:id | P | platform.school.delete
GET | /plans | A | plan.read
GET | /plans/:id | A | plan.read
GET | /plans/:id/history | P | platform.plan.read
POST | /plans | P | platform.plan.create
PUT | /plans/:id | P | platform.plan.update
PATCH | /plans/:id/status | P | platform.plan.update
GET | /subscriptions/current | S | subscription.read
GET | /subscriptions/history | S | subscription.read
GET | /subscriptions/transactions | S | billing.read
GET | /subscriptions/:schoolId/history | P | platform.subscription.read
POST | /subscriptions/:schoolId | P | platform.subscription.manage
POST | /subscriptions/:schoolId/changes | P | platform.subscription.manage
POST | /subscriptions/:schoolId/reconcile | P | platform.subscription.manage
POST | /subscriptions/:schoolId/:id/cancel | P | platform.subscription.manage
POST | /subscriptions/:schoolId/transactions/:id/manual | P | platform.billing.record
POST | /subscriptions/:schoolId/transactions/:id/refund | P | platform.billing.refund

## Contracts and decisions

The school and plan routers were previously unmounted. Subscription route files were empty. The existing school detail/list, activate-user and plan CRUD conventions now have protected mounts. The old top-level plan code is a compatibility export of the canonical module. Internal callers of the unused legacy trial shortcut must switch to the subscription workflow.

- School list accepts search, status, deleted, page and limit. Paged lists default to 25 with maximum 100. Profile fields include name, email, phone, address, city, state, pincode, board, logo, slug and timezone. The logo is an HTTPS URL. Codes are unique and generated when omitted. Block and rejection require reason. Block and soft deletion revoke tokens. Restore preserves the previous school status.
- Preferred intake is POST /schools/requests with schoolName, email, phone and optional notes. Approval takes adminName, adminEmail, adminPermissions, planId, trial and optional code. Reviewers must select keys from the administrator catalog. Repeat approval returns the original school ID and does not send another invitation. The single transaction contains school, roles, administrator, subscription, invoice where needed, review status and audit writes. Password setup delivery is a separate post-commit step. FAILED means retry using the returned userId. The retry rotates the setup link. Delivery interruption is recoverable through explicit retry, with no automatic retry queue.
- POST /schools creates a pending school. Provision its first admin with adminName, adminEmail and adminPermissions before there are any users or roles. Activate before assigning a plan. The legacy POST /auth/register-school still creates a pending school and administrator. GET /auth/verify-email verifies that user. Platform activation is now required separately, and no subscription or permissions are silently granted. The existing legacy role needs an approved mapping.
- Plan inputs include code, name, decimal price, billingCycle and optional currency, trialDays, studentLimit, teacherLimit, adminLimit, classLimit, storageLimit, description, sortOrder, isActive and features. Numeric limits use JSON numbers. Money accepts up to two decimal places and API Decimal values serialize as strings. Set features.staffLimit for staff capacity. Use features.modules as an explicit boolean map keyed by the resource names in src/middlewares/tenant.middleware.ts. A missing key in that map denies the module. Legacy arrays are allowlists. Flat legacy objects restrict keys explicitly set to false and otherwise preserve access. The school still needs RBAC grants. Catalog deactivation prevents new sales and leaves purchased terms intact. Live capability and limit edits affect existing subscribers. Price snapshots remain fixed. A referenced cycle or currency requires a new plan.
- Create a subscription with planId and trial. Trials use the configured days, price zero and require no prior subscription. Paid orders await manual settlement and zero-price terms activate immediately. Finite cycles use UTC calendar months with month-end clamping. No artificial duration is assigned to LIFETIME or legacy plans lacking a cycle. Those plans cannot open paid terms until a finite cycle or a separate approved perpetual-term design is available.
- Changes require fromSubscriptionId, planId and changeType. RENEWAL requires the same plan. DOWNGRADE uses a lower price in the same cycle and starts at expiry. TRIAL_CONVERSION starts a full term. UPGRADE uses a higher price in the same cycle and credits the unused old price against the new price for the remainder of the term. Remaining milliseconds are divided by the original term length. Each component rounds half up to cents. The quote is fixed when requested. Only one outstanding order per school is accepted. An expired school requires platform action to start a replacement term. ACTIVE and TRIAL eligibility remains bounded by the subscription interval. No grace period was added.
- Paid future terms use the available PENDING_PAYMENT value with a SUCCESS transaction and SCHEDULED change. Read all three together. The minute job in utils/cron.ts and explicit reconciliation expire old terms and activate due changes under a school lock. A lower plan is checked against usage both at selection and activation. If usage grows beyond its limits the activation requires operator attention. No records are removed to fit a plan. The job requires a running server and operational monitoring.
- Manual settlement is an offline operator action only. Check bank evidence independently before recording subscriptionId, reference, exact amount, currency, paymentId and SUCCESS or FAILED. The reference must be the server-issued invoice UUID. Duplicate matching evidence is idempotent. A mismatching reference, school, amount, currency or reused payment ID cannot authorize a different invoice. There is no school-facing success callback. The backend cannot independently confirm bank evidence without a provider. Refund recording uses the same evidence with reason instead of status. It records a full external refund only after cancellation, expiration or reversal of a future scheduled term. No partial refunds, tax calculation or statutory invoice generation are included.
- Platform revenue is a grouped summary of current SUCCESS and REFUNDED ledger rows by currency, using updatedAt for from and until. Transaction listing filters createdAt. These dates are inclusive from and exclusive until. This is a reconciliation summary, not an immutable accounting-period ledger. Platform reports never aggregate student payments. Audit history is filtered to SAAS actions. Platform audit queries accept entity, entityId and schoolId.
- The permission mapping and payment gateway proposals are in [rollout.md](rollout.md).

## Validation and changed files

The isolated MySQL 8.0.45 server used loopback port 45493 and a separate verified directory under dist/phase3/db. Its schema was built from empty with the 59 Prisma tables and Phase Two SQL guards. Tests used synthetic identities and schools, stubbed mail and simulated manual receipts. The final Node run reported 26 passes including two parent containers, zero skipped and zero failed. There were three unit tests, twelve Phase Three integration scenarios and nine Phase Four scenarios. Tests include competing approvals, rollback, invite failure/retry, concurrent capacity, authorization, cross-school transaction rejection, duplicate settlement, proration, conversion, upgrade, scheduled downgrade, expiry, renewal, failed billing and refunds. Due dates were moved in the isolated fixtures to exercise reconciliation. The clock-driven job, real bank reconciliation, SMTP and provider webhooks were not exercised. The disposable server was shut down and removed. See [Phase Three test setup](../phase3/README.md) for the required environment. A test run without the disposable credentials skips the database suite.

- src/models/school/ — platform.routes.ts, school.routes.ts, school.controller.ts, school.service.ts, school.repository.ts, school.validation.ts and onboarding.service.ts.
- src/models/plan/ — plan.route.ts, plan.controller.ts, plan.service.ts, plan.repository.ts, plan.validation.ts and entitlements.ts.
- src/models/subscription/ — subscription.route.ts, subscription.controller.ts, subscription.service.ts, subscription.types.ts and subscription.validation.ts.
- src/routes/index.ts, src/middlewares/tenant.middleware.ts, src/middlewares/subscription.middleware.ts, src/middlewares/error.middleware.ts, src/utils/cron.ts and src/models/auth/auth.service.ts.
- src/controllers/plan.controller.ts, src/services/plan.service.ts and src/repositories/plan.repository.ts now re-export the canonical implementations.
- Only capacity hooks changed in src/models/class/class.repository.ts, src/models/student/student.repository.ts and src/models/teacher/teacher.repository.ts. No academic module audit was performed.
- unit/phase3.test.mjs, unit/phase4.mjs and docs/phase4/. Prisma Client was regenerated from the unchanged schema.

Next recommended phase after approval is academic-year and class management. Production rollout is a separate approval decision.

