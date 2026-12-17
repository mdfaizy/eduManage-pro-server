# Local access and privacy evidence

Use only the disposable runner. No production roles or accounts were changed. The [permission requirements](../docs/phase6d/ROLE-MATRIX.md) describe the API contract. They are not a grant list. The server derives effective permissions from stored grants and denials. Creating a role of a given name does not give it every listed permission.

The existing Node suites cover authentication, synthetic school separation, explicit denial, capacity races, invitation and employee lifecycle, linked learners and private document workflows. Use the saved subtest names to determine the scope of these results. The collection exercises normal cookie sessions and validation responses. It does not perform a penetration test. The new principal, receptionist and accountant sessions verify identity and own-school profile reads with a single synthetic permission. The final school administrator confirms the second school and TRIAL status independently of the first ACTIVE school. See [session counts](../docs/phase6d/SESSIONS.md). Broad grants for these roles, the complete endpoint-by-role matrix and all nested ownership combinations remain unverified.

The server issues HttpOnly cookies. The collection uses the client's cookie jar and signs out before the next identity. It never copies access or refresh values into environment variables. Use a fresh disposable run for each collection iteration. Do not export a populated jar, a temporary environment, raw HTTP logs or a full runner report. The saved results retain only request labels, statuses, field names and assertion counts.

The administration workflow creates temporary school roles, edits an unused permission definition and changes an invitation in the disposable fixture. Those requests use explicit synthetic grants. The six role sessions do not establish actual permissions for all recipients. No production permission assignments are implied.

The local adapter accepts the validated PNG subset only. Production storage, scanning, retention, quota units and metering remain blocked. No PDF, JPEG or DOCX support is claimed. See the [readiness review](../docs/phase6d/ATTENDANCE.md).
