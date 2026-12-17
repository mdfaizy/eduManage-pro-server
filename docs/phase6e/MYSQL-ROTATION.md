# Local MySQL credential rotation after URL exposure

**Operator instructions only.** No database password or application settings were changed in this review. The exposed credential belongs to MySQL. The temporary Super Admin login uses a different secret. Clearing a log does not invalidate the exposed credential.

## Prepare

1. Identify every consumer of the account from the local DATABASE_USER setting without displaying the URL. Coordinate a short maintenance window for both databases, local services, Workbench profiles, backup jobs and terminals using that account. Verify a separate recovery administrator is available. Stop the local API and background workers before changing credentials. Do not delete, reset, restore, migrate or seed either database.
2. Use a private terminal without transcript, screen sharing, saved session output or clipboard synchronization. Keep the password manager open. Check local .env is ignored with `git check-ignore .env`. Do not run a command that prints environment variables or connection strings.
3. Open the MySQL 8 client from PowerShell. Enter the existing password only at its prompt.

```powershell
$dbLogin = Read-Host 'Local MySQL account name'
& 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe' --no-defaults --protocol=TCP --host=localhost --port=3306 --user=$dbLogin --password
```

Inside MySQL, verify the server and matched account. Stop on an unexpected account, remote host or server version. Keep this session open through verification.

```sql
SELECT CURRENT_USER(), @@hostname, @@port, VERSION();
```

## Rotate once

For the intended local MySQL 8.0.45 account using internal password authentication, run the following in the private MySQL session. This changes the connected account across all schemas. The server returns the new password in clear text once. Store it directly in the password manager, then clear scrollback and clipboard history. Do not save, paste or share the result. If password policy or authentication plugin rejects the operation, consult the local DBA before proceeding.

```sql
SET SESSION generated_random_password_length = 32;
ALTER USER USER() IDENTIFIED BY RANDOM PASSWORD;
```

Do not use RETAIN CURRENT PASSWORD for a suspected compromise. If the account already has a secondary credential, have the account administrator verify and discard obsolete credentials as appropriate. Never put plaintext credentials in a shell argument, URL command, support ticket or SQL history. See [MySQL ALTER USER](https://dev.mysql.com/doc/refman/8.0/en/alter-user.html) and [password generation and dual passwords](https://dev.mysql.com/doc/refman/8.0/en/password-management.html).

## Update local clients without displaying passwords

- Open a second MySQL terminal with the same prompted command. Verify the new credential with SELECT CURRENT_USER(), @@port. Reconnect other clients because existing sessions can stay connected.
- Update the ignored .env in a private editor. DATABASE_PASSWORD must parse to the exact original characters. Quote the value using a delimiter absent from the password to protect special characters such as #. Avoid editor history or cloud backups of the file. DATABASE_URL must contain a percent-encoded password component exactly once. Keep the protocol, account, localhost, port 3306 and /school_saas_v2 intact. Keep DATABASE_NAME=school_saas_v2. Update any process-level overrides too.
- If needed, use the following local PowerShell helper to copy the encoded component for the URL. It does not edit files or print the value. Paste only into the password component of DATABASE_URL. The encoded credential remains sensitive.

```powershell
$secret = Read-Host 'New MySQL password' -AsSecureString
try {
    Set-Clipboard -Value ([Uri]::EscapeDataString([Net.NetworkCredential]::new('', $secret).Password))
    Start-Sleep -Seconds 30
} finally {
    Set-Clipboard -Value ''
    $secret.Dispose()
    Remove-Variable secret
}
```

- Update the saved old database connection only if it uses this same account. Keep its original schema selection. Do not repoint the application to the old database.
- In a fresh shell from the backend root, run `node scripts/fresh-local.mjs verify` with **verify** only. It compares the runtime options with the decoded URL and checks the v2 metadata and migration status. Never run init for rotation. Restart the API on port 8000 with the updated build. Check GET http://localhost:8000/ and the manual login flow. A health response alone does not establish database identity. If verification fails, check overrides, URL encoding and dotenv parsing before attempting further changes.
- Close temporary administrator sessions and review access to logs, transcripts and backups under the applicable retention policy. Preserve audit evidence with restricted access. Move toward a separate least-privilege runtime account and migration operator under separate approval.

## Logging review

The original connection-string parser could include the full URL in an exception. Local metadata inspection uses separate connection options. Local setup, bootstrap and scheduler entry points now catch failures without printing raw errors or child output. The Prisma configuration replaces invalid-URL exceptions with a constant message. Application error logs at the inspected scheduler, attendance, audit, discount, payment, receipt, waiver and reporting sites emit fixed labels and limited error codes. Raw query filters, report results and student arrays were removed from debug output. The database errors still fail the operation or log a failure according to the existing call site.

Two focused tests in unit/diagnostics.test.mjs cover nested synthetic credentials, unknown error codes and a malformed URL before connection. The 13 affected runtime modules were compiled and checked. Rebuild and restart any previously launched processes to use the changes. Independent MySQL logs, third-party CLI debug output, crash dumps, external monitoring, retained terminal history and old copies have not been certified or erased. Keep verbose driver tracing off. Never share raw errors from an unreviewed tool.

