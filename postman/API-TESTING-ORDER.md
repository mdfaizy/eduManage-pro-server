# Execution order

Use one complete iteration on a fresh fixture. Requests mutate the disposable schools. The negative examples use state created in earlier folders. Do not repeat a folder that creates unique rows without starting a fresh fixture.

| Folders | Dependency and expected outcome |
|---|---|
| 01-04 | Health, platform login, dashboard and plan. Capture planId. |
| 05-09 | Submit a request, find its ID by synthetic email and approve it with a trial. Read the provisioned school and platform billing reports. Sign out. The invitation goes to the mock inbox. Exercise profile updates, verified administrator activation and a temporary permission definition before logout. |
| 10-13 | Sign in to the independent, active fixture school, confirm identity, refresh, then read users, roles, permissions, school and current subscription. Manage temporary library roles and an unverified invitation in folder 12. |
| 14-19 | Create and update the academic year, grade, class, sections, subject and annual offering. |
| 20-25 | Create designation, teacher, staff member, guardian and learner. Use the fixture's invited employee user IDs. Exercise leave and return before assigning classes. |
| 26-29 | Submit, review, waitlist, re-review, verify, approve and enroll an applicant. A separate learner moves between sections and withdraws. The enrolled applicant remains for later modules. |
| 30-38 | Create curriculum and working hours, periods, assignments and timetable, then publish and read release history. |
| 39-42 | Exercise a private PNG, import previews, CSV, dashboard and audit reads. |
| 43-47 | Exam, fee head and structure, transport, scholarship, student scholarship and discount requests. |
| 48-51 | Generate a synthetic student fee, record separate simulated cash payments, cancel one and partially refund another, read the automatically issued receipt, and inspect reports and exports. No gateway is involved. Folder 51 ends by retiring the synthetic fee and transport records after the reports. |
| 52 | Read the existing attendance APIs. Archive the syllabus and move into the next year for individual promotion, reversion and batch promotion. Then create a separate historical 2024 enrollment. Use the existing policy, holiday, mark, edit and lock APIs for an unambiguous Tuesday. No attendance implementation changes. |
| 53 | Invalid input, duplicate, missing late fee and successful payment and session retention examples with exact expected statuses, then school admin logout. |
| 54 | Separate teacher, staff, parent, student, principal, accountant and receptionist login, current identity and logout sequences. The three new roles also read their own school profile. |
| 55 | Sign in at the independent trial school, confirm school ID and code, subscription status and administrator usage, then sign out. |

Nested retirement groups keep successful DELETE calls separate while preserving dependency order. Folder 53 contains expected rejections and their follow-up reads. Run a single full iteration.

To run one request, first execute the login and all requests that set its variables. For folder runs, keep the same temporary environment and local cookie jar through that folder's prerequisites. Run 53 only after a designation named Assistant exists. The Node suite separately tests concurrent writes. Serial Postman calls do not measure concurrent capacity enforcement.
