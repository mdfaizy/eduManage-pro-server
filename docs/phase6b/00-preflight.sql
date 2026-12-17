-- Capture counts before DDL. Review all effective dates independently.
SELECT COUNT(*) tables_before FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name<>'_prisma_migrations' AND LEFT(table_name,7)<>'review_';
SELECT COUNT(*) checks_before FROM information_schema.table_constraints WHERE constraint_schema=DATABASE() AND constraint_type='CHECK';
SELECT COUNT(*) triggers_before FROM information_schema.triggers WHERE trigger_schema=DATABASE();
SELECT 'teacher' kind,id,schoolId,joiningDate,leavingDate,status FROM Teacher
UNION ALL SELECT 'staff',id,schoolId,joiningDate,leavingDate,status FROM Staff;
SELECT r.schoolId,r.id,r.isCurrent,r.status,y.startDate,y.endDate,r.createdAt FROM StudentAcademicRecord r JOIN AcademicYear y ON y.id=r.academicYearId;
SELECT schoolId,academicYearId,classId,COALESCE(sectionId,0),rollNumber,COUNT(*) FROM StudentAcademicRecord WHERE isCurrent GROUP BY 1,2,3,4,5 HAVING COUNT(*)>1;
SELECT schoolId,name,COUNT(*) FROM Designation GROUP BY schoolId,name HAVING COUNT(*)>1;
SELECT schoolId,studentId,parentId,COUNT(*) FROM StudentParent GROUP BY schoolId,studentId,parentId HAVING COUNT(*)>1;
SELECT schoolId,status,COUNT(*) FROM Admission GROUP BY schoolId,status;
SELECT schoolId,id FROM Student WHERE profilePhoto IS NOT NULL;
SELECT schoolId,COUNT(*) FROM StudentParent GROUP BY schoolId;
-- Same session for staging, backfill and verification
CREATE TEMPORARY TABLE ReviewedEmployment(kind ENUM('teacher','staff'), schoolId INT,id INT,startedAt DATETIME(3) NOT NULL,endedAt DATETIME(3),priorStatus ENUM('ACTIVE','ON_LEAVE') NOT NULL,PRIMARY KEY(kind,schoolId,id));
CREATE TEMPORARY TABLE ReviewedPlacement(schoolId INT,id INT,startedAt DATETIME(3) NOT NULL,endedAt DATETIME(3),PRIMARY KEY(schoolId,id));
