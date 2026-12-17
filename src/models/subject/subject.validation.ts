import * as a from "../academic/core.js";
export const input = a.named.extend({
  code: a.name,
  maxMarks: a.id.nullable().optional(),
  passMarks: a.id.or(a.z.literal(0)).nullable().optional(),
});
