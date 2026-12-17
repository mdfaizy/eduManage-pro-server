# Phase 5B academic correction

**Local testing only. Production BLOCKED.** See [migration and recovery](rollout.md), [test output](test-results.txt) and the [schema expansion](01-expand.sql).

## Proposal review and module status

| Area | Local status | Implemented scope and boundary |
|---|---|---|
| Academic year / session | PASS | Inclusive dates, one current session, serialized activation, closed and archived protection. No promotion or balance changes. |
| Grade | PASS | Retain the existing curriculum label. |
| Class and section | PASS | Capacity, custom display order, activation and archive timestamps. Class remains school-wide. Existing annual enrollment and assignment links preserve associations. No evidence of separate annual capacity limits. |
| Subject and annual offerings | PASS | Dedicated school/year/class/subject key, optional flag, no publication prerequisite. Grade-only curricula remain templates without an enrollment class. Optionality describes the offer. Individual elective registration needs separate rules. |
| Syllabus | PASS | Versioned year editions, ordered chapter/topic arrays, publication history, assigned teacher draft edits, whole-edition enrollment progress. No chapter or topic progress, board catalog or inferred completion formula. |
| Working days and timing | PASS | Configurable days, weekly policy exclusions, opening/closing and school timezone per timing type. No separate shift or per-class timing system. SchoolHoliday remains date-specific. |
| Period | PASS | Durable ordered teaching and break periods, half-open time overlap checks, school hours, append-only bulk creation. No assembly-specific rule established. |
| Class teacher / teacher-subject | PASS | One live teacher per existing slot. Retained assignment intervals, effective immediately, active until ended. No future scheduling. |
| Timetable | PASS | Year-wide draft, atomic publication, archived versions, interval checks and scoped access. No section publication rule. |
| Dashboard, permission and entitlement controls | PASS | Current counts, tenant filters, permission checks and Phase Four class limits. |
| Legacy data reconciliation | PARTIAL | Verified synthetic cases. Unknown mappings, inconsistent histories and production evidence still require review. |
| Deployment | BLOCKED | No existing database changes or deployment. |

## How business state works

AcademicYear.isActive is the current selector. A previously current ACTIVE year remains noncurrent and locked for ordinary edits until explicitly reactivated or closed. A newly created DRAFT is editable. Closure is final. The current selector has a functional unique index. Writes serialize on the school row and recheck subscription and feature eligibility. Range checks use configurable dates and reject shared boundary days.

Class and Section use displayOrder and archivedAt. Class.isDeleted still controls plan counts. Section inactivity alone permits reactivation. An archived timestamp prevents it. SchoolTiming stores both clocks and the timezone used to validate periods. The API blocks scheduling against a stale timezone.

SubjectOffering separates availability from content. Existing Syllabus rows retain the subject/class/grade identity and legacy content. SyllabusEdition holds the annual working copy and published content. The API returns the stable syllabus ID plus editionId, year, version and status. Withdrawal closes the published row and makes a draft copy. Edits to archived content are prohibited. No live edition is needed for teacher assignment. Teacher progress is recorded against an enrollment and published edition of the same year. Assignment and student checks enforce section ownership. Completion is a reported integer percentage.

ClassTeacher and TeacherSubject remain live projections to preserve existing keys and readers. AssignmentInterval is the durable history. Replacing the teacher ends the previous interval and inserts a new one in the same transaction. Removing the slot preserves interval data. History includes endedAt, startedAt and active. Null-year legacy assignments must be matched separately.

Timetable remains the working lesson set. Publishing revalidates it and inserts a numbered TimetableVersion snapshot of lesson IDs, times and foreign keys, with publisher and timestamp. The same transaction locks the working set via AcademicYear.timetableState. Only a published current year with a live version is visible to assigned teachers and linked families. Withdrawal archives that snapshot and reopens draft editing. Archive locks the schedule. The snapshot captures identifiers and times, not copies of personal names. Large annual snapshots require load and packet-size testing.

Academic state no longer depends on AuditLog. Only audit writes and explicit change-history views for year and lesson operations use it at runtime. Release and assignment history read dedicated tables. The migration reads historical events once. Keep prior audits under the existing retention policy.

## Endpoint inventory

