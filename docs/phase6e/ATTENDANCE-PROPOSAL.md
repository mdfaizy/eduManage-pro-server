# Historical attendance evidence and eligibility

**Proposal only. Separate approval required.** This document does not change Prisma, SQL, migrations, application behavior, APIs or either database. It proposes how to reproduce a prior eligibility decision after school settings, enrollments or employment change. Phase Seven remains on hold.

## 1. Current evidence and missing history

| Source | Available today | Limitation |
|---|---|---|
| StudentAcademicRecord, EnrollmentPlacement | Annual student, school, class, section, roll and dated placement intervals. | The annual row is unique per student and year. It cannot represent multiple independent annual enrollments for the same learner in one year. Later edits to the annual row do not establish past placement. |
| Admission and AdmissionDecision | Application, admissionDate, approval, decisions and learner link. | Admission date defaults to creation time. Submission, approval, first attendance eligibility and enrollment can occur on different days. A direct enrollment may have no admission row. |
| EmploymentPeriod | Teacher or staff owner, status, effective start, optional end and termination information. | A gap is not leave. A login's current activation is insufficient to establish historical employment. |
| User and AuditLog | Current suspendedAt plus user.suspend and user.resume where recorded. | The current value is cleared on resumption. Missing events, duplicate events and offline changes leave uncertainty. Login suspension and exclusion from attendance can have different consequences. |
| AssignmentInterval | Time-bounded teacher, class, section, subject and year. | Duty scope and the right to edit a historical mark are separate. A past assignment alone does not authorize an edit. |
| School, AcademicYear, Day, SchoolTiming, Period, AttendancePolicy and SchoolHoliday | Current timezone, year range, timetable settings, weekly closures, holidays and weights. | Settings can change without preserving the exact calendar and calculation rules used at marking. |
| StudentAttendanceSession and StudentAttendanceRecord | One daily class/section session and one mark per session and learner. | No immutable placement, exact observation instant or policy reference. Optional section needs explicit whole-class uniqueness and overlap rules. |
| EmployeeAttendance | School-bound User, local date, check-in/out, status and remarks. | No employment-period or calendar evidence. One user/date cannot represent independent jobs or multiple shifts. |

Phase 6E currently resolves a past sheet at the end of the local date and today's sheet at the current instant. It uses placement intervals and retains previously marked learners. The employee helper reads available audit events. This proposal would preserve which evidence was used at the time, including when a later correction is necessary.

## 2. Proposed Prisma data model

The following are **design excerpts** showing scalar fields, keys and indexes. The relationship table in section 3 specifies the required Prisma relation pairs and database constraints. These excerpts omit inverse relation fields and are not a schema to copy directly into a migration. Reuse existing AttendanceStatus, EmployeeAttendanceStatus and LeaveTreatment. IDs follow current Int keys. Store instants in UTC at millisecond precision and civil dates as MySQL DATE.

### Calendar and effective policy

A publication freezes the timezone, year boundaries, calculation policy and calendar inputs for a specific date range. Each publication includes a materialized day for every date in that range so historical results do not depend on current timezone data. A corrected publication supersedes its predecessor for new decisions. Old references stay valid.

```prisma
enum AttendanceDayKind {
  WORKING
  HALF_DAY
  WEEKLY_OFF
  HOLIDAY
  EXTRA_WORKING
}

enum EligibilityState {
  ELIGIBLE
  INELIGIBLE
  UNKNOWN
}

enum AttendanceEvidenceSource {
  LIVE
  VERIFIED_BACKFILL
  MANUAL_REVIEW
}

model AttendanceCalendarVersion {
  id                    Int      @id @default(autoincrement())
  schoolId              Int
  academicYearId        Int
  revision              Int
  supersedesId          Int?
  validFrom             DateTime @db.Date
  validThrough          DateTime @db.Date
  yearStartsOn          DateTime @db.Date
  yearEndsOn            DateTime @db.Date
  timezone              String   @db.VarChar(100)
  weeklyOffMask         Int
  cutoffLocalMinutes    Int?
  lateWeight            Decimal  @db.Decimal(6,4)
  latesPerAbsent        Int
  halfDayWeight         Decimal  @db.Decimal(6,4)
  leaveTreatment        LeaveTreatment
  minAttendancePercent  Decimal  @db.Decimal(5,2)
  teacherEditWindowDays Int
  ruleVersion           String   @db.VarChar(40)
  timingSnapshot        Json
  publishedAt           DateTime @default(now()) @db.DateTime(3)
  publishedById         Int
  reason                String   @db.VarChar(500)

  @@unique([id, schoolId])
  @@unique([schoolId, academicYearId, revision])
  @@index([schoolId, validFrom, validThrough])
}

model AttendanceCalendarDay {
  id                Int      @id @default(autoincrement())
  schoolId          Int
  calendarVersionId Int
  localDate         DateTime @db.Date
  startsAt          DateTime @db.DateTime(3)
  endsAt            DateTime @db.DateTime(3)
  cutoffAt          DateTime @db.DateTime(3)
  kind              AttendanceDayKind
  studentWeight     Decimal  @db.Decimal(6,4)
  employeeWeight    Decimal  @db.Decimal(6,4)
  reason            String?  @db.VarChar(500)
  sourceSnapshot    Json

  @@unique([id, schoolId])
  @@unique([calendarVersionId, localDate])
  @@index([schoolId, localDate])
}
```

