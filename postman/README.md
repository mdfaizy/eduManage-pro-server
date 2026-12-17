# School ERP local API workflow

For port 8000 follow the [manual guide](../docs/phase6e/POSTMAN.md). The instructions below apply only to the disposable SaaS collection. The collection makes real changes to synthetic rows. It is scoped to a loopback backend and expects a new environment on every iteration. No public server or real email service is required.

## Run with Newman

Prerequisites are Windows, Node 20, locked repository dependencies, MySQL Server 8.0 in its standard Program Files location, loopback port 45496 available, and the reviewed pre-Phase-Two definitions-only artifact at dist/phase3/base.sql. That local file is outside Git. Do not substitute a backup containing school records. Run from the server root.

```powershell
npm.cmd run prisma -- validate
npm.cmd run prisma -- generate
npm.cmd run typecheck
npm.cmd run build
npm.cmd install --prefix dist/phase6c-tools --no-save --ignore-scripts --no-audit --no-fund newman@6 ajv-draft-04
Invoke-WebRequest -UseBasicParsing -Uri 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' -OutFile dist/phase6c-tools/collection-schema.json
node docs/phase6c/generate.mjs
node docs/phase6c/run.mjs
node docs/phase6c/report.mjs
node docs/phase6e/evidence.mjs
node --test docs/phase6d/frontend.test.mjs docs/phase6d/client-extra.test.mjs
```

The last command requires the sibling client. Stop on any nonzero exit. The generator reads the built Express stack, matches request templates, validates Postman v2.1 JSON and writes the collection and empty environment. The runner starts a fresh MySQL process, verifies version, port and data directory before any SQL, and runs the preserved Phase Two, 5B and 6B packages on synthetic fixtures. It runs the Node suite in a separate process. The fixture points Prisma at the verified database before loading the app. The Express server listens on an ephemeral loopback port. The runner executes Newman using in-memory credentials. It records shapes, labels and counts without cookie values. Running npm test alone can skip database tests.

For a collection-only repeat use node docs/phase6c/run.mjs --workflow-only. This still runs the database rehearsal. For regression-only use --regression-only. Only regenerate aggregate coverage after successful runs of both suites. The Phase 6C frontend scan is a historical baseline. Use the Phase 6D service tests for the current client. Results now go under docs/phase6e. The runner sets both database configuration formats before workers start. Each fixture verifies the actual Prisma pool before writing.

## Postman desktop

1. Import School-ERP-SaaS.postman_collection.json and School-ERP-Disposable.postman_environment.json. The blank template is intentionally unusable until the local fixture runs.
2. Run node docs/phase6c/run.mjs --workflow-only --manual. Import the temporary local.postman_environment.json from the printed disposable directory as a private environment. Keep it local and do not sync it.
3. Select that environment and start with an empty cookie jar. Use one iteration, preserve folder order, enable cookies and run scripts. For an individual request or folder follow [the prerequisites](API-TESTING-ORDER.md). Avoid retrying creates against already populated fixture rows.
4. The manual backend stops after 15 minutes or when an empty file named finish is created in the printed directory. Delete the imported local environment and clear its cookie jar. After a clean shutdown the runner removes its own freshly generated directory. If interrupted, verify that the child server stopped before removing only the exact disposable directory printed for that run. Never delete dist/phase3 or a configured MySQL data directory.

See [coverage](API-COVERAGE.md), [results](TEST-RESULTS.md), [identity setup](TEST-CREDENTIALS.example.md) and [access evidence](SECURITY-TESTING.md).

