-- Review only. MySQL 8.0.45, verified baseline only. Do not run automatically.
ALTER TABLE `academicyear` DROP FOREIGN KEY `AcademicYear_schoolId_fkey`;
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_academicYearId_fkey`, DROP FOREIGN KEY `Admission_classId_fkey`, DROP FOREIGN KEY `Admission_schoolId_fkey`, DROP FOREIGN KEY `Admission_sectionId_fkey`, DROP FOREIGN KEY `Admission_studentId_fkey`;
ALTER TABLE `bookpackage` DROP FOREIGN KEY `BookPackage_classId_fkey`, DROP FOREIGN KEY `BookPackage_schoolId_fkey`;
ALTER TABLE `class` DROP FOREIGN KEY `Class_schoolId_fkey`;
ALTER TABLE `classteacher` DROP FOREIGN KEY `ClassTeacher_classId_fkey`, DROP FOREIGN KEY `ClassTeacher_sectionId_fkey`, DROP FOREIGN KEY `ClassTeacher_teacherId_fkey`;
ALTER TABLE `day` DROP FOREIGN KEY `Day_schoolId_fkey`;
ALTER TABLE `employeeattendance` DROP FOREIGN KEY `EmployeeAttendance_employeeId_fkey`, DROP FOREIGN KEY `EmployeeAttendance_schoolId_fkey`;
ALTER TABLE `exam` DROP FOREIGN KEY `Exam_academicYearId_fkey`, DROP FOREIGN KEY `Exam_classId_fkey`, DROP FOREIGN KEY `Exam_schoolId_fkey`, DROP FOREIGN KEY `Exam_sectionId_fkey`;
ALTER TABLE `exammark` DROP FOREIGN KEY `ExamMark_examSubjectId_fkey`, DROP FOREIGN KEY `ExamMark_studentId_fkey`;
ALTER TABLE `examsubject` DROP FOREIGN KEY `ExamSubject_examId_fkey`, DROP FOREIGN KEY `ExamSubject_subjectId_fkey`;
ALTER TABLE `feehead` DROP FOREIGN KEY `FeeHead_schoolId_fkey`;
ALTER TABLE `feestructure` DROP FOREIGN KEY `FeeStructure_academicYearId_fkey`, DROP FOREIGN KEY `FeeStructure_classId_fkey`, DROP FOREIGN KEY `FeeStructure_schoolId_fkey`;
ALTER TABLE `feestructureitem` DROP FOREIGN KEY `FeeStructureItem_feeHeadId_fkey`, DROP FOREIGN KEY `FeeStructureItem_feeStructureId_fkey`;
ALTER TABLE `latefeewaiver` DROP FOREIGN KEY `LateFeeWaiver_schoolId_fkey`, DROP FOREIGN KEY `LateFeeWaiver_studentFeeId_fkey`, DROP FOREIGN KEY `LateFeeWaiver_waivedBy_fkey`;
ALTER TABLE `parent` DROP FOREIGN KEY `Parent_schoolId_fkey`, DROP FOREIGN KEY `Parent_userId_fkey`;
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_collectedBy_fkey`, DROP FOREIGN KEY `Payment_schoolId_fkey`, DROP FOREIGN KEY `Payment_studentFeeId_fkey`, DROP FOREIGN KEY `Payment_studentId_fkey`;
ALTER TABLE `paymentreceipt` DROP FOREIGN KEY `PaymentReceipt_receivedById_fkey`, DROP FOREIGN KEY `PaymentReceipt_schoolId_fkey`;
ALTER TABLE `period` DROP FOREIGN KEY `Period_dayId_fkey`, DROP FOREIGN KEY `Period_schoolId_fkey`;
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_paymentId_fkey`, DROP FOREIGN KEY `Refund_refundedBy_fkey`, DROP FOREIGN KEY `Refund_schoolId_fkey`, DROP FOREIGN KEY `Refund_studentFeeId_fkey`, DROP FOREIGN KEY `Refund_studentId_fkey`;
ALTER TABLE `rolepermission` DROP FOREIGN KEY `RolePermission_permissionId_fkey`, DROP FOREIGN KEY `RolePermission_roleId_fkey`;
ALTER TABLE `scholarship` DROP FOREIGN KEY `Scholarship_schoolId_fkey`;
ALTER TABLE `schoolsubscription` DROP FOREIGN KEY `SchoolSubscription_schoolId_fkey`;
ALTER TABLE `schooltiming` DROP FOREIGN KEY `SchoolTiming_schoolId_fkey`;
ALTER TABLE `section` DROP FOREIGN KEY `Section_classId_fkey`, DROP FOREIGN KEY `Section_schoolId_fkey`;
ALTER TABLE `student` DROP FOREIGN KEY `Student_schoolId_fkey`, DROP FOREIGN KEY `Student_userId_fkey`;
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_academicYearId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_classId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_promotedFromId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_schoolId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_sectionId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_studentId_fkey`, DROP FOREIGN KEY `StudentAcademicRecord_transportRouteId_fkey`;
ALTER TABLE `studentattendancerecord` DROP FOREIGN KEY `StudentAttendanceRecord_sessionId_fkey`, DROP FOREIGN KEY `StudentAttendanceRecord_studentId_fkey`;
ALTER TABLE `studentattendancesession` DROP FOREIGN KEY `StudentAttendanceSession_classId_fkey`, DROP FOREIGN KEY `StudentAttendanceSession_markedById_fkey`, DROP FOREIGN KEY `StudentAttendanceSession_schoolId_fkey`, DROP FOREIGN KEY `StudentAttendanceSession_sectionId_fkey`;
ALTER TABLE `studentdiscount` DROP FOREIGN KEY `StudentDiscount_feeHeadId_fkey`, DROP FOREIGN KEY `StudentDiscount_schoolId_fkey`, DROP FOREIGN KEY `StudentDiscount_studentId_fkey`;
ALTER TABLE `studentfee` DROP FOREIGN KEY `StudentFee_feeStructureId_fkey`, DROP FOREIGN KEY `StudentFee_schoolId_fkey`, DROP FOREIGN KEY `StudentFee_studentId_fkey`;
ALTER TABLE `studentfeeitem` DROP FOREIGN KEY `StudentFeeItem_feeHeadId_fkey`, DROP FOREIGN KEY `StudentFeeItem_studentFeeId_fkey`;
ALTER TABLE `studentparent` DROP FOREIGN KEY `StudentParent_parentId_fkey`, DROP FOREIGN KEY `StudentParent_studentId_fkey`;
ALTER TABLE `studentscholarship` DROP FOREIGN KEY `StudentScholarship_scholarshipId_fkey`, DROP FOREIGN KEY `StudentScholarship_schoolId_fkey`, DROP FOREIGN KEY `StudentScholarship_studentId_fkey`;
ALTER TABLE `syllabus` DROP FOREIGN KEY `Syllabus_classId_fkey`, DROP FOREIGN KEY `Syllabus_gradeId_fkey`, DROP FOREIGN KEY `Syllabus_subjectId_fkey`;
ALTER TABLE `teacher` DROP FOREIGN KEY `Teacher_schoolId_fkey`, DROP FOREIGN KEY `Teacher_userId_fkey`;
ALTER TABLE `teachersubject` DROP FOREIGN KEY `TeacherSubject_classId_fkey`, DROP FOREIGN KEY `TeacherSubject_sectionId_fkey`, DROP FOREIGN KEY `TeacherSubject_subjectId_fkey`, DROP FOREIGN KEY `TeacherSubject_teacherId_fkey`;
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_classId_fkey`, DROP FOREIGN KEY `Timetable_dayId_fkey`, DROP FOREIGN KEY `Timetable_periodId_fkey`, DROP FOREIGN KEY `Timetable_schoolId_fkey`, DROP FOREIGN KEY `Timetable_sectionId_fkey`, DROP FOREIGN KEY `Timetable_subjectId_fkey`, DROP FOREIGN KEY `Timetable_teacherId_fkey`;
ALTER TABLE `transportroute` DROP FOREIGN KEY `TransportRoute_schoolId_fkey`;
ALTER TABLE `user` DROP FOREIGN KEY `User_schoolId_fkey`;
ALTER TABLE `userpermission` DROP FOREIGN KEY `UserPermission_permissionId_fkey`, DROP FOREIGN KEY `UserPermission_userId_fkey`;
ALTER TABLE `userrole` DROP FOREIGN KEY `UserRole_roleId_fkey`, DROP FOREIGN KEY `UserRole_userId_fkey`;
ALTER TABLE `ClassTeacher` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `TeacherSubject` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `StudentAttendanceSession` MODIFY COLUMN `isLocked` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `StudentAttendanceRecord` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `User` MODIFY COLUMN `email` VARCHAR(191) NULL,
  MODIFY COLUMN `mustChangePassword` BOOLEAN NOT NULL DEFAULT false,
  MODIFY COLUMN `failedLoginAttempts` INTEGER NOT NULL DEFAULT 0;
ALTER TABLE `Role` MODIFY COLUMN `isSystem` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `ExamSubject` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `ExamMark` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `FeeHead` MODIFY COLUMN `frequency` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL DEFAULT 'MONTHLY';
ALTER TABLE `FeeStructure` MODIFY COLUMN `monthlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  MODIFY COLUMN `yearlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  MODIFY COLUMN `oneTimeFee` DECIMAL(12, 2) NOT NULL DEFAULT 0;
ALTER TABLE `FeeStructureItem` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `StudentFeeItem` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `Scholarship` MODIFY COLUMN `amount` DECIMAL(12, 2) NOT NULL;
ALTER TABLE `TransportRoute` MODIFY COLUMN `amount` DECIMAL(12, 2) NOT NULL;
ALTER TABLE `BookPackage` MODIFY COLUMN `amount` DECIMAL(12, 2) NOT NULL;
ALTER TABLE `Payment` MODIFY COLUMN `paymentMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
  MODIFY COLUMN `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'SUCCESS',
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `PaymentReceipt` MODIFY COLUMN `paymentId` INTEGER NOT NULL,
  MODIFY COLUMN `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `Refund` MODIFY COLUMN `refundMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
  MODIFY COLUMN `status` ENUM('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `AuditLog` MODIFY COLUMN `userId` INTEGER NULL;
ALTER TABLE `School` MODIFY COLUMN `code` VARCHAR(191) NOT NULL,
  MODIFY COLUMN `timezone` VARCHAR(191) NOT NULL DEFAULT 'Asia/Kolkata';
ALTER TABLE `SchoolSubscription` MODIFY COLUMN `priceAtPurchase` DECIMAL(12, 2) NOT NULL,
  MODIFY COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
  MODIFY COLUMN `status` ENUM('TRIAL', 'PENDING_PAYMENT', 'ACTIVE', 'EXPIRED', 'CANCELLED') NOT NULL;
ALTER TABLE `transaction` MODIFY COLUMN `amount` DECIMAL(12, 2) NOT NULL,
  MODIFY COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
  MODIFY COLUMN `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `Plan` MODIFY COLUMN `price` DECIMAL(12, 2) NOT NULL,
  MODIFY COLUMN `duration` INTEGER NULL,
  MODIFY COLUMN `currency` CHAR(3) NOT NULL DEFAULT 'INR',
  MODIFY COLUMN `trialDays` INTEGER NOT NULL DEFAULT 0,
  MODIFY COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
  MODIFY COLUMN `sortOrder` INTEGER NOT NULL DEFAULT 0;
