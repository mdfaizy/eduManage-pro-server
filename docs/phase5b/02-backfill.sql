-- Run once in a dedicated session after clean preflight and write freeze.
-- Leaves transaction OPEN. Inspect 03 and roll back on any discrepancy.
START TRANSACTION;
CREATE TEMPORARY TABLE phase5_events AS
SELECT a.*,ROW_NUMBER() OVER(PARTITION BY a.schoolId,a.entity,a.entityId ORDER BY a.id DESC) AS position5
FROM AuditLog a JOIN User u ON u.id=a.userId AND u.schoolId=a.schoolId
WHERE a.action LIKE 'academic.%';
CREATE TEMPORARY TABLE phase5_year AS
SELECT schoolId,entityId,
 MAX(IF(action='academic.activate',createdAt,NULL)) activated,
 MAX(IF(action='academic.close',createdAt,NULL)) closed,
 MAX(IF(action='academic.archive',createdAt,NULL)) archived,
 MIN(IF(action='academic.create',id,NULL)) creation,MIN(id) firstId,
 MAX(IF(position5=1,userId,NULL)) actor,MAX(IF(position5=1,action,NULL)) latest,
 SUM(IF(action NOT IN ('academic.create','academic.update','academic.activate','academic.deactivate','academic.close','academic.archive') OR NOT (newData->>'$.id'<=>CAST(entityId AS CHAR)),1,0)) invalidEvents,
 SUM(action='academic.close') closures,SUM(action='academic.archive') archives,
 SUM(action='academic.create') creations,
 MAX(IF(action='academic.close',id,NULL)) closeId,
 MAX(IF(action='academic.archive',id,NULL)) archiveId,
 MAX(IF(action NOT IN ('academic.close','academic.archive'),id,NULL)) beforeClose
FROM phase5_events WHERE entity='AcademicYear' GROUP BY schoolId,entityId;
UPDATE AcademicYear y JOIN phase5_year e ON e.entityId=y.id AND e.schoolId=y.schoolId
SET y.lifecycle=CASE WHEN e.archived IS NOT NULL THEN 'ARCHIVED' WHEN e.closed IS NOT NULL THEN 'CLOSED'
WHEN e.activated IS NOT NULL THEN 'ACTIVE' ELSE 'DRAFT' END,
y.activatedAt=e.activated,y.closedAt=e.closed,y.archivedAt=e.archived,y.changedById=e.actor
WHERE y.lifecycle IS NULL AND e.creation=e.firstId AND e.creations=1 AND e.invalidEvents=0 AND e.closures<=1 AND e.archives<=1
AND (e.archived IS NULL OR e.closeId<e.archiveId) AND (e.closed IS NULL OR e.beforeClose<e.closeId)
AND (e.latest<>'academic.deactivate' OR e.activated IS NOT NULL)
AND y.isActive=IF(e.latest IN ('academic.activate','academic.update') AND e.activated IS NOT NULL,1,0);
UPDATE Section s JOIN phase5_events e ON e.entity='Section' AND e.entityId=s.id AND e.schoolId=s.schoolId
SET s.archivedAt=e.createdAt WHERE e.position5=1 AND e.action='academic.archive' AND s.isActive=0 AND s.archivedAt IS NULL AND e.newData->>'$.id'=s.id;
UPDATE Class c JOIN phase5_events e ON e.entity='Class' AND e.entityId=c.id AND e.schoolId=c.schoolId
SET c.archivedAt=e.createdAt WHERE e.position5=1 AND e.action='academic.archive' AND c.isDeleted AND NOT c.isActive AND c.archivedAt IS NULL AND e.newData->>'$.id'=c.id;
UPDATE SchoolTiming s JOIN School sc ON sc.id=s.schoolId JOIN phase5_events e ON e.entity='SchoolTiming' AND e.entityId=s.id AND e.schoolId=s.schoolId
SET s.openingTime=e.newData->>'$.openingTime',s.closingTime=e.newData->>'$.closingTime',s.timezone=sc.timezone
WHERE e.position5=1 AND e.action IN ('academic.create','academic.update') AND s.openingTime IS NULL AND s.closingTime IS NULL AND s.timezone IS NULL
AND e.newData->>'$.id'=s.id AND e.newData->>'$.academicYearId'=s.academicYearId AND e.newData->>'$.type'=s.type AND e.newData->>'$.schoolId'=s.schoolId
AND e.newData->>'$.timezone'=sc.timezone AND e.newData->>'$.openingTime' REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$'
AND e.newData->>'$.closingTime' REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND e.newData->>'$.openingTime'<e.newData->>'$.closingTime';
-- No release plus no lessons can safely start in draft. Never infer a version from a mutable schedule.
UPDATE AcademicYear y SET timetableState='DRAFT' WHERE lifecycle IS NOT NULL AND timetableState IS NULL
AND NOT EXISTS(SELECT 1 FROM Timetable t WHERE t.schoolId=y.schoolId AND t.academicYearId=y.id)
AND NOT EXISTS(SELECT 1 FROM AuditLog e WHERE e.schoolId=y.schoolId AND e.entity='TimetableYear' AND e.entityId=y.id);
-- Migrate only unambiguous assignment starts. Multi-event chains require reconciliation.
INSERT INTO AssignmentInterval(schoolId,academicYearId,classId,sectionId,teacherId,slotId,startedAt,subjectId)
SELECT s.schoolId,s.academicYearId,s.classId,s.sectionId,s.teacherId,s.id,e.createdAt,NULL FROM ClassTeacher s
JOIN phase5_events e ON e.schoolId=s.schoolId AND e.entity='ClassTeacher' AND e.entityId=s.id AND e.position5=1 AND e.action='academic.assign'
WHERE s.academicYearId IS NOT NULL AND e.newData->>'$.teacherId'=s.teacherId AND e.newData->>'$.academicYearId'=s.academicYearId
AND e.newData->>'$.classId'=s.classId AND e.newData->>'$.sectionId'=s.sectionId 
AND 1=(SELECT COUNT(*) FROM AuditLog l WHERE l.schoolId=s.schoolId AND l.entity='ClassTeacher' AND l.entityId=s.id AND l.action LIKE 'academic.%');
INSERT INTO AssignmentInterval(schoolId,academicYearId,classId,sectionId,teacherId,slotId,startedAt,subjectId)
SELECT s.schoolId,s.academicYearId,s.classId,s.sectionId,s.teacherId,s.id,e.createdAt,s.subjectId FROM TeacherSubject s
JOIN phase5_events e ON e.schoolId=s.schoolId AND e.entity='TeacherSubject' AND e.entityId=s.id AND e.position5=1 AND e.action='academic.assign'
WHERE s.academicYearId IS NOT NULL AND e.newData->>'$.teacherId'=s.teacherId AND e.newData->>'$.academicYearId'=s.academicYearId
AND e.newData->>'$.classId'=s.classId AND e.newData->>'$.sectionId'=s.sectionId AND e.newData->>'$.subjectId'=s.subjectId
AND 1=(SELECT COUNT(*) FROM AuditLog l WHERE l.schoolId=s.schoolId AND l.entity='TeacherSubject' AND l.entityId=s.id AND l.action LIKE 'academic.%');

