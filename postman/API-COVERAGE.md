# API coverage by mounted module

Counts use distinct method and path pairs. Newman includes expected validation responses. Combined success requires a 2xx example from either suite. PASS means all paths in that module have a successful example, PARTIAL means some and BLOCKED means no successful examples. This does not certify complete role, field or lifecycle coverage.

| Module | Registered | Collection | Node 2xx | Newman passed | Combined 2xx | Status |
|---|---|---|---|---|---|---|
| health | 1 | 1 | 0 | 1 | 1 | PASS |
| auth | 11 | 5 | 11 | 5 | 11 | PASS |
| roles | 6 | 6 | 1 | 6 | 6 | PASS |
| permissions | 5 | 5 | 0 | 5 | 5 | PASS |
| users | 11 | 10 | 3 | 10 | 11 | PASS |
| platform | 5 | 5 | 5 | 5 | 5 | PASS |
| schools | 19 | 9 | 16 | 9 | 19 | PASS |
| plans | 6 | 4 | 4 | 4 | 6 | PASS |
| subscriptions | 10 | 4 | 8 | 4 | 10 | PASS |
| documents | 6 | 6 | 6 | 6 | 6 | PASS |
| designations | 5 | 5 | 3 | 5 | 5 | PASS |
| staff | 11 | 9 | 7 | 9 | 11 | PASS |
| parents | 11 | 10 | 7 | 10 | 11 | PASS |
| academic-dashboard | 1 | 1 | 1 | 1 | 1 | PASS |
| school-timings | 3 | 3 | 2 | 3 | 3 | PASS |
| grades | 6 | 6 | 1 | 6 | 6 | PASS |
| classes | 6 | 6 | 4 | 6 | 6 | PASS |
| teachers | 11 | 10 | 8 | 10 | 11 | PASS |
| sections | 7 | 7 | 3 | 7 | 7 | PASS |
| subjects | 5 | 5 | 2 | 5 | 5 | PASS |
| syllabus | 13 | 9 | 9 | 9 | 13 | PASS |
| assign-teacher | 5 | 3 | 4 | 3 | 5 | PASS |
| teacher-subjects | 6 | 6 | 2 | 6 | 6 | PASS |
| academic-year | 10 | 7 | 5 | 7 | 10 | PASS |
| day | 3 | 3 | 1 | 3 | 3 | PASS |
| period | 5 | 5 | 2 | 5 | 5 | PASS |
| students | 10 | 10 | 5 | 10 | 10 | PASS |
| admissions | 16 | 16 | 12 | 16 | 16 | PASS |
| timetable | 13 | 9 | 8 | 9 | 13 | PASS |
| student-academic-record | 15 | 15 | 8 | 15 | 15 | PASS |
| attendance-router | 27 | 27 | 1 | 27 | 27 | PASS |
| exams | 7 | 7 | 0 | 7 | 7 | PASS |
| fee-structures | 6 | 6 | 0 | 6 | 6 | PASS |
| fee-heads | 6 | 6 | 0 | 6 | 6 | PASS |
| student-fee | 4 | 4 | 0 | 4 | 4 | PASS |
| transport-routes | 6 | 6 | 0 | 6 | 6 | PASS |
| student-scholarships | 6 | 6 | 0 | 6 | 6 | PASS |
| scholarships | 7 | 7 | 0 | 7 | 7 | PASS |
| student-discounts | 9 | 9 | 0 | 9 | 9 | PASS |
| payments | 15 | 15 | 2 | 15 | 15 | PASS |
| reports | 10 | 10 | 0 | 10 | 10 | PASS |
| late-fee-waivers | 3 | 3 | 1 | 3 | 3 | PASS |
| payment-receipts | 7 | 7 | 1 | 7 | 7 | PASS |
| audit-logs | 5 | 5 | 0 | 5 | 5 | PASS |

| Measure | Count |
|---|---|
| registered | 360 |
| distinct | 360 |
| requests | 407 |
| postmanPaths | 318 |
| postmanPassed | 318 |
| integrationSuccess | 153 |
| combinedSuccess | 360 |
| observed | 360 |

[Endpoint inventory](../docs/phase6e/ENDPOINTS.md) and [permission requirements](../docs/phase6e/ROLE-MATRIX.md).
