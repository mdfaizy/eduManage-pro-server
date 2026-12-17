# Rollout decisions

## Permission migration

1. Export a read-only inventory of role ID, school scope, system flag, permission keys and explicit user denials. Resolve duplicate normalized names and orphaned relationships before applying constraints. Preserve the before-state for recovery.
2. Retain the Phase Three canonical aliases for ASSIGN_ROLE, DELETE_ROLE, EXPORT_REPORT, MARK_ATTENDANCE, UPDATE_PERMISSION and DELETE_PERMISSION. Review effective differences with denials applied last. A school permission must never become a platform permission.
3. Compare each new grant against the endpoint inventory. Require signed-off per-role additions and a separately reviewed global SUPER_ADMIN mapping. The support helper in scripts/prepare-roles.mjs operates only on supplied grants, never creates passwords and should be rehearsed twice inside a disposable transaction. Do not mark custom roles as system roles automatically. No production mapping is included or executed.
4. For a new school the provisioning operation creates eight system roles. Only SCHOOL_ADMIN receives the explicitly selected adminPermissions. Other roles start empty. Protected defaults require a reviewed mapping. Legacy registration records need separate provisioning. Test at least two schools, ordinary users, explicit denials and platform-only operations before production.
5. Reconcile and restore from the saved grant inventory if any effective permissions exceed the approved mapping. Revocation of an already existing permission is a separate reviewed operation.

## Gateway proposal pending approval

The repository contained no integrated payment gateway. No provider package, callback route, secret, live order or webhook was added. Select a provider and sandbox account before implementation.

Use a server-created order linked to the exact invoice, school, subscription, amount in minor units and currency. Keep provider references separate from the manual gateway. Require signature verification over the original request bytes and server-side payment lookup before settlement. Deduplicate events using a unique provider event ID, reject replay outside the approved window, allow only valid state transitions and handle out-of-order notifications through reconciliation. Persist processing outcomes and retries transactionally. Return safe responses and log only identifiers and outcomes. Test duplicates, tampering, late delivery, retries, amount mismatches and refund reconciliation in the sandbox. A durable provider event inbox and retry storage may require a separately approved additive schema change. No schema proposal is needed for the current manual path.

## Remaining production work

- Review Phase Two schema drift and the staged migration against a restorable clone. The original destructive SQL draft remains excluded. No migration approval is implied.
- Verify normalized legacy identities, role data, gateway reference case conventions, historical pricing, financial totals, monthly fee calculation, reporting contracts and deployment compatibility. Review unsupported legacy plan durations and perpetual subscriptions before sale.
- Confirm expired access, proration, downgrade scheduling, administrative scope, billing evidence, storage units and retention. Operationalize delivery retries and monitor the scheduled change queue.
- Test live SMTP separately with authorization. Review HTTPS, same-site cookies, frontend origin, token key rotation, reverse proxies and shared rate limits. Phase Three's Node engine warning and missing ESLint remain outstanding.
- Validate full nested writes, exports, raw reporting queries, school-local calendars and scheduled tasks during their later module reviews. There is no staff creation API or storage meter. All future capacity-changing writers must lock the same school and use the capacity checks within their write transaction.
- Review privacy, retention and Indian legal obligations separately. The current implementation makes no automatic compliance claim.