Use bit zero for Sunday through bit six for Saturday. Version the JSON shape. Include applicable day, period, holiday and timing identifiers with their relevant historical values, the selected exception, UTC offsets and cutoff rule. Exclude personal data. Null cutoffLocalMinutes means use the published day-specific cutoff. Prevent arbitrary unvalidated JSON policy execution. A publication replaces a whole matching range as one transaction. If partial revisions are needed, publish a complete replacement year to avoid gaps and ambiguous precedence.

### Suspension evidence

```prisma
enum SuspensionScope {
  LOGIN
  ATTENDANCE
  BOTH
}

model EmployeeSuspensionInterval {
  id           Int      @id @default(autoincrement())
  schoolId     Int
  employeeId   Int
  scope        SuspensionScope
  startedAt    DateTime @db.DateTime(3)
  endedAt      DateTime? @db.DateTime(3)
  reasonCode   String   @db.VarChar(80)
  openedById   Int?
  closedById   Int?
  openedLogId  Int?
  closedLogId  Int?
  source       AttendanceEvidenceSource
  recordedAt   DateTime @default(now()) @db.DateTime(3)
  closedAt     DateTime? @db.DateTime(3)

  @@unique([id, schoolId])
  @@index([schoolId, employeeId, startedAt, endedAt])
}
```

employeeId is the school-bound User ID, matching EmployeeAttendance. An interval can span multiple employment periods. Distinguish effective endedAt from recorded closedAt. Permit exactly one controlled close, with attribution. A correction to a closed interval requires an approved superseding record or audit correction with both versions retained. Do not infer an attendance ban from an old login event. Use LOGIN for a proven login-only event. Leave unresolved scope in review.

### Enrollment episodes and immutable mark evidence

An episode records each admission or direct start within one annual record. A transfer changes placement within that episode. The initial release may restrict to one episode per year until same-year readmission is approved.

```prisma
model AttendanceEnrollmentEpisode {
  id             Int      @id @default(autoincrement())
  schoolId       Int
  recordId       Int
  studentId      Int
  academicYearId Int
  admissionId    Int?
  admissionNo    String   @db.VarChar(191)
  startsAt       DateTime @db.DateTime(3)
  endsAt         DateTime? @db.DateTime(3)
  endReason      String?  @db.VarChar(80)
  source         AttendanceEvidenceSource
  recordedById   Int?
  createdAt      DateTime @default(now()) @db.DateTime(3)

  @@unique([id, schoolId])
  @@unique([recordId, startsAt])
  @@index([schoolId, studentId, academicYearId, startsAt])
}

model StudentMarkEvidence {
  id                   Int      @id @default(autoincrement())
  schoolId             Int
  attendanceRecordId   Int
  revision             Int
  supersedesId         Int?
  calendarDayId        Int?
  effectiveAt          DateTime? @db.DateTime(3)
  episodeId            Int?
  placementId          Int?
  assignmentIntervalId Int?
  decision             EligibilityState
  reasonCode           String   @db.VarChar(80)
  status               AttendanceStatus
  remarks              String?  @db.Text
  evidence             Json
  source               AttendanceEvidenceSource
  recordedById         Int?
  recordedAt           DateTime @default(now()) @db.DateTime(3)
  correctionReason     String?  @db.VarChar(500)

  @@unique([id, schoolId])
  @@unique([attendanceRecordId, revision])
  @@index([schoolId, placementId, effectiveAt])
}

model EmployeeMarkEvidence {
  id                   Int      @id @default(autoincrement())
  schoolId             Int
  employeeAttendanceId Int
  revision             Int
  supersedesId         Int?
  calendarDayId        Int?
  effectiveAt          DateTime? @db.DateTime(3)
  employmentPeriodId   Int?
  suspensionIntervalId Int?
  decision             EligibilityState
  reasonCode           String   @db.VarChar(80)
  status               EmployeeAttendanceStatus
  checkInTime          DateTime? @db.DateTime(3)
  checkOutTime         DateTime? @db.DateTime(3)
  remarks              String?  @db.Text
  evidence             Json
  source               AttendanceEvidenceSource
  recordedById         Int?
  recordedAt           DateTime @default(now()) @db.DateTime(3)
  correctionReason     String?  @db.VarChar(500)

  @@unique([id, schoolId])
  @@unique([employeeAttendanceId, revision])
  @@index([schoolId, employmentPeriodId, effectiveAt])
}
```

