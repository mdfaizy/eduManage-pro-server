import assert from "node:assert/strict";
export async function durable(
  t,
  {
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
  },
) {
  const [teacher, student, parent] = sessions;
  const endpoint = "syllabus/" + curriculum.id;
  const scope = { schoolId, academicYearId };
  await t.test(
    "5B ordering, archives, lifecycle, independent annual offerings and foreign keys",
    async () => {
      assert.equal((await call("academic-year/" + academicYearId)).lifecycle, "ACTIVE");
      const u = await call("classes", { name: "Ordered", displayOrder: 9 });
      const v = await call("classes", { name: "Ordered 2", displayOrder: 3 });
      const sorted = JSON.parse(
        (await api("classes?sort=displayOrder&search=Ordered", null, admin)).payload,
      );
      assert.deepEqual(
        sorted.map((x) => x.id),
        [v.id, u.id],
      );
      const sec = await call("sections", { name: "South", classId: u.id, displayOrder: 7 });
      const sec2 = await call("sections", { name: "North", classId: u.id, displayOrder: 1 });
      assert.deepEqual(
        (await call("sections?classId=" + u.id + "&sort=displayOrder")).map((x) => x.id),
        [sec2.id, sec.id],
      );
      assert.ok((await call("sections/" + sec.id, null, "DELETE")).archivedAt);
      await patch("sections/" + sec.id, { isActive: true }, 409);
      assert.ok((await call("classes/" + v.id, null, "DELETE")).archivedAt);
      const row = { academicYearId, classId: u.id, subjectId, optional: true };
      const offered = await call("syllabus/offerings", row);
      assert.equal(offered.optional, true);
      await call("syllabus/offerings", row, "POST", 409);
      await call("syllabus/offerings", { ...row, classId: foreign.id }, "POST", 404);
      await assert.rejects(
        p.subjectOffering.create({ data: { ...row, schoolId, classId: foreign.id } }),
        (e) => e.code === "P2003",
      );
      assert.equal(await p.syllabus.count({ where: { schoolId, classId: u.id } }), 0);
      const future = await call("academic-year", {
        name: "Future",
        startDate: "2031-02-01",
        endDate: "2031-11-11",
      });
      assert.equal(future.lifecycle, "DRAFT");
      await call("syllabus/offerings", { ...row, academicYearId: future.id });
      await call("teacher-subjects", {
        teacherId,
        classId: u.id,
        sectionId: sec2.id,
        subjectId,
        academicYearId: future.id,
      });
      await call("syllabus", {
        classId,
        subjectId,
        gradeId: curriculum.gradeId,
        academicYearId: future.id,
        chapters: ["Future"],
      });
      assert.deepEqual(
        await call("syllabus?academicYearId=" + future.id, null, "GET", 200, student),
        [],
      );
      await call("syllabus/offerings", null, "GET", 403, teacher);
    },
  );
  await t.test(
    "5B publication copies, authorized progress, draft editing and previous editions",
    async () => {
      const record = await p.studentAcademicRecord.findFirstOrThrow({
        where: { ...scope, studentId: child.id },
      });
      const payload = { recordId: record.id, editionId: curriculum.editionId, percent: 60 };
      const path = endpoint + "/progress";
      await call(path, payload, "PATCH", 200, teacher);
      await call(path, { ...payload, percent: 101 }, "PATCH", 400, teacher);
      for (const cookie of [student, parent]) {
        await call(path, payload, "PATCH", 403, cookie);
        assert.equal((await call(path, null, "GET", 200, cookie))[0].percent, 60);
        await call(endpoint + "/history", null, "GET", 403, cookie);
      }
      const other = await p.syllabus.findFirstOrThrow({
        where: { schoolId, classId, subjectId: extra.id },
      });
      await call("syllabus/" + other.id, { chapters: ["Edited"] }, "PATCH", 404, teacher);
      await patch(endpoint + "/withdraw");
      assert.deepEqual(await call(path, null, "GET", 200, student), []);
      await call(endpoint, { chapters: ["Revision"] }, "PATCH", 200, teacher);
      await call(endpoint + "/publish", {}, "PATCH", 403, teacher);
      await patch(endpoint + "/publish");
      const versions = await call(endpoint + "/history");
      assert.deepEqual(
        versions.map((x) => x.status),
        ["PUBLISHED", "ARCHIVED"],
      );
      assert.equal(versions[1].chapters[0].title, "Introduction");
      assert.equal(versions[0].chapters[0], "Revision");
      await call(path, payload, "PATCH", 404, teacher);
      const intervals = await call("assign-teacher/history");
      assert.ok(intervals.some((x) => x.endedAt && x.teacherId === teacherId));
    },
  );
  await t.test("5B atomic year publication and immutable earlier snapshot", async () => {
    await patch(table + "/unpublish");
    const responses = await Promise.all([1, 2].map(() => api(table + "/publish", {}, admin, "PATCH")));
    assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
    const versions = await call("timetable/releases?academicYearId=" + academicYearId);
    assert.deepEqual(
      versions.map((v) => v.version),
      [2, 1],
    );
    assert.ok(versions[1].archivedAt);
    assert.equal(versions[0].snapshot.length, 2);
    await call("timetable/releases", null, "GET", 403, parent);
    await patch(
      "school-timings/" + (await call("school-timings?academicYearId=" + academicYearId))[0].id,
      { openingTime: "11:00", closingTime: "10:00" },
      400,
    );
  });
}
