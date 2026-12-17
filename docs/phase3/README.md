# Phase Three backend report

**Build passed. Production rollout is blocked by database and access-policy reconciliation.** No migration, seed or data change was made against the existing database. The corrected schema, provider and migration history were preserved. No full business module audit was started.

## Results

Component | Status | Evidence and limits
---|---|---
3A Backend compatibility | PASS | Strict TypeScript diagnostics went from 137 to 19 to zero. Subsequent request typing and Prisma extension changes were also compiled and corrected. npm build and compiled application import passed.
3B Authentication | PARTIAL | Isolated login, recovery, invitation, account eligibility, mandatory change and session tests passed. Email transport was stubbed. Production proxy, cookies, rate limiting and delivery require environment checks.
3C Permissions | PARTIAL | Scoped role and user mutations, permission distribution, denial precedence and platform restrictions implemented. Existing role names and entitlements need an approved data mapping.
3D Tenant isolation | PARTIAL | Shared request guard and Prisma extension tested with two schools. Coverage does not prove all nested relations, raw reports, exports, jobs or business workflows.
Tests | PASS | Three unit tests and twelve isolated integration scenarios. Node reported 16 passes including the parent suite, zero failures and zero skips.
Lint | NOT IMPLEMENTED | No ESLint dependency, configuration or script found.
Existing database deployment | BLOCKED | Phase Two SQL is pending review, reconciliation, backup and explicit approval.

See the [initial diagnostics by module and cause](diagnostics.md), [file inventory](files.md) and [Phase Two SQL review](../mysql-phase2/README.md). Inspected the Phase Two report, split schema and generated client, package and TypeScript configuration, app/server, Prisma connection, router, request types, middleware, token/password/mail and cron utilities, active and legacy authentication code, users, roles, permissions and their assignment code. Reviewed affected business source for compilation, request context and query shape only. Assignment directories with no active implementation were left alone. No existing seed or test framework was found.

## 3A Compatibility

- Normalized native ESM paths and generated client imports. The build copies the generated client beside compiled JavaScript. The old authentication entry points re-export the active implementation. Added only declarations for bcrypt, Nodemailer and cookie-parser. No compiler checks were disabled.
- Corrected request parameter types, nullable capacity, validation, school service and plan route imports, MySQL filters, DTOs, role/identity lookups, year and tenant fields, attendance records and assignment inputs. Removed unused grade order/toggle repository methods for fields or operators absent from the schema. The active grade toggle service remains.
- Payment data comes from Payment, receipt details from linked receipts, and admission numbers from current academic records. Corrected receipt parameter order, report pagination and stale name filters. Existing reporting Number conversions remain. Verify financial rounding and returned report shapes with real frontend fixtures before rollout.
- Compatibility assumptions include a monthly cron charge based on FeeStructure.monthlyFee for the enrollment year, original payment method for the legacy refund helper and the selected plan price/currency for trial snapshots. These are not a financial workflow sign-off. Review before enabling scheduled billing or operational finance.

## 3B Authentication contracts

All paths below are relative to /api. Cookie names accessToken and refreshToken are unchanged. Login returns a safe user projection, with roles as names and effective permissions as keys. The former raw Prisma object and nested account data are intentionally excluded. GET auth/me returns success and data, including schoolName.

Method | Path | Input or behavior
---|---|---
POST | auth/register-school | schoolName, schoolEmail, adminName, adminEmail, password and optional schoolCode. Returns generated or supplied code. Grants a school-scoped system SCHOOL_ADMIN role, without implicit permissions.
GET | auth/verify-email | token query parameter. One-use verification of a pending registration. Cannot unblock a blocked school.
POST | auth/login | Mandatory schoolCode, exactly one of email or mobile, and password. No OTP.
POST | auth/super-admin/login | Separate platform login with email or mobile and password. Requires a global system SUPER_ADMIN assignment and no school code.
POST | auth/refresh | Rotates the refresh cookie and issues a new access cookie.
POST | auth/logout | Revokes the presented refresh session and clears both cookies.
POST | auth/logout-all | Revokes every refresh session of the authenticated account.
GET | auth/me | Current database-backed identity.
POST | auth/forgot-password | email and schoolCode for school accounts. Without a code only a global system administrator is considered. Generic response.
POST | auth/reset-password | token and password. One-use link, 15 minute expiry.
POST | users/set-password | Existing invitation endpoint. token and password, 24 hour link.
POST | auth/change-password | currentPassword and newPassword. Requires re-login after success.