Evidence revisions are append-only. Store selected facts as they were observed, such as class, section, roll, year, employee kind, duty, applicable suspension scope, rules, authorization basis and uncertainty codes. The latest committed revision is the current projection. Keep earlier marks, including mistakes, for controlled audit access. An unsuccessful eligibility check must not create a false absence. A historical mark lacking evidence may be imported as UNKNOWN. Missing references are permitted only for explicitly unresolved history or an inapplicable relationship. A teacher's assignment is evidence of marking authority, not a prerequisite for an administrator or an employee's own attendance.

## 3. Relationships and existing model modifications

Every new model needs schoolId -> School.id and a reverse collection on School. For tenant-owned parents use composite references. For example, placement uses fields [placementId, schoolId] and references [id, schoolId] on EnrollmentPlacement, with onDelete Restrict and onUpdate Restrict. Add named reverse relations for every role played by User, self-reference and duplicate model pair. Add @@unique([id, schoolId]) where absent, after confirming current keys. Do not create duplicate supporting indexes blindly.

| Existing or new parent | Required change |
|---|---|
| School, AcademicYear | Add reverse version relations. Require the version year to belong to the school. Retain School.timezone as the default for future publication. |
| AttendancePolicy, SchoolHoliday, Day, SchoolTiming, Period, TimetableVersion | Retain current configuration. Publish reviewed snapshots on changes. Never edit prior published days. No destructive conversion of live settings. |
| User, Teacher, Staff | Name the publisher, recorder, suspension subject and opener/closer relations. Resolve employment via the existing school-bound teacher or staff owner and that profile's User. No direct employee ID shortcut between unlike key spaces. |
| AuditLog | Optionally add a composite unique key for school-bound source log references. Global null-school logs cannot prove tenant facts. If retention policy permits log deletion, keep reviewed source identifiers and digests without a cascading reference. |
| StudentAcademicRecord, Admission | Link episode to [recordId, schoolId, studentId] and verify academicYearId. Admission if present must identify the same school, learner and year. Preserve the annual unique key. A same-year episode requires review of admission number uniqueness and existing admission workflow restrictions. |
| EnrollmentPlacement | Add nullable episodeId for expansion and a composite episode relation. Enforce matching record, school and year, including valid interval containment. Add reverse student evidence relation. |
| EmploymentPeriod, AssignmentInterval | Add reverse evidence relations. Require the employment owner to match the recorded employee. Require the assignment teacher, school, year, class and section to match the authorized marking actor and session. |
| StudentAttendanceSession | Add nullable calendarDayId Int, effectiveAt DateTime(3) UTC and revision Int default 1 for optimistic locking. Ensure day, date and year agree. Keep attendanceDate as DATE. Validate existing null-section uniqueness guards before adding a generated normalized section key. |
| StudentAttendanceRecord, EmployeeAttendance | Add reverse evidence collections and revision Int default 0 for legacy marks. Keep existing unique keys and current status fields as transactionally maintained projections. Use school-bound foreign keys from the respective evidence models. |
| CalendarVersion, CalendarDay, SuspensionInterval, Episode, mark evidence | Add inverse children and tenant-bound self-reference for supersedesId. A successor must concern the same mark or calendar range, have a higher revision and be the only direct successor. |

### Database and transaction guards