ALTER TABLE `Admission` MODIFY COLUMN `previousPercentage` DECIMAL(5, 2) NULL,
  MODIFY COLUMN `admissionDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `StudentParent` MODIFY COLUMN `schoolId` INTEGER NOT NULL;
ALTER TABLE `Teacher` MODIFY COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE `Designation` MODIFY COLUMN `schoolId` INTEGER NOT NULL,
  MODIFY COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `Staff` MODIFY COLUMN `employeeCode` VARCHAR(191) NOT NULL,
  MODIFY COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
  MODIFY COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `Payroll` MODIFY COLUMN `schoolId` INTEGER NOT NULL,
  MODIFY COLUMN `staffId` INTEGER NULL,
  MODIFY COLUMN `salary` DECIMAL(10, 2) NOT NULL,
  MODIFY COLUMN `allowances` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  MODIFY COLUMN `deductions` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  MODIFY COLUMN `netSalary` DECIMAL(10, 2) NOT NULL,
  CHANGE COLUMN `month` legacyMonth VARCHAR(191) NULL,
  CHANGE COLUMN periodMonth `month` INTEGER NOT NULL,
  MODIFY COLUMN `year` INTEGER NOT NULL,
  MODIFY COLUMN `status` ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  MODIFY COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY COLUMN `updatedAt` DATETIME(3) NOT NULL;
ALTER TABLE `Class` ADD UNIQUE INDEX `Class_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Section` ADD UNIQUE INDEX `Section_id_schoolId_classId_key`(`id`, `schoolId`, `classId`);
ALTER TABLE `Grade` ADD INDEX `Grade_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `Grade_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Subject` ADD INDEX `Subject_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `Subject_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Syllabus` ADD INDEX `Syllabus_schoolId_idx`(`schoolId`);
ALTER TABLE `ClassTeacher` ADD UNIQUE INDEX `ClassTeacher_classId_sectionId_academicYearId_key`(`classId`, `sectionId`, `academicYearId`);
ALTER TABLE `Day` ADD UNIQUE INDEX `Day_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `TeacherSubject` ADD UNIQUE INDEX `TeacherSubject_teacherId_subjectId_classId_sectionId_academi_key`(`teacherId`, `subjectId`, `classId`, `sectionId`, `academicYearId`);
ALTER TABLE `Period` ADD UNIQUE INDEX `Period_schoolId_academicYearId_dayId_periodNumber_timingType_key`(`schoolId`, `academicYearId`, `dayId`, `periodNumber`, `timingType`),
  ADD UNIQUE INDEX `Period_id_schoolId_dayId_academicYearId_key`(`id`, `schoolId`, `dayId`, `academicYearId`);
