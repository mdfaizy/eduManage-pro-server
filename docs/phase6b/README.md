# Phase 6B local review

**Production BLOCKED.** The existing school database was left untouched. The [rollout and schema ledger](rollout.md) covers changes, evidence, indexes, recovery and the synthetic rehearsal. See [actual results](test-results.txt) for scope. PASS applies only to exercised local workflows.

## Decisions and module results

| Module | Result | Local behavior and boundaries |
|---|---|---|
| Designations | PASS | Scoped names, existing timestamps, activation, assignment checks and soft archive. Active or on-leave references block archival. Employment snapshots preserve old names. No role changes. |
| Employment and account status | PASS | Teacher and Staff remain distinct. Each status, designation or type change closes the old period and opens the next eligible period. Resignation and termination close employment. Rejoining starts a new interval. Joining date is supplied on creation or rejoining. An omitted start uses the new operation time. |
| Teacher and staff management | PASS | Profile, provisioning, retry, leave, suspension, restoration, history and capacity. Reassign live duties and revise schedules before ending teaching eligibility. Published versions and AssignmentInterval history remain. |
| Guardians | PASS | Many-to-many per-child labels, authorization, primary and emergency flags. Revocation immediately removes child visibility. Unlink retains history. Contact similarities grant no access. |
| Admissions | PASS | Draft, submission, review, waitlist, verification, approval, rejection, cancellation and explicit enrollment with decision history. No admission fees or priority algorithm. |
| Placement and transfers | PASS | One annual record with separate half-open placement intervals. The annual class, section and roll mirror the latest placement. Each transfer checks destination, capacity, expected version, date and roll under the school lock. |
| Withdrawal and readmission | PASS | Closure records date and reason. Withdrawal disables the learner and linked login. A later eligible year reuses the identity and preserves the earlier record. Same-year second enrollment remains excluded by annual uniqueness. |
| Annual compulsory subjects | PASS | Resolve SubjectOffering by school, academic year and placement class. Prior placement queries survive a class change. Electives are excluded. |
| Local private documents | PASS | PNG subset only, one owner, verification, attachment download, retirement and reconciliation. Production storage BLOCKED. |
| Storage accounting | PARTIAL | Live bytes and integrity checks, quota race and rollback tested locally. Production units, scanning, retention and billing remain unverified. |
| JSON import and CSV export | PASS | Six resources, transactional preview, bounded rows, duplicate handling, first failing row, paginated minimal exports. No Excel or CSV uploads. |
| Tenant and permission controls | PARTIAL | Scoped reads, role restrictions, explicit denial and cross-school cases tested. A full matrix of principals, receptionists and production grants remains unverified. |
| Migration package | PASS | Disposable rehearsal only. Actual historical reconciliation and deployment BLOCKED. |
| Department and individual elective registration | NOT IMPLEMENTED | Deferred pending approved requirements. |
| Attendance dependencies | PARTIAL | See below. Phase Seven has not started. |

**Identity and capacity.** Staff.userId remains required for account roles, employee attendance and existing references. Non-login staff keep disabled identities. No unlinking or parallel employee model. User.isActive controls activation, suspendedAt blocks authentication independently of employment and existing lockout controls remain separate. Suspension revokes sessions. Resume requires active employment and does not itself activate a disabled user. Leave and termination disable access. Reactivation of an account requires verified email. Current capacity rules count every non-deleted learner or employee, including inactive ones. Rejoining or readmitting an already counted identity consumes no additional slot. Creation and restoration from deletion reserve capacity transactionally. No payroll, payment, refund, attendance, result or fee history is recalculated or deleted.

## API and permission inventory

All paths below follow /api. Authentication, the actor's school, explicit denials, plan and feature checks apply. Keys are listed in [people/permissions.ts](../../src/models/people/permissions.ts). No production role mappings were changed. Each grouped suffix maps to its matching permission verb.

| Method and path | Permission |
|---|---|
| GET collection or /:id, POST collection, PATCH /:id on designations, teachers, staff, parents, students and admissions | Respectively read, create and update on designation, teacher, staff, parent, student or admission |
| DELETE designations/:id or students/:id | designation.delete or student.delete |
| GET teachers/:id/history or staff/:id/history | teacher.read or staff.read |
| PATCH teachers/:id or staff/:id with suffix /status, /access or /rejoin | Resource .status and user.status for status/access. Rejoining also requires .rejoin |
| POST teachers/:id/invite, staff/:id/invite, parents/:id/invite | Corresponding .invite plus account provisioning rights |
| PATCH parents/:id/status or students/:id/status | parent.status or student.status and user.status when changing an account |
| PUT or DELETE parents/:id/students/:studentId, GET same path with /history | parent.linkStudent and student.read |
| POST students/enable-login or students/link-parent | student.invite. Legacy link-parent retries a parent invitation and also requires parent.invite. Use the parent PUT route for an actual association |
| GET admissions/reports or admissions/:id/history | admission.read |
| PATCH admissions/:id/submit, /review, /waitlist, /verify, /approve, /reject, /cancel | admission.submit, .review, .waitlist, .verify, .approve, .reject or .cancel |
| POST admissions/:id/enroll | admission.enroll and enrollment.create. Add student.create for new learners or student.read for existing learners and student.status for readmission |
| GET student-academic-record/records, /current/:studentId, /history/:studentId, /promotion-students, /:id/placements or /:id/subjects | enrollment.read with actor visibility. Subjects also require syllabus feature |
| POST student-academic-record, /promote, /bulk-promote or /revert-promotion | enrollment.create, .promote, .promote or .revert respectively. Existing manual operations only |
| PATCH student-academic-record/:id/transfer, /close or /withdraw | enrollment.transfer, enrollment.close or enrollment.close plus student.withdraw |
| POST /import or GET /export on teachers, staff, students, parents, admissions and student-academic-record | Corresponding singular resource .import plus .create or .export plus .read. Use enrollment for student-academic-record |
| POST documents, GET documents or documents/:id/download, PATCH documents/:id/verify, DELETE documents/:id | document.upload, .read, .verify or .delete plus owner resource .read. Employee documents also require document.employee |
| GET documents/usage | document.usage |

