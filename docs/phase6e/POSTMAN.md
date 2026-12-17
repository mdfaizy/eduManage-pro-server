# Manual testing on school_saas_v2

Use the desktop app in a private workspace. Import [Manual](../../postman/School-ERP-Manual.postman_collection.json) and [Local](../../postman/School-ERP-Local.postman_environment.json) again if you have an older copy. Select Local. Base URL is http://localhost:8000 without /api. Use **Send** on one request at a time. Never use Run Collection on this database. The separate SaaS and Disposable files are for isolated automation only.

A read-only query through the built application Prisma adapter returned school_saas_v2 on port 3306 and matched the configured URL database. The intended global user is active and verified, with mustChangePassword true and 28 role grants. Login was verified from the mounted auth code and previous disposable run. No new login, business creation, password change or database rotation was performed for these instructions.

## 1. Retrieve the temporary password privately

Use the Windows user who ran provisioning on this machine. The encrypted file exists. Disable clipboard history and sync first. Close screen sharing and terminal recording. Open Windows PowerShell and run this block. It gives you 30 seconds to paste into a local [Postman Vault secret](https://learning.postman.com/docs/use/postman-vault/use-vault-secrets) named bootstrapPassword. Do not paste into chat, an ordinary request field, an environment export or the Postman console.

```powershell
$path = Join-Path $env:LOCALAPPDATA 'SchoolERP-v2-bootstrap.dpapi'
$secret = Get-Content -LiteralPath $path -ErrorAction Stop | ConvertTo-SecureString -ErrorAction Stop
try {
    Set-Clipboard -Value ([Net.NetworkCredential]::new('', $secret).Password)
    Start-Sleep -Seconds 30
} finally {
    Set-Clipboard -Value ''
    $secret.Dispose()
    Remove-Variable secret
}
```

If decryption fails, stop. Check the provisioning account and machine. Rerunning bootstrap cannot recover or reset an existing password. Generate a different new password in your password manager and store it as newPassword in the local vault. Use 20 or more random letters and digits for uncomplicated JSON substitution. The server requires at least 12 characters, an ASCII letter and a digit, at most 72 UTF-8 bytes, and a value different from the temporary password. The two blank password entries in the environment can remain blank.

## 2. Authenticate and change the password

Set Authorization to **No Auth**. Keep the cookie jar enabled. Use Body > raw > JSON and Content-Type application/json. Accept application/json is optional. Clear stale localhost cookies before starting. Do not send Origin, schoolCode, a school ID or a bearer header on platform login. If an Origin is present it must match the configured frontend origin.

**First login** sends POST http://localhost:8000/api/auth/super-admin/login

```json
{"email":"mdgmfaizy512@gmail.com","password":"{{vault:bootstrapPassword}}"}
```

Expect HTTP 200 and a top-level user object. Check user.schoolId is null, user.roles includes SUPER_ADMIN and user.mustChangePassword is true. Other user fields include id, userId, name, email, mobile, schoolName and permissions. Tokens are in Set-Cookie headers. Protected profile requests may return 403 until the password is changed. Five failed password attempts can lock the account for 15 minutes.

**Mandatory change** sends POST http://localhost:8000/api/auth/change-password in the same cookie jar

```json
{"currentPassword":"{{vault:bootstrapPassword}}","newPassword":"{{vault:newPassword}}"}
```

Expect HTTP 200 with `{"message":"Password changed"}`. Sessions are revoked and both cookies cleared. Sign in again with POST http://localhost:8000/api/auth/super-admin/login

```json
{"email":"mdgmfaizy512@gmail.com","password":"{{vault:newPassword}}"}
```

Confirm mustChangePassword is false. Remove bootstrapPassword from Vault after successful login. Retire the obsolete encrypted file according to your local secret-retention policy. Never reuse that password for MySQL.

## 3. Session and grant checks

| Request | What to verify |
|---|---|
| GET /api/auth/me | HTTP 200. The profile is under data. Verify email, schoolId null, roles, mustChangePassword false and data.permissions against [28 expected keys](bootstrap.json). |
| GET /api/permissions | The catalog is in data. It may grow beyond the administrator's grants. |
| GET /api/permissions/{{permissionId}} | Use a real numeric ID from the catalog. This reads a permission definition. |
| GET /api/platform/dashboard | Confirm the platform context is usable without a school subscription. |
| POST /api/auth/refresh | Send {}. Expect HTTP 200 and `{"message":"Refreshed"}`. Both cookies are replaced. Repeat GET /api/auth/me. |
| POST /api/auth/logout | Send {} when done or before switching accounts. POST /api/auth/logout-all with {} signs out all sessions for this account. |

The accessToken cookie lasts 15 minutes. The refreshToken cookie lasts seven days. Both are HttpOnly, SameSite=Strict, Path=/ and Secure in production. Use localhost throughout. Do not alternate with 127.0.0.1 or manually copy tokens into variables. Send refresh once at a time. Replaying a used refresh token can revoke the user's refresh sessions. If refresh fails, clear stale cookies and log in again. Never export or share the cookie jar.

Optional permission management uses POST /api/permissions and PUT /api/permissions/{{permissionId}} with `{"key":"{{permissionKey}}","description":"{{permissionDescription}}"}`. DELETE /api/permissions/{{permissionId}} has no body. Skip these for verification. They change shared definitions and do not assign a grant.

## 4. Optional platform onboarding by the operator

Everything below is manual. Only proceed when you intend to save the corresponding real records. Create individual requests beyond the starter collection. Prefix each path with {{baseUrl}}. Supply your values as local variables, replacing all placeholders. Bare numeric placeholders must resolve to positive integers. Keep emails distinct and use only an authorized mailbox. Approval sends an invitation and commits school, administrator, role and subscription records together.

1. GET /api/plans?isActive=true. Reuse a suitable plan or POST /api/plans with the following shape. Use a unique uppercase code and a decimal price such as 100.00. The example uses a 14-day monthly INR trial configuration. Choose terms deliberately. features {} allows unspecified modules under the existing feature logic. Save data.id as planId and verify GET /api/plans/{{planId}}.

```json
{"code":"{{planCode}}","name":"{{planName}}","price":"{{price}}","currency":"INR","billingCycle":"MONTHLY","trialDays":14,"features":{}}
```

2. GET /api/schools/admin-permissions for the grant catalog. POST /api/schools/requests with the following public request. HTTP 202 does not return an ID. GET /api/schools/requests?status=PENDING and match the email before saving requestId. Duplicate pending submissions can return the same acknowledgment.

```json
{"schoolName":"{{schoolName}}","email":"{{schoolEmail}}","phone":"{{schoolPhone}}"}
```

3. POST /api/schools/requests/{{requestId}}/approve. Review the grants carefully. This example authorizes the optional setup steps below. It is not an approved production role template. For read-only school and subscription checks use just school.read and subscription.read. Omit the employee and admission steps in that case. The code is optional and must be unique if supplied.

```json
{
  "adminName":"{{schoolAdminName}}",
  "adminEmail":"{{schoolAdminEmail}}",
  "code":"{{schoolCode}}",
  "planId":{{planId}},
  "trial":true,
  "adminPermissions":[
    "school.read","subscription.read","user.read","user.create","role.assign",
    "academicYear.create","academicYear.read","academicYear.activate","class.create","class.read",
    "section.create","section.read","subject.create","subject.read",
    "designation.create","designation.read","teacher.create","teacher.read",
    "staff.create","staff.read","parent.create","parent.read","parent.linkStudent",
    "student.create","student.read","admission.create","admission.read",
    "admission.submit","admission.review","admission.verify","admission.approve",
    "admission.enroll","enrollment.create","enrollment.read"
  ]
}
```

4. Save data.schoolId and data.userId. Check data.invitation. GET /api/schools/{{schoolId}} confirms data.code. GET /api/platform/subscriptions?schoolId={{schoolId}} and GET /api/subscriptions/{{schoolId}}/history verify the trial. Do not create a duplicate school or subscription. If invitation is FAILED, repair mail delivery first. As Super Admin use POST /api/schools/{{schoolId}}/admins/{{userId}}/invite with {} for a pending administrator. UNCHANGED on repeated approval does not send another invitation. SMTP delivery is unverified.
5. POST /api/auth/logout with {}. Use the newest private invitation link or take its final token segment into Vault as invitationToken. POST /api/users/set-password with the body below. The SET_PASSWORD link is single use and expires after 24 hours. No invitation token is returned in approval JSON. Without a delivered invitation, stop before tenant login.

```json
{"token":"{{vault:invitationToken}}","password":"{{vault:schoolAdminPassword}}"}
```

6. POST /api/auth/login using the tenant code. Check GET /api/auth/me, GET /api/schools/me and GET /api/subscriptions/current. Confirm the tenant ID and effective grants before creating rows. Do not send a schoolId in creation bodies.

```json
{"schoolCode":"{{schoolCode}}","email":"{{schoolAdminEmail}}","password":"{{vault:schoolAdminPassword}}"}
```

## 5. Optional school setup

Save each returned data.id for later requests. Dates use YYYY-MM-DD. Use a current open year, unused codes, separate ten-digit mobile numbers and real capacity values. Check existing lists first. The mobile-only employee and guardian examples do not invite login.

| Method and path | JSON body or check |
|---|---|
| POST /api/academic-year | `{"name":"{{yearName}}","startDate":"{{startDate}}","endDate":"{{endDate}}","isActive":true}` |
| GET /api/academic-year/active | Confirm academicYearId. |
| POST /api/classes | `{"name":"{{className}}","maxStudents":35}` |
| POST /api/sections | `{"classId":{{classId}},"name":"{{sectionName}}","capacity":30}` |
| POST /api/subjects | `{"name":"{{subjectName}}","code":"{{subjectCode}}"}` |
| POST /api/designations | `{"name":"{{designationName}}"}` |
| POST /api/teachers | `{"name":"{{teacherName}}","mobile":"{{teacherMobile}}","teacherCode":"{{teacherCode}}","designationId":{{designationId}}}` |
| POST /api/staff | `{"name":"{{staffName}}","mobile":"{{staffMobile}}","employeeCode":"{{employeeCode}}","designationId":{{designationId}}}` |
| POST /api/parents | `{"name":"{{parentName}}","mobile":"{{parentMobile}}"}` |

For a new admission use POST /api/admissions and save admissionId.

```json
{"studentName":"{{studentName}}","applicationRef":"{{applicationRef}}","academicYearId":{{academicYearId}},"classId":{{classId}},"sectionId":{{sectionId}},"draft":true}
```

1. PATCH /api/admissions/{{admissionId}}/submit with {} and PATCH /api/admissions/{{admissionId}}/review with {}.
2. Only after actual document verification, PATCH /api/admissions/{{admissionId}}/verify with `{"verified":true}`. PATCH /api/admissions/{{admissionId}}/approve with {} when approved.
3. POST /api/admissions/{{admissionId}}/enroll with `{"studentCode":"{{studentCode}}","admissionNo":"{{admissionNo}}","parentIds":[{{parentId}}]}`. This creates the learner and enrollment for a new admission. Save data.studentId. Do not also create a student separately.
4. GET /api/admissions/{{admissionId}}/history, GET /api/students/{{studentId}} and GET /api/student-academic-record/history/{{studentId}}. Use the academic record ID for GET /api/student-academic-record/{{recordId}}/placements.
5. POST /api/auth/logout with {}.

For an existing learner without enrollment, skip the new-admission path. POST /api/student-academic-record with `{"studentId":{{studentId}},"academicYearId":{{academicYearId}},"classId":{{classId}},"sectionId":{{sectionId}},"admissionNo":"{{admissionNo}}","effectiveAt":"{{effectiveInstant}}"}` using an ISO timestamp with offset inside the year. Direct creation of a separate learner uses POST /api/students with `{"name":"{{studentName}}","studentCode":"{{studentCode}}","parentIds":[{{parentId}}]}`. This bypasses the admissions workflow and should only be used when that is intended.

[Local MySQL password rotation](MYSQL-ROTATION.md) and [attendance proposal](ATTENDANCE-PROPOSAL.md).

