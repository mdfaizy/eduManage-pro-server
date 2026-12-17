-- AlterTable
ALTER TABLE `User` ADD COLUMN `suspendedAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `StudentAcademicRecord` ADD COLUMN `closedAt` DATETIME(3) NULL,
    ADD COLUMN `closureReason` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Admission` ADD COLUMN `applicationRef` VARCHAR(120) NULL,
    ADD COLUMN `documentsVerified` BOOLEAN NULL,
    MODIFY `status` ENUM('PENDING', 'APPROVED', 'ACTIVE', 'CANCELLED', 'TRANSFERRED', 'COMPLETED', 'DRAFT', 'UNDER_REVIEW', 'WAITLISTED', 'REJECTED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `StudentParent` ADD COLUMN `authorized` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isEmergency` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `relationship` VARCHAR(80) NULL;

-- AlterTable
ALTER TABLE `Teacher` ADD COLUMN `employmentType` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Designation` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE `Staff` ADD COLUMN `employmentType` VARCHAR(191) NULL;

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

-- CreateIndex
CREATE UNIQUE INDEX `Admission_schoolId_applicationRef_key` ON `Admission`(`schoolId`, `applicationRef`);

-- CreateIndex
CREATE UNIQUE INDEX `Admission_id_schoolId_key` ON `Admission`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentParent_studentId_parentId_schoolId_key` ON `StudentParent`(`studentId`, `parentId`, `schoolId`);

-- CreateIndex
CREATE INDEX `Designation_schoolId_isActive_idx` ON `Designation`(`schoolId`, `isActive`);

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
