# Phase Six local review

Local scope only. **Production BLOCKED.** [Validation](test-results.txt) ? [Rollout](rollout.md) ? [Approval request](schema-proposal.md) ? [Unapplied DDL](proposed.sql).

## Module status

| Module | Local result | What is available |
|---|---|---|
| Designation | PARTIAL | School-defined names, descriptions, CRUD except deletion, employee assignment. No activation flag. |
| Department | NOT IMPLEMENTED | No existing model or approved organization rules. |
| Teacher | PARTIAL | Profile, code, designation, status, invitation and assignment checks. No employment timeline or independent suspension state. |
| Non-teaching Staff API | PASS | Dedicated local create, list, filter, detail, update, status, setup, retry and directory endpoints. Payroll links retained. Same profile/history limits as teachers. |
| Employee accounts | PASS | Tenant-bound system role, delegated permission checks, setup and retry, disabled no-login identity, revocation. |
| Parents and guardians | PARTIAL | Multiple links both ways, invitations, update and suspension. Relationship labels are per parent only. |
| Students | PASS | Existing profile fields, account provisioning, directory, activation and referenced-record protection. |
| Admissions | PARTIAL | Pending submission, review via detail, approval, rejection or cancellation and explicit conversion. Dedicated verification, waiting list and decision history require schema review. |
| Enrollment and history | PASS | Current and historical annual records, capacity, roll and admission number checks, initial section assignment, closure and documented withdrawal. |
| Transfers | PARTIAL | Initial placement and school leaving supported. No overwrite of established placement or cross-tenant transfer. |
| Annual subjects | PARTIAL | Compulsory class offerings by enrollment. No individual electives or inferred Grade. |
| Documents and photos | BLOCKED | No verified private document infrastructure. No upload or download route. |
| Directories | PASS | Filtered, paged lists and minimal CSV fields. |
| Import and export | PARTIAL | JSON previews and atomic imports for five resources, CSV export for employees and students. No spreadsheet or binary uploads. |
| Tenant isolation, permissions and limits | PASS | Local tested paths only. |
| Production | BLOCKED | See rollout gates. |

## API inventory

Paths are relative to /api. Use the named resource as the plan feature and permission prefix. A slash in the suffix column refers to the base path. Every route requires a school identity, current subscription or eligible trial, enabled module and explicit effective permissions. Platform identities have no implicit access. Teacher, student and parent scopes narrow these grants further. The Phase Six catalog extends the administrator selection list only.

| Base | Prefix | GET .read | POST .create | PATCH .update |
|---|---|---|---|---|
| /designations | designation | /, /:id | / | /:id |
| /teachers | teacher | /, /:id | / | /:id |
| /staff | staff | /, /:id | / | /:id |
| /parents | parent | /, /:id | / | /:id |
| /students | student | /, /:id | / | /:id |
| /admissions | admission | /, /reports, /:id | / | /:id |
| /student-academic-record | enrollment | /current/:studentId, /history/:studentId, /records, /promotion-students, /:id/subjects | / | ? |

| Additional paths | Required permission |
|---|---|
| PATCH /teachers/:id/status, /staff/:id/status, /parents/:id/status, /students/:id/status | Corresponding .status and user.status when managing a linked identity |
| POST /teachers/:id/invite, /staff/:id/invite, /parents/:id/invite | Corresponding .invite plus user.create and role.assign |
| PUT or DELETE /parents/:id/students/:studentId | parent.linkStudent and student.read, both modules |
| POST /students/enable-login | student.invite, user.create, role.assign |
| POST /students/link-parent | Legacy invitation only. student.invite, parent.invite, user.create, role.assign and both modules |
| DELETE /students/:id | student.delete and user.status for linked identity |
| PATCH /admissions/:id/approve, /reject or /cancel | admission.approve, admission.reject or admission.cancel respectively |
| POST /admissions/:id/enroll | admission.enroll, enrollment.create and student.create for a new learner or student.read for an existing one. Link and invitation permissions apply when requested. |
| PATCH /student-academic-record/:id/transfer | enrollment.transfer |
| PATCH /student-academic-record/:id/close | enrollment.close |
| PATCH /student-academic-record/:id/withdraw | enrollment.close, student.withdraw, user.status if linked |
| POST /student-academic-record/promote and /bulk-promote | enrollment.promote, student feature |
| POST /student-academic-record/revert-promotion | enrollment.revert |
| POST /teachers/import, /staff/import, /students/import, /parents/import, /admissions/import | Corresponding .import and .create plus normal creation prerequisites |
| GET /teachers/export, /staff/export, /students/export | Corresponding .export and .read |

Subjects also require the syllabus feature. Employee and guardian creation with a new identity requires user.create and role.assign. An existing employee account requires user.read and an unused, same-school identity with only the matching fixed system role. Role grants must be delegable. Linked name updates require user.update. The caller cannot choose a different role, credentials or new tenant through profile data.

## Contracts and changes

The existing teacher, student, admission and student-academic-record routes were reviewed and replaced in place. New groups are designations, staff and parents. Additions include explicit enrollment, annual subjects, direct student creation, directory export, imports, invitations, cancellation, withdrawal and placement operations. No frontend source was present. Test browser compatibility before deployment.

