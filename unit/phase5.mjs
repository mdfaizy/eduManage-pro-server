import { durable } from "./phase5b.mjs";
import assert from "node:assert/strict";
export async function phaseFive(
  t,
  { api, p, login, ok, account, A, B, teacher, parent, student, password, plan, other },
) {
  const { academicKeys } = await import("../dist/models/academic/permissions.js");
  const principal = await account(A, "PRINCIPAL", academicKeys);
  const admin = await ok(login(principal));
  const schoolId = A.id;
  const call = async (
    path,
    body,
    method = body ? "POST" : "GET",
    code = method === "POST" ? 201 : 200,
    cookie = admin,
  ) => {
    const result = await api(path, body, cookie, method);
    assert.equal(
      result.status,
      code,
      path + " returned " + result.status + " " + result.payload.slice(0, 130),
    );
    return JSON.parse(result.payload).data;
  };
  const patch = (path, body = {}, code) => call(path, body, "PATCH", code);
  const reject = (path, data, code = 409) => call(path, data, "POST", code);
  const year = { name: "First", startDate: "2028-01-10", endDate: "2028-12-20" };
  const y = await call("academic-year", year);
  const academicYearId = y.id;
  const teacherUser = await p.user.create({
    data: {
      schoolId,
      name: "Second teacher",
      email: A.code + "second@example.invalid",
      password: teacher.password,
      emailVerified: true,
    },
  });
  const substitute = await p.teacher.create({
    data: { schoolId, userId: teacherUser.id, teacherCode: "Second" },
  });
  const foreignYear = await p.academicYear.create({ data: { schoolId: B.id, name: "Other" } });
  await t.test(
    "invalid dates, overlap, duplicate name, tenant boundaries and serialized activation",
    async () => {
      await reject("academic-year", { ...year, endDate: year.startDate }, 400);
      await reject("academic-year", { ...year, name: "Overlap" });
      const next = { name: "Next", startDate: "2029-01-01", endDate: "2029-12-31" };
      await reject("academic-year", { ...next, name: year.name });
      const second = await call("academic-year", next);
      await patch("academic-year/" + foreignYear.id + "/toggle", {}, 404);
      await Promise.all([y, second].map((r) => patch("academic-year/" + r.id + "/toggle")));
      assert.equal(await p.academicYear.count({ where: { schoolId, isActive: true } }), 1);
      await patch("academic-year/" + y.id + "/toggle");
      await patch("academic-year/" + second.id + "/close");
      await patch("academic-year/" + second.id, { name: "Edited" }, 409);
      await call("academic-year/" + second.id, null, "DELETE");
      await patch("academic-year/" + second.id + "/toggle", {}, 409);
    },
  );
  const grade = await call("grades", { name: "Primary" });
  const { id: classId } = await call("classes", { name: "LKG", maxStudents: 35 });
  const section = { classId, name: "Red", capacity: 20 };
  const { id: sectionId } = await call("sections", section);
  const blue = await call("sections", { ...section, name: "Blue" });
  const foreign = await p.class.findFirstOrThrow({ where: { schoolId: B.id } });
  await t.test(
    "capacity, duplicates, cross-school references, feature restrictions and linked archives",
    async () => {
      await reject("classes", { name: "LKG" });
      await reject("sections", section);
      await reject("sections", { ...section, name: "Full", capacity: 36 }, 400);
      await reject("sections", { ...section, classId: foreign.id }, 404);
      await call("classes/" + classId, null, "DELETE", 409);
      await call("sections?limit=101", null, "GET", 400);
      await reject("classes", { name: "Nested", sections: { create: section } }, 403);
      await p.plan.update({ where: { id: plan.id }, data: { features: { section: false } } });
      await call("sections", null, "GET", 403);
      await p.plan.update({ where: { id: plan.id }, data: { features: {} } });
    },
  );
  const subject = { name: "Music", code: "MU" };
  const { id: subjectId } = await call("subjects", subject);
  const foreignSubject = await p.subject.create({ data: { schoolId: B.id, ...subject } });
  const mapping = {
    subjectId,
    classId,
    gradeId: grade.id,
    chapters: [{ title: "Introduction", topics: ["Time"] }],
  };
  const curriculum = await call("syllabus", mapping);
  const teacherId = (await p.teacher.findFirstOrThrow({ where: { schoolId, userId: teacher.id } })).id;
  const foreignTeacher = await p.teacher.create({
    data: { schoolId: B.id, userId: other.id, teacherCode: "X" },
  });
  const job = { classId, sectionId, teacherId, academicYearId };
  const assign = { ...job, subjectId };
  await t.test(
    "subjects, curriculum target, employment, class and subject assignment history",
    async () => {
      await reject("subjects", subject);
      await reject("syllabus", mapping);
      await reject("syllabus", { ...mapping, subjectId: foreignSubject.id }, 404);
      await reject("assign-teacher", { ...job, teacherId: foreignTeacher.id }, 404);
      await reject("assign-teacher", { ...job, classId: foreign.id }, 404);
      await p.teacher.update({ where: { id: teacherId }, data: { status: "TERMINATED" } });
      await reject("assign-teacher", job, 404);
      await p.teacher.update({ where: { id: teacherId }, data: { status: "ACTIVE" } });
      const homeroom = await call("assign-teacher", job);
      await patch("assign-teacher/" + homeroom.id, { teacherId: substitute.id });
      assert.equal((await call("assign-teacher/history"))[0].oldData.teacherId, teacherId);
      await reject("assign-teacher", job);
      await reject("teacher-subjects", { ...assign, subjectId: foreignSubject.id }, 404);
      await call("teacher-subjects", assign);
      await call("teacher-subjects", { ...assign, sectionId: blue.id });
      await reject("teacher-subjects", assign);
      assert.equal((await call("teacher-subjects/history")).length, 2);
    },
  );
  const weekday = { name: "Tuesday", shortName: "Tue", order: 2, maxPeriods: 6 };
  const { id: dayId } = await call("day/create", weekday);
  const holiday = await call("day/create", {
    ...weekday,
    name: "Friday",
    shortName: "Fri",
    order: 5,
    isActive: false,
  });
  const hours = { academicYearId, openingTime: "08:00", closingTime: "14:00" };
  await call("school-timings", hours);
  await call("school-timings", { ...hours, type: "WINTER" });
  const slot = { dayId, periodNumber: 1, startTime: "09:00", endTime: "10:00" };
  const first = await call("period", { academicYearId, ...slot });
  const winter = await call("period", {
    academicYearId,
    ...slot,
    timingType: "WINTER",
    startTime: "09:30",
    endTime: "10:30",
  });
  const rest = await call("period", {
    academicYearId,
    ...slot,
    periodNumber: 2,
    startTime: "10:00",
    endTime: "10:15",
    isBreak: true,
  });
  const second = await call("period", {
    academicYearId,
    ...slot,
    periodNumber: 3,
    startTime: "10:15",
    endTime: "11:00",
  });
  const lesson = { ...assign, dayId, periodId: first.id };
  const extra = await call("subjects", { name: "Art", code: "ART" });
  await call("syllabus", { subjectId: extra.id, classId });
  await call("teacher-subjects", { ...assign, teacherId: substitute.id, subjectId: extra.id });

  await t.test(
    "timing bounds, nonworking days, atomic bulk, break and invalid teacher mapping",
    async () => {
      await reject("period", { academicYearId, ...slot, dayId: holiday.id }, 400);
      await reject("period", { academicYearId, ...slot, startTime: "07:30" }, 400);
      await reject("period/bulk", {
        academicYearId,
        periods: [
          { ...slot, periodNumber: 4, startTime: "12:00", endTime: "13:00" },
          { ...slot, periodNumber: 5 },
        ],
      });
      assert.equal((await call("period?academicYearId=" + academicYearId)).length, 4);
      await reject("timetable", { ...lesson, periodId: rest.id }, 404);
      await reject("timetable", { ...lesson, periodId: 2147483647 }, 404);
      await reject("timetable", { ...lesson, dayId: holiday.id }, 400);
      await reject("timetable", { ...lesson, teacherId: foreignTeacher.id }, 400);
      await reject("timetable", { ...lesson, subjectId: foreignSubject.id }, 400);
    },
  );
  const table = "timetable/year/" + academicYearId;
  await t.test(
    "concurrent creation, actual teacher and section overlap across period IDs and reference guards",
    async () => {
      const responses = await Promise.all([1, 2].map(() => api("timetable", lesson, admin)));
      assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
      await reject("timetable", { ...lesson, sectionId: blue.id, periodId: winter.id });
      await reject("timetable", { ...lesson, periodId: winter.id });
      await reject("timetable", {
        ...lesson,
        teacherId: substitute.id,
        subjectId: extra.id,
        periodId: winter.id,
      });

      await patch("period/" + first.id, { startTime: "08:30" }, 409);
      await call("timetable/bulk", {
        classId,
        academicYearId,
        sectionId: blue.id,
        schedule: [{ teacherId, subjectId, dayId, periodId: second.id }],
      });
      await call("sections/" + sectionId, null, "DELETE", 409);
    },
  );
  const child = await p.student.findFirstOrThrow({ where: { schoolId, userId: student.id } });
  await p.studentAcademicRecord.create({
    data: {
      schoolId,
      studentId: child.id,
      academicYearId,
      classId,
      sectionId,
      rollNumber: 1,
      admissionNo: "AC1",
    },
  });
  const sessions = [];
  for (const [u, suffix] of [
    [teacher, "z"],
    [student, ""],
    [parent, "X"],
  ]) {
    for (const key of [
      "timetable.read",
      "syllabus.read",
      "subject.read",
      "syllabus.progress",
      "syllabus.update",
      "timetable.publish",
    ]) {
      const permission = await p.permission.findUniqueOrThrow({ where: { key } });
      await p.userPermission.create({
        data: { userId: u.id, permissionId: permission.id, granted: true },
      });
    }
    sessions.push(await ok(login(u, { password: password + suffix })));
  }
  await t.test(
    "draft confidentiality, publication, teacher, student, linked parent and dashboard",
    async (suite) => {
      for (const cookie of sessions) {
        for (const path of ["timetable/my-timetable", "syllabus"])
          assert.equal((await call(path, null, "GET", 200, cookie)).length, 0);
        await call(table + "/publish", {}, "PATCH", 403, cookie);
      }
      await patch("syllabus/" + curriculum.id + "/publish");
      await patch(table + "/publish");
      for (const cookie of sessions) {
        const rows = await call("timetable/my-timetable", null, "GET", 200, cookie);
        assert.equal(rows.length, cookie === sessions[0] ? 2 : 1);
        if (cookie !== sessions[0]) {
          assert.equal(rows[0].sectionId, sectionId);
          await call("timetable?sectionId=" + blue.id, null, "GET", 200, cookie).then((data) =>
            assert.deepEqual(data, []),
          );
        }
        assert.equal((await call("syllabus", null, "GET", 200, cookie)).length, 1);
        assert.deepEqual(
          (await call("subjects/all", null, "GET", 200, cookie)).map((x) => x.id),
          [subjectId],
        );
      }
      assert.equal((await call("academic-dashboard")).lessons, 2);
      await reject("timetable", lesson);
      await durable(suite, {
        api,
        admin,
        call,
        patch,
        p,
        schoolId,
        academicYearId,
        classId,
        sectionId,
        teacherId,
        subjectId,
        sessions,
        child,
        curriculum,
        extra,
        foreign,
        table,
      });
      await patch(table + "/unpublish");
      await patch(table + "/publish");
      await patch(table + "/archive");
      assert.equal((await call("timetable/my-timetable", null, "GET", 200, sessions[0])).length, 0);
      await patch("academic-year/" + academicYearId + "/close");
      await reject("assign-teacher", { ...job, sectionId: blue.id });
      assert.equal((await call("timetable")).length, 2);
    },
  );
}
