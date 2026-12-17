# Client service contract review

The [original scan](../phase6c/FRONTEND.md) identified 19 literal calls. Source paths below are relative to school-client/client/src/services. Line numbers identify the original revision. Paths are relative to /api. Each old request has no matching registered method and template. There was no valid old response contract. No old error payload is assumed. The response column gives observed server envelopes and required client adaptation. See [observed contracts](contracts.json) for individual fields. PASS means the named service passed its matching [mock transport test](frontend.test.mjs) against the route registry. Browser flows and the client project build remain separate.

| Test and source | Previous call and input | Corrected server request | Server response and client handling | Cause and status |
|---|---|---|---|---|
| 1 attendanceService.ts 31 | GET /attendance/today with classId, sectionId | GET /attendance-router/daily with attendanceDate YYYY-MM-DD, optional classId and sectionId | success, data array | Missing router prefix and date. Explicit date supported, UTC default. PASS |
| 2 feeHeadService.ts 38 | PUT /fee-head/:id with fields | PUT /fee-heads/:id with fields such as name | success, message, data.count | Singular path. PASS |
| 3 feeHeadService.ts 52 | DELETE /fee-head/:id | DELETE /fee-heads/:id | success and deactivation message | Singular path. PASS |
| 4 feeHeadService.ts 65 | PATCH /fee-head/toggle/:id | PATCH /fee-heads/toggle/:id without body | success, message, data.count | Singular path. PASS |
| 5 feeService.ts 509 | GET /payment-receipt/:id | GET /payment-receipts/:id with receipt ID | success, data receipt | Singular path. PASS |
| 6 paymentService.ts 598 | GET /payments/student-fee/:id | GET /payments with studentFeeId, page and limit | payments array and pagination | No fee filter on payments. Added an optional scoped filter and kept unfiltered calls unchanged. PASS |
| 7 paymentService.ts 639 | GET /payments/:id/download using payment ID | GET /payment-receipts/payment/:paymentId then GET /payment-receipts/:id/download | data array then text/html. Select matching receipt and expose response.data.html for print and download | Mixed payment and receipt IDs. PASS |
| 8 scholarship.ts 48 | PUT /scholarship/:id with updates | PUT /scholarships/:id with fields such as amount | success, message, data.count | Singular path. PASS |
| 9 scholarship.ts 67 | DELETE /scholarship/:id | DELETE /scholarships/:id | success and message | Singular path. PASS |
| 10 studentDiscountService.ts 175 | POST /student-discounts/bulk with studentId, feeHeadIds and shared values | PUT /student-discounts/bulk with studentId and discounts containing feeHeadId, type, applyType, amount, monthly bounds where applicable and optional remarks | success, message, data array | Method and shape mismatch. Expand one entry per head. PASS |
| 11 studentScholarship.ts 47 | GET /student-scholarship/:id | GET /student-scholarships/:id | success and data record | Singular path. PASS |
| 12 studentScholarship.ts 65 | PUT /student-scholarship/:id with fields | PUT /student-scholarships/:id with fields such as isActive | success, message, data.count | Singular path. PASS |
| 13 studentScholarship.ts 84 | DELETE /student-scholarship/:id | DELETE /student-scholarships/:id | success and message | Singular path. PASS |
| 14 studentScholarship.ts 102 | PATCH /student-scholarship/toggle/:id with isActive | PATCH /student-scholarships/toggle/:id with isActive | success, message, data.count | Singular path. PASS |
| 15 subjectService.ts 17 | GET /subjects | GET /subjects/all | success and data array. Return the array to the exam selector | Incorrect list route and wrapping. PASS |
| 16 subjectService.ts 80 | PUT /subjects/:id with changes | PATCH /subjects/:id with changes such as name | success and data record | Partial-update method. PASS |
| 17 subjectService.ts 102 | DELETE /subjects/:id | PATCH /subjects/:id with isActive false | success and data record. Linked records can prevent deactivation | No hard-delete operation. Existing helper now deactivates explicitly. PASS |
| 18 teacherService.ts 25 | POST /users/users with arbitrary data | POST /users with name, email and roleId | 201 success, message, user. Invitation still requires completion | Duplicated segment. PASS |
| 19 userService.ts 58 | POST /admin/users/create-user with userId | POST /teachers with userId | 201 success and data teacher | Wrong resource. Requires eligible existing teacher identity. PASS |

## Additional contract findings

- The general URL matcher can mistake an arbitrary segment for an ID. A call to /payments/class-report was passing an object in the headers argument. The class helper now uses /payments/report with classId and optional academicYearId query values and exposes the paginated payments rows as students for the existing consumer. This is a page of the report, not an all-pages aggregate.
- Subject creation requires code. The existing form and validator now collect it. User list queries omit the empty role filter.
- School sign-in now sends schoolCode and either email or mobile. Forgot-password includes the school and recovery endpoints use /auth. Cookies remain credentialed through Axios. A single pending refresh is shared and failed sign-ins do not retry via refresh. No real credentials were used. The server remains authoritative for permissions and subscription state.
- The 23 originally unresolved dynamic expressions are not all independently validated. Live browser rendering, routes generated outside the services directory, UX for role-specific denials and the school's authoritative date when caller and school timezones differ remain unverified.
- Full client type check failed with 204 diagnostics. Examples include empty class assignment and detail pages referenced by generated Next validators and a non-module payment-report.types.ts. The earlier class report headers error is resolved. No diagnostics in the changed client files were seen in the final check. No live page acceptance or successful production frontend build is claimed.
