-- Review only. MySQL 8.0.45, verified baseline only. Do not run automatically.
ALTER TABLE `User` ADD CONSTRAINT ck_User CHECK ((NULLIF(TRIM(email),'') IS NOT NULL OR NULLIF(TRIM(mobile),'') IS NOT NULL) AND failedLoginAttempts>=0);
ALTER TABLE `School` ADD CONSTRAINT ck_School CHECK (CHAR_LENGTH(TRIM(code))>0);
ALTER TABLE `Plan` ADD CONSTRAINT ck_Plan CHECK (price>=0 AND trialDays BETWEEN 0 AND 365 AND (duration IS NULL OR duration>0));
ALTER TABLE `SchoolSubscription` ADD CONSTRAINT ck_SchoolSubscription CHECK (endDate>startDate AND priceAtPurchase>=0);
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT ck_SubscriptionChange CHECK (oldPlanPrice>=0 AND newPlanPrice>=0 AND payableAmount>=0 AND creditAmount>=0);
ALTER TABLE `transaction` ADD CONSTRAINT ck_transaction CHECK (amount>=0 AND CHAR_LENGTH(TRIM(reference))>0);
ALTER TABLE `Payroll` ADD CONSTRAINT ck_Payroll CHECK (((staffId IS NULL) <> (teacherId IS NULL)) AND month BETWEEN 1 AND 12 AND year BETWEEN 1900 AND 9999 AND salary>=0 AND allowances>=0 AND deductions>=0 AND netSalary>=0 AND netSalary=salary+allowances-deductions AND (status<>'PAID' OR paidAt IS NOT NULL));
ALTER TABLE `AcademicYear` ADD CONSTRAINT ck_AcademicYear CHECK (endDate IS NULL OR startDate IS NULL OR endDate>startDate);
ALTER TABLE `Class` ADD CONSTRAINT ck_Class CHECK (maxStudents IS NULL OR maxStudents>0);
ALTER TABLE `Section` ADD CONSTRAINT ck_Section CHECK (capacity IS NULL OR capacity>0);
ALTER TABLE `Day` ADD CONSTRAINT ck_Day CHECK (maxPeriods>0);
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT ck_SchoolHoliday CHECK (endDate>=startDate);
ALTER TABLE `AttendancePolicy` ADD CONSTRAINT ck_AttendancePolicy CHECK (lateWeight BETWEEN 0 AND 1 AND halfDayWeight BETWEEN 0 AND 1 AND minAttendancePercent BETWEEN 0 AND 100 AND teacherEditWindowDays>=0 AND latesPerAbsent>=0);
ALTER TABLE `EmployeeAttendance` ADD CONSTRAINT ck_EmployeeAttendance CHECK (checkOutTime IS NULL OR (checkInTime IS NOT NULL AND checkOutTime>=checkInTime));
ALTER TABLE `Exam` ADD CONSTRAINT ck_Exam CHECK (endDate>=startDate);
ALTER TABLE `ExamSubject` ADD CONSTRAINT ck_ExamSubject CHECK (totalMarks>0 AND passingMarks BETWEEN 0 AND totalMarks);
ALTER TABLE `ExamMark` ADD CONSTRAINT ck_ExamMark CHECK (obtainedMarks>=0);
ALTER TABLE `Admission` ADD CONSTRAINT ck_Admission CHECK (previousPercentage IS NULL OR previousPercentage BETWEEN 0 AND 100);
ALTER TABLE `Teacher` ADD CONSTRAINT ck_Teacher CHECK (leavingDate IS NULL OR joiningDate IS NULL OR leavingDate>=joiningDate);
ALTER TABLE `Staff` ADD CONSTRAINT ck_Staff CHECK (leavingDate IS NULL OR joiningDate IS NULL OR leavingDate>=joiningDate);
ALTER TABLE `FeeStructure` ADD CONSTRAINT ck_FeeStructure CHECK (monthlyFee>=0 AND yearlyFee>=0 AND oneTimeFee>=0 AND dueDay BETWEEN 1 AND 31);
ALTER TABLE `StudentFee` ADD CONSTRAINT ck_StudentFee CHECK (totalAmount>=0 AND paidAmount>=0 AND dueAmount>=0 AND lateFee>=0 AND lateFeeWaived>=0 AND discount>=0 AND (month IS NULL OR month BETWEEN 1 AND 12));
ALTER TABLE `Scholarship` ADD CONSTRAINT ck_Scholarship CHECK (amount>=0 AND (type<>'PERCENTAGE' OR amount<=100));
ALTER TABLE `StudentDiscount` ADD CONSTRAINT ck_StudentDiscount CHECK (amount>=0 AND (type<>'PERCENTAGE' OR amount<=100) AND (startMonth IS NULL OR startMonth BETWEEN 1 AND 12) AND (endMonth IS NULL OR endMonth BETWEEN 1 AND 12));
ALTER TABLE `Payment` ADD CONSTRAINT ck_Payment CHECK (amount>0);
ALTER TABLE `Refund` ADD CONSTRAINT ck_Refund CHECK (amount>0);
ALTER TABLE `FeeRefund` ADD CONSTRAINT ck_FeeRefund CHECK (amount>0);
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT ck_LateFeeWaiver CHECK (amount>0);
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT ck_StudentFeeItem CHECK (amount>=0);
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT ck_FeeStructureItem CHECK (amount>=0);
ALTER TABLE `BookPackage` ADD CONSTRAINT ck_BookPackage CHECK (amount>=0);
ALTER TABLE `TransportRoute` ADD CONSTRAINT ck_TransportRoute CHECK (amount>=0);
CREATE UNIQUE INDEX ux_identity_email ON `User` ((IFNULL(schoolId,0)), (LOWER(TRIM(email))));
CREATE UNIQUE INDEX ux_identity_mobile ON `User` ((IFNULL(schoolId,0)), (CASE WHEN CHAR_LENGTH(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''))=12 AND LEFT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''),2)='91' THEN RIGHT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''),10) WHEN CHAR_LENGTH(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''))=11 AND LEFT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''),1)='0' THEN RIGHT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+',''),10) ELSE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(mobile),' ',''),'-',''),'(',''),')',''),'+','') END));
CREATE UNIQUE INDEX ux_role_name ON `Role` ((IFNULL(schoolId,0)), (LOWER(TRIM(name))));
CREATE UNIQUE INDEX ux_school_code ON `School` ((UPPER(TRIM(code))));
CREATE UNIQUE INDEX ux_effective_subscription ON `SchoolSubscription` ((CASE WHEN status IN ('ACTIVE','TRIAL') THEN schoolId END));
CREATE UNIQUE INDEX ux_one_current ON `StudentAcademicRecord` ((CASE WHEN isCurrent THEN studentId END));
CREATE UNIQUE INDEX ux_roll ON `StudentAcademicRecord` (academicYearId,classId,(IFNULL(sectionId,0)),rollNumber);
CREATE UNIQUE INDEX ux_session_day ON `StudentAttendanceSession` (schoolId,classId,(IFNULL(sectionId,0)),attendanceDate);
CREATE UNIQUE INDEX ux_syllabus_target ON `Syllabus` (schoolId,subjectId,(IFNULL(gradeId,0)),(IFNULL(classId,0)));
CREATE UNIQUE INDEX ux_charge_period ON `StudentFee` (studentId,feeStructureId,(IFNULL(month,0)),(IFNULL(year,0)));
CREATE UNIQUE INDEX ux_teacher_assignment ON `ClassTeacher` (classId,sectionId,(IFNULL(academicYearId,0)));
CREATE UNIQUE INDEX ux_subject_assignment ON `TeacherSubject` (teacherId,subjectId,classId,sectionId,(IFNULL(academicYearId,0)));
DELIMITER //
CREATE TRIGGER guard_role_INSERT BEFORE INSERT ON UserRole FOR EACH ROW BEGIN
 IF NOT EXISTS (SELECT 1 FROM User u JOIN Role r ON r.id=NEW.roleId AND r.schoolId <=> u.schoolId WHERE u.id=NEW.userId) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Role scope mismatch'; END IF;
END//
CREATE TRIGGER guard_role_UPDATE BEFORE UPDATE ON UserRole FOR EACH ROW BEGIN
 IF NOT EXISTS (SELECT 1 FROM User u JOIN Role r ON r.id=NEW.roleId AND r.schoolId <=> u.schoolId WHERE u.id=NEW.userId) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Role scope mismatch'; END IF;
END//
CREATE TRIGGER immutable_User_school BEFORE UPDATE ON `User` FOR EACH ROW BEGIN
 IF NOT (NEW.schoolId <=> OLD.schoolId) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Scope changes require reviewed migration'; END IF;
END//
CREATE TRIGGER immutable_Role_school BEFORE UPDATE ON `Role` FOR EACH ROW BEGIN
 IF NOT (NEW.schoolId <=> OLD.schoolId) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Scope changes require reviewed migration'; END IF;
END//
DELIMITER ;
