-- DropForeignKey
ALTER TABLE `academicyear` DROP FOREIGN KEY `AcademicYear_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_classId_fkey`;

-- DropForeignKey
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `admission` DROP FOREIGN KEY `Admission_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `bookpackage` DROP FOREIGN KEY `BookPackage_classId_fkey`;

-- DropForeignKey
ALTER TABLE `bookpackage` DROP FOREIGN KEY `BookPackage_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `class` DROP FOREIGN KEY `Class_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `classteacher` DROP FOREIGN KEY `ClassTeacher_classId_fkey`;

-- DropForeignKey
ALTER TABLE `classteacher` DROP FOREIGN KEY `ClassTeacher_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `classteacher` DROP FOREIGN KEY `ClassTeacher_teacherId_fkey`;

-- DropForeignKey
ALTER TABLE `day` DROP FOREIGN KEY `Day_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `employeeattendance` DROP FOREIGN KEY `EmployeeAttendance_employeeId_fkey`;

-- DropForeignKey
ALTER TABLE `employeeattendance` DROP FOREIGN KEY `EmployeeAttendance_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `exam` DROP FOREIGN KEY `Exam_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `exam` DROP FOREIGN KEY `Exam_classId_fkey`;

-- DropForeignKey
ALTER TABLE `exam` DROP FOREIGN KEY `Exam_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `exam` DROP FOREIGN KEY `Exam_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `exammark` DROP FOREIGN KEY `ExamMark_examSubjectId_fkey`;

-- DropForeignKey
ALTER TABLE `exammark` DROP FOREIGN KEY `ExamMark_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `examsubject` DROP FOREIGN KEY `ExamSubject_examId_fkey`;

-- DropForeignKey
ALTER TABLE `examsubject` DROP FOREIGN KEY `ExamSubject_subjectId_fkey`;

-- DropForeignKey
ALTER TABLE `feehead` DROP FOREIGN KEY `FeeHead_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `feestructure` DROP FOREIGN KEY `FeeStructure_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `feestructure` DROP FOREIGN KEY `FeeStructure_classId_fkey`;

-- DropForeignKey
ALTER TABLE `feestructure` DROP FOREIGN KEY `FeeStructure_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `feestructureitem` DROP FOREIGN KEY `FeeStructureItem_feeHeadId_fkey`;

-- DropForeignKey
ALTER TABLE `feestructureitem` DROP FOREIGN KEY `FeeStructureItem_feeStructureId_fkey`;

-- DropForeignKey
ALTER TABLE `latefeewaiver` DROP FOREIGN KEY `LateFeeWaiver_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `latefeewaiver` DROP FOREIGN KEY `LateFeeWaiver_studentFeeId_fkey`;

-- DropForeignKey
ALTER TABLE `latefeewaiver` DROP FOREIGN KEY `LateFeeWaiver_waivedBy_fkey`;

-- DropForeignKey
ALTER TABLE `parent` DROP FOREIGN KEY `Parent_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `parent` DROP FOREIGN KEY `Parent_userId_fkey`;

-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_collectedBy_fkey`;

-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_studentFeeId_fkey`;

-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `paymentreceipt` DROP FOREIGN KEY `PaymentReceipt_receivedById_fkey`;

-- DropForeignKey
ALTER TABLE `paymentreceipt` DROP FOREIGN KEY `PaymentReceipt_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `period` DROP FOREIGN KEY `Period_dayId_fkey`;

-- DropForeignKey
ALTER TABLE `period` DROP FOREIGN KEY `Period_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_paymentId_fkey`;

-- DropForeignKey
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_refundedBy_fkey`;

-- DropForeignKey
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_studentFeeId_fkey`;

-- DropForeignKey
ALTER TABLE `refund` DROP FOREIGN KEY `Refund_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `rolepermission` DROP FOREIGN KEY `RolePermission_permissionId_fkey`;

-- DropForeignKey
ALTER TABLE `rolepermission` DROP FOREIGN KEY `RolePermission_roleId_fkey`;

-- DropForeignKey
ALTER TABLE `scholarship` DROP FOREIGN KEY `Scholarship_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `schoolsubscription` DROP FOREIGN KEY `SchoolSubscription_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `schooltiming` DROP FOREIGN KEY `SchoolTiming_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `section` DROP FOREIGN KEY `Section_classId_fkey`;

-- DropForeignKey
ALTER TABLE `section` DROP FOREIGN KEY `Section_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `student` DROP FOREIGN KEY `Student_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `student` DROP FOREIGN KEY `Student_userId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_classId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_promotedFromId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentacademicrecord` DROP FOREIGN KEY `StudentAcademicRecord_transportRouteId_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancerecord` DROP FOREIGN KEY `StudentAttendanceRecord_sessionId_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancerecord` DROP FOREIGN KEY `StudentAttendanceRecord_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancesession` DROP FOREIGN KEY `StudentAttendanceSession_classId_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancesession` DROP FOREIGN KEY `StudentAttendanceSession_markedById_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancesession` DROP FOREIGN KEY `StudentAttendanceSession_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `studentattendancesession` DROP FOREIGN KEY `StudentAttendanceSession_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `studentdiscount` DROP FOREIGN KEY `StudentDiscount_feeHeadId_fkey`;

-- DropForeignKey
ALTER TABLE `studentdiscount` DROP FOREIGN KEY `StudentDiscount_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `studentdiscount` DROP FOREIGN KEY `StudentDiscount_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentfee` DROP FOREIGN KEY `StudentFee_feeStructureId_fkey`;

-- DropForeignKey
ALTER TABLE `studentfee` DROP FOREIGN KEY `StudentFee_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `studentfee` DROP FOREIGN KEY `StudentFee_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentfeeitem` DROP FOREIGN KEY `StudentFeeItem_feeHeadId_fkey`;

-- DropForeignKey
ALTER TABLE `studentfeeitem` DROP FOREIGN KEY `StudentFeeItem_studentFeeId_fkey`;

-- DropForeignKey
ALTER TABLE `studentparent` DROP FOREIGN KEY `StudentParent_parentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentparent` DROP FOREIGN KEY `StudentParent_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `studentscholarship` DROP FOREIGN KEY `StudentScholarship_scholarshipId_fkey`;

-- DropForeignKey
ALTER TABLE `studentscholarship` DROP FOREIGN KEY `StudentScholarship_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `studentscholarship` DROP FOREIGN KEY `StudentScholarship_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `syllabus` DROP FOREIGN KEY `Syllabus_classId_fkey`;

-- DropForeignKey
ALTER TABLE `syllabus` DROP FOREIGN KEY `Syllabus_gradeId_fkey`;

-- DropForeignKey
ALTER TABLE `syllabus` DROP FOREIGN KEY `Syllabus_subjectId_fkey`;

-- DropForeignKey
ALTER TABLE `teacher` DROP FOREIGN KEY `Teacher_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `teacher` DROP FOREIGN KEY `Teacher_userId_fkey`;

-- DropForeignKey
ALTER TABLE `teachersubject` DROP FOREIGN KEY `TeacherSubject_classId_fkey`;

-- DropForeignKey
ALTER TABLE `teachersubject` DROP FOREIGN KEY `TeacherSubject_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `teachersubject` DROP FOREIGN KEY `TeacherSubject_subjectId_fkey`;

-- DropForeignKey
ALTER TABLE `teachersubject` DROP FOREIGN KEY `TeacherSubject_teacherId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_classId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_dayId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_periodId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_subjectId_fkey`;

-- DropForeignKey
ALTER TABLE `timetable` DROP FOREIGN KEY `Timetable_teacherId_fkey`;

-- DropForeignKey
ALTER TABLE `transportroute` DROP FOREIGN KEY `TransportRoute_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `user` DROP FOREIGN KEY `User_schoolId_fkey`;

