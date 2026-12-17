# Phase Five review

Local development only. [Validation output](test-results.txt) ? [Deployment gates](rollout.md) ? [Schema decision requested](schema-proposal.md)

## Status

| Module | Local status | Scope and limits |
|---|---|---|
| Academic year / session | PARTIAL | One current session, configurable inclusive dates, overlap and concurrency checks, retained history. Closure and archive rely on events. |
| Grade | PASS | School curriculum level on Syllabus. Class identifies enrollment. No examination grading behavior added. |
| Class | PARTIAL | School-wide names, capacity and active/archive controls, serialized plan limits, name or ID ordering. No custom position field. |
| Section | PARTIAL | Multiple per class, capacity and enrollment guards, logical archive via inactivity and retained event. |
| Subject | PARTIAL | Unique school code, marks, activation and scoped reads. Types live on Syllabus. No language or elective metadata. |
| Class-subject mapping | PARTIAL | Existing class-bound Syllabus establishes availability. No independent annual offerings. |
| Syllabus | PARTIAL | Ordered chapter and topic arrays, draft, publish, withdraw. No per-board editions or learner progress. |
| Working days | PASS | Explicit weekday configuration and attendance-policy exclusions. Date-specific holidays remain separate. |
| School timings | PARTIAL | Per year and timing type with school timezone. Bounds depend on audit retention. Class shifts unsupported. |
| Periods | PARTIAL | Ordered periods, active state and breaks. Lunch can be a break. No dedicated assembly or lunch label. |
| Class teacher and teacher-subject | PASS | Current schema rules, audited replacement and removal. Null-year legacy data retained for reconciliation. |
| Timetable | PARTIAL | Manual lessons, filters, actual conflicts, annual release, withdrawal and archive. No durable independent revision model. |
| Academic dashboard | PASS | Active counts and current-year lessons limited by both permissions and features. |
| RBAC and entitlements | PASS | Tested local workflows. Production mapping approval pending. |
| Production deployment | BLOCKED | See rollout gates. |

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

New operations include year history and closure, syllabus detail/edit/publication, day and period edits, school timings, assignment edits and history, single lesson creation/detail/edit, timetable release controls, histories and dashboard. Existing operations in the table were reviewed and routed through the shared tenant and validation layers. No frontend project was present for contract testing.

## Contracts and decisions

- Send positive integer IDs in JSON, date strings YYYY-MM-DD, and local 24-hour HH:mm clocks. Tenant comes from authentication. Conflicting school IDs and nested relation operations are denied. List parameters include page (1?10000), limit (1?100, default 50) and direction (asc/desc). Named lists add search, active and sort (name/id). Timings require academicYearId and return that year's types. History accepts entityId and lists newest first. Success uses {success,data} with 201 on POST and 200 otherwise. Class GETs keep raw responses. Old message strings, extra relation objects and timetable grouping are no longer guaranteed. Errors use 400 validation, 401 authentication, 403 access, 404 unavailable target and 409 conflicts.
- Sessions start inactive unless isActive is true and the actor also holds academicYear.activate. The existing toggle sets current. It deactivates the previous current session with an audit event. Never copy students or change their records on transition. Close then DELETE to archive. Closed years cannot reopen. Dates and names lock once referenced. Explicit activation or review is required for inactive legacy years. Unresolved legacy overlaps require reconciliation.
- Classes accept name, description, maxStudents and isActive. Sections add immutable classId and use capacity. The cap cannot fall below current enrollment. Assignment and enrollment APIs outside this phase require independent capacity review. Referenced catalog records block archive, renaming and deactivation. Archived names remain reserved. Subjects require code and name, with optional maxMarks/passMarks. Configuration is school-wide until annual offerings are approved.
- POST /syllabus with subjectId, classId and/or gradeId and optional type CORE, EXTRA, THEORY, PRACTICAL or BOTH. Default chapters [] creates a draft mapping. Chapters can be strings or objects with title and optional topics (strings or title objects). Array order is curriculum order. Publish requires chapters. Withdraw before editing. Filter by classId, gradeId or subjectId. No hardcoded board. Legacy active curricula need publication review before rollout.
- Day uses full English weekday name, shortName, unique order, maxPeriods, isActive and isHalfDay. Mark a weekly holiday inactive. AttendancePolicy weeklyOffDays also blocks scheduling. No default working week. Configure /school-timings with academicYearId, type (REGULAR default, WINTER, RAMADAN or EXAM), openingTime and closingTime. Reconfirm hours after timezone changes. Periods require academicYearId, dayId, periodNumber, startTime, endTime and optional timingType, isActive, isBreak. Bulk takes academicYearId and periods. DELETE deactivates. GET requires academicYearId and optionally dayId and timingType.
- Both assignment routes require teacherId, classId, sectionId and academicYearId. Teacher-subject also requires subjectId mapped to the class. Those IDs double as list filters. One class teacher per section-year follows the database key. One teacher per section-year-subject follows the previous service. PATCH replaces teacherId. DELETE removes only the scoped live association and retains the previous values in the same transaction. Scheduled subject assignments must be cleared from draft lessons first.
- Lesson POST takes the five teacher-subject IDs plus dayId and periodId. PATCH changes teacher, subject, day or period. Bulk takes academicYearId, classId, sectionId and schedule of {teacherId,subjectId,dayId,periodId}. Bulk writes append atomically, max 100. The old full-year period reset and implicit section replacement were removed to preserve data. Use explicit edits or draft removal. Filter timetables by year, class, section, teacher, subject or day using the corresponding Id suffix. Times come from the period. Half-open intervals allow adjacent lessons. Conflicts group by teacher/day and section/day across timing types. Publishing revalidates the entire year. Unpublish before editing. Archive locks the timetable. Administrative history remains readable.
- Writes lock the school row and recheck the subscription and feature in the transaction. Class creation also calls reserve. Reads use a consistent transaction. Timetable checks batch-load period and assignment sets. Large schools need release load testing. Audit records include school, actor, entity, ID and changes. Descriptions and chapter bodies are excluded. Preserve academic audit records including previous assignment values and publication actions. Audit history does not store past chapter text.

## Validation and changed files

Inspected the split Prisma schema, migration history, Phase Two guards, auth and permission middleware, tenant scope, entitlement helpers, school provisioning, routing, the academic module files below, tests, project scripts and previous phase reports. No Prisma model, migration, guard, pricing, production role mapping or seed was edited. Prisma generate refreshed the local generated client. Build output is under dist.

Changed source inventory follows. Under src/models each of academicYear, grade, class, section, subject, syllabus, day, period, classTeacher, teacherSubject and timetable has its existing controller, repository, service and routes edited (academicYear.route.ts singular). Grade and subject validation files changed too. Added schoolTiming with the same four layers and academic/core.ts, academic/dashboard.ts and academic/permissions.ts. Other edits are src/routes/index.ts, src/middlewares/tenant.middleware.ts, src/models/school/onboarding.service.ts and unit/phase3.test.mjs. Added unit/phase5.mjs and the four files under docs/phase5.

