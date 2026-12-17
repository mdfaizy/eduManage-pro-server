START TRANSACTION;
INSERT INTO User(id,name,email,password,schoolId,updatedAt,isActive) VALUES(2,'Synthetic guardian','guardian@example.invalid','disabled',1,NOW(),0);
INSERT INTO Parent(id,userId,schoolId,updatedAt) VALUES(1,2,1,NOW());
INSERT INTO Student(id,schoolId,name,studentCode,updatedAt) VALUES(1,1,'Legacy learner','OLD-1',NOW());
INSERT INTO StudentParent(studentId,parentId,schoolId) VALUES(1,1,1);
INSERT INTO Admission(id,schoolId,studentId,studentName,classId,sectionId,status,admissionNo,rollNumber,academicYearId,updatedAt,admissionDate)
 VALUES(1,1,1,'Legacy learner',1,2,'ACTIVE','A1',1,2,NOW(),'2021-01-05');
INSERT INTO StudentAcademicRecord(id,schoolId,studentId,academicYearId,classId,sectionId,rollNumber,admissionNo,createdAt,updatedAt)
 VALUES(1,1,1,2,1,2,1,'A1','2021-01-05',NOW());
COMMIT;

