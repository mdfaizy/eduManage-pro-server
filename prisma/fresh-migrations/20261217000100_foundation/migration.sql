-- CreateTable
CREATE TABLE `Class` (
    `displayOrder` INTEGER NULL,
    `archivedAt` DATETIME(3) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `schoolId` INTEGER NOT NULL,
    `maxStudents` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Class_schoolId_displayOrder_id_idx`(`schoolId`, `displayOrder`, `id`),
    INDEX `Class_schoolId_idx`(`schoolId`),
    INDEX `Class_isActive_idx`(`isActive`),
    INDEX `Class_isDeleted_idx`(`isDeleted`),
    UNIQUE INDEX `Class_name_schoolId_key`(`name`, `schoolId`),
    UNIQUE INDEX `Class_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Section` (
    `displayOrder` INTEGER NULL,
    `archivedAt` DATETIME(3) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `classId` INTEGER NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `capacity` INTEGER NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Section_schoolId_displayOrder_id_idx`(`schoolId`, `displayOrder`, `id`),
    UNIQUE INDEX `Section_schoolId_name_classId_key`(`schoolId`, `name`, `classId`),
    UNIQUE INDEX `Section_id_schoolId_classId_key`(`id`, `schoolId`, `classId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Grade` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Grade_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Grade_name_schoolId_key`(`name`, `schoolId`),
    UNIQUE INDEX `Grade_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Subject` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `schoolId` INTEGER NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `maxMarks` INTEGER NULL,
    `passMarks` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Subject_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Subject_code_schoolId_key`(`code`, `schoolId`),
    UNIQUE INDEX `Subject_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Syllabus` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `subjectId` INTEGER NOT NULL,
    `gradeId` INTEGER NULL,
    `classId` INTEGER NULL,
    `schoolId` INTEGER NOT NULL,
    `description` VARCHAR(191) NULL,
    `type` ENUM('CORE', 'EXTRA', 'THEORY', 'PRACTICAL', 'BOTH') NOT NULL DEFAULT 'CORE',
    `chapters` JSON NOT NULL,
    `maxMarks` INTEGER NULL,
    `passMarks` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Syllabus_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Syllabus_id_schoolId_key`(`id`, `schoolId`),
    UNIQUE INDEX `Syllabus_subjectId_gradeId_classId_schoolId_key`(`subjectId`, `gradeId`, `classId`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ClassTeacher` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `teacherId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NULL,

    UNIQUE INDEX `ClassTeacher_classId_sectionId_academicYearId_key`(`classId`, `sectionId`, `academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Day` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `shortName` VARCHAR(191) NOT NULL,
    `order` INTEGER NOT NULL,
    `maxPeriods` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isHalfDay` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Day_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `Day_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TeacherSubject` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `teacherId` INTEGER NOT NULL,
    `subjectId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NULL,

    UNIQUE INDEX `TeacherSubject_teacherId_subjectId_classId_sectionId_academi_key`(`teacherId`, `subjectId`, `classId`, `sectionId`, `academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SchoolTiming` (
    `openingTime` CHAR(5) NULL,
    `closingTime` CHAR(5) NULL,
    `timezone` VARCHAR(191) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYear` VARCHAR(191) NOT NULL,
    `type` ENUM('REGULAR', 'WINTER', 'RAMADAN', 'EXAM') NOT NULL DEFAULT 'REGULAR',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `academicYearId` INTEGER NULL,

    UNIQUE INDEX `SchoolTiming_schoolId_academicYearId_type_key`(`schoolId`, `academicYearId`, `type`),
    UNIQUE INDEX `SchoolTiming_schoolId_academicYear_type_key`(`schoolId`, `academicYear`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Period` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `timingType` ENUM('REGULAR', 'WINTER', 'RAMADAN', 'EXAM') NOT NULL DEFAULT 'REGULAR',
    `dayId` INTEGER NOT NULL,
    `periodNumber` INTEGER NOT NULL,
    `startTime` VARCHAR(191) NOT NULL,
    `endTime` VARCHAR(191) NOT NULL,
    `isBreak` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Period_schoolId_academicYearId_idx`(`schoolId`, `academicYearId`),
    UNIQUE INDEX `Period_schoolId_academicYearId_dayId_periodNumber_timingType_key`(`schoolId`, `academicYearId`, `dayId`, `periodNumber`, `timingType`),
    UNIQUE INDEX `Period_id_schoolId_dayId_academicYearId_key`(`id`, `schoolId`, `dayId`, `academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AcademicYear` (
    `lifecycle` ENUM('DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED') NULL,
    `activatedAt` DATETIME(3) NULL,
    `closedAt` DATETIME(3) NULL,
    `archivedAt` DATETIME(3) NULL,
    `changedById` INTEGER NULL,
    `timetableState` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AcademicYear_schoolId_lifecycle_idx`(`schoolId`, `lifecycle`),
    UNIQUE INDEX `AcademicYear_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `AcademicYear_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Timetable` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NOT NULL,
    `subjectId` INTEGER NOT NULL,
    `teacherId` INTEGER NOT NULL,
    `dayId` INTEGER NOT NULL,
    `periodId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `startTime` VARCHAR(191) NOT NULL,
    `endTime` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Timetable_schoolId_academicYearId_idx`(`schoolId`, `academicYearId`),
    UNIQUE INDEX `Timetable_sectionId_dayId_periodId_academicYearId_key`(`sectionId`, `dayId`, `periodId`, `academicYearId`),
    UNIQUE INDEX `Timetable_teacherId_dayId_periodId_academicYearId_key`(`teacherId`, `dayId`, `periodId`, `academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
CREATE TABLE `StudentAttendanceSession` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NULL,
    `markedById` INTEGER NOT NULL,
    `updatedById` INTEGER NULL,
    `attendanceDate` DATE NOT NULL,
    `isLocked` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudentAttendanceSession_schoolId_attendanceDate_idx`(`schoolId`, `attendanceDate`),
    INDEX `StudentAttendanceSession_schoolId_academicYearId_attendanceD_idx`(`schoolId`, `academicYearId`, `attendanceDate`),
    INDEX `StudentAttendanceSession_classId_sectionId_attendanceDate_idx`(`classId`, `sectionId`, `attendanceDate`),
    UNIQUE INDEX `StudentAttendanceSession_schoolId_classId_sectionId_attendan_key`(`schoolId`, `classId`, `sectionId`, `attendanceDate`),
    UNIQUE INDEX `StudentAttendanceSession_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentAttendanceRecord` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sessionId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `status` ENUM('PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'LEAVE') NOT NULL,
    `remarks` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `schoolId` INTEGER NOT NULL,

    INDEX `StudentAttendanceRecord_studentId_idx`(`studentId`),
    INDEX `StudentAttendanceRecord_sessionId_status_idx`(`sessionId`, `status`),
    UNIQUE INDEX `StudentAttendanceRecord_sessionId_studentId_key`(`sessionId`, `studentId`),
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
CREATE TABLE `EmployeeAttendance` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `employeeId` INTEGER NOT NULL,
    `attendanceDate` DATE NOT NULL,
    `checkInTime` DATETIME(3) NULL,
    `checkOutTime` DATETIME(3) NULL,
    `status` ENUM('PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'LEAVE', 'HOLIDAY') NOT NULL,
    `remarks` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `EmployeeAttendance_schoolId_attendanceDate_idx`(`schoolId`, `attendanceDate`),
    INDEX `EmployeeAttendance_schoolId_employeeId_attendanceDate_idx`(`schoolId`, `employeeId`, `attendanceDate`),
    UNIQUE INDEX `EmployeeAttendance_employeeId_attendanceDate_key`(`employeeId`, `attendanceDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `User` (
    `suspendedAt` DATETIME(3) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `mobile` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `password` VARCHAR(191) NOT NULL,
    `mustChangePassword` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `emailVerified` BOOLEAN NOT NULL DEFAULT false,
    `failedLoginAttempts` INTEGER NOT NULL DEFAULT 0,
    `lockedUntil` DATETIME(3) NULL,
    `lastLoginAt` DATETIME(3) NULL,
    `createdById` INTEGER NULL,
    `schoolId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `User_schoolId_isActive_idx`(`schoolId`, `isActive`),
    INDEX `User_mobile_idx`(`mobile`),
    UNIQUE INDEX `User_schoolId_mobile_key`(`schoolId`, `mobile`),
    UNIQUE INDEX `User_schoolId_email_key`(`schoolId`, `email`),
    UNIQUE INDEX `User_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Role` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `schoolId` INTEGER NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `profileType` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Role_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Role_name_schoolId_key`(`name`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Permission` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Permission_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserRole` (
    `userId` INTEGER NOT NULL,
    `roleId` INTEGER NOT NULL,

    INDEX `UserRole_roleId_idx`(`roleId`),
    PRIMARY KEY (`userId`, `roleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserPermission` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `permissionId` INTEGER NOT NULL,
    `granted` BOOLEAN NOT NULL DEFAULT true,

    INDEX `UserPermission_permissionId_idx`(`permissionId`),
    UNIQUE INDEX `UserPermission_userId_permissionId_key`(`userId`, `permissionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RolePermission` (
    `roleId` INTEGER NOT NULL,
    `permissionId` INTEGER NOT NULL,

    INDEX `RolePermission_permissionId_idx`(`permissionId`),
    PRIMARY KEY (`roleId`, `permissionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Token` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `type` ENUM('ACCESS', 'REFRESH', 'RESET_PASSWORD', 'VERIFY_EMAIL', 'SET_PASSWORD') NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `isUsed` BOOLEAN NOT NULL DEFAULT false,
    `isRevoked` BOOLEAN NOT NULL DEFAULT false,
    `userAgent` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Token_tokenHash_key`(`tokenHash`),
    INDEX `Token_userId_type_idx`(`userId`, `type`),
    INDEX `Token_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Exam` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NULL,
    `name` VARCHAR(191) NOT NULL,
    `examType` ENUM('UNIT_TEST', 'MID_TERM', 'FINAL_EXAM', 'PRACTICAL') NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Exam_schoolId_academicYearId_classId_idx`(`schoolId`, `academicYearId`, `classId`),
    UNIQUE INDEX `Exam_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ExamSubject` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `examId` INTEGER NOT NULL,
    `subjectId` INTEGER NOT NULL,
    `examDate` DATETIME(3) NOT NULL,
    `totalMarks` DOUBLE NOT NULL,
    `passingMarks` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `schoolId` INTEGER NOT NULL,

    UNIQUE INDEX `ExamSubject_examId_subjectId_key`(`examId`, `subjectId`),
    UNIQUE INDEX `ExamSubject_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ExamMark` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `examSubjectId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `obtainedMarks` DOUBLE NOT NULL,
    `remarks` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `schoolId` INTEGER NOT NULL,

    UNIQUE INDEX `ExamMark_examSubjectId_studentId_key`(`examSubjectId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FeeHead` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isOptional` BOOLEAN NOT NULL DEFAULT false,
    `frequency` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL DEFAULT 'MONTHLY',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `FeeHead_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `FeeHead_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `FeeHead_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FeeStructure` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `monthlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `yearlyFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `oneTimeFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `dueDay` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `FeeStructure_schoolId_idx`(`schoolId`),
    INDEX `FeeStructure_classId_idx`(`classId`),
    INDEX `FeeStructure_academicYearId_idx`(`academicYearId`),
    UNIQUE INDEX `FeeStructure_schoolId_academicYearId_classId_key`(`schoolId`, `academicYearId`, `classId`),
    UNIQUE INDEX `FeeStructure_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FeeStructureItem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `feeStructureId` INTEGER NOT NULL,
    `feeHeadId` INTEGER NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `frequency` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `schoolId` INTEGER NOT NULL,

    INDEX `FeeStructureItem_feeStructureId_idx`(`feeStructureId`),
    INDEX `FeeStructureItem_feeHeadId_idx`(`feeHeadId`),
    UNIQUE INDEX `FeeStructureItem_feeStructureId_feeHeadId_key`(`feeStructureId`, `feeHeadId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentFee` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `invoiceNo` VARCHAR(191) NULL,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `feeStructureId` INTEGER NOT NULL,
    `month` INTEGER NULL,
    `year` INTEGER NULL,
    `totalAmount` DECIMAL(10, 2) NOT NULL,
    `paidAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `dueAmount` DECIMAL(10, 2) NOT NULL,
    `lateFee` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `discount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `isAdmissionFee` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('PAID', 'PARTIAL', 'PENDING', 'OVERDUE') NOT NULL DEFAULT 'PENDING',
    `dueDate` DATETIME(3) NOT NULL,
    `remarks` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `lateFeeWaived` DECIMAL(10, 2) NOT NULL DEFAULT 0,

    UNIQUE INDEX `StudentFee_invoiceNo_key`(`invoiceNo`),
    INDEX `StudentFee_studentId_idx`(`studentId`),
    INDEX `StudentFee_schoolId_idx`(`schoolId`),
    INDEX `StudentFee_status_idx`(`status`),
    INDEX `StudentFee_schoolId_status_dueDate_idx`(`schoolId`, `status`, `dueDate`),
    INDEX `StudentFee_schoolId_studentId_status_idx`(`schoolId`, `studentId`, `status`),
    UNIQUE INDEX `StudentFee_studentId_feeStructureId_month_year_key`(`studentId`, `feeStructureId`, `month`, `year`),
    UNIQUE INDEX `StudentFee_id_schoolId_studentId_key`(`id`, `schoolId`, `studentId`),
    UNIQUE INDEX `StudentFee_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentFeeItem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentFeeId` INTEGER NOT NULL,
    `feeHeadId` INTEGER NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `frequency` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `schoolId` INTEGER NOT NULL,

    INDEX `StudentFeeItem_studentFeeId_idx`(`studentFeeId`),
    INDEX `StudentFeeItem_feeHeadId_idx`(`feeHeadId`),
    UNIQUE INDEX `StudentFeeItem_studentFeeId_feeHeadId_key`(`studentFeeId`, `feeHeadId`),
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
CREATE TABLE `Scholarship` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('FIXED', 'PERCENTAGE') NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Scholarship_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Scholarship_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `Scholarship_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentScholarship` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `scholarshipId` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudentScholarship_schoolId_idx`(`schoolId`),
    INDEX `StudentScholarship_studentId_idx`(`studentId`),
    UNIQUE INDEX `StudentScholarship_studentId_scholarshipId_key`(`studentId`, `scholarshipId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentDiscount` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `feeHeadId` INTEGER NOT NULL,
    `type` ENUM('FIXED', 'PERCENTAGE') NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `applyType` ENUM('ONE_TIME', 'MONTHLY', 'YEARLY') NOT NULL,
    `appliedOn` DATETIME(3) NULL,
    `startMonth` INTEGER NULL,
    `endMonth` INTEGER NULL,
    `remarks` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudentDiscount_schoolId_idx`(`schoolId`),
    INDEX `StudentDiscount_studentId_idx`(`studentId`),
    INDEX `StudentDiscount_feeHeadId_idx`(`feeHeadId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TransportRoute` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `pickupPoint` VARCHAR(191) NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `TransportRoute_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `TransportRoute_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `TransportRoute_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookPackage` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `BookPackage_schoolId_idx`(`schoolId`),
    INDEX `BookPackage_classId_idx`(`classId`),
    UNIQUE INDEX `BookPackage_schoolId_classId_name_key`(`schoolId`, `classId`, `name`),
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
CREATE TABLE `LateFeeWaiver` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentFeeId` INTEGER NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `reason` VARCHAR(191) NOT NULL,
    `waivedBy` INTEGER NOT NULL,
    `waivedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LateFeeWaiver_schoolId_studentFeeId_idx`(`schoolId`, `studentFeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `studentFeeId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paymentMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
    `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'SUCCESS',
    `transactionId` VARCHAR(150) NULL,
    `referenceNo` VARCHAR(150) NULL,
    `paymentDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `remarks` TEXT NULL,
    `collectedBy` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Payment_schoolId_idx`(`schoolId`),
    INDEX `Payment_studentId_idx`(`studentId`),
    INDEX `Payment_studentFeeId_idx`(`studentFeeId`),
    INDEX `Payment_transactionId_idx`(`transactionId`),
    INDEX `Payment_paymentDate_idx`(`paymentDate`),
    INDEX `Payment_status_idx`(`status`),
    INDEX `Payment_schoolId_paymentDate_status_idx`(`schoolId`, `paymentDate`, `status`),
    UNIQUE INDEX `Payment_schoolId_transactionId_key`(`schoolId`, `transactionId`),
    UNIQUE INDEX `Payment_id_schoolId_key`(`id`, `schoolId`),
    UNIQUE INDEX `Payment_id_schoolId_studentId_studentFeeId_key`(`id`, `schoolId`, `studentId`, `studentFeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PaymentReceipt` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `paymentId` INTEGER NOT NULL,
    `receiptNo` VARCHAR(191) NOT NULL,
    `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `receivedById` INTEGER NULL,
    `status` ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PaymentReceipt_receiptNo_key`(`receiptNo`),
    INDEX `PaymentReceipt_schoolId_idx`(`schoolId`),
    INDEX `PaymentReceipt_paymentId_idx`(`paymentId`),
    INDEX `PaymentReceipt_receivedById_idx`(`receivedById`),
    INDEX `PaymentReceipt_issuedAt_idx`(`issuedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Refund` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `studentFeeId` INTEGER NOT NULL,
    `paymentId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `reason` TEXT NOT NULL,
    `refundMethod` ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `transactionId` VARCHAR(150) NULL,
    `refundedBy` INTEGER NULL,
    `refundDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Refund_schoolId_idx`(`schoolId`),
    INDEX `Refund_studentId_idx`(`studentId`),
    INDEX `Refund_studentFeeId_idx`(`studentFeeId`),
    INDEX `Refund_paymentId_idx`(`paymentId`),
    INDEX `Refund_status_idx`(`status`),
    INDEX `Refund_refundDate_idx`(`refundDate`),
    INDEX `Refund_schoolId_status_createdAt_idx`(`schoolId`, `status`, `createdAt`),
    UNIQUE INDEX `Refund_schoolId_transactionId_key`(`schoolId`, `transactionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NULL,
    `userId` INTEGER NULL,
    `action` VARCHAR(191) NOT NULL,
    `entity` VARCHAR(191) NOT NULL,
    `entityId` INTEGER NULL,
    `oldData` JSON NULL,
    `newData` JSON NULL,
    `description` TEXT NULL,
    `ipAddress` VARCHAR(45) NULL,
    `userAgent` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditLog_schoolId_idx`(`schoolId`),
    INDEX `AuditLog_userId_idx`(`userId`),
    INDEX `AuditLog_entity_entityId_idx`(`entity`, `entityId`),
    INDEX `AuditLog_action_idx`(`action`),
    INDEX `AuditLog_createdAt_idx`(`createdAt`),
    INDEX `AuditLog_schoolId_createdAt_idx`(`schoolId`, `createdAt`),
    INDEX `AuditLog_schoolId_entity_entityId_idx`(`schoolId`, `entity`, `entityId`),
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
CREATE TABLE `School` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `address` VARCHAR(500) NULL,
    `city` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `pincode` VARCHAR(191) NULL,
    `board` VARCHAR(191) NULL,
    `logo` TEXT NULL,
    `slug` VARCHAR(191) NULL,
    `timezone` VARCHAR(191) NOT NULL DEFAULT 'Asia/Kolkata',
    `status` ENUM('PENDING', 'ACTIVE', 'BLOCKED') NOT NULL DEFAULT 'PENDING',
    `blockedReason` VARCHAR(191) NULL,
    `createdById` INTEGER NULL,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `School_code_key`(`code`),
    UNIQUE INDEX `School_email_key`(`email`),
    UNIQUE INDEX `School_slug_key`(`slug`),
    INDEX `School_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SchoolSubscription` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `planId` INTEGER NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `priceAtPurchase` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `status` ENUM('TRIAL', 'PENDING_PAYMENT', 'ACTIVE', 'EXPIRED', 'CANCELLED') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `SchoolSubscription_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `SchoolSubscription_endDate_idx`(`endDate`),
    INDEX `SchoolSubscription_schoolId_status_endDate_idx`(`schoolId`, `status`, `endDate`),
    UNIQUE INDEX `SchoolSubscription_id_schoolId_planId_key`(`id`, `schoolId`, `planId`),
    UNIQUE INDEX `SchoolSubscription_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SchoolRequest` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `source` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `schoolId` INTEGER NULL,
    `reviewedById` INTEGER NULL,
    `reviewedAt` DATETIME(3) NULL,
    `rejectionReason` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `SchoolRequest_email_idx`(`email`),
    INDEX `SchoolRequest_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transaction` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `subscriptionId` INTEGER NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `gateway` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(191) NOT NULL,
    `gatewayPaymentId` VARCHAR(191) NULL,
    `status` ENUM('SUCCESS', 'FAILED', 'PENDING', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `rawPayload` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `transaction_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `transaction_subscriptionId_idx`(`subscriptionId`),
    UNIQUE INDEX `transaction_gateway_reference_key`(`gateway`, `reference`),
    UNIQUE INDEX `transaction_gateway_gatewayPaymentId_key`(`gateway`, `gatewayPaymentId`),
    UNIQUE INDEX `transaction_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Plan` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `price` DECIMAL(12, 2) NOT NULL,
    `duration` INTEGER NULL,
    `features` JSON NOT NULL,
    `code` VARCHAR(30) NULL,
    `description` VARCHAR(1000) NULL,
    `currency` CHAR(3) NOT NULL DEFAULT 'INR',
    `billingCycle` ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'LIFETIME') NULL,
    `trialDays` INTEGER NOT NULL DEFAULT 0,
    `studentLimit` INTEGER NULL,
    `teacherLimit` INTEGER NULL,
    `adminLimit` INTEGER NULL,
    `classLimit` INTEGER NULL,
    `storageLimit` DECIMAL(12, 2) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Plan_name_key`(`name`),
    UNIQUE INDEX `Plan_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Student` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `userId` INTEGER NULL,
    `name` VARCHAR(191) NOT NULL,
    `profilePhoto` VARCHAR(191) NULL,
    `studentCode` VARCHAR(191) NOT NULL,
    `dob` DATETIME(3) NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NULL,
    `address` VARCHAR(191) NULL,
    `phoneNumber` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `lateFee` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `lateFeeWaived` DECIMAL(10, 2) NOT NULL DEFAULT 0,

    UNIQUE INDEX `Student_userId_key`(`userId`),
    INDEX `Student_schoolId_idx`(`schoolId`),
    INDEX `Student_schoolId_isActive_idx`(`schoolId`, `isActive`),
    INDEX `Student_schoolId_name_idx`(`schoolId`, `name`),
    INDEX `Student_phoneNumber_idx`(`phoneNumber`),
    UNIQUE INDEX `Student_schoolId_studentCode_key`(`schoolId`, `studentCode`),
    UNIQUE INDEX `Student_id_schoolId_key`(`id`, `schoolId`),
    UNIQUE INDEX `Student_userId_schoolId_key`(`userId`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentAcademicRecord` (
    `closedAt` DATETIME(3) NULL,
    `closureReason` VARCHAR(191) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `academicYearId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NULL,
    `transportRouteId` INTEGER NULL,
    `rollNumber` INTEGER NOT NULL,
    `admissionNo` VARCHAR(191) NOT NULL,
    `isCurrent` BOOLEAN NOT NULL DEFAULT true,
    `status` ENUM('ACTIVE', 'PROMOTED', 'REVERTED', 'TRANSFERRED', 'COMPLETED', 'DROPPED') NOT NULL DEFAULT 'ACTIVE',
    `promotedFromId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudentAcademicRecord_schoolId_idx`(`schoolId`),
    INDEX `StudentAcademicRecord_studentId_idx`(`studentId`),
    INDEX `StudentAcademicRecord_academicYearId_classId_idx`(`academicYearId`, `classId`),
    INDEX `StudentAcademicRecord_sectionId_idx`(`sectionId`),
    INDEX `StudentAcademicRecord_transportRouteId_idx`(`transportRouteId`),
    INDEX `StudentAcademicRecord_isCurrent_idx`(`isCurrent`),
    INDEX `StudentAcademicRecord_schoolId_academicYearId_classId_sectio_idx`(`schoolId`, `academicYearId`, `classId`, `sectionId`),
    UNIQUE INDEX `StudentAcademicRecord_id_schoolId_academicYearId_key`(`id`, `schoolId`, `academicYearId`),
    UNIQUE INDEX `StudentAcademicRecord_studentId_academicYearId_key`(`studentId`, `academicYearId`),
    UNIQUE INDEX `StudentAcademicRecord_schoolId_admissionNo_key`(`schoolId`, `admissionNo`),
    UNIQUE INDEX `StudentAcademicRecord_academicYearId_classId_sectionId_rollN_key`(`academicYearId`, `classId`, `sectionId`, `rollNumber`),
    UNIQUE INDEX `StudentAcademicRecord_id_schoolId_studentId_key`(`id`, `schoolId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Admission` (
    `applicationRef` VARCHAR(120) NULL,
    `documentsVerified` BOOLEAN NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `studentId` INTEGER NULL,
    `studentName` VARCHAR(191) NOT NULL,
    `dob` DATETIME(3) NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NULL,
    `address` VARCHAR(191) NULL,
    `phoneNumber` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `classId` INTEGER NOT NULL,
    `sectionId` INTEGER NULL,
    `academicYearId` INTEGER NOT NULL,
    `previousSchool` VARCHAR(191) NULL,
    `previousClass` VARCHAR(191) NULL,
    `previousPercentage` DECIMAL(5, 2) NULL,
    `previousBoard` VARCHAR(191) NULL,
    `rollNumber` INTEGER NULL,
    `admissionNo` VARCHAR(191) NULL,
    `bloodGroup` VARCHAR(191) NULL,
    `nationality` VARCHAR(191) NULL,
    `religion` VARCHAR(191) NULL,
    `caste` VARCHAR(191) NULL,
    `aadharNumber` VARCHAR(191) NULL,
    `fatherName` VARCHAR(191) NULL,
    `fatherPhone` VARCHAR(191) NULL,
    `fatherEmail` VARCHAR(191) NULL,
    `fatherOccupation` VARCHAR(191) NULL,
    `motherName` VARCHAR(191) NULL,
    `motherPhone` VARCHAR(191) NULL,
    `motherEmail` VARCHAR(191) NULL,
    `motherOccupation` VARCHAR(191) NULL,
    `guardianName` VARCHAR(191) NULL,
    `guardianRelation` VARCHAR(191) NULL,
    `guardianPhone` VARCHAR(191) NULL,
    `admissionType` ENUM('NEW', 'TRANSFER', 'READMISSION') NOT NULL DEFAULT 'NEW',
    `status` ENUM('PENDING', 'APPROVED', 'ACTIVE', 'CANCELLED', 'TRANSFERRED', 'COMPLETED', 'DRAFT', 'UNDER_REVIEW', 'WAITLISTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `admissionDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `approvedAt` DATETIME(3) NULL,
    `medium` VARCHAR(191) NULL,
    `tcNumber` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `guardianEmail` VARCHAR(191) NULL,

    INDEX `Admission_schoolId_idx`(`schoolId`),
    INDEX `Admission_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `Admission_studentId_idx`(`studentId`),
    INDEX `Admission_academicYearId_classId_idx`(`academicYearId`, `classId`),
    INDEX `Admission_phoneNumber_idx`(`phoneNumber`),
    INDEX `Admission_schoolId_academicYearId_status_idx`(`schoolId`, `academicYearId`, `status`),
    UNIQUE INDEX `Admission_schoolId_applicationRef_key`(`schoolId`, `applicationRef`),
    UNIQUE INDEX `Admission_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Parent` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `fatherName` VARCHAR(191) NULL,
    `fatherPhone` VARCHAR(191) NULL,
    `fatherEmail` VARCHAR(191) NULL,
    `fatherOccupation` VARCHAR(191) NULL,
    `motherName` VARCHAR(191) NULL,
    `motherPhone` VARCHAR(191) NULL,
    `motherEmail` VARCHAR(191) NULL,
    `motherOccupation` VARCHAR(191) NULL,
    `guardianName` VARCHAR(191) NULL,
    `guardianRelation` VARCHAR(191) NULL,
    `guardianPhone` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Parent_userId_key`(`userId`),
    INDEX `Parent_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Parent_userId_schoolId_key`(`userId`, `schoolId`),
    UNIQUE INDEX `Parent_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentParent` (
    `relationship` VARCHAR(80) NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `isEmergency` BOOLEAN NOT NULL DEFAULT false,
    `authorized` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `studentId` INTEGER NOT NULL,
    `parentId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `schoolId` INTEGER NOT NULL,

    INDEX `StudentParent_parentId_idx`(`parentId`),
    UNIQUE INDEX `StudentParent_studentId_parentId_schoolId_key`(`studentId`, `parentId`, `schoolId`),
    PRIMARY KEY (`studentId`, `parentId`)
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

-- CreateTable
CREATE TABLE `Teacher` (
    `employmentType` VARCHAR(191) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `teacherCode` VARCHAR(191) NOT NULL,
    `gender` VARCHAR(191) NULL,
    `joiningDate` DATETIME(3) NULL,
    `qualification` VARCHAR(191) NULL,
    `designationId` INTEGER NULL,
    `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    `leavingDate` DATETIME(3) NULL,
    `leavingReason` VARCHAR(191) NULL,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `phone` VARCHAR(191) NULL,

    INDEX `Teacher_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `Teacher_designationId_idx`(`designationId`),
    UNIQUE INDEX `Teacher_userId_key`(`userId`),
    UNIQUE INDEX `Teacher_schoolId_teacherCode_key`(`schoolId`, `teacherCode`),
    UNIQUE INDEX `Teacher_id_schoolId_key`(`id`, `schoolId`),
    UNIQUE INDEX `Teacher_userId_schoolId_key`(`userId`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Designation` (
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `archivedAt` DATETIME(3) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Designation_schoolId_isActive_idx`(`schoolId`, `isActive`),
    INDEX `Designation_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `Designation_schoolId_name_key`(`schoolId`, `name`),
    UNIQUE INDEX `Designation_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Staff` (
    `employmentType` VARCHAR(191) NULL,
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `schoolId` INTEGER NOT NULL,
    `designationId` INTEGER NOT NULL,
    `employeeCode` VARCHAR(191) NOT NULL,
    `joiningDate` DATETIME(3) NULL,
    `gender` VARCHAR(191) NULL,
    `qualification` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    `leavingDate` DATETIME(3) NULL,
    `leavingReason` VARCHAR(191) NULL,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Staff_schoolId_designationId_idx`(`schoolId`, `designationId`),
    INDEX `Staff_schoolId_status_idx`(`schoolId`, `status`),
    UNIQUE INDEX `Staff_userId_key`(`userId`),
    UNIQUE INDEX `Staff_schoolId_employeeCode_key`(`schoolId`, `employeeCode`),
    UNIQUE INDEX `Staff_userId_schoolId_key`(`userId`, `schoolId`),
    UNIQUE INDEX `Staff_id_schoolId_key`(`id`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payroll` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schoolId` INTEGER NOT NULL,
    `staffId` INTEGER NULL,
    `teacherId` INTEGER NULL,
    `salary` DECIMAL(10, 2) NOT NULL,
    `allowances` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `deductions` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `netSalary` DECIMAL(10, 2) NOT NULL,
    `month` INTEGER NOT NULL,
    `year` INTEGER NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `paidAt` DATETIME(3) NULL,
    `paymentMode` VARCHAR(191) NULL,
    `paymentReference` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Payroll_schoolId_year_month_idx`(`schoolId`, `year`, `month`),
    INDEX `Payroll_schoolId_status_idx`(`schoolId`, `status`),
    UNIQUE INDEX `Payroll_staffId_month_year_key`(`staffId`, `month`, `year`),
    UNIQUE INDEX `Payroll_teacherId_month_year_key`(`teacherId`, `month`, `year`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
ALTER TABLE `Token` ADD CONSTRAINT `Token_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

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
ALTER TABLE `SchoolSubscription` ADD CONSTRAINT `SchoolSubscription_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `School`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `SchoolSubscription` ADD CONSTRAINT `SchoolSubscription_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `Plan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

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
