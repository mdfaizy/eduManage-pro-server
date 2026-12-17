-- Single session with 00. Only reviewed evidence, never infer dates from createdAt.
START TRANSACTION;
INSERT INTO EmploymentPeriod(schoolId,teacherId,designationId,designationName,status,startedAt,endedAt,endStatus)
SELECT e.schoolId,e.id,e.designationId,d.name,r.priorStatus,r.startedAt,r.endedAt,IF(r.endedAt IS NULL,NULL,e.status)
FROM Teacher e JOIN ReviewedEmployment r ON r.kind='teacher' AND r.id=e.id AND r.schoolId=e.schoolId
LEFT JOIN Designation d ON d.schoolId=e.schoolId AND d.id=e.designationId
WHERE NOT EXISTS(SELECT 1 FROM EmploymentPeriod p WHERE p.teacherId=e.id);
INSERT INTO EmploymentPeriod(schoolId,staffId,designationId,designationName,status,startedAt,endedAt,endStatus)
SELECT e.schoolId,e.id,e.designationId,d.name,r.priorStatus,r.startedAt,r.endedAt,IF(r.endedAt IS NULL,NULL,e.status)
FROM Staff e JOIN ReviewedEmployment r ON r.kind='staff' AND r.id=e.id AND r.schoolId=e.schoolId
LEFT JOIN Designation d ON d.schoolId=e.schoolId AND d.id=e.designationId
WHERE NOT EXISTS(SELECT 1 FROM EmploymentPeriod p WHERE p.staffId=e.id);
INSERT INTO GuardianChange(schoolId,studentId,parentId,relationship,isPrimary,isEmergency,authorized,isActive)
SELECT schoolId,studentId,parentId,relationship,isPrimary,isEmergency,authorized,isActive FROM StudentParent s
WHERE NOT EXISTS(SELECT 1 FROM GuardianChange g WHERE g.studentId=s.studentId AND g.parentId=s.parentId);
INSERT INTO AdmissionDecision(schoolId,admissionId,operation,status,verified)
SELECT schoolId,id,'BASELINE',status,documentsVerified FROM Admission a WHERE NOT EXISTS(SELECT 1 FROM AdmissionDecision d WHERE d.admissionId=a.id);
INSERT INTO EnrollmentPlacement(schoolId,recordId,academicYearId,classId,sectionId,rollNumber,startedAt,endedAt)
SELECT s.schoolId,s.id,s.academicYearId,s.classId,s.sectionId,s.rollNumber,r.startedAt,r.endedAt
FROM StudentAcademicRecord s JOIN ReviewedPlacement r ON s.id=r.id AND s.schoolId=r.schoolId
WHERE NOT EXISTS(SELECT 1 FROM EnrollmentPlacement p WHERE p.recordId=s.id);
UPDATE StudentAcademicRecord s JOIN ReviewedPlacement r ON s.id=r.id AND s.schoolId=r.schoolId
SET s.closedAt=r.endedAt WHERE NOT s.isCurrent AND s.closedAt IS NULL;
-- Leave transaction open until 03. No automatic import of external photo references.
