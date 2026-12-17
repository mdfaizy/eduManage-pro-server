-- Review ONLY. Requires approved Phase Two and 5B baseline and a separate deployment decision.
ALTER TABLE Designation ADD COLUMN isActive BOOLEAN NULL;
ALTER TABLE StudentParent ADD COLUMN relationship VARCHAR(80) NULL;
ALTER TABLE Admission ADD COLUMN applicationRef VARCHAR(120) NULL, ADD UNIQUE INDEX ux_application_ref(schoolId,applicationRef), ADD UNIQUE INDEX ux_application_tenant(id,schoolId);
ALTER TABLE StudentAcademicRecord ADD COLUMN closedAt DATETIME(3) NULL, ADD COLUMN closureReason VARCHAR(191) NULL, ADD UNIQUE INDEX ux_enrollment_tenant(id,schoolId);
CREATE TABLE EmploymentPeriod (
 id INT PRIMARY KEY AUTO_INCREMENT, schoolId INT NOT NULL, actorId INT NOT NULL,
 teacherId INT NULL, staffId INT NULL, state VARCHAR(32) NOT NULL, reason VARCHAR(191) NULL, startedAt DATETIME(3) NOT NULL, endedAt DATETIME(3) NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY (actorId,schoolId) REFERENCES User(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (teacherId,schoolId) REFERENCES Teacher(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (staffId,schoolId) REFERENCES Staff(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 CHECK ((teacherId IS NULL) <> (staffId IS NULL)), CHECK (endedAt IS NULL OR endedAt >= startedAt)
) ENGINE=InnoDB;

CREATE TABLE AdmissionDecision (
 id INT PRIMARY KEY AUTO_INCREMENT, schoolId INT NOT NULL, actorId INT NOT NULL,
 admissionId INT NOT NULL, decision VARCHAR(40) NOT NULL, reason VARCHAR(191) NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY (actorId,schoolId) REFERENCES User(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (admissionId,schoolId) REFERENCES Admission(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE EnrollmentPlacement (
 id INT PRIMARY KEY AUTO_INCREMENT, schoolId INT NOT NULL, actorId INT NOT NULL,
 recordId INT NOT NULL, classId INT NOT NULL, sectionId INT NULL, rollNumber INT NOT NULL, startedAt DATETIME(3) NOT NULL, endedAt DATETIME(3) NULL, reason VARCHAR(191) NOT NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY (actorId,schoolId) REFERENCES User(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (recordId,schoolId) REFERENCES StudentAcademicRecord(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (classId,schoolId) REFERENCES Class(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY(sectionId,schoolId,classId) REFERENCES Section(id,schoolId,classId) ON DELETE RESTRICT ON UPDATE RESTRICT, CHECK(rollNumber>0 AND (endedAt IS NULL OR endedAt>=startedAt))
) ENGINE=InnoDB;

CREATE UNIQUE INDEX ux_open_placement ON EnrollmentPlacement((IF(endedAt IS NULL,recordId,NULL)));
CREATE TABLE PrivateDocument (
 id INT PRIMARY KEY AUTO_INCREMENT, schoolId INT NOT NULL, actorId INT NOT NULL,
 teacherId INT NULL, staffId INT NULL, studentId INT NULL, parentId INT NULL, admissionId INT NULL, storageKey VARCHAR(191) NOT NULL UNIQUE, contentType VARCHAR(100) NOT NULL, sizeBytes BIGINT NOT NULL, checksum CHAR(64) NOT NULL, scanState VARCHAR(24) NOT NULL, retainUntil DATETIME(3) NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY (actorId,schoolId) REFERENCES User(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (teacherId,schoolId) REFERENCES Teacher(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (staffId,schoolId) REFERENCES Staff(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (studentId,schoolId) REFERENCES Student(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (parentId,schoolId) REFERENCES Parent(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (admissionId,schoolId) REFERENCES Admission(id,schoolId) ON DELETE RESTRICT ON UPDATE RESTRICT,
 CHECK (sizeBytes>0 AND (teacherId IS NOT NULL)+(staffId IS NOT NULL)+(studentId IS NOT NULL)+(parentId IS NOT NULL)+(admissionId IS NOT NULL)=1)
) ENGINE=InnoDB;

