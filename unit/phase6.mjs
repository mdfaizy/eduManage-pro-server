import assert from "node:assert/strict";
import nodemailer from "nodemailer";
export async function phaseSix(t, { api, p, account, school, password, ok, tag }) {
  const {roster,employeeAt}=await import("../dist/models/studentAttendance/eligibility.js");
  const { peopleKeys } = await import("../dist/models/people/permissions.js");
  const { academicKeys } = await import("../dist/models/academic/permissions.js");
  const A = await school(tag + "S"),
    B = await school(tag + "Z"),
    schoolId = A.id;
  const plan = await p.plan.create({ data: { name: tag + "six", features: {}, price: 100 } });
  await p.schoolSubscription.updateMany({ where: { schoolId }, data: { planId: plan.id } });
  const limits = async (data) => p.plan.update({ where: { id: plan.id }, data });
  const admin = await account(
    A,
    "SCHOOL_ADMIN",
    [
      ...peopleKeys,
      ...academicKeys,
      "user.read",
      "user.create",
      "user.update",
      "user.status",
      "role.assign",
      "attendance.delete",
      "fees.delete",
      "fees.read",
      "receipt.create",
      "waiver.create",
    ],
    "sixadmin",
  );
  for (const name of ["STAFF", "PARENT", "STUDENT", "TEACHER"])
    await p.role.create({ data: { schoolId, name, isSystem: true } });
  const login = (email) => ok(api("auth/login", { email, password, schoolCode: A.code }));
  const cookie = await login(admin.email);
  const raw = async (
    path,
    body,
    method = body ? "POST" : "GET",
    status = method === "POST" ? 201 : 200,
    auth = cookie,
  ) => {
    const r = await api(path, body, auth, method);
    assert.equal(r.status, status, path + " HTTP " + r.status + " " + r.payload.slice(0, 98));
    return JSON.parse(r.payload);
  };
  const call = async (...args) => (await raw(...args)).data;
  const patch = (path, data = {}, status = 200) => call(path, data, "PATCH", status);
  const reject = (path, data, status = 409) => call(path, data, "POST", status);
  const race = async (path, bodies) =>
    assert.deepEqual(
      (await Promise.all(bodies.map((b) => api(path, b, cookie)))).map((x) => x.status).sort(),
      [201, 409],
    );
  let html = "";
  const capture = () =>
    (nodemailer.createTransport = () => ({
      sendMail: async (m) => {
        html = m.html;
      },
    }));
  const offline = () =>
    (nodemailer.createTransport = () => ({
      sendMail: async () => {
        throw Error("offline");
      },
    }));
  const setup = async (email) => {
    const token = html.match(/verify\/([a-f0-9]+)/)?.[1];
    assert.ok(token);
    await ok(api("users/set-password", { token, password }));
    return login(email);
  };
  const foreign = await p.designation.create({ data: { schoolId: B.id, name: "Assistant" } });
  const { id: designationId } = await call("designations", { name: "Assistant" });
  const employee = {
    name: "Teacher",
    teacherCode: "T1",
    designationId,
    email: tag + "teacher6@example.invalid",
  };
  let teacher, staff, teacherCookie;
  await t.test(
    "designation ownership, employee identity, fixed roles, failed delivery and retry",
    async () => {
      await reject("designations", { name: "Assistant" });
      await reject("teachers", { ...employee, designationId: foreign.id }, 404);
      await reject("teachers", { ...employee, designationId: 2147483647 }, 404);
      await reject("teachers", { ...employee, roleId: admin.role.id }, 400);
      offline();
      const result = await raw("teachers", employee);
      assert.equal(result.invitations[0].status, "FAILED");
      teacher = result.data;
      await reject("teachers", { ...employee, email: tag + "dup@example.invalid" });
      await reject("teachers", { ...employee, teacherCode: "T2" });
      await reject("staff", { name: "Support", employeeCode: "S0", designationId: foreign.id }, 404);
      capture();
      await call("teachers/" + teacher.id + "/invite", {}, "POST", 200);
      teacherCookie = await setup(employee.email);
      assert.equal((await call("teachers/" + teacher.id + "/invite", {}, "POST", 200)).issued, false);
      await call("staff", null, "GET", 403, teacherCookie);
      await call("students/export", null, "GET", 403, teacherCookie);
      await patch("teachers/" + teacher.id + "/access", { suspended: true });
      assert.equal((await api("auth/login",{email:employee.email,password,schoolCode:A.code})).status,401);
      await call("auth/me", null, "GET", 401, teacherCookie);
      await patch("teachers/" + teacher.id + "/access", { suspended: false });
      teacherCookie = await login(employee.email);
      await patch("teachers/" + teacher.id + "/status", { status: "ON_LEAVE", reason: "Leave" });
      await call("auth/me", null, "GET", 401, teacherCookie);
      await patch("teachers/" + teacher.id + "/status", { status: "ACTIVE" });
      await reject("staff", { name: "Support", designationId, employeeCode: "S1" }, 400);
      staff = await call("staff", {
        name: "Support",
        designationId,
        employeeCode: "S1",
        mobile: "9100000001",
      });
      assert.equal(staff.user.isActive, false);
      await reject("staff", { name: "Duplicate", designationId, employeeCode: "S1" });
      const staffEmail = tag + "staff@example.invalid";
      await call("staff/" + staff.id + "/invite", { email: staffEmail }, "POST", 200);
      const staffCookie = await setup(staffEmail);
      await call("staff", null, "GET", 403, staffCookie);
      await patch("staff/" + staff.id + "/status", { status: "ON_LEAVE", reason: "Study" });
      await call("auth/me", null, "GET", 401, staffCookie);
      await patch("staff/" + staff.id + "/status", { status: "ACTIVE" });
      await patch("staff/" + staff.id + "/status", { status: "RESIGNED", reason: "Departed" });
      await patch("staff/" + staff.id + "/status", { status: "ACTIVE" }, 409);
    },
  );
  await t.test(
    "concurrent final teacher and staff slots and alternate feature restrictions",
    async () => {
      await limits({ teacherLimit: 2, features: { staffLimit: 2 } });
      await race(
        "teachers",
        [2, 3].map((i) => ({ name: "T" + i, teacherCode: "SIXT" + i, mobile: "920000000" + i })),
      );
      await race(
        "staff",
        [2, 3].map((i) => ({
          name: "S" + i,
          employeeCode: "SIXS" + i,
          designationId,
          mobile: "930000000" + i,
        })),
      );
      await limits({ teacherLimit: null, features: { staff: false } });
      await call("staff", null, "GET", 403);
      await limits({ features: {} });
    },
  );
  await t.test("designation lifecycle, dated employment and concurrent rejoin", async () => {
    const path = "designations/" + designationId;
    await patch(path, { isActive: false });
    await reject("teachers", { name: "Inactive", designationId, mobile: "9400000099" });
    assert.equal((await call("teachers/" + teacher.id + "/history"))[0].designationName, "Assistant");
    await patch(path, { isActive: true });
    const replacement=await call("designations",{name:"Lead"});
    await patch("teachers/"+teacher.id,{designationId:replacement.id,employmentType:"Permanent"});
    await call("designations/"+replacement.id,null,"DELETE",409);
    await patch("teachers/"+teacher.id,{designationId});
    await call("designations/"+replacement.id,null,"DELETE");
    assert.ok((await call("teachers/"+teacher.id+"/history")).some(x=>x.designationName==="Lead"&&x.endedAt));
    const rejoin = "staff/" + staff.id + "/rejoin";
    await patch(rejoin, { joiningDate: "2000-01-01" }, 400);
    const results = await Promise.all([1, 2].map(() => api(rejoin, {}, cookie, "PATCH")));
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const periods = await call("staff/" + staff.id + "/history");
    assert.equal(periods.filter((x) => !x.endedAt).length, 1);
    assert.ok(periods.some((x) => x.endStatus === "RESIGNED"));
    const audits=await p.auditLog.findMany({where:{schoolId,entity:"User",entityId:teacher.userId,action:{in:["user.suspend","user.resume"]}},orderBy:{id:"asc"}});
    assert.equal(audits.length,2);
    if(audits[0].createdAt<audits[1].createdAt)assert.equal((await employeeAt(schoolId,"teacher",teacher.id,audits[0].createdAt)).suspension,"SUSPENDED");
    assert.equal((await employeeAt(schoolId,"teacher",teacher.id,audits[1].createdAt)).suspension,"RESUMED");
    const leave=periods.find(x=>x.status==="ON_LEAVE");
    assert.equal((await employeeAt(schoolId,"staff",staff.id,new Date(leave.startedAt))).employment,"ON_LEAVE");
    const former = periods.find(x => x.endStatus === "RESIGNED");
    const latest = periods.find(x => !x.endedAt);
    const activeAt = time => periods.filter(x => Date.parse(x.startedAt) <= time &&
      (!x.endedAt || time < Date.parse(x.endedAt)));
    assert.equal((await employeeAt(schoolId,"staff",staff.id,new Date(latest.startedAt))).employment,"ACTIVE");
    if(Date.parse(former.endedAt)<Date.parse(latest.startedAt))assert.equal((await employeeAt(schoolId,"staff",staff.id,new Date(former.endedAt))).employment,null);
    assert.deepEqual(activeAt(Date.parse(latest.startedAt)).map(x => x.id), [latest.id]);
    assert.ok(Date.parse(former.endedAt) <= Date.parse(latest.startedAt));
    if (Date.parse(former.endedAt) < Date.parse(latest.startedAt))
      assert.deepEqual(activeAt(Date.parse(former.endedAt)), []);
  });
  const parentEmail = tag + "guardian@example.invalid";
  capture();
  const parent = await call("parents", { name: "Guardian", email: parentEmail });
  const parentCookie = await setup(parentEmail);
  const second = await call("parents", { name: "Guardian", mobile: "9999990001" });
  const first = await call("students", {
    name: "Child",
    studentCode: "C1",
    parentIds: [parent.id, second.id],
  });
  const sibling = await call("students", { name: "Sibling", parentIds: [parent.id] });
  const foreignChild = await p.student.create({
    data: { schoolId: B.id, name: "Foreign", studentCode: "C1" },
  });
  const third = await call("students", { name: "Other" });
  await t.test(
    "authorized guardian links, sibling access, unlink, tenant isolation and protected student records",
    async () => {
      await reject("parents", { name: "Duplicate", email: parentEmail });
      assert.equal((await call("parents/" + parent.id)).students.length, 2);
      assert.equal((await call("students/" + first.id)).parents.length, 2);
      await call("parents/" + parent.id + "/students/" + foreignChild.id, {}, "PUT", 404);
      await call("students/" + foreignChild.id, null, "GET", 404);
      await call("students/" + first.id, null, "DELETE", 409);
      const key = await p.permission.findUniqueOrThrow({ where: { key: "student.read" } });
      await p.userPermission.create({
        data: { userId: parent.userId, permissionId: key.id, granted: true },
      });
      await call("students/" + first.id, null, "GET", 200, parentCookie);
      await call("students/" + third.id, null, "GET", 403, parentCookie);
      const link = "parents/" + parent.id + "/students/";
      await call(link + first.id, { relationship: "Father", isPrimary: true }, "PUT");
      await call(link + sibling.id, { relationship: "Legal guardian", isEmergency: true }, "PUT");
      assert.equal((await call(link + first.id + "/history"))[0].relationship, "Father");
      assert.equal((await call(link + sibling.id + "/history"))[0].relationship, "Legal guardian");
      await call(link + sibling.id, { authorized: false }, "PUT");
      await call("students/" + sibling.id, null, "GET", 403, parentCookie);
      await call("parents/" + parent.id + "/students/" + sibling.id, null, "DELETE");
      await call("students/" + sibling.id, null, "GET", 403, parentCookie);
    },
  );

  const { id: academicYearId } = await call("academic-year", {
    name: "Year Six",
    startDate: "2034-01-01",
    endDate: "2034-12-20",
    isActive: true,
  });
  const { id: classId } = await call("classes", { name: "Primary", maxStudents: 4 });
  const { id: sectionId } = await call("sections", { classId, name: "Red", capacity: 1 });
  const blue = await call("sections", { classId, name: "Blue", capacity: 3 });
  const placement = { academicYearId, classId, sectionId };
  await t.test("existing attendance delete retires an empty legacy session", async () => {
    const empty = await p.studentAttendanceSession.create({
      data: { schoolId, classId, sectionId, markedById: admin.id, attendanceDate: new Date("2024-02-06") },
    });
    const deleted = await call("attendance-router/session/" + empty.id, null, "DELETE");
    assert.equal(deleted.sessionId, empty.id);
    assert.equal(await p.studentAttendanceSession.count({ where: { id: empty.id } }), 0);
  });
  await t.test("historical fee waiver, outstanding receipt and failed payment retirement", async () => {
    // Legacy states not produced by the current synchronous cash collection flow.
    const structure = await p.feeStructure.create({
      data: { schoolId, academicYearId, classId, name: "Legacy fee", dueDay: 5, monthlyFee: 100 },
    });
    const fee = await p.studentFee.create({
      data: {
        schoolId, studentId: first.id, feeStructureId: structure.id, totalAmount: 100,
        paidAmount: 20, lateFee: 10, dueAmount: 90, status: "PARTIAL", dueDate: new Date("2024-02-05"),
      },
    });
    const base = { schoolId, studentId: first.id, studentFeeId: fee.id, amount: 20, paymentMethod: "CASH" };
    const paid = await p.payment.create({ data: { ...base, status: "SUCCESS" } });
    const failed = await p.payment.create({ data: { ...base, status: "FAILED" } });
    const history = await raw("payments?studentFeeId=" + fee.id + "&limit=1");
    assert.equal(history.pagination.total, 2);
    assert.equal(history.payments.length, 1);
    assert.equal(history.payments[0].studentFeeId, fee.id);
    const other = await raw("payments?studentFeeId=2147483647");
    assert.equal(other.pagination.total, 0);
    await raw("payments?studentFeeId=invalid", null, "GET", 400);
    const receipt = await call("payment-receipts", { paymentId: paid.id, receiptNo: tag + "historic" });
    assert.equal(receipt.paymentId, paid.id);
    assert.equal(receipt.schoolId, schoolId);
    const removed = await raw("payments/" + failed.id, null, "DELETE");
    assert.equal(removed.message, "Payment deleted successfully");
    assert.equal(await p.payment.count({ where: { id: failed.id } }), 0);
    const waiver = await call("late-fee-waivers", { studentFeeId: fee.id, amount: 4, reason: "Fee adjustment" });
    assert.equal(waiver.studentFeeId, fee.id);
    const updated = await p.studentFee.findUniqueOrThrow({ where: { id: fee.id } });
    assert.equal(Number(updated.dueAmount), 86);
    assert.equal(Number(updated.lateFeeWaived), 4);
  });
  const app = { ...placement, studentName: "Applicant", email: tag + "app@example.invalid" };
  const ep = "student-academic-record";
  await t.test("draft, review, waitlist, verification and decision history", async () => {
    const row = await call("admissions", { ...app, draft: true, studentName: "Review" });
    const path = "admissions/" + row.id;
    await patch(path + "/approve", {}, 409);
    for (const step of ["submit", "review", "waitlist"]) await patch(path + "/" + step);
    await reject(path + "/enroll", {});
    await patch(path + "/review");
    await patch(path + "/verify", { verified: false });
    await patch(path + "/approve", {}, 409);
    await patch(path + "/verify", { verified: true });
    await patch(path + "/reject", { reason: "Withdrawn request" });
    const history = await call(path + "/history");
    assert.equal(history.length, 8);
    assert.ok(history.some((r) => r.status === "WAITLISTED"));
  });
  await t.test(
    "private PNG upload, quota race, verification, authorized download and retirement",
    async () => {
      const content =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
      const body = {
        studentId: first.id,
        category: "PHOTO",
        originalName: "photo.png",
        contentType: "image/png",
        content,
      };
      await reject("documents", { ...body, studentId: foreignChild.id }, 404);
      await reject("documents", { ...body, originalName: "../photo.png" }, 400);
      await reject("documents", { ...body, content: "AAAA" }, 400);
      await reject("documents", { ...body, contentType: "text/plain" }, 400);
      await reject("documents", { ...body, content: Buffer.alloc(65537).toString("base64") }, 400);
      if (process.env.PHASE6B_FAILURE_FIXTURE) {
        await reject("documents", { ...body, originalName: "rollback.png" }, 500);
        assert.deepEqual(await call("documents/usage"), {
          bytes: 0,
          orphaned: 0,
          mismatched: 0,
          missing: 0,
        });
      }
      await limits({ storageLimit: 1 });
      await race("documents", [body, body]);
      const [row] = await call("documents?studentId=" + first.id);
      const path = "documents/" + row.id;
      const other=await account(B,"SCHOOL_ADMIN",["document.read","student.read"],"other");
      const outsider=await ok(api("auth/login",{email:other.email,password,schoolCode:B.code}));
      await call(path+"/download",null,"GET",404,outsider);
      assert.equal((await call("documents/usage")).bytes, Buffer.from(content, "base64").length);
      assert.equal((await patch(path + "/verify", { verified: true })).verified, true);
      assert.equal((await api(path + "/download", null, cookie)).status, 200);
      await call(path + "/download", null, "GET", 403, parentCookie);
      await call(path, null, "DELETE");
      assert.deepEqual(await call("documents/usage"), {
        bytes: 0,
        orphaned: 0,
        mismatched: 0,
        missing: 0,
      });
      await limits({ storageLimit: null });
    },
  );
  await t.test(
    "admission eligibility, duplicates, rejection, concurrent approval and atomic conversion",
    async () => {
      await reject("admissions", { ...app, academicYearId: 2147483647 }, 404);
      await reject("admissions", { ...app, classId: 2147483647 }, 404);
      await reject("admissions", { ...app, sectionId: 2147483647 }, 404);
      const cancelled = await call("admissions", { ...app, studentName: "Rejected" });
      await patch("admissions/" + cancelled.id + "/reject");
      await patch("admissions/" + cancelled.id + "/approve", {}, 409);
      const row = await call("admissions", app);
      await reject("admissions", app);
      const path = "admissions/" + row.id;
      await reject(path + "/enroll", {});
      await Promise.all([patch(path + "/approve"), patch(path + "/approve")]);
      const data = { admissionNo: "A6", studentCode: "AP6", invite: true, parentIds: [parent.id] };
      await reject(path + "/enroll", { ...data, parentIds: [2147483647] }, 404);
      assert.equal(await p.student.count({ where: { schoolId, studentCode: "AP6" } }), 0);
      assert.equal((await call(path)).status, "APPROVED");
      await limits({ studentLimit: 3 });
      await reject(path + "/enroll", data);
      await limits({ studentLimit: null });
      offline();
      const saved = await Promise.all([
        raw(path + "/enroll", data, "POST", 200),
        raw(path + "/enroll", data, "POST", 200),
      ]);
      assert.equal(saved[0].data.studentId, saved[1].data.studentId);
      assert.equal(saved.filter((x) => x.invitations?.[0].status === "FAILED").length, 1);
      assert.equal(await p.studentAcademicRecord.count({ where: { schoolId, admissionNo: "A6" } }), 1);
      await reject("admissions", { ...app, studentName: "Full" });
    },
  );
  await t.test(
    "enrollment, roll and admission number uniqueness, capacity, placement guard and withdrawal",
    async () => {
      const row = {
        studentId: first.id,
        academicYearId,
        classId,
        sectionId: blue.id,
        admissionNo: "A7",
        rollNumber: 2,
      };
      await reject(ep, { ...row, studentId: foreignChild.id }, 404);
      await reject(ep, { ...row, admissionNo: "A6" });
      await reject(ep, { ...row, sectionId });
      const record = await call(ep, row);
      await reject(ep, row);
      await reject(ep, { ...row, studentId: third.id, admissionNo: "A8" });
      const unplaced = await call(ep, { studentId: sibling.id, academicYearId, classId, rollNumber: 4 });
      const moved = await patch(ep + "/" + unplaced.id + "/transfer", {
        sectionId: blue.id,
        reason: "Initial placement",
      });
      assert.equal(moved.sectionId, blue.id);
      await patch(ep + "/" + moved.id + "/transfer", { sectionId: blue.id, reason: "Move" }, 409);
      await call(ep, { studentId: third.id, academicYearId, classId });
      await reject("admissions", { ...app, studentName: "Class full", sectionId: null });
      const dest = await call("classes", { name: "Secondary" });
      const subject = await call("subjects", { name: "Geography", code: "GEO" });
      await call("syllabus/offerings", {
        subjectId: subject.id,
        classId,
        academicYearId,
        optional: false,
      });
      await call("syllabus/offerings", {
        subjectId: subject.id,
        classId: dest.id,
        academicYearId,
        optional: true,
      });
      const green = await call("sections", { name: "Green", classId });
      const url = ep + "/" + moved.id;
      const external=await p.class.create({data:{schoolId:B.id,name:"Other school"}});
      await patch(url+"/transfer",{classId:external.id,reason:"Foreign",expectedPlacementId:moved.placementId},404);
      const move = { sectionId: green.id, reason: "Move", expectedPlacementId: moved.placementId };
      await patch(url + "/transfer", { ...move, effectiveAt: "2020-01-01T00:00:00Z" }, 400);
      const requests = await Promise.all(
        [1, 2].map(() => api(url + "/transfer", move, cookie, "PATCH")),
      );
      assert.deepEqual(requests.map((r) => r.status).sort(), [200, 409]);
      const next = JSON.parse(requests.find((r) => r.status === 200).payload).data;
      await patch(url + "/transfer", {
        classId: dest.id,
        rollNumber: 9,
        expectedPlacementId: next.placementId,
        reason: "Class change",
      });
      const rows = await call(url + "/placements");
      assert.equal(rows.length, 4);
      const old = rows.find((x) => x.sectionId === green.id);
      assert.equal((await call(url + "/subjects?placementId=" + old.id))[0].subjectId, subject.id);
      assert.deepEqual(await call(url + "/subjects"), []);
      assert.equal((await call(url + "/placements?at=" + old.startedAt))[0].rollNumber, 4);
      assert.equal((await call(url + "/placements?at=" + old.endedAt))[0].rollNumber, 9);
      await patch(ep + "/" + record.id + "/withdraw", { reason: "Family request" });
      const history = await call(ep + "/history/" + first.id);
      assert.equal(history[0].status, "DROPPED");
      assert.ok(history[0].closedAt);
      assert.deepEqual(await call(ep + "/" + record.id + "/placements?at=" + history[0].closedAt), []);
      assert.equal(history[0].admissionNo, "A7");
      await call("students/" + first.id, null, "DELETE", 409);
    },
  );
  await t.test("automatic rolls include prior placements after a move", async () => {
    const group = await call("classes", { name: "Transfer ledger" });
    const red = await call("sections", { name: "Red", classId: group.id });
    const blue = await call("sections", { name: "Blue", classId: group.id });
    const seat = { classId: group.id, academicYearId, sectionId: red.id, effectiveAt: "2034-01-02T00:00:00Z" };
    const one = await call("students", { name: "January" });
    const two = await call("students", { name: "February" });
    const prior = await call(ep, { ...seat, studentId: one.id });
    await patch(ep + "/" + prior.id + "/transfer", {
      expectedPlacementId: prior.placementId, reason: "Move", sectionId: blue.id,
      effectiveAt: "2034-02-01T00:00:00Z",
    });
    const enrolled=async(date,section)=> (await roster(schoolId,date,group.id,section,academicYearId)).map(x=>x.studentId);
    assert.deepEqual(await enrolled("2034-01-01",red.id),[]);
    assert.deepEqual(await enrolled("2034-01-31",red.id),[one.id]);
    assert.deepEqual(await enrolled("2034-02-01",red.id),[]);
    assert.deepEqual(await enrolled("2034-02-01",blue.id),[one.id]);
    await assert.rejects(enrolled("2034-12-21",blue.id),/outside/);
    const next = await call(ep, { ...seat, studentId: two.id });
    assert.equal(next.rollNumber, 2);
    await reject(ep, { ...seat, studentId: two.id });
    await patch(ep+"/"+next.id+"/transfer",{expectedPlacementId:next.placementId,reason:"August move",sectionId:blue.id,rollNumber:7,effectiveAt:"2034-08-01T00:00:00Z"});
    assert.deepEqual(await enrolled("2034-07-31",red.id),[two.id]);
    assert.deepEqual(await enrolled("2034-08-01",blue.id),[one.id,two.id]);
  });
  await t.test("teacher record scope, live duties and assignment preservation", async () => {
    const duty = await call("assign-teacher", { ...placement, teacherId: teacher.id });
    const assignmentAt=await employeeAt(schoolId,"teacher",teacher.id,new Date("2034-07-31T10:00:00Z"));
    assert.equal(assignmentAt.assignments.some(x=>x.classId===classId && x.sectionId===placement.sectionId),true);
    await patch("teachers/" + teacher.id + "/status", { status: "TERMINATED", reason: "End" }, 409);
    assert.equal(
      await p.assignmentInterval.count({ where: { schoolId, slotId: duty.id, endedAt: null } }),
      1,
    );
    const key = await p.permission.findUniqueOrThrow({ where: { key: "student.read" } });
    await p.userPermission.create({
      data: { permissionId: key.id, userId: teacher.userId, granted: true },
    });
    const tc = await login(employee.email);
    await call("students/" + sibling.id, null, "GET", 403, tc);
    assert.equal((await call("students", null, "GET", 200, tc)).length, 1);
    await call("assign-teacher/" + duty.id, null, "DELETE");
    assert.equal((await employeeAt(schoolId,"teacher",teacher.id,new Date("2034-07-31T10:00:00Z"))).assignments.length,0);
    await patch("teachers/" + teacher.id + "/status", { status: "TERMINATED", reason: "End" });
    assert.ok(
      (await p.assignmentInterval.findFirstOrThrow({ where: { schoolId, slotId: duty.id } })).endedAt,
    );
    await patch("academic-year/" + academicYearId + "/close");
    await reject(ep, { ...placement, studentId: first.id });
    await call("academic-year/" + academicYearId, null, "DELETE");
    await reject(ep, { ...placement, studentId: first.id });
  });
  await t.test("later-year readmission preserves the withdrawn enrollment", async () => {
    const year = await call("academic-year", {
      name: "Next",
      startDate: "2035-01-01",
      endDate: "2035-12-20",
      isActive: true,
    });
    const data = {
      studentId: first.id,
      studentName: "Child",
      academicYearId: year.id,
      classId,
      admissionType: "READMISSION",
    };
    await call("admissions/import", { rows: [data] }, "POST", 200);
    const path = "admissions/" + (await call("admissions", data)).id;
    await patch(path + "/approve");
    await call(path + "/enroll", { admissionNo: "A9" }, "POST", 200);
    const records = await call(ep + "/history/" + first.id);
    assert.deepEqual(records.map((r) => r.status).sort(), ["ACTIVE", "DROPPED"]);
    await patch(ep+"/"+records.find(x=>x.status==="DROPPED").id+"/transfer",{classId,reason:"Closed year"},404);
    assert.equal((await roster(schoolId,"2035-01-05",classId,null,year.id,[first.id]))[0].admissionNo,"A9");
    assert.deepEqual(await roster(schoolId,"2034-11-03",classId,null,academicYearId,[first.id]),[]);
    const fresh = await call("students", { name: "Preview enrollment" });
    const batch = { rows: [{ studentId: fresh.id, academicYearId: year.id, classId }] };
    assert.equal((await call(ep + "/import", batch, "POST", 200)).dryRun, true);
    assert.deepEqual(await call(ep + "/history/" + fresh.id), []);
    await call(
      ep + "/import",
      { rows: [{ studentId: third.id, academicYearId: year.id, classId }] },
      "POST",
      409,
    );
    for (const route of [ep, "parents", "admissions"])
      assert.equal((await api(route + "/export", null, cookie)).status, 200);
  });
  await t.test(
    "bulk previews, scoped CSV, restricted document route and unchanged parent counts",
    async () => {
      for (const [path, row] of [
        ["parents", { name: "Preview", mobile: "9500000001" }],
        ["staff", { name: "Office", mobile: "9500000002", designationId }],
        ["teachers", { name: "Preview", mobile: "9500000003" }],
      ]) {
        const result = await call(path + "/import", { rows: [row] }, "POST", 200);
        assert.equal(result.dryRun, true);
      }
      assert.equal(await p.parent.count({ where: { schoolId } }), 2);
      for (const route of ["teachers/export", "staff/export"]) {
        const csv = await api(route, null, cookie);
        assert.equal(csv.status, 200);
        assert.ok(!csv.payload.includes("@example.invalid"));
      }
      await call("documents/1", null, "GET", 403, parentCookie);
    },
  );
  await t.test(
    "student race, dry run, batch rollback, safe directory export and explicit denial",
    async () => {
      const count = await p.student.count({ where: { schoolId } });
      await limits({ studentLimit: count + 1 });
      await race("students", [{ name: "Red" }, { name: "Blue" }]);
      await reject("students/import", { rows: [{ name: "No capacity" }], dryRun: false });
      await limits({ studentLimit: null });
      const rows = [{ name: "=Preview", studentCode: "Preview" }];
      assert.equal((await call("students/import", { rows }, "POST", 200)).dryRun, true);
      assert.equal(await p.student.count({ where: { schoolId, studentCode: "Preview" } }), 0);
      await reject("students/import", { rows: [...rows, ...rows], dryRun: false });
      assert.equal(await p.student.count({ where: { schoolId, studentCode: "Preview" } }), 0);
      await call("students/import", { rows, dryRun: false });
      const file = await api("students/export?search=Preview", null, cookie);
      assert.equal(file.status, 200);
      assert.ok(file.payload.includes("'=Preview"));
      assert.ok(!file.payload.includes("@example.invalid"));
      const key = await p.permission.findUniqueOrThrow({ where: { key: "student.export" } });
      await p.userPermission.create({
        data: { permissionId: key.id, userId: admin.id, granted: false },
      });
      await call("students/export", null, "GET", 403);
    },
  );
}
