# Attendance dependencies - PARTIAL

No attendance endpoints were added or changed. Existing code mounts student attendance at /api/attendance-router. The disposable example uses 6 February 2024, one active placement, no transfer and a school administrator. This baseline does not demonstrate time-aware eligibility for a moved learner or employee.

The session foreign key restricts deletion when records exist. The mounted controller returns 400 for that case. Preserve the records. Agree on a correction, voiding and audit policy before introducing destructive changes. Empty legacy sessions are a separate case.

| Input | Evidence | Remaining decision or work |
|---|---|---|
| Enrollment and placement | StudentAcademicRecord identifies the learner and year. EnrollmentPlacement records class, section, roll and half-open time boundaries. The Phase Six suite checks the instant on either side of a move. | studentAttendance.service.ts still selects annual class and section, including in membership validation. A prior section can no longer be reconstructed from that row alone. Resolve the dated interval and verify school, year and session scope. |
| Withdrawal and re-entry | Withdrawal closes the placement. Later readmission preserves the earlier annual row. | A day without an eligible placement must not count as absence. Reconcile missing legacy evidence, year gaps and multiple moves on one day. Same-year second enrollment is outside the current policy. |
| Employment | EmploymentPeriod has teacher or staff ownership, status, start and end. EmployeeAttendance references the school-bound User. | Join through the existing Teacher or Staff identity. Determine the eligible interval at the requested instant. Active employment, on-leave status and application suspension are different concepts. Confirm leave, partial days, joining/leaving day and no-login staff rules before calculating eligibility. |
| Calendar and timezone | AcademicYear, School.timezone, Day, SchoolTiming, Period, AttendancePolicy.weeklyOffDays and SchoolHoliday exist. attendance.utils.ts resolves date ranges but falls back to the active year. | Decide the local attendance cutoff for an intraday move, daylight transitions and seasonal timings. Require a matching year and agree how holidays, weekly offs, half days, active weekdays and breaks interact. Do not assume a fallback year is historically correct. |
| Record visibility | Existing guards use school scope, assignments and active authorized family links. Phase 5B retains AssignmentInterval. | Confirm historical assignment scope for corrections versus present access, including who can adjust a locked session. The complete role matrix remains unverified. |

A dated lookup is possible from the new intervals when reliable evidence exists. A calendar date alone does not select a unique interval if a transfer takes effect during that day. The existing attendance code does not prove historical eligibility. No schema change is necessary for an interval lookup. If immutable attribution is required, separately consider nullable school-bound foreign keys from attendance records to the selected placement or employment period and a recorded effective instant. Backfill only unambiguous matches. Obtain approval for that policy and DDL first.

## Other deferred decisions

A future JPEG or PDF proposal should define allowed document categories, decoding and page/pixel limits, private quarantine, scanning, retention, access and deletion evidence and verified quota units. Keep unsupported formats disabled until approval and separate tests. No new storage provider is proposed.
