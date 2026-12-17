import test from "node:test";
import assert from "node:assert/strict";
import { collectionDates } from "../dist/models/paymentReport/collectionDates.js";

test("payment reports roll December into January at IST midnight", () => {
  const dec = collectionDates(new Date("2026-12-31T18:29:59.999Z"));
  const jan = collectionDates(new Date("2026-12-31T18:30:00Z"));
  assert.equal(dec.monthEnd.toISOString(), "2026-12-31T18:29:59.999Z");
  assert.equal(jan.monthStart.getTime(), dec.monthEnd.getTime() + 1);
  assert.equal(jan.todayStart.getTime(), jan.monthStart.getTime());
  assert.equal(jan.weekStart.toISOString(), "2026-12-26T18:30:00.000Z");
});
test("payment report month includes leap day", () => {
  const feb = collectionDates(new Date("2028-02-08T12:00:00Z"));
  assert.equal(feb.monthEnd.toISOString(), "2028-02-29T18:29:59.999Z");
});