- Enforce positive interval length, ordered year and version dates, localDate inside the published range, startsAt <= cutoffAt < endsAt, weights in [0,1], percent in [0,100], nonnegative counts, weekday mask 0..127 and cutoff minute 0..1439 when defined. Use MySQL CHECKs for row-local conditions.
- Use composite foreign keys for tenant isolation. Cross-table predicates and interval overlap require transactional validation. Lock the school and subject rows in a stable order before checking overlapping placements, episodes, employment periods, same-scope suspensions and competing published versions. Serialize concurrent transfers, corrections and backfills. Index the lookup paths. Use reviewed generated keys for single-open-interval guarantees where supported.
- A nullable section in a composite unique key alone can permit duplicate whole-class sessions in MySQL. Inspect existing generated keys and triggers. If needed, normalize null to a reserved non-ID value for uniqueness. Reject simultaneous whole-class and section sessions for the same day unless an explicit policy allows a partition. One session per learner/day needs a separate cross-session check.
- Validate check-out after check-in with an approved overnight policy. Require actors for live writes, evidence for decisions and a reason for every correction. Reject revision forks and stale expected revisions. Write the mark, evidence, revision, audit event and lock change atomically. Restrict direct changes to history through database grants and reviewed guards.
- For unmarked dates, calculate the denominator from published days and matching intervals. Never synthesize PRESENT or ABSENT from missing evidence. If an immutable complete roster is required for later reporting, separately approve a session roster snapshot including unmarked learners.

## 4. Student eligibility rules

1. Resolve the authenticated school and approved calendar version for the requested civil date. Require a unique academic year containing that date, including its first and last date. Never fall back to the current year. Resolve the observation instant in that version's IANA timezone. Reject nonexistent local times and require a documented choice for repeated times.
2. Select exactly one annual enrollment and episode for the learner at that instant. Use [start, end) intervals. Do not use an application submission date alone. For a direct enrollment require an evidenced effective placement start. Do not allow attendance before eligibility starts.
3. Match exactly one placement across all sections before filtering by the requested class and section. Use its historical roll number. At a transfer boundary the outgoing placement ends and the incoming placement begins. Conflicting overlaps yield UNKNOWN. A proven gap or withdrawal yields INELIGIBLE. Missing imported evidence yields UNKNOWN.
4. A closed or archived current record cannot erase an earlier valid interval. A readmission starts a new episode. Never bridge a break, allocate attendance to the newest class or overwrite prior admission numbers.
5. Apply the calendar day and weighting. Keep roster membership, markability, authority to edit, and contribution to the attendance percentage separate. A holiday does not erase enrollment. Locked corrections require an authorized actor, new revision and reason.

Example using Asia/Kolkata and a transfer at local midnight on 1 August. Class 8 A covers 1 April through the instant before 1 August. Class 8 B begins at 1 August 00:00 local, which is 31 July 18:30 UTC. A July 31 sheet resolves A. The August 1 sheet resolves B. If the transfer occurs at noon, the result depends on the approved observation instant. Do not count both as full days.

## 5. Employee eligibility rules

1. Resolve the tenant User and exactly one applicable Teacher or Staff profile and EmploymentPeriod at the observation instant. A pre-joining date, resignation gap or post-termination date is outside employment. A verified rejoin starts a fresh interval. Conflicting periods block automatic decisions.
2. Distinguish ACTIVE, ON_LEAVE and the absence of an employment interval. Apply the approved leave and calendar treatment. Staff can be required to work on a learner holiday. Check-in and check-out times do not establish employment by themselves.
3. Resolve suspensions at the same instant. LOGIN affects access. ATTENDANCE or BOTH affects eligibility according to approved policy. A resumed account does not reopen a terminated employment period. Missing required historical evidence yields UNKNOWN and requires review.
4. When checking who may mark a class, apply current authentication, permissions, tenant status, subscription, lock and correction-window checks independently of historical AssignmentInterval. Require the appropriate duty for that year and section at the approved time. A former assignment must never grant login or retroactive rights by itself.
5. Keep employee attendance linked to a school-bound user even for an employee with disabled sign-in. Decide separately how to support multiple jobs, multiple shifts and employees without a User before changing the daily unique key.

## 6. Migration and preservation plan

