-- Review only. MySQL 8.0.45, verified baseline only. Do not run automatically.
ALTER TABLE `ClassTeacher` ADD COLUMN `schoolId` INTEGER NULL,
  ADD COLUMN `academicYearId` INTEGER NULL;
ALTER TABLE `TeacherSubject` ADD COLUMN `schoolId` INTEGER NULL,
  ADD COLUMN `academicYearId` INTEGER NULL;
ALTER TABLE `SchoolTiming` ADD COLUMN `academicYearId` INTEGER NULL;
ALTER TABLE `StudentAttendanceSession` ADD COLUMN `academicYearId` INTEGER NULL,
  ADD COLUMN `updatedById` INTEGER NULL,
  ADD COLUMN `isLocked` BOOLEAN NULL DEFAULT false;
ALTER TABLE `StudentAttendanceRecord` ADD COLUMN `schoolId` INTEGER NULL;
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
ALTER TABLE `User` ADD COLUMN `mobile` VARCHAR(191) NULL,
  ADD COLUMN `mustChangePassword` BOOLEAN NULL DEFAULT false,
  ADD COLUMN `failedLoginAttempts` INTEGER NULL DEFAULT 0,
  ADD COLUMN `lockedUntil` DATETIME(3) NULL,
  ADD COLUMN `lastLoginAt` DATETIME(3) NULL,
  ADD COLUMN `createdById` INTEGER NULL;
ALTER TABLE `Role` ADD COLUMN `description` VARCHAR(191) NULL,
  ADD COLUMN `isSystem` BOOLEAN NULL;
ALTER TABLE `ExamSubject` ADD COLUMN `schoolId` INTEGER NULL;
ALTER TABLE `ExamMark` ADD COLUMN `schoolId` INTEGER NULL;
ALTER TABLE `FeeStructureItem` ADD COLUMN `schoolId` INTEGER NULL;
ALTER TABLE `StudentFeeItem` ADD COLUMN `schoolId` INTEGER NULL;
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
ALTER TABLE `School` ADD COLUMN `code` VARCHAR(191) NULL,
  ADD COLUMN `city` VARCHAR(191) NULL,
  ADD COLUMN `state` VARCHAR(191) NULL,
  ADD COLUMN `pincode` VARCHAR(191) NULL,
  ADD COLUMN `board` VARCHAR(191) NULL,
  ADD COLUMN `slug` VARCHAR(191) NULL,
  ADD COLUMN `timezone` VARCHAR(191) NULL,
  ADD COLUMN `blockedReason` VARCHAR(191) NULL,
  ADD COLUMN `createdById` INTEGER NULL,
  ADD COLUMN `deletedAt` DATETIME(3) NULL;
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
ALTER TABLE `SchoolSubscription` ADD COLUMN `priceAtPurchase` DECIMAL(12, 2) NULL,
  ADD COLUMN `currency` VARCHAR(191) NULL;
ALTER TABLE `SchoolRequest` ADD COLUMN `source` VARCHAR(191) NULL,
  ADD COLUMN `notes` VARCHAR(191) NULL,
  ADD COLUMN `schoolId` INTEGER NULL,
  ADD COLUMN `reviewedById` INTEGER NULL,
  ADD COLUMN `reviewedAt` DATETIME(3) NULL,
  ADD COLUMN `rejectionReason` VARCHAR(191) NULL;
ALTER TABLE `transaction` ADD COLUMN `subscriptionId` INTEGER NULL,
  ADD COLUMN `currency` VARCHAR(191) NULL,
  ADD COLUMN `gatewayPaymentId` VARCHAR(191) NULL,
  ADD COLUMN `rawPayload` JSON NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NULL;
ALTER TABLE `Plan` ADD COLUMN `code` VARCHAR(30) NULL,
  ADD COLUMN `description` VARCHAR(1000) NULL,
  ADD COLUMN `currency` CHAR(3) NULL,
  ADD COLUMN `billingCycle` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'LIFETIME') NULL,
  ADD COLUMN `trialDays` INTEGER NULL DEFAULT 0,
  ADD COLUMN `studentLimit` INTEGER NULL,
  ADD COLUMN `teacherLimit` INTEGER NULL,
  ADD COLUMN `adminLimit` INTEGER NULL,
  ADD COLUMN `classLimit` INTEGER NULL,
  ADD COLUMN `storageLimit` DECIMAL(12, 2) NULL,
  ADD COLUMN `isActive` BOOLEAN NULL,
  ADD COLUMN `sortOrder` INTEGER NULL DEFAULT 0;