Account operations additionally require delegated authority over the target. Provisioning and invitation retry require user.create and role.assign, binding an existing account requires user.read, renaming requires user.update and access changes require user.status. Nested guardian links, invitations and student creation use the same checks. Teachers can read assigned students only. Family views require the learner's own identity or an active authorized link. Restricted roles cannot browse document storage.

## Frontend changes

- Send isActive on designation updates. Use employmentType and an optional ISO date joiningDate on hire or rejoin. PATCH access takes a boolean suspended. Send reason on leave, resignation or termination.
- PUT a guardian pair with relationship, isPrimary, isEmergency and authorized. DELETE deactivates the pair. Use its history endpoint for prior snapshots.
- Existing admission submissions default to PENDING. Set draft true to start in DRAFT. Send a school-unique applicationRef when available. Review a waitlisted application before approval. Send verified on verification and reason for rejection or cancellation. Reasons are accepted optionally for compatibility. Failed verification blocks approval. Admission verification and individual file reviews are separate. APPROVED requires explicit conversion to ACTIVE. Retry returns the converted learner. For READMISSION provide the inactive studentId and a later academic year.
- Creation and transfer return placementId. Send expectedPlacementId on subsequent moves, plus reason and applicable classId, sectionId, rollNumber and ISO effectiveAt with offset. Initial section assignment retains the previous contract. On 409 reload the current placement. Intervals include the start and exclude the end. GET placements accepts at and subjects accepts at or placementId. Without a timestamp the service bounds operation time to the academic year. The current projection changes immediately. There is no scheduled activation worker. Send explicit dates for historical operations.
- Import JSON with rows (1 to 20) and dryRun (defaults true). Send false to commit. Preview rolls back including invitations. Supply stable unique codes or references for retries. Rows without a stable identifier have no general replay guarantee. Exports return id, code and name. Default page size 50, maximum 100. Text with formula prefixes is escaped.
- Document uploads take exactly one of studentId, parentId, admissionId, teacherId or staffId, plus originalName, contentType image/png, canonical base64 content and category. PHOTO works across owners. Other categories include GUARDIAN, QUALIFICATION, ONBOARDING, PREVIOUS_SCHOOL, TRANSFER and ADMISSION according to owner. Use a simple .png filename. Limit 65,536 decoded bytes, one million pixels, non-interlaced 8-bit grayscale or truecolor with optional alpha. List using one owner query parameter. Verify with a boolean verified. No storage key or public URL is returned.
- LOCAL_DOCUMENT_ROOT must be an absolute private directory outside public serving paths in development or test. Usage checks live metadata against file sizes and checksums and reports missing, mismatched and orphaned files. Inconsistencies block uploads pending manual review. File deletion follows commit. Filesystem and SQL cannot commit atomically. A failed cleanup or crash requires reconciliation. A non-null plan limit blocks writes without a verified unit conversion. TEST_BYTES_PER_UNIT is test-only.

## Attendance dependency review and outstanding work

StudentAttendanceRecord identifies a student and session. Resolve the session's school, year, class, section and date against the annual enrollment and placement. EmployeeAttendance references User. Resolve that school-bound identity to Teacher or Staff and the eligible EmploymentPeriod, independent of login suspension. Day, SchoolTiming, AttendancePolicy.weeklyOffDays, SchoolHoliday and AcademicYear provide scheduling inputs. Reconcile missing session years, historical dates, timezone and same-day transfers, eligibility on leave and calendar precedence before relying on them. No attendance API changes were made for this review.

**Next decision** is review of local Phase 6B results and reconciliation rules. Phase Seven requires separate approval. Departments would need defined grouping, reporting ownership and dated staff membership. Electives would need eligibility, selection, withdrawal and historical offering rules. No such policies have been assumed.

**Production blockers** remain Phase Two, 5B and 6B deployment, historical reconciliation, production roles, payment gateway, SMTP, document infrastructure, storage metering, final subscription policies, deployment infrastructure, distributed rate limiting, scheduled-job reliability, chapter-level syllabus progress, elective registration and remaining business module authorization.

## Files and scope

The resumed workspace already contained broad uncommitted changes. Phase 6B spans prisma/schema (people, academic, auth, school, student and teacher relations), generated Prisma output, src/config/scope.ts, src/routes/index.ts, authentication and tenant middleware, src/models/{academic,auth,people,designation,teacher,staff,parent,student,admission,studentAcademicRecord,document}, unit/fixture.mjs, unit/phase6.mjs and docs/phase6b. This continuation corrected document paging, tightened readmission and placement validation, formatted affected modules, added isolated rehearsal and regression coverage, refined SQL checks and wrote the report. No applied migration or previous migration package was edited.