ALTER TABLE `AcademicYear` ADD UNIQUE INDEX `AcademicYear_schoolId_name_key`(`schoolId`, `name`),
  ADD UNIQUE INDEX `AcademicYear_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `StudentAttendanceSession` ADD INDEX `StudentAttendanceSession_schoolId_academicYearId_attendanceD_idx`(`schoolId`, `academicYearId`, `attendanceDate`),
  ADD INDEX `StudentAttendanceSession_classId_sectionId_attendanceDate_idx`(`classId`, `sectionId`, `attendanceDate`),
  ADD UNIQUE INDEX `StudentAttendanceSession_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `StudentAttendanceRecord` ADD INDEX `StudentAttendanceRecord_sessionId_status_idx`(`sessionId`, `status`);
ALTER TABLE `EmployeeAttendance` ADD INDEX `EmployeeAttendance_schoolId_employeeId_attendanceDate_idx`(`schoolId`, `employeeId`, `attendanceDate`);
ALTER TABLE `User` ADD INDEX `User_schoolId_isActive_idx`(`schoolId`, `isActive`),
  ADD INDEX `User_mobile_idx`(`mobile`),
  ADD UNIQUE INDEX `User_schoolId_mobile_key`(`schoolId`, `mobile`),
  ADD UNIQUE INDEX `User_schoolId_email_key`(`schoolId`, `email`),
  ADD UNIQUE INDEX `User_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Role` ADD INDEX `Role_schoolId_idx`(`schoolId`);
