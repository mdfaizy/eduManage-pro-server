import fs from "node:fs";
import assert from "node:assert/strict";
import routes from "./routes.mjs";
import rows from "./scenario.mjs";
import { createRequire } from "node:module";
const require = createRequire(new URL("../../dist/phase6c-tools/package.json", import.meta.url));
const Ajv = require("ajv-draft-04");
const schema = JSON.parse(fs.readFileSync("dist/phase6c-tools/collection-schema.json"));
const names =
  "Health Check|Super Admin Authentication|Super Admin Dashboard|Plans and Features|School Requests|School Onboarding|School Management|Subscription Management|SaaS Billing|School Admin Authentication|User Management|Roles and Permissions|School Profile and Settings|Academic Year|Grade Management|Class Management|Section Management|Subject Management|Subject Offering|Designation Management|Teacher Management|Staff Management|Employee History|Parent and Guardian|Student Management|Admission Management|Academic Enrollment|Student Placement History|Student Transfer and Withdrawal|Syllabus Management|Syllabus Editions and Progress|School Working Days|School Timings|Period Management|Class Teacher Assignment|Teacher Subject Assignment|Timetable Management|Timetable Publication and Versions|Private Document Management|Bulk Import and Export|Academic Dashboard|Audit Logs|Exams|Fees|Transport|Scholarships|Student Discounts|Student fees and waivers|Synthetic cash payments|Receipts and refund|Reports and fee lifecycle|Existing attendance and academic transitions|Negative validation and sign out|Individual role sessions|Second school trial".split(
    "|",
  );
