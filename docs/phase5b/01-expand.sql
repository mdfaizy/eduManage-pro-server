-- AlterTable
ALTER TABLE `Class` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `displayOrder` INTEGER NULL;

-- AlterTable
ALTER TABLE `Section` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `displayOrder` INTEGER NULL;

-- AlterTable
ALTER TABLE `SchoolTiming` ADD COLUMN `closingTime` CHAR(5) NULL,
    ADD COLUMN `openingTime` CHAR(5) NULL,
    ADD COLUMN `timezone` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `AcademicYear` ADD COLUMN `activatedAt` DATETIME(3) NULL,
    ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `changedById` INTEGER NULL,
    ADD COLUMN `closedAt` DATETIME(3) NULL,
    ADD COLUMN `lifecycle` ENUM('DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED') NULL,
    ADD COLUMN `timetableState` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NULL;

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

-- CreateIndex
CREATE INDEX `Class_schoolId_displayOrder_id_idx` ON `Class`(`schoolId`, `displayOrder`, `id`);

-- CreateIndex
CREATE INDEX `Section_schoolId_displayOrder_id_idx` ON `Section`(`schoolId`, `displayOrder`, `id`);

-- CreateIndex
CREATE UNIQUE INDEX `Syllabus_id_schoolId_key` ON `Syllabus`(`id`, `schoolId`);

-- CreateIndex
CREATE UNIQUE INDEX `SchoolTiming_schoolId_academicYearId_type_key` ON `SchoolTiming`(`schoolId`, `academicYearId`, `type`);

-- CreateIndex
CREATE INDEX `AcademicYear_schoolId_lifecycle_idx` ON `AcademicYear`(`schoolId`, `lifecycle`);

-- CreateIndex
CREATE UNIQUE INDEX `StudentAcademicRecord_id_schoolId_academicYearId_key` ON `StudentAcademicRecord`(`id`, `schoolId`, `academicYearId`);

-- AddForeignKey
ALTER TABLE `AcademicYear` ADD CONSTRAINT `AcademicYear_changedById_schoolId_fkey` FOREIGN KEY (`changedById`, `schoolId`) REFERENCES `User`(`id`, `schoolId`) ON DELETE RESTRICT ON UPDATE RESTRICT;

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