-- A single published version is recoverable only with an exact retained creation
-- record for every row, no later changes and a complete single publication.
INSERT INTO TimetableVersion(schoolId,academicYearId,version,publishedAt,publishedById,snapshot)
SELECT p.schoolId,p.entityId,1,p.createdAt,p.userId,
 JSON_ARRAYAGG(JSON_OBJECT('id',t.id,'schoolId',t.schoolId,'academicYearId',t.academicYearId,
 'teacherId',t.teacherId,'classId',t.classId,'sectionId',t.sectionId,'subjectId',t.subjectId,
 'dayId',t.dayId,'periodId',t.periodId,'startTime',t.startTime,'endTime',t.endTime))
FROM phase5_events p JOIN AcademicYear y ON y.id=p.entityId AND y.schoolId=p.schoolId
JOIN Timetable t ON t.academicYearId=y.id AND t.schoolId=y.schoolId
WHERE p.entity='TimetableYear' AND p.action='academic.publish' AND p.position5=1
 AND p.newData->>'$.status'='publish' AND p.newData->>'$.id'=p.entityId
 AND y.lifecycle IS NOT NULL AND y.timetableState IS NULL
 AND NOT EXISTS(SELECT 1 FROM AuditLog l WHERE l.schoolId=y.schoolId AND l.entity='TimetableYear' AND l.entityId=y.id AND l.id<>p.id)
 AND NOT EXISTS(SELECT 1 FROM AuditLog l WHERE l.schoolId=y.schoolId AND l.entity='Timetable'
  AND (l.newData->>'$.academicYearId'=y.id OR l.oldData->>'$.academicYearId'=y.id) AND l.id>p.id)
 AND NOT EXISTS(SELECT 1 FROM Timetable x WHERE x.schoolId=y.schoolId AND x.academicYearId=y.id AND
  (x.updatedAt>p.createdAt OR NOT EXISTS(SELECT 1 FROM AuditLog l WHERE l.entity='Timetable' AND l.schoolId=x.schoolId
    AND l.entityId=x.id AND l.action='academic.create' AND l.id<p.id AND l.newData->>'$.academicYearId'=x.academicYearId
    AND l.newData->>'$.teacherId'=x.teacherId AND l.newData->>'$.subjectId'=x.subjectId
    AND l.newData->>'$.classId'=x.classId AND l.newData->>'$.sectionId'=x.sectionId
    AND l.newData->>'$.dayId'=x.dayId AND l.newData->>'$.periodId'=x.periodId
    AND l.newData->>'$.startTime'=x.startTime AND l.newData->>'$.endTime'=x.endTime)))
GROUP BY p.schoolId,p.entityId,p.createdAt,p.userId;
UPDATE AcademicYear y JOIN TimetableVersion v ON y.schoolId=v.schoolId AND y.id=v.academicYearId AND v.archivedAt IS NULL
SET y.timetableState='PUBLISHED' WHERE y.timetableState IS NULL;
