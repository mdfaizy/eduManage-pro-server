-- Every returned row needs review before expansion
SELECT schoolId,COUNT(*) currentYears FROM AcademicYear WHERE isActive GROUP BY schoolId HAVING COUNT(*)>1;
SELECT id,schoolId FROM AcademicYear WHERE startDate IS NULL OR endDate IS NULL OR startDate>=endDate;
SELECT x.schoolId,x.id,y.id FROM AcademicYear x JOIN AcademicYear y ON x.schoolId=y.schoolId AND x.id<y.id AND x.startDate<=y.endDate AND y.startDate<=x.endDate;
SELECT schoolId,academicYearId,type,COUNT(*) FROM SchoolTiming GROUP BY schoolId,academicYearId,type HAVING COUNT(*)>1 OR academicYearId IS NULL;
SELECT schoolId,classId,sectionId,academicYearId,subjectId,COUNT(*) FROM TeacherSubject GROUP BY schoolId,classId,sectionId,academicYearId,subjectId HAVING COUNT(*)>1 OR academicYearId IS NULL;
SELECT id,schoolId FROM ClassTeacher WHERE academicYearId IS NULL;
SELECT id,schoolId FROM Period WHERE startTime NOT REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR endTime NOT REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR startTime>=endTime OR periodNumber<1;
SELECT x.schoolId,x.id,y.id FROM Period x JOIN Period y ON x.schoolId=y.schoolId AND x.dayId=y.dayId AND x.academicYearId=y.academicYearId AND x.timingType=y.timingType AND x.id<y.id AND x.isActive AND y.isActive AND x.startTime<y.endTime AND y.startTime<x.endTime;
SELECT entity,entityId,id FROM AuditLog WHERE action LIKE 'academic.%' AND (schoolId IS NULL OR entityId IS NULL OR userId IS NULL);