- School codes are trimmed and uppercased, emails trimmed and lowercased, Indian mobiles reduced to ten digits. Normalize legacy stored values before rollout. Existing password login remains available, new passwords require at least twelve characters with letters and digits and a maximum of 72 UTF-8 bytes. Temporary accounts use a random hashed placeholder and a setup link. Student/parent setup no longer returns temporary credentials. An existing inactive, unverified parent identity must match the invitation email because Parent already requires a linked User.
- Account lock lasts 15 minutes after five failed attempts. Authenticated requests check active, deleted, locked and email verification state, school and current subscription. Mobile-only identities have no email verification requirement. The adopted policy permits an ACTIVE school with a current ACTIVE or TRIAL period and denies expired access. No grace period or read-only mode is assumed. Registration alone grants no subscription.
- JWT signing requires JWT_SECRET with at least 32 bytes. Access lifetime is 15 minutes with issuer, audience and algorithm validation. Refresh sessions last seven days from rotation. Opaque tokens use SHA-256 hashes. Identity and authorization are reloaded per protected request. Old access cookies cease working after rotation. A replay of a consumed unexpired token revokes all refresh sessions for that user, including a concurrent winner. Clients should serialize refresh. Old pre-rollout JWTs require fresh login. Used tokens remain until expiry. Password changes and resets revoke outstanding tokens.
- Set FRONTEND_URL to the actual matching origin. Configure HTTPS and NODE_ENV=production for Secure, HttpOnly, SameSite Strict cookies. Cross-site frontend hosting requires a separate reviewed cookie policy. State-changing cross-origin browser requests are rejected. Configure mail delivery and verify links. Email delivery occurs after commit. Provision a retry process for failed invitations. Per-IP limits are process-local and require a trusted proxy and shared limiter review before multi-instance deployment.

## 3C Role and permission contracts

- Users retain invitation, listing, detail, PATCH, status, soft delete, assign-role and permission grant/revoke/read routes. Name edits and status changes use separate strict payloads. Invite requires user.create and role.assign. Other keys are user.read, user.update, user.status, user.delete, user.permissions.assign and permission.read. Use POST /api/users/assign-role with userId and roleId. Role reads, writes and assignment operations use role.read, role.create, role.update, role.delete and role.permissions.assign. Role deletion uses DELETE /api/roles/:id. Existing assign-permissions is additive.
- Role inheritance is followed by explicit grants and then denials. Legacy ASSIGN_ROLE, DELETE_ROLE, EXPORT_REPORT, MARK_ATTENDANCE, UPDATE_PERMISSION and DELETE_PERMISSION map to canonical dotted keys. No implicit administrator bypass. School administrators cannot delegate outside their own permission set or grant platform/SCHOOL_ADMIN roles. Protected role definitions are immutable through school management. School user changes exclude self and protected administrative accounts. Global permission catalog writes require platform identity and permission.create, permission.update or permission.delete.
- The proposed scripts/prepare-roles.mjs helper accepts an explicit transaction, scope and reviewed role-to-key mapping. It adds missing grants idempotently and stops on existing non-system role collisions. No automatic invocation, production account creation or hardcoded password. Provisioning a real platform administrator and approving each school's grants remain operator decisions. No production seed was run. Unmapped roles can log in but cannot use gated resources.

## 3D Scope and remaining checks

- School operations derive schoolId from the authenticated principal. No platform impersonation or cross-school selector was introduced. URL, body and query checks reject conflicting tenant hints and common nested write operators. The shared router gates mounted business endpoints using the resource map in src/middlewares/tenant.middleware.ts. Ordinary methods require read/create/update/delete. Special cases include fees.collect, fees.refund, report.export and attendance.mark. Teaching assignments and enrollment history need review for legacy yearless rows.
- Parent/student accounts are restricted to linked/own single-student reads. Teachers have assigned class reads, own timetable and attendance guarded by the existing attendance service. Other access for these profiles is denied until separately approved. Accountants require explicit resource grants. There is no payroll API mounted here.
- AsyncLocalStorage scopes top-level school-owned queries and writes. This is complementary to Phase Two composite foreign keys. It does not recursively rewrite nested Prisma operations, raw SQL, global mapping tables or calls outside a scoped request. Existing raw report and attendance paths use explicit school predicates and need workflow coverage. The fee cron operates across schools with explicit school/year lookups. Cleanup is global by token expiry. No shared tenant cache was identified. Do not infer exhaustive isolation for future endpoints or jobs.
- No unrelated module implementation or deployment was performed. Next approval should confirm role mappings, subscription expiry policy, permission coverage, email and cookie deployment conditions, and the Phase Two migration gates before the next business module review.

## Reproduction and evidence

Executed Prisma validate, generate and a from-empty schema diff using the installed Prisma CLI, tsc --noEmit, npm run typecheck, npm run build and a compiled app import. No Prisma migration command or db push ran. The npm installation reported an engine warning for a transitive Prisma streams package on Node 20.20.2. All listed checks nevertheless succeeded.

Tests use Node's test runner. Build first. npm test runs the unit tests and skips integration when PHASE3_TEST_PASSWORD is absent. The executed integration run used a newly initialized MySQL 8.0.45 instance bound to loopback port 45493, dedicated dist/phase3/db directory and phase3_test schema, with ephemeral credentials. The directory was verified before applying the from-empty SQL and Phase Two 05-guards.sql to that instance only. The suite rechecks the directory, schema name and 59-table count before writing synthetic rows. No production records were copied. The disposable server was shut down and its data and local credentials removed.

The tests cover denial precedence, normalization, asynchronous scope separation, duplicate school identities, mobile/email login, platform separation, inactive/deleted/locked accounts, school and subscription eligibility, expired JWT, mandatory change, protected roles, cross-school assignment and delegation, student and parent links, teacher assignment, invitation/reset/verification reuse, lockout expiry, successful rotation, concurrent replay, logout, logout-all, password change and repeated role provisioning. SMTP is stubbed. Production mail, distributed rate limits, long-running concurrency, all role combinations and full business endpoint coverage remain unverified.

