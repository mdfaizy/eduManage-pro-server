# Authorization and tenant coverage | PARTIAL

The transaction-level actor check now reloads identity after the school lock for academic, people and role-management writes. It rejects inactive or password-change-required users, missing previous grants and role membership changes in either direction. Removed roles could previously go unnoticed when a remaining role supplied the same keys. Reserved role names are normalized in the service. Section-restricted attendance roster, sheet and edit operations require an assigned section. Stored attendance extras also explicitly filter by school.

## Verified examples

| Identity | Evidence |
|---|---|
| SUPER_ADMIN | Global system role and platform grants. Disposable platform login and plan management without a school subscription. |
| SCHOOL_ADMIN | Two independent schools with disjoint student lists. System role removal, administrator delegation and foreign role assignment denied. |
| PRINCIPAL, ACCOUNTANT, STAFF, RECEPTIONIST | Each used synthetic school.read and student.read grants. Own-school reads succeeded, foreign records were unavailable, roles access was denied without role.read and explicit student.read denial took effect on the existing session. |
| TEACHER | Assignment-limited student reads and denial for unrelated students. Leaving employment revoked access. A section grant did not authorize an unfiltered sheet. |
| PARENT | Authorized linked child reads, unrelated student denial and unlink behavior. |
| STUDENT | Own record succeeded. Peer lookup and school directory access were denied. |

The initial directory test assumed a student could list a filtered directory. The existing tenant guard permits direct self lookup and denies the directory. The corrected test checks both rules. The initial access worker also retained the new verification connection. A suite teardown now disconnects it.

## Policy decisions still open

These synthetic grants do not establish production defaults. Obtain sign-off for principal authority, finance separation, receptionist data visibility, staff departments, family and document history, dual roles, teacher correction rights and inactive employee access. Counts for distinct successful routes do not prove every role on every route or nested relationship. See the [route matrix](ROLE-MATRIX.md) and [observed sessions](SESSIONS.md).