-- DropForeignKey
ALTER TABLE `userpermission` DROP FOREIGN KEY `UserPermission_permissionId_fkey`;

-- DropForeignKey
ALTER TABLE `userpermission` DROP FOREIGN KEY `UserPermission_userId_fkey`;

-- DropForeignKey
ALTER TABLE `userrole` DROP FOREIGN KEY `UserRole_roleId_fkey`;

-- DropForeignKey
ALTER TABLE `userrole` DROP FOREIGN KEY `UserRole_userId_fkey`;

-- DropIndex
DROP INDEX `AcademicYear_schoolId_fkey` ON `academicyear`;

-- DropIndex
DROP INDEX `Admission_academicYearId_fkey` ON `admission`;

-- DropIndex
DROP INDEX `Admission_classId_fkey` ON `admission`;

-- DropIndex
DROP INDEX `Admission_sectionId_fkey` ON `admission`;

-- DropIndex
DROP INDEX `ClassTeacher_classId_sectionId_key` ON `classteacher`;

-- DropIndex
DROP INDEX `ClassTeacher_sectionId_fkey` ON `classteacher`;

-- DropIndex
DROP INDEX `ClassTeacher_teacherId_fkey` ON `classteacher`;

-- DropIndex
DROP INDEX `Exam_academicYearId_fkey` ON `exam`;

-- DropIndex
DROP INDEX `Exam_classId_fkey` ON `exam`;

-- DropIndex
DROP INDEX `Exam_schoolId_fkey` ON `exam`;

-- DropIndex
DROP INDEX `Exam_sectionId_fkey` ON `exam`;

-- DropIndex
DROP INDEX `ExamMark_studentId_fkey` ON `exammark`;

-- DropIndex
DROP INDEX `ExamSubject_subjectId_fkey` ON `examsubject`;

-- DropIndex
DROP INDEX `LateFeeWaiver_schoolId_idx` ON `latefeewaiver`;

-- DropIndex
DROP INDEX `LateFeeWaiver_studentFeeId_idx` ON `latefeewaiver`;

-- DropIndex
DROP INDEX `LateFeeWaiver_waivedBy_idx` ON `latefeewaiver`;

-- DropIndex
DROP INDEX `Payment_collectedBy_fkey` ON `payment`;

-- DropIndex
DROP INDEX `Period_dayId_idx` ON `period`;

-- DropIndex
DROP INDEX `Period_schoolId_academicYearId_dayId_periodNumber_key` ON `period`;

-- DropIndex
DROP INDEX `Refund_refundedBy_fkey` ON `refund`;

-- DropIndex
DROP INDEX `SchoolSubscription_schoolId_fkey` ON `schoolsubscription`;

-- DropIndex
DROP INDEX `Section_classId_fkey` ON `section`;

-- DropIndex
DROP INDEX `Student_studentCode_key` ON `student`;

-- DropIndex
DROP INDEX `StudentAcademicRecord_academicYearId_idx` ON `studentacademicrecord`;

-- DropIndex
DROP INDEX `StudentAcademicRecord_classId_fkey` ON `studentacademicrecord`;

-- DropIndex
DROP INDEX `StudentAcademicRecord_promotedFromId_fkey` ON `studentacademicrecord`;

-- DropIndex
DROP INDEX `StudentAttendanceSession_classId_fkey` ON `studentattendancesession`;

-- DropIndex
DROP INDEX `StudentAttendanceSession_markedById_fkey` ON `studentattendancesession`;

-- DropIndex
DROP INDEX `StudentAttendanceSession_sectionId_fkey` ON `studentattendancesession`;

-- DropIndex
DROP INDEX `StudentFee_feeStructureId_fkey` ON `studentfee`;

-- DropIndex
DROP INDEX `StudentScholarship_scholarshipId_fkey` ON `studentscholarship`;

-- DropIndex
DROP INDEX `Syllabus_classId_fkey` ON `syllabus`;

-- DropIndex
DROP INDEX `Syllabus_gradeId_fkey` ON `syllabus`;

-- DropIndex
DROP INDEX `Teacher_schoolId_fkey` ON `teacher`;

-- DropIndex
DROP INDEX `Teacher_teacherCode_key` ON `teacher`;

-- DropIndex
DROP INDEX `TeacherSubject_classId_fkey` ON `teachersubject`;

-- DropIndex
DROP INDEX `TeacherSubject_sectionId_fkey` ON `teachersubject`;

-- DropIndex
DROP INDEX `TeacherSubject_subjectId_fkey` ON `teachersubject`;

-- DropIndex
DROP INDEX `TeacherSubject_teacherId_fkey` ON `teachersubject`;

-- DropIndex
DROP INDEX `Timetable_classId_fkey` ON `timetable`;

-- DropIndex
DROP INDEX `Timetable_dayId_fkey` ON `timetable`;

-- DropIndex
DROP INDEX `Timetable_periodId_fkey` ON `timetable`;

-- DropIndex
DROP INDEX `Timetable_subjectId_fkey` ON `timetable`;

-- DropIndex
DROP INDEX `User_email_key` ON `user`;

-- DropIndex
DROP INDEX `User_schoolId_fkey` ON `user`;

-- AlterTable
ALTER TABLE `academicyear` ADD COLUMN `activatedAt` DATETIME(3) NULL,
    ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `changedById` INTEGER NULL,
    ADD COLUMN `closedAt` DATETIME(3) NULL,
    ADD COLUMN `lifecycle` ENUM('DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED') NULL,
    ADD COLUMN `timetableState` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NULL;

