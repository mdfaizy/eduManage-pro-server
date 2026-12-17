-- Every result must be empty before commit.
SELECT 'teacher' issue,e.id FROM Teacher e LEFT JOIN EmploymentPeriod p ON p.teacherId=e.id AND p.schoolId=e.schoolId
WHERE p.id IS NULL OR p.startedAt>NOW(3) OR p.startedAt<e.joiningDate OR p.endedAt<=p.startedAt OR p.endedAt>NOW(3)
 OR (p.endedAt IS NULL)<>(e.status IN ('ACTIVE','ON_LEAVE') AND e.deletedAt IS NULL)
 OR (p.endedAt IS NULL AND (p.status<>e.status OR p.endStatus IS NOT NULL))
 OR (p.endedAt IS NOT NULL AND (NOT(p.endStatus<=>e.status) OR p.endedAt<>e.leavingDate))
 OR NOT(p.designationId<=>e.designationId);
SELECT 'staff' issue,e.id FROM Staff e LEFT JOIN EmploymentPeriod p ON p.staffId=e.id AND p.schoolId=e.schoolId
WHERE p.id IS NULL OR p.startedAt>NOW(3) OR p.startedAt<e.joiningDate OR p.endedAt<=p.startedAt OR p.endedAt>NOW(3)
 OR (p.endedAt IS NULL)<>(e.status IN ('ACTIVE','ON_LEAVE') AND e.deletedAt IS NULL)
 OR (p.endedAt IS NULL AND (p.status<>e.status OR p.endStatus IS NOT NULL))
 OR (p.endedAt IS NOT NULL AND (NOT(p.endStatus<=>e.status) OR p.endedAt<>e.leavingDate))
 OR NOT(p.designationId<=>e.designationId);
SELECT 'employment overlap' issue,p.id FROM EmploymentPeriod p JOIN EmploymentPeriod q ON q.id>p.id AND (q.teacherId=p.teacherId OR q.staffId=p.staffId)
WHERE (p.endedAt IS NULL OR q.startedAt<p.endedAt) AND (q.endedAt IS NULL OR p.startedAt<q.endedAt);
SELECT 'placement' issue,s.id FROM StudentAcademicRecord s JOIN AcademicYear y ON y.id=s.academicYearId
LEFT JOIN EnrollmentPlacement p ON p.recordId=s.id AND p.schoolId=s.schoolId
WHERE p.id IS NULL OR p.classId<>s.classId OR NOT(p.sectionId<=>s.sectionId) OR p.rollNumber<>s.rollNumber OR p.rollNumber<=0
 OR (s.isCurrent<>(p.endedAt IS NULL)) OR NOT(s.closedAt<=>p.endedAt) OR s.isCurrent<>(s.status='ACTIVE')
 OR y.startDate IS NULL OR y.endDate IS NULL OR p.startedAt<y.startDate OR p.startedAt>=y.endDate+INTERVAL 1 DAY OR p.endedAt<=p.startedAt OR p.endedAt>y.endDate+INTERVAL 1 DAY;
SELECT 'placement overlap' issue,p.id FROM EnrollmentPlacement p JOIN EnrollmentPlacement q ON q.id>p.id AND
 (q.recordId=p.recordId OR (p.schoolId=q.schoolId AND p.academicYearId=q.academicYearId AND p.classId=q.classId AND p.sectionId<=>q.sectionId AND p.rollNumber=q.rollNumber))
WHERE (p.endedAt IS NULL OR q.startedAt<p.endedAt) AND (q.endedAt IS NULL OR p.startedAt<q.endedAt);
SELECT 'guardian' issue,s.studentId FROM StudentParent s LEFT JOIN GuardianChange g USING(schoolId,studentId,parentId) WHERE g.id IS NULL OR s.authorized<>g.authorized OR s.isActive<>g.isActive OR s.isPrimary<>g.isPrimary OR s.isEmergency<>g.isEmergency OR NOT(s.relationship<=>g.relationship);
SELECT 'decision' issue,a.id FROM Admission a LEFT JOIN AdmissionDecision d ON d.admissionId=a.id AND d.schoolId=a.schoolId WHERE d.id IS NULL OR d.status<>a.status OR NOT(d.verified<=>a.documentsVerified);
SELECT 'unreviewed photo' issue,s.id FROM Student s WHERE s.profilePhoto IS NOT NULL AND NOT EXISTS(SELECT 1 FROM PrivateDocument d WHERE d.schoolId=s.schoolId AND d.studentId=s.id AND d.category='PHOTO' AND d.deletedAt IS NULL);