ALTER TABLE `UserRole` ADD INDEX `UserRole_roleId_idx`(`roleId`);
ALTER TABLE `UserPermission` ADD INDEX `UserPermission_permissionId_idx`(`permissionId`);
ALTER TABLE `RolePermission` ADD INDEX `RolePermission_permissionId_idx`(`permissionId`);
ALTER TABLE `Token` ADD INDEX `Token_expiresAt_idx`(`expiresAt`);
ALTER TABLE `Exam` ADD INDEX `Exam_schoolId_academicYearId_classId_idx`(`schoolId`, `academicYearId`, `classId`),
  ADD UNIQUE INDEX `Exam_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `ExamSubject` ADD UNIQUE INDEX `ExamSubject_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `FeeHead` ADD INDEX `FeeHead_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `FeeHead_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `FeeStructure` ADD INDEX `FeeStructure_academicYearId_idx`(`academicYearId`),
  ADD UNIQUE INDEX `FeeStructure_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `FeeStructureItem` ADD INDEX `FeeStructureItem_feeStructureId_idx`(`feeStructureId`),
  ADD INDEX `FeeStructureItem_feeHeadId_idx`(`feeHeadId`);
ALTER TABLE `StudentFee` ADD INDEX `StudentFee_schoolId_status_dueDate_idx`(`schoolId`, `status`, `dueDate`),
  ADD INDEX `StudentFee_schoolId_studentId_status_idx`(`schoolId`, `studentId`, `status`),
  ADD UNIQUE INDEX `StudentFee_id_schoolId_studentId_key`(`id`, `schoolId`, `studentId`),
  ADD UNIQUE INDEX `StudentFee_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `StudentFeeItem` ADD UNIQUE INDEX `StudentFeeItem_studentFeeId_feeHeadId_key`(`studentFeeId`, `feeHeadId`);