-- AlterTable
ALTER TABLE `admission` ADD COLUMN `applicationRef` VARCHAR(120) NULL,
    ADD COLUMN `documentsVerified` BOOLEAN NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `status` ENUM('PENDING', 'APPROVED', 'ACTIVE', 'CANCELLED', 'TRANSFERRED', 'COMPLETED', 'DRAFT', 'UNDER_REVIEW', 'WAITLISTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    MODIFY `admissionDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `previousPercentage` DECIMAL(5, 2) NULL;

-- AlterTable
ALTER TABLE `auditlog` MODIFY `userId` INTEGER NULL;

-- AlterTable
ALTER TABLE `bookpackage` MODIFY `amount` DECIMAL(12, 2) NOT NULL;

-- AlterTable
ALTER TABLE `class` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `displayOrder` INTEGER NULL;

-- AlterTable
ALTER TABLE `classteacher` ADD COLUMN `academicYearId` INTEGER NULL,
    ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `designation` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `description` VARCHAR(191) NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `schoolId` INTEGER NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `exammark` ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `examsubject` ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `feehead` MODIFY `frequency` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL DEFAULT 'MONTHLY';

-- AlterTable
ALTER TABLE `feestructure` MODIFY `monthlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    MODIFY `yearlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    MODIFY `oneTimeFee` DECIMAL(12, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `feestructureitem` ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `payment` MODIFY `paymentMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
    MODIFY `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'SUCCESS',
    ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `paymentreceipt` MODIFY `paymentId` INTEGER NOT NULL,
    MODIFY `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `updatedAt` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `payroll` ADD COLUMN `allowances` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `deductions` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `netSalary` DECIMAL(10, 2) NOT NULL,
    ADD COLUMN `paidAt` DATETIME(3) NULL,
    ADD COLUMN `paymentMode` VARCHAR(191) NULL,
    ADD COLUMN `paymentReference` VARCHAR(191) NULL,
    ADD COLUMN `schoolId` INTEGER NOT NULL,
    ADD COLUMN `status` ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    ADD COLUMN `teacherId` INTEGER NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    ADD COLUMN `year` INTEGER NOT NULL,
    MODIFY `staffId` INTEGER NULL,
    MODIFY `salary` DECIMAL(10, 2) NOT NULL,
    MODIFY `month` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `plan` ADD COLUMN `adminLimit` INTEGER NULL,
    ADD COLUMN `billingCycle` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'LIFETIME') NULL,
    ADD COLUMN `classLimit` INTEGER NULL,
    ADD COLUMN `code` VARCHAR(30) NULL,
    ADD COLUMN `currency` CHAR(3) NOT NULL DEFAULT 'INR',
    ADD COLUMN `description` VARCHAR(1000) NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `sortOrder` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `storageLimit` DECIMAL(12, 2) NULL,
    ADD COLUMN `studentLimit` INTEGER NULL,
    ADD COLUMN `teacherLimit` INTEGER NULL,
    ADD COLUMN `trialDays` INTEGER NOT NULL DEFAULT 0,
    MODIFY `price` DECIMAL(12, 2) NOT NULL,
    MODIFY `duration` INTEGER NULL;

-- AlterTable
ALTER TABLE `refund` MODIFY `refundMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
    MODIFY `status` ENUM('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `role` ADD COLUMN `description` VARCHAR(191) NULL,
    ADD COLUMN `isSystem` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `scholarship` MODIFY `amount` DECIMAL(12, 2) NOT NULL;

-- AlterTable
ALTER TABLE `school` ADD COLUMN `blockedReason` VARCHAR(191) NULL,
    ADD COLUMN `board` VARCHAR(191) NULL,
    ADD COLUMN `city` VARCHAR(191) NULL,
    ADD COLUMN `code` VARCHAR(191) NOT NULL,
    ADD COLUMN `createdById` INTEGER NULL,
    ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `pincode` VARCHAR(191) NULL,
    ADD COLUMN `slug` VARCHAR(191) NULL,
    ADD COLUMN `state` VARCHAR(191) NULL,
    ADD COLUMN `timezone` VARCHAR(191) NOT NULL DEFAULT 'Asia/Kolkata';

-- AlterTable
ALTER TABLE `schoolrequest` ADD COLUMN `notes` VARCHAR(191) NULL,
    ADD COLUMN `rejectionReason` VARCHAR(191) NULL,
    ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `reviewedById` INTEGER NULL,
    ADD COLUMN `schoolId` INTEGER NULL,
    ADD COLUMN `source` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `schoolsubscription` ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    ADD COLUMN `priceAtPurchase` DECIMAL(12, 2) NOT NULL,
    MODIFY `status` ENUM('TRIAL', 'PENDING_PAYMENT', 'ACTIVE', 'EXPIRED', 'CANCELLED') NOT NULL;

-- AlterTable
ALTER TABLE `schooltiming` ADD COLUMN `academicYearId` INTEGER NULL,
    ADD COLUMN `closingTime` CHAR(5) NULL,
    ADD COLUMN `openingTime` CHAR(5) NULL,
    ADD COLUMN `timezone` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `section` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `displayOrder` INTEGER NULL;

-- AlterTable
ALTER TABLE `staff` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `employeeCode` VARCHAR(191) NOT NULL,
    ADD COLUMN `employmentType` VARCHAR(191) NULL,
    ADD COLUMN `gender` VARCHAR(191) NULL,
    ADD COLUMN `joiningDate` DATETIME(3) NULL,
    ADD COLUMN `leavingDate` DATETIME(3) NULL,
    ADD COLUMN `leavingReason` VARCHAR(191) NULL,
    ADD COLUMN `qualification` VARCHAR(191) NULL,
    ADD COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `studentacademicrecord` ADD COLUMN `closedAt` DATETIME(3) NULL,
    ADD COLUMN `closureReason` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `studentattendancerecord` ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `studentattendancesession` ADD COLUMN `academicYearId` INTEGER NULL,
    ADD COLUMN `isLocked` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `updatedById` INTEGER NULL;

-- AlterTable
ALTER TABLE `studentfeeitem` ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `studentparent` ADD COLUMN `authorized` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isEmergency` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `relationship` VARCHAR(80) NULL,
    ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `teacher` ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `designationId` INTEGER NULL,
    ADD COLUMN `employmentType` VARCHAR(191) NULL,
    ADD COLUMN `leavingDate` DATETIME(3) NULL,
    ADD COLUMN `leavingReason` VARCHAR(191) NULL,
    ADD COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE';

-- AlterTable
ALTER TABLE `teachersubject` ADD COLUMN `academicYearId` INTEGER NULL,
    ADD COLUMN `schoolId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `transaction` ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    ADD COLUMN `gatewayPaymentId` VARCHAR(191) NULL,
    ADD COLUMN `rawPayload` JSON NULL,
    ADD COLUMN `subscriptionId` INTEGER NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `amount` DECIMAL(12, 2) NOT NULL,
    MODIFY `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'REFUNDED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `transportroute` MODIFY `amount` DECIMAL(12, 2) NOT NULL;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `createdById` INTEGER NULL,
    ADD COLUMN `failedLoginAttempts` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `lastLoginAt` DATETIME(3) NULL,
    ADD COLUMN `lockedUntil` DATETIME(3) NULL,
    ADD COLUMN `mobile` VARCHAR(191) NULL,
    ADD COLUMN `mustChangePassword` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `suspendedAt` DATETIME(3) NULL,
    MODIFY `email` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `SubjectOffering` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `classId` INTEGER NOT NULL,
    `subjectId` INTEGER NOT NULL,
    `optional` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `ux_annual_subject`(`schoolId`, `academicYearId`, `classId`, `subjectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SyllabusEdition` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `syllabusId` INTEGER NOT NULL,
    `version` INTEGER NOT NULL,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `chapters` JSON NOT NULL,
    `description` VARCHAR(191) NULL,
    `type` ENUM('CORE', 'EXTRA', 'THEORY', 'PRACTICAL', 'BOTH') NOT NULL DEFAULT 'CORE',
    `maxMarks` INTEGER NULL,
    `passMarks` INTEGER NULL,
    `publishedAt` DATETIME(3) NULL,
    `publishedById` INTEGER NULL,
    `archivedAt` DATETIME(3) NULL,

    UNIQUE INDEX `SyllabusEdition_id_schoolId_academicYearId_key`(`id`, `schoolId`, `academicYearId`),
    UNIQUE INDEX `ux_syllabus_version`(`schoolId`, `academicYearId`, `syllabusId`, `version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SyllabusProgress` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `editionId` INTEGER NOT NULL,
    `recordId` INTEGER NOT NULL,
    `teacherId` INTEGER NOT NULL,
    `percent` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `SyllabusProgress_editionId_recordId_key`(`editionId`, `recordId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AssignmentInterval` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NOT NULL,
    `subjectId` INTEGER NULL,
    `teacherId` INTEGER NOT NULL,
    `slotId` INTEGER NOT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `endedAt` DATETIME(3) NULL,

    INDEX `ix_interval_section`(`schoolId`, `academicYearId`, `classId`, `sectionId`),
    INDEX `AssignmentInterval_schoolId_slotId_subjectId_idx`(`schoolId`, `slotId`, `subjectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TimetableVersion` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `version` INTEGER NOT NULL,
    `snapshot` JSON NOT NULL,
    `publishedAt` DATETIME(3) NOT NULL,
    `publishedById` INTEGER NOT NULL,
    `archivedAt` DATETIME(3) NULL,

    UNIQUE INDEX `TimetableVersion_schoolId_academicYearId_version_key`(`schoolId`, `academicYearId`, `version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SchoolHoliday` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `type` ENUM('HOLIDAY', 'VACATION', 'EXAM_BREAK', 'OTHER') NOT NULL DEFAULT 'HOLIDAY',
    `startDate` DATE NOT NULL,
    `endDate` DATE NOT NULL,
    `createdById` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `SchoolHoliday_schoolId_startDate_endDate_idx`(`schoolId`, `startDate`, `endDate`),
    INDEX `SchoolHoliday_schoolId_academicYearId_idx`(`schoolId`, `academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AttendancePolicy` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `weeklyOffDays` VARCHAR(191) NOT NULL DEFAULT '0',
    `lateWeight` DOUBLE NOT NULL DEFAULT 1,
    `latesPerAbsent` INTEGER NOT NULL DEFAULT 0,
    `halfDayWeight` DOUBLE NOT NULL DEFAULT 0.5,
    `leaveTreatment` ENUM('EXCLUDE_FROM_WORKING_DAYS', 'COUNT_AS_ABSENT', 'COUNT_AS_PRESENT') NOT NULL DEFAULT 'EXCLUDE_FROM_WORKING_DAYS',
    `minAttendancePercent` DOUBLE NOT NULL DEFAULT 75,
    `teacherEditWindowDays` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AttendancePolicy_schoolId_key`(`schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Report` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `type` ENUM('FEE_COLLECTION', 'PENDING_FEE', 'STUDENT_LEDGER', 'SCHOLARSHIP', 'DISCOUNT') NOT NULL,
    `filePath` VARCHAR(191) NULL,
    `generatedBy` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Report_schoolId_idx`(`schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FeeRefund` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `studentFeeId` INTEGER NOT NULL,
    `refundNo` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `refundMethod` VARCHAR(191) NOT NULL,
    `reason` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'COMPLETED',
    `createdBy` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `FeeRefund_refundNo_key`(`refundNo`),
    INDEX `FeeRefund_schoolId_studentId_idx`(`schoolId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EmploymentPeriod` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `actorId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `teacherId` INTEGER NULL,
    `staffId` INTEGER NULL,
    `designationId` INTEGER NULL,
    `designationName` VARCHAR(191) NULL,
    `employmentType` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `endedAt` DATETIME(3) NULL,
    `endStatus` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NULL,
    `endedById` INTEGER NULL,
    `reason` VARCHAR(191) NULL,

    INDEX `EmploymentPeriod_schoolId_teacherId_startedAt_idx`(`schoolId`, `teacherId`, `startedAt`),
    INDEX `EmploymentPeriod_schoolId_staffId_startedAt_idx`(`schoolId`, `staffId`, `startedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GuardianChange` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `actorId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `relationship` VARCHAR(80) NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `isEmergency` BOOLEAN NOT NULL DEFAULT false,
    `authorized` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `studentId` INTEGER NOT NULL,
    `parentId` INTEGER NOT NULL,

    INDEX `GuardianChange_schoolId_studentId_parentId_id_idx`(`schoolId`, `studentId`, `parentId`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AdmissionDecision` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `actorId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `admissionId` INTEGER NOT NULL,
    `operation` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'ACTIVE', 'CANCELLED', 'TRANSFERRED', 'COMPLETED', 'DRAFT', 'UNDER_REVIEW', 'WAITLISTED', 'REJECTED') NOT NULL,
    `reason` VARCHAR(191) NULL,
    `verified` BOOLEAN NULL,

    INDEX `AdmissionDecision_schoolId_admissionId_id_idx`(`schoolId`, `admissionId`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EnrollmentPlacement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `actorId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `recordId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NULL,
    `rollNumber` INTEGER NOT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `endedAt` DATETIME(3) NULL,
    `reason` VARCHAR(191) NULL,
    `endedById` INTEGER NULL,

    INDEX `EnrollmentPlacement_schoolId_recordId_startedAt_idx`(`schoolId`, `recordId`, `startedAt`),
    INDEX `ix_placement_scope`(`schoolId`, `academicYearId`, `classId`, `sectionId`, `startedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PrivateDocument` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `actorId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `teacherId` INTEGER NULL,
    `staffId` INTEGER NULL,
    `studentId` INTEGER NULL,
    `parentId` INTEGER NULL,
    `admissionId` INTEGER NULL,
    `category` VARCHAR(191) NOT NULL,
    `originalName` VARCHAR(191) NOT NULL,
    `storageKey` VARCHAR(191) NOT NULL,
    `contentType` VARCHAR(191) NOT NULL,
    `sizeBytes` INTEGER NOT NULL,
    `checksum` CHAR(64) NOT NULL,
    `verified` BOOLEAN NULL,
    `verifiedAt` DATETIME(3) NULL,
    `verifiedById` INTEGER NULL,
    `deletedAt` DATETIME(3) NULL,

    UNIQUE INDEX `PrivateDocument_storageKey_key`(`storageKey`),
    INDEX `PrivateDocument_schoolId_teacherId_deletedAt_idx`(`schoolId`, `teacherId`, `deletedAt`),
    INDEX `PrivateDocument_schoolId_staffId_deletedAt_idx`(`schoolId`, `staffId`, `deletedAt`),
    INDEX `PrivateDocument_schoolId_studentId_deletedAt_idx`(`schoolId`, `studentId`, `deletedAt`),
    INDEX `PrivateDocument_schoolId_parentId_deletedAt_idx`(`schoolId`, `parentId`, `deletedAt`),
    INDEX `PrivateDocument_schoolId_admissionId_deletedAt_idx`(`schoolId`, `admissionId`, `deletedAt`),
    INDEX `PrivateDocument_schoolId_deletedAt_idx`(`schoolId`, `deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SubscriptionChange` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `fromSubscriptionId` INTEGER NOT NULL,
    `toSubscriptionId` INTEGER NULL,
    `oldPlanId` INTEGER NOT NULL,
    `newPlanId` INTEGER NOT NULL,
    `oldPlanName` VARCHAR(191) NOT NULL,
    `newPlanName` VARCHAR(191) NOT NULL,
    `oldPlanPrice` DECIMAL(12, 2) NOT NULL,
    `newPlanPrice` DECIMAL(12, 2) NOT NULL,
    `creditAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `payableAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `prorationDetails` JSON NULL,
    `changeType` ENUM('UPGRADE', 'DOWNGRADE', 'RENEWAL', 'TRIAL_CONVERSION') NOT NULL,
    `status` ENUM('PENDING', 'SCHEDULED', 'COMPLETED', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `requestedById` INTEGER NULL,
    `reason` VARCHAR(191) NULL,
    `failureReason` VARCHAR(191) NULL,
    `transactionId` INTEGER NULL,
    `effectiveAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `SubscriptionChange_transactionId_key`(`transactionId`),
    INDEX `SubscriptionChange_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `SubscriptionChange_fromSubscriptionId_idx`(`fromSubscriptionId`),
    INDEX `SubscriptionChange_toSubscriptionId_idx`(`toSubscriptionId`),
    INDEX `SubscriptionChange_effectiveAt_idx`(`effectiveAt`),
    UNIQUE INDEX `SubscriptionChange_transactionId_schoolId_key`(`transactionId`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `AcademicYear_schoolId_lifecycle_idx` ON `AcademicYear`(`schoolId`, `lifecycle`);

-- CreateIndex
CREATE UNIQUE INDEX `AcademicYear_schoolId_name_key` ON `AcademicYear`(`schoolId`, `name`);

-- CreateIndex
CREATE UNIQUE INDEX `AcademicYear_id_schoolId_key` ON `AcademicYear`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Admission_schoolId_status_idx` ON `Admission`(`schoolId`, `status`);

-- CreateIndex
CREATE INDEX `Admission_academicYearId_classId_idx` ON `Admission`(`academicYearId`, `classId`);

-- CreateIndex
CREATE INDEX `Admission_phoneNumber_idx` ON `Admission`(`phoneNumber`);

-- CreateIndex
CREATE INDEX `Admission_schoolId_academicYearId_status_idx` ON `Admission`(`schoolId`, `academicYearId`, `status`);

-- CreateIndex
CREATE UNIQUE INDEX `Admission_schoolId_applicationRef_key` ON `Admission`(`schoolId`, `applicationRef`);

-- CreateIndex
CREATE UNIQUE INDEX `Admission_id_schoolId_key` ON `Admission`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `AuditLog_schoolId_idx` ON `AuditLog`(`schoolId`);

-- CreateIndex
CREATE INDEX `AuditLog_userId_idx` ON `AuditLog`(`userId`);

-- CreateIndex
CREATE INDEX `AuditLog_entity_entityId_idx` ON `AuditLog`(`entity`, `entityId`);

-- CreateIndex
CREATE INDEX `AuditLog_action_idx` ON `AuditLog`(`action`);

-- CreateIndex
CREATE INDEX `AuditLog_createdAt_idx` ON `AuditLog`(`createdAt`);

-- CreateIndex
CREATE INDEX `AuditLog_schoolId_createdAt_idx` ON `AuditLog`(`schoolId`, `createdAt`);

-- CreateIndex
CREATE INDEX `AuditLog_schoolId_entity_entityId_idx` ON `AuditLog`(`schoolId`, `entity`, `entityId`);

-- CreateIndex
CREATE UNIQUE INDEX `BookPackage_schoolId_classId_name_key` ON `BookPackage`(`schoolId`, `classId`, `name`);

-- CreateIndex
CREATE INDEX `Class_schoolId_displayOrder_id_idx` ON `Class`(`schoolId`, `displayOrder`, `id`);

-- CreateIndex
CREATE UNIQUE INDEX `Class_id_schoolId_key` ON `Class`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `ClassTeacher_classId_sectionId_academicYearId_key` ON `ClassTeacher`(`classId`, `sectionId`, `academicYearId`);

-- CreateIndex
CREATE UNIQUE INDEX `Day_id_schoolId_key` ON `Day`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Designation_schoolId_isActive_idx` ON `Designation`(`schoolId`, `isActive`);

-- CreateIndex
CREATE INDEX `Designation_schoolId_idx` ON `Designation`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Designation_schoolId_name_key` ON `Designation`(`schoolId`, `name`);

-- CreateIndex
CREATE UNIQUE INDEX `Designation_id_schoolId_key` ON `Designation`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `EmployeeAttendance_schoolId_employeeId_attendanceDate_idx` ON `EmployeeAttendance`(`schoolId`, `employeeId`, `attendanceDate`);

-- CreateIndex
CREATE INDEX `Exam_schoolId_academicYearId_classId_idx` ON `Exam`(`schoolId`, `academicYearId`, `classId`);

-- CreateIndex
CREATE UNIQUE INDEX `Exam_id_schoolId_key` ON `Exam`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `ExamSubject_id_schoolId_key` ON `ExamSubject`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `FeeHead_schoolId_idx` ON `FeeHead`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `FeeHead_id_schoolId_key` ON `FeeHead`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `FeeStructure_id_schoolId_key` ON `FeeStructure`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `FeeStructureItem_feeStructureId_idx` ON `FeeStructureItem`(`feeStructureId`);

-- CreateIndex
CREATE INDEX `Grade_schoolId_idx` ON `Grade`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Grade_id_schoolId_key` ON `Grade`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `LateFeeWaiver_schoolId_studentFeeId_idx` ON `LateFeeWaiver`(`schoolId`, `studentFeeId`);

-- CreateIndex
CREATE UNIQUE INDEX `Parent_userId_schoolId_key` ON `Parent`(`userId`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Parent_id_schoolId_key` ON `Parent`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Payment_schoolId_paymentDate_status_idx` ON `Payment`(`schoolId`, `paymentDate`, `status`);

-- CreateIndex
CREATE UNIQUE INDEX `Payment_schoolId_transactionId_key` ON `Payment`(`schoolId`, `transactionId`);

-- CreateIndex
CREATE UNIQUE INDEX `Payment_id_schoolId_key` ON `Payment`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Payment_id_schoolId_studentId_studentFeeId_key` ON `Payment`(`id`, `schoolId`, `studentId`, `studentFeeId`);

-- CreateIndex
CREATE INDEX `PaymentReceipt_paymentId_idx` ON `PaymentReceipt`(`paymentId`);

-- CreateIndex
CREATE INDEX `PaymentReceipt_issuedAt_idx` ON `PaymentReceipt`(`issuedAt`);

-- CreateIndex
CREATE INDEX `Payroll_schoolId_year_month_idx` ON `Payroll`(`schoolId`, `year`, `month`);

-- CreateIndex
CREATE INDEX `Payroll_schoolId_status_idx` ON `Payroll`(`schoolId`, `status`);

-- CreateIndex
CREATE UNIQUE INDEX `Payroll_staffId_month_year_key` ON `Payroll`(`staffId`, `month`, `year`);

-- CreateIndex
CREATE UNIQUE INDEX `Payroll_teacherId_month_year_key` ON `Payroll`(`teacherId`, `month`, `year`);

-- CreateIndex
CREATE UNIQUE INDEX `Period_schoolId_academicYearId_dayId_periodNumber_timingType_key` ON `Period`(`schoolId`, `academicYearId`, `dayId`, `periodNumber`, `timingType`);

-- CreateIndex
CREATE UNIQUE INDEX `Period_id_schoolId_dayId_academicYearId_key` ON `Period`(`id`, `schoolId`, `dayId`, `academicYearId`);

-- CreateIndex
CREATE UNIQUE INDEX `Plan_code_key` ON `Plan`(`code`);

-- CreateIndex
CREATE INDEX `Refund_schoolId_status_createdAt_idx` ON `Refund`(`schoolId`, `status`, `createdAt`);

-- CreateIndex
CREATE UNIQUE INDEX `Refund_schoolId_transactionId_key` ON `Refund`(`schoolId`, `transactionId`);

-- CreateIndex
CREATE INDEX `Role_schoolId_idx` ON `Role`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Scholarship_schoolId_name_key` ON `Scholarship`(`schoolId`, `name`);

-- CreateIndex
CREATE UNIQUE INDEX `Scholarship_id_schoolId_key` ON `Scholarship`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `School_code_key` ON `School`(`code`);

-- CreateIndex
CREATE UNIQUE INDEX `School_slug_key` ON `School`(`slug`);

-- CreateIndex
CREATE INDEX `School_status_idx` ON `School`(`status`);

-- CreateIndex
CREATE INDEX `SchoolRequest_email_idx` ON `SchoolRequest`(`email`);

-- CreateIndex
CREATE INDEX `SchoolRequest_status_idx` ON `SchoolRequest`(`status`);

-- CreateIndex
CREATE INDEX `SchoolSubscription_schoolId_status_idx` ON `SchoolSubscription`(`schoolId`, `status`);

-- CreateIndex
CREATE INDEX `SchoolSubscription_endDate_idx` ON `SchoolSubscription`(`endDate`);

-- CreateIndex
CREATE INDEX `SchoolSubscription_schoolId_status_endDate_idx` ON `SchoolSubscription`(`schoolId`, `status`, `endDate`);

-- CreateIndex
CREATE UNIQUE INDEX `SchoolSubscription_id_schoolId_planId_key` ON `SchoolSubscription`(`id`, `schoolId`, `planId`);

-- CreateIndex
CREATE UNIQUE INDEX `SchoolSubscription_id_schoolId_key` ON `SchoolSubscription`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `SchoolTiming_schoolId_academicYearId_type_key` ON `SchoolTiming`(`schoolId`, `academicYearId`, `type`);

-- CreateIndex
CREATE INDEX `Section_schoolId_displayOrder_id_idx` ON `Section`(`schoolId`, `displayOrder`, `id`);

-- CreateIndex
CREATE UNIQUE INDEX `Section_id_schoolId_classId_key` ON `Section`(`id`, `schoolId`, `classId`);

-- CreateIndex
CREATE INDEX `Staff_schoolId_designationId_idx` ON `Staff`(`schoolId`, `designationId`);

-- CreateIndex
CREATE INDEX `Staff_schoolId_status_idx` ON `Staff`(`schoolId`, `status`);

-- CreateIndex
CREATE UNIQUE INDEX `Staff_userId_key` ON `Staff`(`userId`);

-- CreateIndex
CREATE UNIQUE INDEX `Staff_schoolId_employeeCode_key` ON `Staff`(`schoolId`, `employeeCode`);

-- CreateIndex
CREATE UNIQUE INDEX `Staff_userId_schoolId_key` ON `Staff`(`userId`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Staff_id_schoolId_key` ON `Staff`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Student_schoolId_isActive_idx` ON `Student`(`schoolId`, `isActive`);

-- CreateIndex
CREATE INDEX `Student_schoolId_name_idx` ON `Student`(`schoolId`, `name`);

-- CreateIndex
CREATE INDEX `Student_phoneNumber_idx` ON `Student`(`phoneNumber`);

-- CreateIndex
CREATE UNIQUE INDEX `Student_schoolId_studentCode_key` ON `Student`(`schoolId`, `studentCode`);

-- CreateIndex
CREATE UNIQUE INDEX `Student_id_schoolId_key` ON `Student`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Student_userId_schoolId_key` ON `Student`(`userId`, `schoolId`);

-- CreateIndex
CREATE INDEX `StudentAcademicRecord_academicYearId_classId_idx` ON `StudentAcademicRecord`(`academicYearId`, `classId`);

-- CreateIndex
CREATE INDEX `StudentAcademicRecord_isCurrent_idx` ON `StudentAcademicRecord`(`isCurrent`);

-- CreateIndex
CREATE INDEX `StudentAcademicRecord_schoolId_academicYearId_classId_sectio_idx` ON `StudentAcademicRecord`(`schoolId`, `academicYearId`, `classId`, `sectionId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_id_schoolId_academicYearId_key` ON `StudentAcademicRecord`(`id`, `schoolId`, `academicYearId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_studentId_academicYearId_key` ON `StudentAcademicRecord`(`studentId`, `academicYearId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_schoolId_admissionNo_key` ON `StudentAcademicRecord`(`schoolId`, `admissionNo`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_academicYearId_classId_sectionId_rollN_key` ON `StudentAcademicRecord`(`academicYearId`, `classId`, `sectionId`, `rollNumber`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_id_schoolId_studentId_key` ON `StudentAcademicRecord`(`id`, `schoolId`, `studentId`);

-- CreateIndex
CREATE INDEX `StudentAttendanceRecord_sessionId_status_idx` ON `StudentAttendanceRecord`(`sessionId`, `status`);

-- CreateIndex
CREATE INDEX `StudentAttendanceSession_schoolId_academicYearId_attendanceD_idx` ON `StudentAttendanceSession`(`schoolId`, `academicYearId`, `attendanceDate`);

-- CreateIndex
CREATE INDEX `StudentAttendanceSession_classId_sectionId_attendanceDate_idx` ON `StudentAttendanceSession`(`classId`, `sectionId`, `attendanceDate`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAttendanceSession_id_schoolId_key` ON `StudentAttendanceSession`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `StudentFee_schoolId_status_dueDate_idx` ON `StudentFee`(`schoolId`, `status`, `dueDate`);

-- CreateIndex
CREATE INDEX `StudentFee_schoolId_studentId_status_idx` ON `StudentFee`(`schoolId`, `studentId`, `status`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentFee_id_schoolId_studentId_key` ON `StudentFee`(`id`, `schoolId`, `studentId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentFee_id_schoolId_key` ON `StudentFee`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentFeeItem_studentFeeId_feeHeadId_key` ON `StudentFeeItem`(`studentFeeId`, `feeHeadId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentParent_studentId_parentId_schoolId_key` ON `StudentParent`(`studentId`, `parentId`, `schoolId`);

-- CreateIndex
CREATE INDEX `StudentScholarship_studentId_idx` ON `StudentScholarship`(`studentId`);

-- CreateIndex
CREATE INDEX `Subject_schoolId_idx` ON `Subject`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Subject_id_schoolId_key` ON `Subject`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Syllabus_schoolId_idx` ON `Syllabus`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Syllabus_id_schoolId_key` ON `Syllabus`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `Teacher_schoolId_status_idx` ON `Teacher`(`schoolId`, `status`);

-- CreateIndex
CREATE INDEX `Teacher_designationId_idx` ON `Teacher`(`designationId`);

-- CreateIndex
CREATE UNIQUE INDEX `Teacher_schoolId_teacherCode_key` ON `Teacher`(`schoolId`, `teacherCode`);

-- CreateIndex
CREATE UNIQUE INDEX `Teacher_id_schoolId_key` ON `Teacher`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `Teacher_userId_schoolId_key` ON `Teacher`(`userId`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `TeacherSubject_teacherId_subjectId_classId_sectionId_academi_key` ON `TeacherSubject`(`teacherId`, `subjectId`, `classId`, `sectionId`, `academicYearId`);

-- CreateIndex
CREATE INDEX `Token_expiresAt_idx` ON `Token`(`expiresAt`);

-- CreateIndex
CREATE INDEX `transaction_schoolId_status_idx` ON `transaction`(`schoolId`, `status`);

-- CreateIndex
CREATE INDEX `transaction_subscriptionId_idx` ON `transaction`(`subscriptionId`);

-- CreateIndex
CREATE UNIQUE INDEX `transaction_gateway_reference_key` ON `transaction`(`gateway`, `reference`);

-- CreateIndex
CREATE UNIQUE INDEX `transaction_gateway_gatewayPaymentId_key` ON `transaction`(`gateway`, `gatewayPaymentId`);

-- CreateIndex
CREATE UNIQUE INDEX `transaction_id_schoolId_key` ON `transaction`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `TransportRoute_schoolId_idx` ON `TransportRoute`(`schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `TransportRoute_id_schoolId_key` ON `TransportRoute`(`id`, `schoolId`);

-- CreateIndex
CREATE INDEX `User_schoolId_isActive_idx` ON `User`(`schoolId`, `isActive`);

-- CreateIndex
CREATE INDEX `User_mobile_idx` ON `User`(`mobile`);

-- CreateIndex
CREATE UNIQUE INDEX `User_schoolId_mobile_key` ON `User`(`schoolId`, `mobile`);

-- CreateIndex
CREATE UNIQUE INDEX `User_schoolId_email_key` ON `User`(`schoolId`, `email`);

-- CreateIndex
CREATE UNIQUE INDEX `User_id_schoolId_key` ON `User`(`id`, `schoolId`);

-- AddForeignKey
ALTER TABLE `Class` ADD CONSTRAINT `Class_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Section` ADD CONSTRAINT `Section_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Section` ADD CONSTRAINT `Section_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Grade` ADD CONSTRAINT `Grade_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Subject` ADD CONSTRAINT `Subject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_gradeId_schoolId_fkey` FOREIGN KEY (`gradeId`, `schoolId`) REFERENCES `Grade`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Syllabus` ADD CONSTRAINT `Syllabus_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ClassTeacher` ADD CONSTRAINT `ClassTeacher_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Day` ADD CONSTRAINT `Day_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TeacherSubject` ADD CONSTRAINT `TeacherSubject_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolTiming` ADD CONSTRAINT `SchoolTiming_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolTiming` ADD CONSTRAINT `SchoolTiming_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Period` ADD CONSTRAINT `Period_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Period` ADD CONSTRAINT `Period_dayId_schoolId_fkey` FOREIGN KEY (`dayId`, `schoolId`) REFERENCES `Day`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Period` ADD CONSTRAINT `Period_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AcademicYear` ADD CONSTRAINT `AcademicYear_changedById_schoolId_fkey` FOREIGN KEY (`changedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AcademicYear` ADD CONSTRAINT `AcademicYear_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_periodId_schoolId_dayId_academicYearId_fkey` FOREIGN KEY (`periodId`, `schoolId`, `dayId`, `academicYearId`) REFERENCES `Period`(`id`, `schoolId`, `dayId`, `academicYearId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_dayId_schoolId_fkey` FOREIGN KEY (`dayId`, `schoolId`) REFERENCES `Day`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Timetable` ADD CONSTRAINT `Timetable_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubjectOffering` ADD CONSTRAINT `SubjectOffering_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubjectOffering` ADD CONSTRAINT `SubjectOffering_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubjectOffering` ADD CONSTRAINT `SubjectOffering_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusEdition` ADD CONSTRAINT `SyllabusEdition_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusEdition` ADD CONSTRAINT `SyllabusEdition_syllabusId_schoolId_fkey` FOREIGN KEY (`syllabusId`, `schoolId`) REFERENCES `Syllabus`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusEdition` ADD CONSTRAINT `SyllabusEdition_publishedById_schoolId_fkey` FOREIGN KEY (`publishedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusProgress` ADD CONSTRAINT `SyllabusProgress_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusProgress` ADD CONSTRAINT `SyllabusProgress_editionId_schoolId_academicYearId_fkey` FOREIGN KEY (`editionId`, `schoolId`, `academicYearId`) REFERENCES `SyllabusEdition`(`id`, `schoolId`, `academicYearId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusProgress` ADD CONSTRAINT `SyllabusProgress_recordId_schoolId_academicYearId_fkey` FOREIGN KEY (`recordId`, `schoolId`, `academicYearId`) REFERENCES `StudentAcademicRecord`(`id`, `schoolId`, `academicYearId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SyllabusProgress` ADD CONSTRAINT `SyllabusProgress_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AssignmentInterval` ADD CONSTRAINT `AssignmentInterval_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AssignmentInterval` ADD CONSTRAINT `AssignmentInterval_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AssignmentInterval` ADD CONSTRAINT `AssignmentInterval_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AssignmentInterval` ADD CONSTRAINT `AssignmentInterval_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TimetableVersion` ADD CONSTRAINT `TimetableVersion_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TimetableVersion` ADD CONSTRAINT `TimetableVersion_publishedById_schoolId_fkey` FOREIGN KEY (`publishedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_markedById_schoolId_fkey` FOREIGN KEY (`markedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceSession` ADD CONSTRAINT `StudentAttendanceSession_updatedById_schoolId_fkey` FOREIGN KEY (`updatedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_sessionId_schoolId_fkey` FOREIGN KEY (`sessionId`, `schoolId`) REFERENCES `StudentAttendanceSession`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAttendanceRecord` ADD CONSTRAINT `StudentAttendanceRecord_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolHoliday` ADD CONSTRAINT `SchoolHoliday_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AttendancePolicy` ADD CONSTRAINT `AttendancePolicy_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmployeeAttendance` ADD CONSTRAINT `EmployeeAttendance_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmployeeAttendance` ADD CONSTRAINT `EmployeeAttendance_employeeId_schoolId_fkey` FOREIGN KEY (`employeeId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Role` ADD CONSTRAINT `Role_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `UserRole` ADD CONSTRAINT `UserRole_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserRole` ADD CONSTRAINT `UserRole_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `Permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RolePermission` ADD CONSTRAINT `RolePermission_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RolePermission` ADD CONSTRAINT `RolePermission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `Permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Exam` ADD CONSTRAINT `Exam_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_examId_schoolId_fkey` FOREIGN KEY (`examId`, `schoolId`) REFERENCES `Exam`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_subjectId_schoolId_fkey` FOREIGN KEY (`subjectId`, `schoolId`) REFERENCES `Subject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamSubject` ADD CONSTRAINT `ExamSubject_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_examSubjectId_schoolId_fkey` FOREIGN KEY (`examSubjectId`, `schoolId`) REFERENCES `ExamSubject`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `ExamMark` ADD CONSTRAINT `ExamMark_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeHead` ADD CONSTRAINT `FeeHead_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructure` ADD CONSTRAINT `FeeStructure_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_feeStructureId_schoolId_fkey` FOREIGN KEY (`feeStructureId`, `schoolId`) REFERENCES `FeeStructure`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeStructureItem` ADD CONSTRAINT `FeeStructureItem_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFee` ADD CONSTRAINT `StudentFee_feeStructureId_schoolId_fkey` FOREIGN KEY (`feeStructureId`, `schoolId`) REFERENCES `FeeStructure`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_studentFeeId_schoolId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`) REFERENCES `StudentFee`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentFeeItem` ADD CONSTRAINT `StudentFeeItem_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Report` ADD CONSTRAINT `Report_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Report` ADD CONSTRAINT `Report_generatedBy_schoolId_fkey` FOREIGN KEY (`generatedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Scholarship` ADD CONSTRAINT `Scholarship_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentScholarship` ADD CONSTRAINT `StudentScholarship_scholarshipId_schoolId_fkey` FOREIGN KEY (`scholarshipId`, `schoolId`) REFERENCES `Scholarship`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentDiscount` ADD CONSTRAINT `StudentDiscount_feeHeadId_schoolId_fkey` FOREIGN KEY (`feeHeadId`, `schoolId`) REFERENCES `FeeHead`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `TransportRoute` ADD CONSTRAINT `TransportRoute_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `BookPackage` ADD CONSTRAINT `BookPackage_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `BookPackage` ADD CONSTRAINT `BookPackage_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_createdBy_schoolId_fkey` FOREIGN KEY (`createdBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `FeeRefund` ADD CONSTRAINT `FeeRefund_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_studentFeeId_schoolId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`) REFERENCES `StudentFee`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `LateFeeWaiver` ADD CONSTRAINT `LateFeeWaiver_waivedBy_schoolId_fkey` FOREIGN KEY (`waivedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_collectedBy_schoolId_fkey` FOREIGN KEY (`collectedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_paymentId_schoolId_fkey` FOREIGN KEY (`paymentId`, `schoolId`) REFERENCES `Payment`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PaymentReceipt` ADD CONSTRAINT `PaymentReceipt_receivedById_schoolId_fkey` FOREIGN KEY (`receivedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_studentFeeId_schoolId_studentId_fkey` FOREIGN KEY (`studentFeeId`, `schoolId`, `studentId`) REFERENCES `StudentFee`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_paymentId_schoolId_studentId_studentFeeId_fkey` FOREIGN KEY (`paymentId`, `schoolId`, `studentId`, `studentFeeId`) REFERENCES `Payment`(`id`, `schoolId`, `studentId`, `studentFeeId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_refundedBy_schoolId_fkey` FOREIGN KEY (`refundedBy`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmploymentPeriod` ADD CONSTRAINT `EmploymentPeriod_actorId_schoolId_fkey` FOREIGN KEY (`actorId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmploymentPeriod` ADD CONSTRAINT `EmploymentPeriod_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmploymentPeriod` ADD CONSTRAINT `EmploymentPeriod_staffId_schoolId_fkey` FOREIGN KEY (`staffId`, `schoolId`) REFERENCES `Staff`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmploymentPeriod` ADD CONSTRAINT `EmploymentPeriod_designationId_schoolId_fkey` FOREIGN KEY (`designationId`, `schoolId`) REFERENCES `Designation`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EmploymentPeriod` ADD CONSTRAINT `EmploymentPeriod_endedById_schoolId_fkey` FOREIGN KEY (`endedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `GuardianChange` ADD CONSTRAINT `GuardianChange_actorId_schoolId_fkey` FOREIGN KEY (`actorId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `GuardianChange` ADD CONSTRAINT `GuardianChange_studentId_parentId_schoolId_fkey` FOREIGN KEY (`studentId`, `parentId`, `schoolId`) REFERENCES `StudentParent`(`studentId`, `parentId`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AdmissionDecision` ADD CONSTRAINT `AdmissionDecision_actorId_schoolId_fkey` FOREIGN KEY (`actorId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `AdmissionDecision` ADD CONSTRAINT `AdmissionDecision_admissionId_schoolId_fkey` FOREIGN KEY (`admissionId`, `schoolId`) REFERENCES `Admission`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EnrollmentPlacement` ADD CONSTRAINT `EnrollmentPlacement_actorId_schoolId_fkey` FOREIGN KEY (`actorId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EnrollmentPlacement` ADD CONSTRAINT `EnrollmentPlacement_recordId_schoolId_academicYearId_fkey` FOREIGN KEY (`recordId`, `schoolId`, `academicYearId`) REFERENCES `StudentAcademicRecord`(`id`, `schoolId`, `academicYearId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EnrollmentPlacement` ADD CONSTRAINT `EnrollmentPlacement_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EnrollmentPlacement` ADD CONSTRAINT `EnrollmentPlacement_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `EnrollmentPlacement` ADD CONSTRAINT `EnrollmentPlacement_endedById_schoolId_fkey` FOREIGN KEY (`endedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_actorId_schoolId_fkey` FOREIGN KEY (`actorId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_staffId_schoolId_fkey` FOREIGN KEY (`staffId`, `schoolId`) REFERENCES `Staff`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_parentId_schoolId_fkey` FOREIGN KEY (`parentId`, `schoolId`) REFERENCES `Parent`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_admissionId_schoolId_fkey` FOREIGN KEY (`admissionId`, `schoolId`) REFERENCES `Admission`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `PrivateDocument` ADD CONSTRAINT `PrivateDocument_verifiedById_schoolId_fkey` FOREIGN KEY (`verifiedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `School` ADD CONSTRAINT `School_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_oldPlanId_fkey` FOREIGN KEY (`oldPlanId`) REFERENCES `Plan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_newPlanId_fkey` FOREIGN KEY (`newPlanId`) REFERENCES `Plan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_fromSubscriptionId_schoolId_oldPlanId_fkey` FOREIGN KEY (`fromSubscriptionId`, `schoolId`, `oldPlanId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`, `planId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_toSubscriptionId_schoolId_newPlanId_fkey` FOREIGN KEY (`toSubscriptionId`, `schoolId`, `newPlanId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`, `planId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_transactionId_schoolId_fkey` FOREIGN KEY (`transactionId`, `schoolId`) REFERENCES `transaction`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SubscriptionChange` ADD CONSTRAINT `SubscriptionChange_requestedById_fkey` FOREIGN KEY (`requestedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolSubscription` ADD CONSTRAINT `SchoolSubscription_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolRequest` ADD CONSTRAINT `SchoolRequest_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolRequest` ADD CONSTRAINT `SchoolRequest_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `transaction` ADD CONSTRAINT `transaction_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `transaction` ADD CONSTRAINT `transaction_subscriptionId_schoolId_fkey` FOREIGN KEY (`subscriptionId`, `schoolId`) REFERENCES `SchoolSubscription`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Student` ADD CONSTRAINT `Student_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Student` ADD CONSTRAINT `Student_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_transportRouteId_schoolId_fkey` FOREIGN KEY (`transportRouteId`, `schoolId`) REFERENCES `TransportRoute`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentAcademicRecord` ADD CONSTRAINT `StudentAcademicRecord_promotedFromId_schoolId_studentId_fkey` FOREIGN KEY (`promotedFromId`, `schoolId`, `studentId`) REFERENCES `StudentAcademicRecord`(`id`, `schoolId`, `studentId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_classId_schoolId_fkey` FOREIGN KEY (`classId`, `schoolId`) REFERENCES `Class`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_sectionId_schoolId_classId_fkey` FOREIGN KEY (`sectionId`, `schoolId`, `classId`) REFERENCES `Section`(`id`, `schoolId`, `classId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Admission` ADD CONSTRAINT `Admission_academicYearId_schoolId_fkey` FOREIGN KEY (`academicYearId`, `schoolId`) REFERENCES `AcademicYear`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Parent` ADD CONSTRAINT `Parent_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Parent` ADD CONSTRAINT `Parent_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_studentId_schoolId_fkey` FOREIGN KEY (`studentId`, `schoolId`) REFERENCES `Student`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_parentId_schoolId_fkey` FOREIGN KEY (`parentId`, `schoolId`) REFERENCES `Parent`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `StudentParent` ADD CONSTRAINT `StudentParent_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Teacher` ADD CONSTRAINT `Teacher_designationId_schoolId_fkey` FOREIGN KEY (`designationId`, `schoolId`) REFERENCES `Designation`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Designation` ADD CONSTRAINT `Designation_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_userId_schoolId_fkey` FOREIGN KEY (`userId`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Staff` ADD CONSTRAINT `Staff_designationId_schoolId_fkey` FOREIGN KEY (`designationId`, `schoolId`) REFERENCES `Designation`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_staffId_schoolId_fkey` FOREIGN KEY (`staffId`, `schoolId`) REFERENCES `Staff`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `Payroll` ADD CONSTRAINT `Payroll_teacherId_schoolId_fkey` FOREIGN KEY (`teacherId`, `schoolId`) REFERENCES `Teacher`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- RenameIndex
ALTER TABLE `admission` RENAME INDEX `Admission_studentId_fkey` TO `Admission_studentId_idx`;

-- RenameIndex
ALTER TABLE `bookpackage` RENAME INDEX `BookPackage_classId_fkey` TO `BookPackage_classId_idx`;

-- RenameIndex
ALTER TABLE `bookpackage` RENAME INDEX `BookPackage_schoolId_fkey` TO `BookPackage_schoolId_idx`;

-- RenameIndex
ALTER TABLE `feestructure` RENAME INDEX `FeeStructure_academicYearId_fkey` TO `FeeStructure_academicYearId_idx`;

-- RenameIndex
ALTER TABLE `feestructureitem` RENAME INDEX `FeeStructureItem_feeHeadId_fkey` TO `FeeStructureItem_feeHeadId_idx`;

-- RenameIndex
ALTER TABLE `paymentreceipt` RENAME INDEX `PaymentReceipt_receivedById_fkey` TO `PaymentReceipt_receivedById_idx`;

-- RenameIndex
ALTER TABLE `paymentreceipt` RENAME INDEX `PaymentReceipt_schoolId_fkey` TO `PaymentReceipt_schoolId_idx`;

-- RenameIndex
ALTER TABLE `rolepermission` RENAME INDEX `RolePermission_permissionId_fkey` TO `RolePermission_permissionId_idx`;

-- RenameIndex
ALTER TABLE `scholarship` RENAME INDEX `Scholarship_schoolId_fkey` TO `Scholarship_schoolId_idx`;

-- RenameIndex
ALTER TABLE `studentacademicrecord` RENAME INDEX `StudentAcademicRecord_sectionId_fkey` TO `StudentAcademicRecord_sectionId_idx`;

-- RenameIndex
ALTER TABLE `studentacademicrecord` RENAME INDEX `StudentAcademicRecord_transportRouteId_fkey` TO `StudentAcademicRecord_transportRouteId_idx`;

-- RenameIndex
ALTER TABLE `studentscholarship` RENAME INDEX `StudentScholarship_schoolId_fkey` TO `StudentScholarship_schoolId_idx`;

-- RenameIndex
ALTER TABLE `userpermission` RENAME INDEX `UserPermission_permissionId_fkey` TO `UserPermission_permissionId_idx`;

-- RenameIndex
ALTER TABLE `userrole` RENAME INDEX `UserRole_roleId_fkey` TO `UserRole_roleId_idx`;

