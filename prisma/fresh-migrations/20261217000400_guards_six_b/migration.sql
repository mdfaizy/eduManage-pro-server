-- MySQL 8.0.45. Apply after verified reconciliation.
ALTER TABLE Designation ADD CONSTRAINT ck_designation_archive CHECK (archivedAt IS NULL OR NOT isActive);
ALTER TABLE EmploymentPeriod ADD CONSTRAINT ck_employment_owner CHECK ((teacherId IS NULL)<>(staffId IS NULL)),
 ADD CONSTRAINT ck_employment_dates CHECK (status IN ('ACTIVE','ON_LEAVE') AND (endedAt IS NULL OR endedAt>startedAt) AND (endedAt IS NULL)=(endStatus IS NULL));
CREATE UNIQUE INDEX ux_open_teacher ON EmploymentPeriod ((IF(endedAt IS NULL,teacherId,NULL)));
CREATE UNIQUE INDEX ux_open_staff ON EmploymentPeriod ((IF(endedAt IS NULL,staffId,NULL)));
ALTER TABLE StudentParent ADD CONSTRAINT ck_link_access CHECK (isActive OR (NOT authorized AND NOT isPrimary AND NOT isEmergency));
CREATE UNIQUE INDEX ux_primary_guardian ON StudentParent ((IF(isActive AND isPrimary,studentId,NULL)));
ALTER TABLE StudentAcademicRecord ADD CONSTRAINT ck_closed_enrollment CHECK (closedAt IS NULL OR NOT isCurrent);
ALTER TABLE EnrollmentPlacement ADD CONSTRAINT ck_placement_dates CHECK (rollNumber>0 AND (endedAt IS NULL OR endedAt>startedAt));
CREATE UNIQUE INDEX ux_current_placement ON EnrollmentPlacement ((IF(endedAt IS NULL,recordId,NULL)));
CREATE UNIQUE INDEX ux_live_placement_roll ON EnrollmentPlacement(schoolId,academicYearId,classId,(IFNULL(sectionId,0)),rollNumber,(IF(endedAt IS NULL,1,NULL)));
ALTER TABLE PrivateDocument ADD CONSTRAINT ck_document_owner CHECK (
 (teacherId IS NOT NULL)+(staffId IS NOT NULL)+(parentId IS NOT NULL)+(studentId IS NOT NULL)+(admissionId IS NOT NULL)=1),
 ADD CONSTRAINT ck_document_size CHECK (sizeBytes>0 AND actorId IS NOT NULL),
 ADD CONSTRAINT ck_document_review CHECK ((verifiedAt IS NULL)=(verifiedById IS NULL) AND (verified IS NULL)=(verifiedAt IS NULL));
