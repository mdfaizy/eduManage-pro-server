# Phase Five • approval requested before database work

No DDL, migration, permission grant or conversion is included. Please approve or revise these changes before implementation.

1. Add nullable AcademicYear lifecycle and closure/archive timestamps. Reconcile overlapping ranges, missing dates and multiple current rows with each school before adding a conditional unique school index for current years. Confirm inclusive non-overlap and whether reopening is ever permitted.
2. Add nullable Class displayOrder, Section archivedAt and explicit year offerings with tenant composite keys. Grade currently labels syllabus levels only. Keep Class as the enrollment level. Confirm whether ordering and capacity vary by year.
3. Add year-scoped class/subject offerings with tenant keys, elective/language/activity metadata, immutable syllabus editions and enrollment-level progress. Confirm board, completion rules and elective cardinality. Map legacy curricula only after review. Keep old syllabus keys until readers migrate.
4. Add SchoolTiming opening and closing local times and timezone snapshot. Confirm per-class shifts, weekday exceptions, assembly/lunch types and policy precedence. Add retained assignment intervals and unique live slots. Preserve unresolved null-year assignments for manual matching.
5. Add year release/version and immutable timetable revision records. Confirm year-wide publication versus section releases. Index school/year/status. Include actor and timestamps. Migrate only verified event histories.

Stage nullable additions on a verified clone after Phase Two reconciliation. Inventory references, archive audit events, compare counts and checksums, review unmapped rows and rehearse restore. Use dual writes then compare reads before enforcing constraints. Roll back readers first and retain additive data. Never infer historical status from inactivity alone. Until approved, retain academic audit events indefinitely. Local lifecycle, release and timing projections depend on them. Production rollout is blocked pending durable state and reconciliation.
