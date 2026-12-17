# Historical attendance | PARTIAL

No new attendance endpoint or schema is proposed for interval lookup. The [6C assessment](../phase6c/attendance.md) remains applicable. The following separates available evidence from eligibility decisions.

| Dependency | Evidence and remaining work |
|---|---|
| Enrollment | StudentAcademicRecord provides school, learner and academic year. EnrollmentPlacement provides effective class, section and roll. The placement repository selects startedAt <= instant and endedAt > instant or null. The tests read both sides of transfer and check closure and later-year readmission. A gap does not prove absence. Require exactly one matching placement. |
| Session membership | Existing studentAttendance.service.ts membership and sheet queries select the annual academic record. This cannot reconstruct the previous section after a transfer. The legacy test uses one unambiguous placement. A successful mark does not prove historical correctness. |
| Teacher and staff | EmploymentPeriod starts at joining or rejoining. Ending or changing active employment closes a period. Match the User to the school-specific Teacher or Staff, require one interval at the effective instant and inspect ACTIVE versus ON_LEAVE. A resignation gap must remain a gap. Account suspension is separate. A current suspendedAt value cannot prove all previous suspension intervals. |
| School calendar | Validate the local date against the actual academic year. Reject ambiguity instead of relying on the legacy active-year fallback. Day, SchoolTiming, Period, AttendancePolicy.weeklyOffDays and SchoolHoliday provide inputs. Existing date helpers use host calendar dates in places. Agree on School.timezone, intraday transfer cutoff, seasonal hours, overnight boundaries, partial days, exceptions, breaks and holiday precedence. |
| Assignment scope | AssignmentInterval records teacher, class, section, optional subject, year and time. Existing assignment and family checks do not settle whether a former teacher may correct an earlier record. Define who can correct locked sessions, whether present or historical family links control access and how to preserve edits. |
| Employee attendance | The school-bound User reference does not establish employment eligibility on the requested date. A non-login employee, leave, suspension and the last day worked need explicit rules. |

## Decisions requiring approval

Resolve local day versus session instant, same-day moves, joining and leaving boundaries, leave treatment, suspension meaning, historical correction rights and missing historical evidence. Do not infer a timetable, employment state or assignment from today's active row.

If suspension itself controls eligibility and evidence cannot be reconstructed, propose dated suspension intervals with school and employee ownership, reason and audit attribution. For immutable session attribution consider referencing the chosen placement or employment period and recording the effective instant. For past policy reconstruction consider effective-dated calendar and timing versions. These are conditional proposals only. Never backfill an ambiguous interval. No DDL was applied.
