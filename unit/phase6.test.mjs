import { fixture } from "./fixture.mjs";
import { phaseSix } from "./phase6.mjs";
import test from "node:test";
import assert from "node:assert/strict";
test("Phase 6 isolated API", { skip: !process.env.PHASE3_TEST_PASSWORD }, async (t) => {
  const ok = async (promise) => {
    const result = await promise;
    assert.equal(result.status, 200);
    return result.cookie;
  };
  await phaseSix(t, { ...(await fixture(t)), ok });
});