All paths under /api. In each row combine the permission prefix with the column suffix, e.g. class.read. A slash denotes the base path. Update uses PATCH unless marked PUT. Additional actions with different permissions follow the table. Each resource uses its corresponding permission prefix as its plan feature.

| Base | Permission prefix | GET .read | POST .create | .update | DELETE .delete |
|---|---|---|---|---|---|
| /academic-year | academicYear | /, /active, /history, /:id | / | PUT and PATCH /:id | /:id |
| /grades | grade | /, /:id | / | PUT /:id, PATCH /:id/toggle | /:id |
| /classes | class | /, /active, /:id | / | /:id | /:id |
| /sections | section | /, /class/:classId, /:id | / | /toggle-status/:id, /:id | /:id |
| /subjects | subject | /all, /:id | / | /:id, /:id/toggle | ? |
| /syllabus | syllabus | /, /all, /:id | / | /:id | /:id |
| /day | day | / | /create | /:id | ? |
| /school-timings | schoolTiming | / | / | /:id | ? |
| /period | period | / | /, /bulk | /:id | /:id |
| /assign-teacher | classTeacher | /, /history | / | /:id | /:id |
| /teacher-subjects | teacherSubject | /, /history, /teacher/:teacherId | / | /:id | /:id |
| /timetable | timetable | /, /admin-view, /my-timetable, /history, /releases, /:id | /, /bulk | /:id | /:id |
| /academic-dashboard | academicDashboard | / | ? | ? | ? |

| Additional PATCH route | Required key |
|---|---|
| /academic-year/:id/toggle | academicYear.activate |
| /academic-year/:id/close | academicYear.close |
| /syllabus/:id/publish and /syllabus/:id/withdraw | syllabus.publish |
| /timetable/year/:id/publish and /timetable/year/:id/unpublish | timetable.publish |
| /timetable/year/:id/archive | timetable.archive |


| Additional Phase 5B route | Key | Access |
|---|---|---|
| GET /syllabus/offerings | syllabus.read | Administrative list filtered by academicYearId, classId, subjectId |
| POST /syllabus/offerings | syllabus.create | Administrative creation with academicYearId, classId, subjectId, optional boolean flag named optional |
| GET /syllabus/:id/history | syllabus.read | Administrative editions for academicYearId |
| GET /syllabus/:id/progress | syllabus.read | Filter recordId, editionId. Teachers see their own reports for live publications, families their own current enrollment. |
| PATCH /syllabus/:id/progress | syllabus.progress | Employed assigned teacher. Body contains recordId, editionId and percent. |

## Client and permission changes

Keep the [Phase Five payloads](../phase5/README.md) with these updates. Class and section create/update accept displayOrder and lists accept sort=displayOrder with direction=asc or desc. Ties sort by ID. MySQL orders nulls first ascending. Year detail returns lifecycle, timetableState and timestamps in place of the last event. The toggle still sets current.

Supply academicYearId for annual syllabus operations or default to the current year. Lists, detail and history accept it in the query. Creation, edit, publication, withdrawal and archive use JSON bodies. A class syllabus creates a missing annual offering for compatibility. Explicitly create optional offerings first. Use the separate offering route to assign a subject without any syllabus. DELETE archives the annual edition and leaves offerings intact. Assigned teachers with syllabus.update can edit drafts only. Grant syllabus.progress explicitly to teachers approved to report completion. No production permissions were granted. Existing onboarding uses the academic allowlist. The prior role proposal and feature policy remain subject to review.

Assignment history now returns interval rows. Filter academicYearId or entityId (slot). Timetable releases return snapshots, version, publication and retirement information. Filter by academicYearId or the prior entityId year filter. History and release endpoints remain administrative. No frontend was present for browser validation.

## Changed files

- Prisma schema splits academic, auth, student and teacher. Prisma generate refreshed local generated output. No migration history changes.
- src/models/academic/{core,dashboard,intervals,permissions}.ts and src/middlewares/tenant.middleware.ts.
- Within src/models, academicYear repository and service, class and section controllers and services, schoolTiming repository and service, subject repository, syllabus routes/controller/repository/service, classTeacher controller and service, teacherSubject controller/repository/service and timetable controller/repository/service.
- unit/phase3.test.mjs adjusts disposable schema inventory, unit/phase5.mjs retains the original test paths and invokes unit/phase5b.mjs. Migration checks and SQL are under docs/phase5b.