ALTER TABLE `Admission` ADD COLUMN `updatedAt` DATETIME(3) NULL;
ALTER TABLE `StudentParent` ADD COLUMN `schoolId` INTEGER NULL;
ALTER TABLE `Teacher` ADD COLUMN `designationId` INTEGER NULL,
  ADD COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NULL,
  ADD COLUMN `leavingDate` DATETIME(3) NULL,
  ADD COLUMN `leavingReason` VARCHAR(191) NULL,
  ADD COLUMN `deletedAt` DATETIME(3) NULL;
ALTER TABLE `Designation` ADD COLUMN `schoolId` INTEGER NULL,
  ADD COLUMN `description` VARCHAR(191) NULL,
  ADD COLUMN `createdAt` DATETIME(3) NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NULL;
ALTER TABLE `Staff` ADD COLUMN `employeeCode` VARCHAR(191) NULL,
  ADD COLUMN `joiningDate` DATETIME(3) NULL,
  ADD COLUMN `gender` VARCHAR(191) NULL,
  ADD COLUMN `qualification` VARCHAR(191) NULL,
  ADD COLUMN `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NULL,
  ADD COLUMN `leavingDate` DATETIME(3) NULL,
  ADD COLUMN `leavingReason` VARCHAR(191) NULL,
  ADD COLUMN `deletedAt` DATETIME(3) NULL,
  ADD COLUMN `createdAt` DATETIME(3) NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NULL;
ALTER TABLE `Payroll` ADD COLUMN `schoolId` INTEGER NULL,
  ADD COLUMN `teacherId` INTEGER NULL,
  ADD COLUMN `allowances` DECIMAL(10, 2) NULL,
  ADD COLUMN `deductions` DECIMAL(10, 2) NULL,
  ADD COLUMN `netSalary` DECIMAL(10, 2) NULL,
  ADD COLUMN periodMonth INT NULL,
  ADD COLUMN `year` INTEGER NULL,
  ADD COLUMN `status` ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NULL,
  ADD COLUMN `paidAt` DATETIME(3) NULL,
  ADD COLUMN `paymentMode` VARCHAR(191) NULL,
  ADD COLUMN `paymentReference` VARCHAR(191) NULL,
  ADD COLUMN `createdAt` DATETIME(3) NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NULL;
CREATE TABLE `review_School` (id INT PRIMARY KEY, `code` VARCHAR(191) NULL, `timezone` VARCHAR(191) NULL) ENGINE=InnoDB;
CREATE TABLE `review_Plan` (id INT PRIMARY KEY, `currency` CHAR(3) NULL, `isActive` BOOLEAN NULL) ENGINE=InnoDB;
CREATE TABLE `review_Role` (id INT PRIMARY KEY, `isSystem` BOOLEAN NULL) ENGINE=InnoDB;
CREATE TABLE `review_Teacher` (id INT PRIMARY KEY, `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NULL) ENGINE=InnoDB;
CREATE TABLE `review_Staff` (id INT PRIMARY KEY, `employeeCode` VARCHAR(191) NULL, `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NULL, `createdAt` DATETIME(3) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
CREATE TABLE `review_Designation` (id INT PRIMARY KEY, `schoolId` INTEGER NULL, `createdAt` DATETIME(3) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
CREATE TABLE `review_Payroll` (id INT PRIMARY KEY, `periodMonth` INT NULL, `year` INTEGER NULL, `allowances` DECIMAL(10, 2) NULL, `deductions` DECIMAL(10, 2) NULL, `status` ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NULL, `netSalary` DECIMAL(10, 2) NULL, `paidAt` DATETIME(3) NULL, `paymentMode` VARCHAR(191) NULL, `paymentReference` VARCHAR(191) NULL, `createdAt` DATETIME(3) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
CREATE TABLE `review_SchoolSubscription` (id INT PRIMARY KEY, `priceAtPurchase` DECIMAL(12, 2) NULL, `currency` VARCHAR(191) NULL) ENGINE=InnoDB;
CREATE TABLE `review_transaction` (id INT PRIMARY KEY, `currency` VARCHAR(191) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
CREATE TABLE `review_Admission` (id INT PRIMARY KEY, `admissionDate` DATETIME(3) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
CREATE TABLE `review_PaymentReceipt` (id INT PRIMARY KEY, `paymentId` INTEGER NULL, `issuedAt` DATETIME(3) NULL, `updatedAt` DATETIME(3) NULL) ENGINE=InnoDB;
