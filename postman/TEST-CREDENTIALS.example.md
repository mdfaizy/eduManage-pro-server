# Synthetic local identities

The checked-in environment contains empty values. The runner supplies a fresh loopback URL, school codes, IDs and synthetic addresses in the reserved example.invalid domain. It creates a platform fixture and two subscribed schools. It provisions five additional test identities through the application invitation and password setup APIs with a mock inbox. No real email is sent.

Use the ephemeral values supplied by the runner for superAdminEmail, schoolAdminEmail, teacherEmail, staffEmail, parentEmail and studentEmail and their corresponding Password variables. The synthetic accounts use a generated fixture password for this run only. The school login contract accepts schoolCode and either email or mobile with password. The platform login uses email and password. Do not place real credentials in the files.

The temporary principal, accountant and receptionist each have school.read only. The second school administrator has school.read and subscription.read under a trial plan. Use the runner-supplied values for these additional identities. No populated environment is committed. The platform onboarding example creates a separate trial school with its own invitation. Its pending account is not used as the pre-provisioned school administrator.
