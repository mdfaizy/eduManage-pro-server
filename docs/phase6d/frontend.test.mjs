import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const base = "../school-client/client/src/services/";
const routes = JSON.parse(fs.readFileSync("dist/phase6c-routes.json", "utf8"));
const original = fs
  .readFileSync("docs/phase6c/FRONTEND.md", "utf8")
  .split(/\r?\n/)
  .filter((s) => s.endsWith("| Review"));
const methods = [
  [
    "getTodayAttendanceAPI",
    [4, undefined, "2024-01-01"],
    "GET",
    "/attendance-router/daily?attendanceDate=2024-01-01&classId=4",
  ],
  ["updateFeeHeadAPI", [3, { name: "Fee" }], "PUT", "/fee-heads/3", { name: "Fee" }],
  ["deleteFeeHeadAPI", [3], "DELETE", "/fee-heads/3"],
  ["toggleFeeHeadAPI", [3], "PATCH", "/fee-heads/toggle/3"],
  ["getReceiptByIdAPI", [3], "GET", "/payment-receipts/3"],
  ["getPaymentHistoryAPI", [3], "GET", "/payments?studentFeeId=3&page=1&limit=10"],
  ["downloadReceiptAPI", [3], "GET", "/payment-receipts/payment/3"],
  ["updateScholarship", [3, { amount: 50 }], "PUT", "/scholarships/3", { amount: 50 }],
  ["deleteScholarship", [3], "DELETE", "/scholarships/3"],
  [
    "createStudentDiscountBulkAPI",
    [
      {
        studentId: 2,
        feeHeadIds: [4, 5],
        type: "FIXED",
        applyType: "MONTHLY",
        amount: 10,
        startMonth: 1,
        endMonth: 3,
      },
    ],
    "PUT",
    "/student-discounts/bulk",
    {
      studentId: 2,
      discounts: [4, 5].map((feeHeadId) => ({
        feeHeadId,
        type: "FIXED",
        applyType: "MONTHLY",
        amount: 10,
        startMonth: 1,
        endMonth: 3,
      })),
    },
  ],
  ["getOneStudentScholarship", [3], "GET", "/student-scholarships/3"],
  [
    "updateStudentScholarship",
    [3, { isActive: false }],
    "PUT",
    "/student-scholarships/3",
    { isActive: false },
  ],
  ["deleteStudentScholarship", [3], "DELETE", "/student-scholarships/3"],
  ["toggleStudentScholarship", [3, true], "PATCH", "/student-scholarships/toggle/3", { isActive: true }],
  ["getAllSubjectAPI", [], "GET", "/subjects/all"],
  ["updateSubjectAPI", [3, { name: "Science" }], "PATCH", "/subjects/3", { name: "Science" }],
  ["deleteSubjectAPI", [3], "PATCH", "/subjects/3", { isActive: false }],
  [
    "createUserApi",
    [{ name: "Staff", email: "staff@example.invalid", roleId: 3 }],
    "POST",
    "/users",
    { name: "Staff", email: "staff@example.invalid", roleId: 3 },
  ],
  ["createTeacherProfileService", [3], "POST", "/teachers", { userId: 3 }],
];
assert.equal(original.length, methods.length);
for (const [i, [name, args, verb, path, body]] of methods.entries()) {
  const file = original[i].split(" ")[0];
  test(file + " " + name, async () => {
    const calls = [];
    const apiConnector = async (method, url, data) => {
      calls.push([method, url, data]);
      const template = routes.find(
        (x) =>
          x.method === method &&
          new RegExp("^" + x.path.replace(/:\w+/g, "[^/]+") + "$").test("/api" + url.split("?")[0]),
      );
      assert.ok(template, method + " " + url);
      if (url.endsWith("/download")) return { data: "<html>Receipt</html>" };
      return { data: { success: true, data: [{ id: 12, paymentId: 3 }] } };
    };
    const js = ts.transpileModule(fs.readFileSync(base + file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const exports = {};
    new Function("exports", "require", js)(exports, () => ({
      apiConnector,
      toast: { success() {}, error() {} },
    }));
    const result = await exports[name](...args);
    const [m, u, b] = calls[0];
    assert.equal(m, verb);
    assert.equal(u, path);
    assert.deepEqual(b === undefined ? undefined : JSON.parse(JSON.stringify(b)), body);
    if (name === "getAllSubjectAPI") assert.equal(result[0].id, 12);
    if (name === "downloadReceiptAPI") {
      assert.equal(calls[1][1], "/payment-receipts/12/download");
      assert.equal(result.data.html, "<html>Receipt</html>");
    }
  });
}