const vars = new Set(
  "baseUrl runId schoolId schoolCode secondSchoolId secondSchoolCode subscriptionId subscriptionTransactionId syllabusEditionId timetableVersionId".split(
    " ",
  ),
);
const folders = names.map((n, i) => ({ name: String(i + 1).padStart(2, "0") + " - " + n, item: [] }));
const event = (listen, src) => ({ listen, script: { type: "text/javascript", exec: src.split("\n") } });
const collection = {
  info: {
    name: "School ERP SaaS - disposable local workflow",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  event: [
    event(
      "prerequest",
      `if(!/^http:\\/\\/127\\.0\\.0\\.1:[0-9]{1,5}$/.test(pm.variables.get("baseUrl")) || pm.variables.get("baseUrl").endsWith(":8000") || !pm.environment.get("runId")) {pm.execution.skipRequest(); throw Error("Local disposable fixture required")}`,
    ),
  ],
  item: folders,
};
for (const row of rows) {
  const { folder, method, url, body, save, code, check } = row;
  const full = url === "/" ? url : "/api/" + url;
  const route = routes.find(
    (r) =>
      r.method === method &&
      new RegExp("^" + r.path.replace(/:\w+/g, "[^/]+") + "$").test(full.split("?")[0]),
  );
  assert(route, method + " " + url);
  row.path = route.path;
  let script = 'pm.test("HTTP ' + code + '",()=>pm.response.to.have.status(' + code + "));\n";
  if (url === "/")
    script +=
      'pm.test("Health response",()=>pm.expect(pm.response.text()).to.include("Server is running"));';
  else if (
    url.startsWith("reports/export/") ||
    (url.startsWith("payment-receipts/") && url.endsWith("/download"))
  ) {
    const mime = url.endsWith("/excel")
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : url.endsWith("/csv")
        ? "text/csv"
        : "text/html";
    script +=
      'pm.test("Report format",()=>{pm.expect(pm.response.headers.get("Content-Type")).to.include("' +
      mime +
      '");pm.expect(pm.response.responseSize).to.be.above(0)})';
  } else if (url.endsWith("/download") || url.endsWith("/export"))
    script +=
      'pm.test("File format",()=>pm.expect(pm.response.headers.get("Content-Type")).to.include("' +
      (url.endsWith("/download") ? "image/png" : "text/csv") +
      '"));';
  else if (method === "DELETE" && url.startsWith("exams/"))
    script +=
      'pm.test("Exam removed",()=>pm.expect(pm.response.json().message).to.eql("Exam deleted successfully"));';
  else if (check.startsWith("notice:")) {
    script +=
      'pm.test("Operation confirmed",()=>pm.expect(pm.response.json().message).to.eql(' +
      JSON.stringify(check.slice(7)) +
      "))";
  } else if (check === "retainedPayment") {
    script +=
      'pm.test("Unrefunded payment",()=>{const j=pm.response.json();pm.expect(j.payment.status).to.eql("SUCCESS");pm.expect(j.payment.id).to.be.above(0);pm.environment.set("retainedPaymentId",String(j.payment.id))})';
  } else if (check === "protectedPayment") {
    script +=
      'pm.test("Successful payment retained",()=>pm.expect(pm.response.json().error).to.eql("Successful payment cannot be deleted"))';
  } else if (check === "cancelledUpdate") {
    script +=
      'pm.test("Updated cancelled record",()=>{const j=pm.response.json();pm.expect(j.status).to.eql("CANCELLED");pm.expect(j.remarks).to.eql("Reversed entry");pm.expect(j.id).to.eql(+pm.environment.get("reversalId"))})';
  } else if (check === "secondPayment") {
    script +=
      'pm.test("Separate payment",()=>{const j=pm.response.json();pm.expect(j.payment.id).to.be.above(0);pm.expect(j.payment.status).to.eql("SUCCESS");pm.expect(j.payment.id).not.to.eql(+pm.environment.get("paymentId"));pm.environment.set("reversalId",String(j.payment.id))})';
  } else if (check.startsWith("message:")) {
    script +=
      'pm.test("Lifecycle response",()=>{const j=pm.response.json();pm.expect(j.success).to.eql(true);pm.expect(j.message).to.eql(' +
      JSON.stringify(check.slice(8)) +
      ")})";
  } else if (check === "payment") {
    script +=
      'const j=pm.response.json();pm.test("Synthetic cash receipt",()=>{pm.expect(+j.payment.amount).to.eql(10);pm.expect(j.payment.status).to.eql("SUCCESS");pm.expect(j.receipt.paymentId).to.eql(j.payment.id);pm.expect(j.receipt.receiptNo).to.be.a("string");pm.environment.set("paymentId",String(j.payment.id));pm.environment.set("receiptId",String(j.receipt.id));pm.environment.set("receiptNo",j.receipt.receiptNo)})';
  } else if (
    method === "GET" &&
    url.startsWith("payments") &&
    !url.endsWith("/refunds") &&
    url !== "payments/stats"
  ) {
    const test =
      url === "payments"
        ? 'pm.expect(j.payments).to.be.an("array");pm.expect(j.pagination).to.be.an("object")'
        : url === "payments/{{paymentId}}"
          ? 'pm.expect(j.id).to.eql(+pm.environment.get("paymentId"))'
          : url === "payments/report"
            ? 'pm.expect(j.payments).to.be.an("array")'
            : url === "payments/summary"
              ? "pm.expect(j.totalCollected).to.exist"
              : url === "payments/analytics"
                ? "pm.expect(j.dailyCollection).to.exist"
                : 'pm.expect(j).to.be.an("array")';
    script += 'pm.test("Payment response",()=>{const j=pm.response.json();' + test + "})";
  } else if (method === "GET" && url.startsWith("classes")) {
    script +=
      'pm.test("Class result",()=>{const j=pm.response.json();' +
      (url.includes("{{classId}}")
        ? 'pm.expect(j.id).to.eql(+pm.environment.get("classId"));'
        : 'pm.expect(j).to.be.an("array");pm.expect(j.some(x=>x.id===+pm.environment.get("classId"))).to.eql(true);') +
      "});";
  } else {
    script +=
      `const j=pm.response.json(),d=j.data;
pm.test("Response contract",()=>{pm.expect(j).to.be.an("object");` +
      (code >= 400
        ? 'pm.expect(j.success).to.eql(false);pm.expect(j.message).to.be.a("string")'
        : check.startsWith("newRole:") || check === "rolePermission" || check === "renamedRole"
          ? "pm.expect(j.role.id).to.be.above(0)"
          : url.endsWith("/login")
            ? 'pm.expect(j.user.roles).to.include("' +
              check +
              '");pm.expect(pm.cookies.has("accessToken")).to.eql(true);pm.expect(pm.cookies.has("refreshToken")).to.eql(true)'
            : url === "roles"
              ? 'pm.expect(j.roles).to.be.an("array")'
              : url.startsWith("roles/")
                ? 'pm.expect(j.id).to.eql(+pm.environment.get("roleId"))'
                : url.startsWith("auth/")
                  ? "pm.expect(j." + (url === "auth/me" ? "data.id" : "message") + ").to.exist"
                  : url.startsWith("users") || url.startsWith("audit-logs") || url === "schools/requests"
                    ? "pm.expect(j.success).to.eql(true)"
                    : "pm.expect(d).to.not.equal(undefined)") +
      "});\n";
    script += `function capture(key,value){pm.test(key+" is a positive integer",()=>{pm.expect(Number.isInteger(value)&&value>0).to.eql(true);pm.environment.set(key,String(value))})}
`;
    if (check.startsWith("newRole:")) script += 'capture("' + check.slice(8) + '",j.role.id);';
    if (check === "library") script += 'capture("libraryUserId",j.user.id);';
    if (check === "renamedRole")
      script += 'pm.test("Renamed",()=>pm.expect(j.role.name).to.eql("UNUSED EXAMPLE"));';
    if (check === "rolePermission")
      script +=
        'pm.test("Reading permission",()=>pm.expect(j.role.permissions.some(x=>x.permission.key==="school.read")).to.eql(true));';
    if (check === "permissionId")
      script += 'capture("readPermissionId",d.find(x=>x.key==="school.read").id);';
    if (check === "reverted")
      script +=
        'pm.test("Previous year current",()=>pm.expect(d.academicYearId).to.eql(+pm.environment.get("academicYearId")));';
    if (check === "batchPromotion")
      script +=
        'pm.test("Batch promoted",()=>{pm.expect(d.length).to.eql(1);pm.expect(d[0].promotedFromId).to.eql(+pm.environment.get("nextRecordId"))})';
    if (check === "session") script += 'capture("sessionId",d.sessionId);';
    if (check === "sheet")
      script +=
        'capture("recordId",d.students.find(x=>x.student.id===+pm.environment.get("pastStudentId")).record.id);';
    if (check === "lock" || check === "unlock")
      script +=
        'pm.test("Session lock",()=>pm.expect(d.isLocked).to.eql(' + String(check === "lock") + "));";
    if (check === "persistedSheet")
      script +=
        'pm.test("Marked history retained",()=>{pm.expect(d.session.id).to.eql(+pm.environment.get("sessionId"));const r=d.students.find(x=>x.student.id===+pm.environment.get("pastStudentId")).record;pm.expect(r.id).to.eql(+pm.environment.get("recordId"));pm.expect(r.status).to.eql("LATE")});';
    if (save === "holidayId") script += 'capture("holidayId",d.holiday.id);';
    else if (save) script += 'capture("' + save + '",d.id);\n';
    if (check.endsWith("_ME"))
      script +=
        'pm.test("Current role",()=>pm.expect(d.roles).to.include("' + check.slice(0, -3) + '"));';
    if (check === "off" || check === "on")
      script +=
        'pm.test("Read persisted state",()=>pm.expect(d.isActive).to.eql(' +
        String(check === "on") +
        "));";
    if (url === "timetable/releases") script += 'capture("timetableVersionId",d[0].id);';
    if (url.startsWith("fee-structures/toggle/"))
      script += 'pm.test("Fee structure action",()=>pm.expect(j.success).to.eql(true));';
    else if (
      url.includes("/toggle/") &&
      ["fee-heads", "scholarships", "student-scholarships"].includes(url.split("/")[0])
    )
      script += 'pm.test("Exactly one change",()=>pm.expect(d.count).to.eql(1));';
    else if (url.includes("/toggle/"))
      script +=
        'pm.test("Active state changed",()=>pm.expect(d.isActive).to.eql(' +
        String(body.isActive ?? rows.slice(0, rows.indexOf(row)).some((x) => x.url === url)) +
        "));";
    if (url === "payments/stats")
      script += 'pm.test("Cash payment total",()=>pm.expect(+d.totalCollected).to.eql(10));';
    if (url === "reports/summary")
      script += 'pm.test("School fee report",()=>pm.expect(+d.totalFeeAmount).to.eql(100));';
    if (check === "requestId")
      script +=
        'capture("requestId",d.find(x=>x.email.toLowerCase()===("sample"+pm.environment.get("runId")+"@example.invalid").toLowerCase()).id);';
    if (url === "students/enable-login")
      script +=
        'pm.test("Invitation issued",()=>{pm.expect(d.issued).to.eql(true);pm.expect(d.userId).to.be.above(0)})';
    if (check === "cancelled")
      script += 'pm.test("Reversal",()=>pm.expect(d.status).to.eql("CANCELLED"))';
    if (check.startsWith("error:"))
      script +=
        'pm.test("Rejection reason",()=>pm.expect(j.message).to.eql(' +
        JSON.stringify(check.slice(6)) +
        "))";
    if (check === "audit") script += 'capture("auditId",d[0].id);';
    if (check === "auditDetail")
      script += 'pm.test("Audit identity",()=>pm.expect(d.id).to.eql(+pm.environment.get("auditId")));';
    if (check === "roleId") script += 'capture("roleId",j.roles[0].id);';
    if (check === "permissionId") script += 'capture("permissionId",d[0].id);';
    if (check === "onboarding") script += 'capture("onboardedSchoolId",d.schoolId);';
    if (check === "placement") script += 'capture("placementId",d.placementId);';
    if (check === "enrolled")
      script +=
        'capture("applicantStudentId",d.studentId);pm.test("Converted",()=>pm.expect(d.status).to.eql("ACTIVE"));';
    if (check === "preview")
      script +=
        'pm.test("Preview only",()=>{pm.expect(d.dryRun).to.eql(true);pm.expect(d.count).to.eql(1)});';
    if (check === "SCHOOL_ADMIN" && folder === 10)
      script +=
        'capture("userId",j.user.id);pm.test("Fixture school",()=>pm.expect(j.user.schoolId).to.eql(+pm.environment.get("schoolId")));';
    if (folder === 55 && url === "auth/login")
      script +=
        'pm.test("Second school sign in",()=>pm.expect(j.user.schoolId).to.eql(+pm.environment.get("secondSchoolId")));';
    if (check === "profile")
      script +=
        'pm.test("Profile matches school",()=>{pm.expect(d.id).to.eql(+pm.environment.get("schoolId"));pm.expect(d.code).to.eql(pm.environment.get("schoolCode"))});';
    if (url === "subscriptions/current") {
      const status = folder === 55 ? "TRIAL" : "ACTIVE";
      script +=
        'capture("' +
        (folder === 55 ? "secondSubscriptionId" : "subscriptionId") +
        '",d.subscription.id);pm.test("Subscription scope and status",()=>{pm.expect(d.subscription.schoolId).to.eql(+pm.environment.get("schoolId"));pm.expect(d.subscription.status).to.eql("' +
        status +
        '");pm.expect(d.usage.admin).to.be.at.least(1)});';
    }
    if (folder >= 10 && code < 400 && !url.endsWith("/login"))
      script +=
        '\nif(d)for(const x of Array.isArray(d)?d:[d])if(x&&x.schoolId!=null)pm.test("School ownership",()=>pm.expect(x.schoolId).to.eql(+pm.environment.get("schoolId")));';
  }
  if (folder === 55)
    script = script
      .replaceAll('"schoolId"', '"secondSchoolId"')
      .replaceAll('"schoolCode"', '"secondSchoolCode"');
  const request = {
    method,
    url: "{{baseUrl}}" + full,
    header: [],
    description: [route.scope, route.key, route.feature].join(" / "),
  };
  if (body) {
    request.header.push({ key: "Content-Type", value: "application/json" });
    request.body = {
      mode: "raw",
      raw: JSON.stringify(body, null, 2).replace(/"(\{\{\w+Id\}\})"/g, "$1"),
      options: { raw: { language: "json" } },
    };
  }
  for (const m of JSON.stringify(request).matchAll(/\{\{(\w+)\}\}/g)) vars.add(m[1]);
  if (save) vars.add(save);
  folders[folder - 1].item.push({ name: method + " " + url, event: [event("test", script)], request });
}
for (const key of [
  "secondSubscriptionId",
  "paymentId",
  "receiptId",
  "receiptNo",
  "requestId",
  "onboardedSchoolId",
  "applicantStudentId",
  "roleId",
  "permissionId",
  "userId",
  "placementId",
])
  vars.add(key);
for (const folder of folders) {
  if (!folder.item.some((x) => x.request.method === "DELETE") || folder.name.startsWith("53 ")) continue;
  const blocks = [];
  for (const req of folder.item) {
    const name = req.request.method === "DELETE" ? "Retire disposable records" : "Workflow";
    if (blocks.at(-1)?.name !== name) blocks.push({ name, item: [] });
    blocks.at(-1).item.push(req);
  }
  folder.item = blocks;
}
const environment = {
  name: "School ERP Local - disposable only",
  _postman_variable_scope: "environment",
  values: [...vars].map((key) => ({
    key,
    value: "",
    type: key.endsWith("Password") ? "secret" : "default",
    enabled: true,
  })),
};
const validate = new Ajv({ strict: false, validateFormats: false }).compile(schema);
if (!validate(collection)) throw Error(JSON.stringify(validate.errors.slice(0, 2)));
for (const [name, data] of Object.entries({
  "postman/School-ERP-SaaS.postman_collection.json": collection,
  "postman/School-ERP-Disposable.postman_environment.json": environment,
  "dist/phase6c-scenario.json": rows,
  "dist/phase6c-routes.json": routes,
}))
  fs.writeFileSync(name, JSON.stringify(data, null, 2) + "\n");
console.log(routes.length, rows.length, "Postman v2.1 valid");