- Use positive numeric JSON IDs, YYYY-MM-DD dates, strict field lists and authenticated school context. Search lists by search, page, limit (default 50, max 100) and direction. The API returns {success,data} with optional invitations [{userId,status}]. Creation uses 201, reads and updates use 200. Errors use 400 for invalid fields, 401 for invalid sessions, 403 for disallowed access, 404 for unavailable targets and 409 for conflicts.
- Designations accept name and description. Employee creation accepts name, email or mobile, teacherCode or employeeCode, designationId (required for staff), gender, qualification, joiningDate and invite. Mobile uses the Phase Three normalization rules. Existing userId replaces new identity fields. Phone is an alias on creation. Employment codes are immutable. Omitted codes and admission numbers receive random prefixed identifiers. Profiles edit name, gender, qualification, joiningDate and designationId. No unverified account email replacement. Employee lists filter by status and designationId. Status takes ACTIVE, ON_LEAVE, RESIGNED or TERMINATED. Supply reason for nonactive transitions. Leave suspends login. Final departures cannot be silently reactivated. Teachers with open duties must first have lessons revised and assignments replaced or ended using the Phase 5B routes. Closed-year history remains intact.
- Teacher, staff and parent require User by schema. New identities are disabled until verified. Mobile-only profiles can receive email on the invitation endpoint. Email creation defaults to inviting unless invite is false. Failed deliveries are reported after commit. Retry the invite endpoint to rotate the unused setup link. Verified accounts return issued=false. All mail in tests was simulated.
- Parent accepts name, mobile, email, invite, guardianRelation, fatherOccupation and motherOccupation. Link individual children by ID. Matching names never merge people. Guardian details are separate from learner directories. Only dedicated linking routes establish a relationship. The older link-parent endpoint accepts parentId and email for invitation.
- Students accept name, studentCode, dob, gender, address, phoneNumber, email, parentIds and invite. Enable login with studentId and email. Student and parent status takes isActive. Student deletion is logical and blocked by linked records. Student profiles omit fee components, unrestricted photo URLs and credentials. Lists can filter active=true or false.
- Admission POST submits PENDING. Use GET for review, PATCH to edit pending applications and explicit approval for APPROVED. Reject and cancel map to CANCELLED. Conversion is separate from approval. Apply with studentName, academicYearId, classId, optional sectionId, optional existing studentId, relevant contact, guardian and previous-school fields. An existing association requires student.read. Duplicate screening uses matching learner/year and contact or class data. It is a heuristic, not an external application reference. Do not send sensitive government, medical or religious fields. No fees are created.
- POST /admissions/:id/enroll accepts parentIds, studentCode for new learners, admissionNo, rollNumber and invite. Link only verified guardian identities by explicit ID. No automatic identity matching or mandatory guardian-count policy. Conversion validates capacities again, commits students, guardian links, enrollment, application status ACTIVE, invitation records and audit together. Retrying an active conversion returns existing IDs. The directory and admission list support school-scoped searches. Filter admissions by studentId, status, academicYearId or classId. Reports are status counts.
- Direct enrollment requires studentId, academicYearId and classId, with optional sectionId, admissionNo and rollNumber. Only the current ACTIVE session accepts enrollment. The database creation time records entry. No backdated effective-date field exists. One current record and one per student/year. Roll allocation uses the largest existing number in the target scope plus one. Existing admission numbers remain reserved. Use /records with studentId, classId, sectionId or academicYearId. Student history preserves annual placements. /:id/subjects lists compulsory annual offerings, excluding electives.
- /:id/transfer accepts sectionId, optional rollNumber and reason for first placement of an unsectioned enrollment with no recorded progress. A move between established sections or classes returns a conflict or validation error. /:id/close marks COMPLETED. /:id/withdraw accepts DROPPED or TRANSFERRED as status, deactivates the student and revokes linked sessions. Use a brief nonpersonal reason for each operation. Status and placement live in domain records. Audit records hold operator context only. No automatic data transfer, balance changes or certificate creation. Re-admission requires authorized reactivation and a new eligible year. Manual promotion endpoints remain explicit and require a newer current year and an unlocked source. No automatic promotion or exam decision was added.
- Import accepts {rows, dryRun} in JSON, one to twenty records under the existing Express size limit. Dry run defaults to true, rolls back writes and sends no mail. Use false to commit. First failure reports a one-based row number. Imports use the same strict field, ownership, capacity and permission checks. Supply stable codes and contacts to detect repeat submissions. There is no general import idempotency key. CSV export follows list pagination. Only id, code and name are exported. Fields are quoted and leading formula characters neutralized.

## Inspection and file register

Reviewed all 64 application models in prisma/schema, SQL stages and guards in docs/mysql-phase2 and docs/phase5b, the baseline migration, academic lifecycle, class and section controls, offerings, assignments, syllabus and timetable versions, account and school services, role assignment, authentication, subscription helpers, routing, upload availability, package scripts and unit tests. The pending packages and applied migration files were preserved.

Updated the controller, service, repository and routes under src/models/{teacher,student,admission,studentAcademicRecord}. The old student/student-academic-record.repository.ts now points to shared reads. Added the four layers for designation, staff and parent and shared people/{accounts,bulk,core,permissions}.ts. Updated auth/auth.repository.ts, user/user.repository.ts, user/user.service.ts, school/onboarding.service.ts, src/routes/index.ts and src/middlewares/tenant.middleware.ts. Updated package.json and unit/phase3.test.mjs. Added unit/fixture.mjs, unit/phase6.test.mjs, unit/phase6.mjs and docs/phase6. Local build and client output were regenerated. No new package dependency or Prisma model.