1. Obtain separate schema and policy approval. Inventory current keys, custom SQL, triggers, existing time precision and clock conventions. Take protected backups, prove restore on an isolated instance and record baseline row counts and checksums. Never rehearse against either persistent database.
2. Prepare new forward migrations only. Expand with empty evidence tables, nullable references, indexes and reverse relations. Preserve existing checks, triggers and history. No destructive default values or guessed effective dates. Review MySQL DDL lock duration and implicit commits.
3. Produce a read-only reconciliation report by school, day and owner. Detect overlapping placements, missing year boundaries, mismatched tenant references, orphaned sessions, duplicate null-section rows, timezone ambiguity, incomplete audit sequences and missing employment history.
4. Stage a mapping ledger with original primary keys, source hashes, proposed values, evidence provenance, reviewer and reason. Backfill in idempotent tenant batches only for uniquely evidenced matches. A current calendar cannot stand in for a missing old version. Store unresolved cases separately with restricted access. Preserve original statuses, dates, remarks, timestamps and identifiers.
5. In a future approved release, compare the proposed resolver against existing read paths in shadow mode. Require reviewed explanations for all discrepancies. Write new evidence atomically with new marks. Apply stronger required-field and immutability guards only after backfill and compatibility checks.
6. Roll back application reads through a feature switch while preserving all new data and audit trails. Correct faulty mappings by appending superseding revisions. Do not drop evidence, undo a transfer or replay external invitations. Verify restore and reconciliation before rollout.

## 7. Required policy decisions

| Decision | Proposed starting point for approval |
|---|---|
| Observation instant and same-day transfers | Use a published local session cutoff. Preserve the Phase 6E end-of-day choice only as a documented compatibility rule. Decide the treatment of changes after a session closes. |
| Admission and re-entry | Use an explicit effective start, exclusive withdrawal time and separate re-entry episode. Confirm whether same-year readmission is permitted. |
| Calendar | Decide priority of exceptional working days, closures, weekly offs, half-days, seasonal hours, overnight shifts and separate workforce days. Confirm timezone changes are prospective. |
| Leave and suspension | Define paid or approved leave credit, whether suspension excludes a day, whether login suspension affects attendance and which evidence is sufficient. |
| Authority | Approve current versus historical assignment requirements, substitute teachers, former teachers, parent access after unlink, closed years, edit windows and who may override locks. |
| Reporting | Decide treatment of missing marks, unknown periods, rounding, late conversion, minimum thresholds and whether corrected reports restate old totals or show both versions. |
| Privacy and retention | Decide retention of remarks, absence reasons, reviewer identities, archived account references and audit events. Keep sensitive details out of diagnostic logs. |

## 8. Dependencies and acceptance tests

Before implementation require approved migration design, calendar ownership, reconciliation workflow, role matrix, permission-denial precedence, stable identity links, a transactional resolver, a trusted clock, IANA timezone support, retention rules, report definitions and an auditable correction workflow. No new attendance endpoints are proposed here.

| Regression area | Required cases |
|---|---|
| Isolation and access | Reject persistent targets. Use two synthetic schools, foreign IDs and mixed parent links. Check explicit denial, expired sessions, changed roles, employee status, current and former teachers, substitutes and lock overrides. |
| Student history | First and last year dates, direct enrollment, delayed admission, July/August move, exact transfer instant, mid-day moves, sectionless classes, changed roll, withdrawal, same-year policy, next-year readmission, missing and overlapping rows. |
| Employee history | Teacher and staff before joining, active, leave, resignation, termination, gap, rejoin, suspension, resume, missing events, multiple roles, disabled login and historical assignment expiry. |
| Calendar | Local midnight, DST gaps and folds, leap day, school timezone changes, academic-year gaps and overlaps, weekly closure, exceptional opening, multi-day holidays, half-day, employee-only working day and overnight boundaries. |
| Integrity | Concurrent creation and transfer, duplicate whole-class sessions, concurrent corrections, deadlock retry, idempotency, tenant-bound foreign keys, invalid bounds, rollback after partial failure and immutable evidence. |
| Preservation and reports | Compare before/after counts, normalized hashes and old totals. Rerun backfill without duplicates. Reproduce original and corrected revisions. Confirm unknown dates never turn into absences. Verify query plans and bounded per-school workloads. |

## 9. Release boundaries

Production role mappings, exhaustive per-role authorization, historical reconciliation, distributed rate limiting, secure document storage and metering, SMTP, payment gateway, commercial subscription policy, deployment controls and job reliability remain unresolved. Elective registration and chapter-level syllabus progress remain open. A local test pass does not close these items. The proposed historical changes require explicit approval before any implementation.