ALTER TABLE `Scholarship` ADD INDEX `Scholarship_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `Scholarship_schoolId_name_key`(`schoolId`, `name`),
  ADD UNIQUE INDEX `Scholarship_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `StudentScholarship` ADD INDEX `StudentScholarship_schoolId_idx`(`schoolId`),
  ADD INDEX `StudentScholarship_studentId_idx`(`studentId`);
ALTER TABLE `TransportRoute` ADD INDEX `TransportRoute_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `TransportRoute_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `BookPackage` ADD INDEX `BookPackage_schoolId_idx`(`schoolId`),
  ADD INDEX `BookPackage_classId_idx`(`classId`),
  ADD UNIQUE INDEX `BookPackage_schoolId_classId_name_key`(`schoolId`, `classId`, `name`);
ALTER TABLE `LateFeeWaiver` ADD INDEX `LateFeeWaiver_schoolId_studentFeeId_idx`(`schoolId`, `studentFeeId`);
ALTER TABLE `Payment` ADD INDEX `Payment_schoolId_paymentDate_status_idx`(`schoolId`, `paymentDate`, `status`),
  ADD UNIQUE INDEX `Payment_schoolId_transactionId_key`(`schoolId`, `transactionId`),
  ADD UNIQUE INDEX `Payment_id_schoolId_key`(`id`, `schoolId`),
  ADD UNIQUE INDEX `Payment_id_schoolId_studentId_studentFeeId_key`(`id`, `schoolId`, `studentId`, `studentFeeId`);
ALTER TABLE `PaymentReceipt` ADD INDEX `PaymentReceipt_schoolId_idx`(`schoolId`),
  ADD INDEX `PaymentReceipt_paymentId_idx`(`paymentId`),
  ADD INDEX `PaymentReceipt_receivedById_idx`(`receivedById`),
  ADD INDEX `PaymentReceipt_issuedAt_idx`(`issuedAt`);
ALTER TABLE `Refund` ADD INDEX `Refund_schoolId_status_createdAt_idx`(`schoolId`, `status`, `createdAt`),
  ADD UNIQUE INDEX `Refund_schoolId_transactionId_key`(`schoolId`, `transactionId`);
ALTER TABLE `AuditLog` ADD INDEX `AuditLog_schoolId_idx`(`schoolId`),
  ADD INDEX `AuditLog_userId_idx`(`userId`),
  ADD INDEX `AuditLog_entity_entityId_idx`(`entity`, `entityId`),
  ADD INDEX `AuditLog_action_idx`(`action`),
  ADD INDEX `AuditLog_createdAt_idx`(`createdAt`),
  ADD INDEX `AuditLog_schoolId_createdAt_idx`(`schoolId`, `createdAt`),
  ADD INDEX `AuditLog_schoolId_entity_entityId_idx`(`schoolId`, `entity`, `entityId`);
ALTER TABLE `School` ADD UNIQUE INDEX `School_code_key`(`code`),
  ADD UNIQUE INDEX `School_slug_key`(`slug`),
  ADD INDEX `School_status_idx`(`status`);
