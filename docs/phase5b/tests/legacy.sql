-- Disposable Phase Two test fixture only
INSERT INTO AcademicYear(id,schoolId,name,isActive,startDate,endDate,updatedAt) VALUES
(1,1,'Historic',0,'2020-01-01','2020-12-31',NOW()),(2,1,'Current',1,'2021-01-01','2021-12-31',NOW());
INSERT INTO Class(id,schoolId,name,updatedAt) VALUES (1,1,'Primary',NOW());
INSERT INTO Section(id,schoolId,classId,name,isActive,updatedAt) VALUES (1,1,1,'Red',0,NOW()),(2,1,1,'Blue',1,NOW());
INSERT INTO SchoolTiming(id,schoolId,academicYearId,academicYear,updatedAt) VALUES(1,1,2,'Current',NOW());
INSERT INTO Teacher(id,schoolId,userId,teacherCode,updatedAt) VALUES(1,1,1,'TEST',NOW());
INSERT INTO ClassTeacher(id,schoolId,academicYearId,classId,sectionId,teacherId) VALUES(1,1,2,1,2,1);
INSERT INTO AuditLog(schoolId,userId,entity,entityId,action,newData) VALUES
(1,1,'AcademicYear',1,'academic.create',JSON_OBJECT('id',1,'isActive',false)),
(1,1,'AcademicYear',1,'academic.close',JSON_OBJECT('id',1,'isActive',false)),
(1,1,'AcademicYear',1,'academic.archive',JSON_OBJECT('id',1,'isActive',false)),
(1,1,'AcademicYear',2,'academic.create',JSON_OBJECT('id',2,'isActive',false)),
(1,1,'AcademicYear',2,'academic.activate',JSON_OBJECT('id',2,'isActive',true)),
(1,1,'Section',1,'academic.archive',JSON_OBJECT('id',1,'isActive',false)),
(1,1,'SchoolTiming',1,'academic.create',JSON_OBJECT('id',1,'schoolId',1,'academicYearId',2,'type','REGULAR','timezone','Asia/Kolkata','openingTime','08:00','closingTime','15:00')),
(1,1,'ClassTeacher',1,'academic.assign',JSON_OBJECT('id',1,'teacherId',1,'classId',1,'sectionId',2,'academicYearId',2,'schoolId',1));

INSERT INTO Subject(id,schoolId,name,code,updatedAt) VALUES(1,1,'Art','ART',NOW());
INSERT INTO TeacherSubject(id,schoolId,teacherId,classId,sectionId,subjectId,academicYearId) VALUES(1,1,1,1,2,1,2);
INSERT INTO Day(id,schoolId,name,shortName,`order`,maxPeriods,updatedAt) VALUES(1,1,'Tuesday','Tue',2,6,NOW());
INSERT INTO Period(id,schoolId,academicYearId,dayId,periodNumber,startTime,endTime,updatedAt) VALUES(1,1,2,1,1,'09:00','09:45',NOW());
INSERT INTO Timetable(id,schoolId,academicYearId,teacherId,subjectId,classId,sectionId,dayId,periodId,startTime,endTime,updatedAt) VALUES(1,1,2,1,1,1,2,1,1,'09:00','09:45',NOW());
INSERT INTO AuditLog(schoolId,userId,entity,entityId,action,newData) VALUES
(1,1,'TeacherSubject',1,'academic.assign',JSON_OBJECT('id',1,'teacherId',1,'classId',1,'sectionId',2,'academicYearId',2,'schoolId',1,'subjectId',1)),
(1,1,'Timetable',1,'academic.create',JSON_OBJECT('id',1,'teacherId',1,'classId',1,'sectionId',2,'academicYearId',2,'schoolId',1,'subjectId',1,'dayId',1,'periodId',1,'startTime','09:00','endTime','09:45')),
(1,1,'TimetableYear',2,'academic.publish',JSON_OBJECT('id',2,'status','publish'));