# Access and subscription review | PARTIAL

[Router requirements](ROLE-MATRIX.md) cover 360 method/path pairs. The scope and key columns are derived from mounted routes, permission names and resource middleware. The role columns describe general constraints. They cannot replace the database grants, service checks or an approved grant list. [Executed sessions](SESSIONS.md) separately associate each ordered Newman request with its preceding sign-in. A route absent for a role is untested for that role.

| Identity | Confirmed local scope | Still open |
|---|---|---|
| SUPER_ADMIN | Global fixture has no school or subscription. Platform login, plans, school approval and platform billing run before tenant sign-in. | Approved production key list and bootstrap. |
| SCHOOL_ADMIN | Broad synthetic grants drive the main school. A second administrator reads the independent trial school and current plan with only school.read and subscription.read. | Complete production policy, all record relationships and every module under minimal grants. |
| PRINCIPAL | Own school profile and identity. | Academic, employment, finance and correction authority. |
| ACCOUNTANT | Own school profile and identity. | Separation of collection, refunds, waivers, settlement and exports. |
| RECEPTIONIST | Own school profile and identity. | Which admissions, guardian and contact fields can be viewed or modified. |
| TEACHER | Current identity. Existing regressions include assignment and scoped learner reads. | Historical duty coverage and correction rights. |
| STAFF | Identity and employment workflows. | Department-specific grants. |
| PARENT | Identity, linked learner and unlink regressions. | Approved family document categories and prior-year access. |
| STUDENT | Identity and existing self-access regressions. | Historical access and private file visibility. |

Only school.read was attached to the three new test roles. No production mappings were changed. The current client uses cookie-based sessions. Client role labels or cached profile data cannot determine authorization.

## Evidence boundaries

- Existing Node coverage includes direct deny precedence, protected roles, school code and identity, token lifecycle, separate school records, assignment scope, related academic objects, transfer history, private documents and bulk/export examples. The updated Postman workflow checks the signed-in school ID, code and plan in separate sessions. An own-school success does not establish rejection for other tenants. No all-endpoint proof for query/body schoolId, nested writes, financial graphs, pagination, dashboards, subscriptions, search, imports or exports is claimed.
- The payment history filter is an optional studentFeeId on the existing list. The controller accepts positive decimal Int IDs and returns 400 for invalid values. The repository retains the authenticated school filter and shares the query predicate between rows and count. No client tenant field is required.
- Entitlements accept an active school with a current ACTIVE or TRIAL term. The platform session is independent. The current implementation treats structured module lists as opt-in and legacy feature maps differently. The existing suite exercises blocked states, trial conversion, failed and successful billing, expiry, plan changes, class capacity and races for student, staff and teacher slots. Separate 6D checks cover feature configuration, administrator plan fit and repeat reconciliation on one expired test school. A single processSchool call sequence is not a running cron test.
- Student restoration reserves a slot for a deleted student. Current usage counts non-deleted identities or records, which can include inactive ones. Administrator count includes non-deleted school administrators. Staff limit is in the plan features. Review the commercial treatment of inactive staff, school restoration, reactivation, administrator provisioning and every batch combination. No billing policy was changed.
- Document access requires exactly one school-scoped owner, the owner module read right and feature, and document.employee for employee records. The public field selection excludes storage paths. The local adapter retains validated PNG only. Existing regressions cover size and MIME rejection, content, names, failed persistence cleanup, quota, verification, restricted access, download and retirement. Full guardian/student visibility, all upload and download combinations, production content scanning, persistence, retention, storage units and metering remain unverified.
- No penetration test or new adversarial testing was conducted. Existing regression evidence is limited for object and function authorization, authentication, unsafe file handling and data exposure. No exhaustive mass assignment, injection, resource exhaustion, operational configuration or endpoint-by-role verification is claimed. No new production vulnerability is classified as confirmed or corrected from these results.

## Test isolation incident

An intermediate 6D test imported the entitlement module before the fixture initialized the Prisma environment. Prisma cached a client for the configured school_saas database. A synthetic Plan create was attempted through that client. MySQL rejected the statement because the table has no currency column. No plan was inserted. The fixture stopped at that first creation. No migration, seed, backfill or persistent schema change was performed. This intermediate run did not satisfy the intended isolation boundary.

The runner now sets DATABASE_URL and all runtime adapter variables to its verified random instance before importing application code or spawning workers. unit/fixture.mjs also queries the Prisma pool itself and checks database name, datadir and port before starting the HTTP fixture or writing synthetic data. The new entitlement test requires the disposable environment. The former direct MariaDB preflight remains in place.