ALTER TABLE `SchoolSubscription` ADD INDEX `SchoolSubscription_schoolId_status_idx`(`schoolId`, `status`),
  ADD INDEX `SchoolSubscription_endDate_idx`(`endDate`),
  ADD INDEX `SchoolSubscription_schoolId_status_endDate_idx`(`schoolId`, `status`, `endDate`),
  ADD UNIQUE INDEX `SchoolSubscription_id_schoolId_planId_key`(`id`, `schoolId`, `planId`),
  ADD UNIQUE INDEX `SchoolSubscription_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `SchoolRequest` ADD INDEX `SchoolRequest_email_idx`(`email`),
  ADD INDEX `SchoolRequest_status_idx`(`status`);
ALTER TABLE `transaction` ADD INDEX `transaction_schoolId_status_idx`(`schoolId`, `status`),
  ADD INDEX `transaction_subscriptionId_idx`(`subscriptionId`),
  ADD UNIQUE INDEX `transaction_gateway_reference_key`(`gateway`, `reference`),
  ADD UNIQUE INDEX `transaction_gateway_gatewayPaymentId_key`(`gateway`, `gatewayPaymentId`),
  ADD UNIQUE INDEX `transaction_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Plan` ADD UNIQUE INDEX `Plan_code_key`(`code`);
ALTER TABLE `Student` ADD INDEX `Student_schoolId_isActive_idx`(`schoolId`, `isActive`),
  ADD INDEX `Student_schoolId_name_idx`(`schoolId`, `name`),
  ADD INDEX `Student_phoneNumber_idx`(`phoneNumber`),
  ADD UNIQUE INDEX `Student_schoolId_studentCode_key`(`schoolId`, `studentCode`),
  ADD UNIQUE INDEX `Student_id_schoolId_key`(`id`, `schoolId`),
  ADD UNIQUE INDEX `Student_userId_schoolId_key`(`userId`, `schoolId`);
ALTER TABLE `StudentAcademicRecord` ADD INDEX `StudentAcademicRecord_academicYearId_classId_idx`(`academicYearId`, `classId`),
  ADD INDEX `StudentAcademicRecord_sectionId_idx`(`sectionId`),
  ADD INDEX `StudentAcademicRecord_transportRouteId_idx`(`transportRouteId`),
  ADD INDEX `StudentAcademicRecord_isCurrent_idx`(`isCurrent`),
  ADD INDEX `StudentAcademicRecord_schoolId_academicYearId_classId_sectio_idx`(`schoolId`, `academicYearId`, `classId`, `sectionId`),
  ADD UNIQUE INDEX `StudentAcademicRecord_studentId_academicYearId_key`(`studentId`, `academicYearId`),
  ADD UNIQUE INDEX `StudentAcademicRecord_schoolId_admissionNo_key`(`schoolId`, `admissionNo`),
  ADD UNIQUE INDEX `StudentAcademicRecord_academicYearId_classId_sectionId_rollN_key`(`academicYearId`, `classId`, `sectionId`, `rollNumber`),
  ADD UNIQUE INDEX `StudentAcademicRecord_id_schoolId_studentId_key`(`id`, `schoolId`, `studentId`);
ALTER TABLE `Admission` ADD INDEX `Admission_schoolId_status_idx`(`schoolId`, `status`),
  ADD INDEX `Admission_studentId_idx`(`studentId`),
  ADD INDEX `Admission_academicYearId_classId_idx`(`academicYearId`, `classId`),
  ADD INDEX `Admission_phoneNumber_idx`(`phoneNumber`),
  ADD INDEX `Admission_schoolId_academicYearId_status_idx`(`schoolId`, `academicYearId`, `status`);
ALTER TABLE `Parent` ADD UNIQUE INDEX `Parent_userId_schoolId_key`(`userId`, `schoolId`),
  ADD UNIQUE INDEX `Parent_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Teacher` ADD INDEX `Teacher_schoolId_status_idx`(`schoolId`, `status`),
  ADD INDEX `Teacher_designationId_idx`(`designationId`),
  ADD UNIQUE INDEX `Teacher_schoolId_teacherCode_key`(`schoolId`, `teacherCode`),
  ADD UNIQUE INDEX `Teacher_id_schoolId_key`(`id`, `schoolId`),
  ADD UNIQUE INDEX `Teacher_userId_schoolId_key`(`userId`, `schoolId`);
ALTER TABLE `Designation` ADD INDEX `Designation_schoolId_idx`(`schoolId`),
  ADD UNIQUE INDEX `Designation_schoolId_name_key`(`schoolId`, `name`),
  ADD UNIQUE INDEX `Designation_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Staff` ADD INDEX `Staff_schoolId_designationId_idx`(`schoolId`, `designationId`),
  ADD INDEX `Staff_schoolId_status_idx`(`schoolId`, `status`),
  ADD UNIQUE INDEX `Staff_userId_key`(`userId`),
  ADD UNIQUE INDEX `Staff_schoolId_employeeCode_key`(`schoolId`, `employeeCode`),
  ADD UNIQUE INDEX `Staff_userId_schoolId_key`(`userId`, `schoolId`),
  ADD UNIQUE INDEX `Staff_id_schoolId_key`(`id`, `schoolId`);
ALTER TABLE `Payroll` ADD INDEX `Payroll_schoolId_year_month_idx`(`schoolId`, `year`, `month`),
  ADD INDEX `Payroll_schoolId_status_idx`(`schoolId`, `status`),
  ADD UNIQUE INDEX `Payroll_staffId_month_year_key`(`staffId`, `month`, `year`),
  ADD UNIQUE INDEX `Payroll_teacherId_month_year_key`(`teacherId`, `month`, `year`);
ALTER TABLE `User` DROP INDEX `User_email_key`;
ALTER TABLE `Student` DROP INDEX `Student_studentCode_key`;
ALTER TABLE `Teacher` DROP INDEX `Teacher_teacherCode_key`;
ALTER TABLE `Period` DROP INDEX `Period_schoolId_academicYearId_dayId_periodNumber_key`;
ALTER TABLE `ClassTeacher` DROP INDEX `ClassTeacher_classId_sectionId_key`;
ALTER TABLE `Class` ADD CONSTRAINT `Class_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Section` ADD CONSTRAINT `Section_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Section` ADD CONSTRAINT `Section_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Grade` ADD CONSTRAINT `Grade_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Subject` ADD CONSTRAINT `Subject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_gradeId_schoolId_fkey` FOREIGN KEY (`gradeId`, `schoolId`) REFERENCES `Grade`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Day` ADD CONSTRAINT `Day_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolTiming` ADD CONSTRAINT `SchoolTiming_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolTiming` ADD CONSTRAINT `SchoolTiming_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Period` ADD CONSTRAINT `Period_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Period` ADD CONSTRAINT `Period_dayId_schoolId_fkey` FOREIGN KEY (`dayId`, `schoolId`) REFERENCES `Day`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Period` ADD CONSTRAINT `Period_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `AcademicYear` ADD CONSTRAINT `AcademicYear_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_periodId_schoolId_dayId_academicYearId_fkey` FOREIGN KEY (`periodId`, `schoolId`, `dayId`, `academicYearId`) REFERENCES `Period`(`id`, `schoolId`, `dayId`, `academicYearId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_dayId_schoolId_fkey` FOREIGN KEY (`dayId`, `schoolId`) REFERENCES `Day`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_markedById_schoolId_fkey` FOREIGN KEY (`markedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_updatedById_schoolId_fkey` FOREIGN KEY (`updatedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_sessionId_schoolId_fkey` FOREIGN KEY (`sessionId`, `schoolId`) REFERENCES `StudentAttendanceSession`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `AttendancePolicy` ADD CONSTRAINT `AttendancePolicy_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `EmployeeAttendance` ADD CONSTRAINT `EmployeeAttendance_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `EmployeeAttendance` ADD CONSTRAINT `EmployeeAttendance_employeeId_schoolId_fkey` FOREIGN KEY (`employeeId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `User` ADD CONSTRAINT `User_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `User` ADD CONSTRAINT `User_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Role` ADD CONSTRAINT `Role_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `UserRole` ADD CONSTRAINT `UserRole_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `UserRole` ADD CONSTRAINT `UserRole_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `Permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `RolePermission` ADD CONSTRAINT `RolePermission_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `RolePermission` ADD CONSTRAINT `RolePermission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `Permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_examId_schoolId_fkey` FOREIGN KEY (`examId`, `schoolId`) REFERENCES `Exam`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_examSubjectId_schoolId_fkey` FOREIGN KEY (`examSubjectId`, `schoolId`) REFERENCES `ExamSubject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeHead` ADD CONSTRAINT `FeeHead_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_feeStructureId_schoolId_fkey` FOREIGN KEY (`feeStructureId`, `schoolId`) REFERENCES `FeeStructure`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_feeStructureId_schoolId_fkey` FOREIGN KEY (`feeStructureId`, `schoolId`) REFERENCES `FeeStructure`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_studentFeeId_schoolId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`) REFERENCES `StudentFee`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Report` ADD CONSTRAINT `Report_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Report` ADD CONSTRAINT `Report_generatedBy_schoolId_fkey` FOREIGN KEY (`generatedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Scholarship` ADD CONSTRAINT `Scholarship_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_scholarshipId_schoolId_fkey` FOREIGN KEY (`scholarshipId`, `schoolId`) REFERENCES `Scholarship`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `TransportRoute` ADD CONSTRAINT `TransportRoute_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `BookPackage` ADD CONSTRAINT `BookPackage_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `BookPackage` ADD CONSTRAINT `BookPackage_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_createdBy_schoolId_fkey` FOREIGN KEY (`createdBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_studentFeeId_schoolId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`) REFERENCES `StudentFee`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_waivedBy_schoolId_fkey` FOREIGN KEY (`waivedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_collectedBy_schoolId_fkey` FOREIGN KEY (`collectedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_paymentId_schoolId_fkey` FOREIGN KEY (`paymentId`, `schoolId`) REFERENCES `Payment`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_receivedById_schoolId_fkey` FOREIGN KEY (`receivedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_paymentId_schoolId_studentId_studentFeeId_fkey` FOREIGN KEY (`paymentId`, `schoolId`, `studentId`, `studentFeeId`) REFERENCES `Payment`(`id`, `schoolId`, `studentId`, `studentFeeId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_refundedBy_schoolId_fkey` FOREIGN KEY (`refundedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `School` ADD CONSTRAINT `School_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_oldPlanId_fkey` FOREIGN KEY (`oldPlanId`) REFERENCES `Plan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_newPlanId_fkey` FOREIGN KEY (`newPlanId`) REFERENCES `Plan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_fromSubscriptionId_schoolId_oldPlanId_fkey` FOREIGN KEY (`fromSubscriptionId`, `schoolId`, `oldPlanId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`, `planId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_toSubscriptionId_schoolId_newPlanId_fkey` FOREIGN KEY (`toSubscriptionId`, `schoolId`, `newPlanId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`, `planId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_transactionId_schoolId_fkey` FOREIGN KEY (`transactionId`, `schoolId`) REFERENCES `transaction`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_requestedById_fkey` FOREIGN KEY (`requestedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolSubscription` ADD CONSTRAINT `SchoolSubscription_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolRequest` ADD CONSTRAINT `SchoolRequest_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `SchoolRequest` ADD CONSTRAINT `SchoolRequest_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `transaction` ADD CONSTRAINT `transaction_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `transaction` ADD CONSTRAINT `transaction_subscriptionId_schoolId_fkey` FOREIGN KEY (`subscriptionId`, `schoolId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Student` ADD CONSTRAINT `Student_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Student` ADD CONSTRAINT `Student_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_transportRouteId_schoolId_fkey` FOREIGN KEY (`transportRouteId`, `schoolId`) REFERENCES `TransportRoute`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_promotedFromId_schoolId_studentId_fkey` FOREIGN KEY (`promotedFromId`, `schoolId`, `studentId`) REFERENCES `StudentAcademicRecord`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Parent` ADD CONSTRAINT `Parent_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Parent` ADD CONSTRAINT `Parent_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_parentId_schoolId_fkey` FOREIGN KEY (`parentId`, `schoolId`) REFERENCES `Parent`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_designationId_schoolId_fkey` FOREIGN KEY (`designationId`, `schoolId`) REFERENCES `Designation`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Designation` ADD CONSTRAINT `Designation_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_designationId_schoolId_fkey` FOREIGN KEY (`designationId`, `schoolId`) REFERENCES `Designation`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_staffId_schoolId_fkey` FOREIGN KEY (`staffId`, `schoolId`) REFERENCES `Staff`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;
