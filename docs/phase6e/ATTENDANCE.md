# Historical eligibility | PARTIAL

The existing student sheet, mark and add-to-session paths use EnrollmentPlacement and the matching annual record. A placement includes its start and excludes its end. A withdrawal closes it. A later enrollment uses its own year. The effective placement start establishes eligibility for direct enrollment. For linked ACTIVE admissions the resolver also checks admissionDate. Conflicting admission dates, simultaneous placements or closed records with an open matching placement require reconciliation. No placement yields no roster membership. Earlier recorded attendance remains visible even after departure. Existing marks are preserved.

Dates must be real Gregorian dates within exactly one school academic year. A gap cannot inherit the active year. Sheets for dates with no year cannot be marked. For date-only rosters the implemented cutoff is the last instant of the school's local date, capped at now for today. The conversion accounts for daylight saving changes. This is an implementation choice pending approval for same-day moves. Holiday ranges take priority over policy weekly closures. A day outside both counts as working under the existing policy. The Day catalog and timetable do not establish a dated policy change. Current calendar settings cannot prove historical exceptions after edits.

The internal employeeAt lookup takes an exact instant. It selects the school-specific teacher or staff member, employment interval, academic year, day, suspension evidence and teacher assignment intervals. Leave is distinct from an employment gap. Suspensions use user.suspend and user.resume AuditLog events ordered by time and ID, plus the current suspendedAt when applicable. Missing prior evidence returns UNKNOWN. A resumed account alone does not establish active employment. Historical assignments describe duties, without granting retroactive correction rights. The helper does not expose a new HTTP route or create workforce attendance records.

## Decisions and separate schema proposal

See the [full design and approval questions](ATTENDANCE-PROPOSAL.md).

Approval requested before any DDL. No schema change was made in Phase 6E.

- Confirm the cutoff for same-day changes, leave and suspension treatment, partial days, calendar overrides and who may correct old sessions. The existing aggregate reports are not certified for retrospective allocation after transfers.
- For exact reconstruction after policy edits, version the school timezone, weekly closures, timing and holiday exceptions by effective interval. Reject overlapping versions for the same scope.
- If audit records are incomplete, store school-bound suspension intervals with start, optional end, actor, reason and source. Reconcile missing evidence manually. Never infer an unsuspended period from an absent event.
- For reproducible marks after later changes, retain the effective instant and references to the chosen placement or employment interval, assignment and calendar version. Use tenant-bound foreign keys and preserve prior marks. Backfill only reviewed unambiguous matches.

These proposals require separate approval and migration rehearsal. No Phase Seven work has started.

