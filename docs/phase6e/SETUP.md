# Local MySQL setup and recovery

This workstation is initialized. Use the [manual workflow](POSTMAN.md) for first login. Never run initialization against a populated schema.

## What changed

The old local database had 54 application tables. Its missing 15 included SubscriptionChange. The historical migration chain and the Phase Two, 5B and 6B upgrades expect legacy inputs and reviewed mappings. Those are retained for the isolated legacy rehearsal. The empty installation uses a separate Prisma migration directory selected only for school_saas_v2. The first migration was generated with Prisma 7.8 from the approved schema, including the restored change model and enums. The following three install the existing SQL guards with client DELIMITER directives removed for Prisma. No previously applied migration was edited.

MySQL 8.0.45 matched the reference application table, check and trigger names. See [counts and migration order](database.json). Count application tables separately from _prisma_migrations. The index count includes primary and unique indexes. The 196 unique indexes include 69 primary keys. All four finished migrations matched their SHA-256 file checksums. The previous database and backup were left in place. There was no import of historical rows.

## Reproduce on a separate empty local installation

Use Windows PowerShell from the backend root with installed dependencies, MySQL 8 on localhost port 3306 and local credentials in the ignored .env. DATABASE_URL and DATABASE_HOST, DATABASE_PORT, DATABASE_USER, DATABASE_PASSWORD and DATABASE_NAME must agree. PORT is 8000. Do not pass credentials as CLI arguments.

1. Run `npm.cmd run prisma -- validate`, `npm.cmd run prisma -- generate` and `npm.cmd run build`. Stop on any error.
2. Only for an absent or verified empty school_saas_v2 run `node scripts/fresh-local.mjs init`. The helper takes an advisory lock, checks for existing objects, deploys the new baseline and guards, checks metadata and zero application rows, and switches the local database settings last. If it stops, inspect the state manually before recovery. Never reset the older database.
3. Run `node scripts/fresh-local.mjs verify` for repeatable metadata, history and Prisma status checks.
4. On first provisioning run `& .\scripts\bootstrap-local.ps1`. It generates a random temporary password protected by the Windows user's DPAPI key. The Node bootstrap uses the existing password validator and hash helper. It validates the platform grant set and global membership. An existing administrator is checked without password replacement. Do not recreate a missing password file to recover an existing password.
5. On a fresh installation only, before interactive login, `node scripts/observe-local.mjs` checks the runtime database and empty business state, compares the two enum definitions with the generated client, runs reconciliation and token cleanup, and observes two real cron ticks. This operational check requires zero token rows. Never use the disposable runner on this database.
6. Start the backend with `npm.cmd start` if it is stopped. The server listens on port 8000. A health response alone cannot identify the database. The observer checks the runtime adapter with SELECT DATABASE() and the server port.

## Disposable regression

Follow [the runner instructions](../../postman/README.md). Use the fresh per-run MySQL instance at 127.0.0.1 port 45496 with random credentials, phase3_test and a verified private data directory. A missing, persistent or inconsistent target fails before fixture writes. The runtime and fixture each check the connected pool. The runner verifies the server before creating the test database and the selected database before loading fixture SQL. Cleanup is limited to its verified newly created directory after shutdown. The automated environment is blank on disk.

## Local credential handling

A MariaDB driver error during the first metadata inspection included the local database URL in diagnostic output. The transient log was cleared and the helper now passes individual options. Rotate the local database password separately because prior console history may retain it. Coordinate that change across other local clients. The temporary administrator password is separate and was never printed.

