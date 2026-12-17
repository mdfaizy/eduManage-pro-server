# Phase 6E verification | 17 December 2026

[Final report](../docs/phase6e/README.md) and [manual v2 setup](../docs/phase6e/POSTMAN.md). The disposable run passed 76 Node tests, 407 Newman requests and 1,347 assertions. All 22 frontend contract tests passed. Combined coverage was 360 successful method and path pairs. See [Newman evidence](../docs/phase6e/newman.json).

## Historical results

# Phase 6D verification | 17 December 2026

| Check | Final result |
|---|---|
| Prisma validate, generate, TypeScript and server build | PASS after approved restoration of the missing subscription-change model and enums |
| MySQL 8 disposable rehearsal | PASS, [69 application tables, 50 checks and four triggers](../docs/phase6d/database.json) |
| Server Node regressions | [57 passed](../docs/phase6d/node-results.txt) including parent tests, zero failures and skips |
| Newman | [407 requests, 1,347 assertions](../docs/phase6d/newman.json), zero failures or pending requests |
| Postman v2.1 | PASS, 55 top-level folders. Collection validated and regenerated identically. Empty environment verified. No independent desktop import. |
| Route reach | [318 distinct Newman routes, 152 distinct positive Node routes, 360 combined successful routes](API-COVERAGE.md) |
| Client contract tests | [22 passed](../docs/phase6d/client-results.txt), zero failures or skips. Mocked transport. |
| Client type check | FAIL, [204 diagnostics](../docs/phase6d/client-diagnostics.txt) |

The 407 requests include seven expected business or validation rejections. The Node and Newman sets overlap. Counts represent exercised examples, not exhaustive permissions, ownership or business coverage. See [ordered sessions](../docs/phase6d/SESSIONS.md) and [Phase 6D](../docs/phase6d/README.md).

One intermediate run queried the wrong enrollment in a withdrawal assertion and tried to insert a synthetic plan through a prematurely initialized Prisma client. The configured database rejected the insert because currency was missing. No plan was written. The runner now sets both connection formats before importing app code. Each fixture checks the actual Prisma database, port and data directory before writes. The complete rerun passed and the temporary database was removed. See [incident and scope](../docs/phase6d/ACCESS.md).

The prior Phase 6C baseline was 390 requests, 1,294 assertions and 54 Node tests. Earlier evidence remains under docs/phase6c.
