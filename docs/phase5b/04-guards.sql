CREATE UNIQUE INDEX ux_current_session ON AcademicYear ((CASE WHEN isActive THEN schoolId END));
ALTER TABLE AcademicYear ADD CONSTRAINT ck_year_state CHECK (lifecycle IS NULL OR (
(startDate IS NOT NULL AND endDate IS NOT NULL) AND (isActive=0 OR lifecycle='ACTIVE') AND
(lifecycle<>'ACTIVE' OR activatedAt IS NOT NULL) AND (lifecycle<>'DRAFT' OR activatedAt IS NULL) AND
((lifecycle IN ('CLOSED','ARCHIVED'))=(closedAt IS NOT NULL)) AND ((lifecycle='ARCHIVED')=(archivedAt IS NOT NULL))
AND (closedAt IS NULL OR activatedAt IS NULL OR closedAt>=activatedAt) AND (archivedAt IS NULL OR archivedAt>=closedAt)));
ALTER TABLE Class ADD CONSTRAINT ck_class_order CHECK ((displayOrder IS NULL OR displayOrder>=0) AND (archivedAt IS NULL OR (isDeleted AND NOT isActive)));
ALTER TABLE Section ADD CONSTRAINT ck_section_order CHECK ((displayOrder IS NULL OR displayOrder>=0) AND (archivedAt IS NULL OR NOT isActive));
ALTER TABLE SchoolTiming ADD CONSTRAINT ck_time_window CHECK ((openingTime IS NULL AND closingTime IS NULL AND timezone IS NULL) OR
(openingTime IS NOT NULL AND closingTime IS NOT NULL AND timezone IS NOT NULL AND openingTime REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND closingTime REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND openingTime<closingTime));
ALTER TABLE Period ADD CONSTRAINT ck_period_range CHECK (periodNumber>0 AND startTime REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND endTime REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND startTime<endTime);
CREATE UNIQUE INDEX ux_subject_slot ON TeacherSubject(schoolId,academicYearId,classId,sectionId,subjectId);
CREATE UNIQUE INDEX ux_live_teacher ON AssignmentInterval(schoolId,academicYearId,classId,sectionId,(IFNULL(subjectId,0)),(IF(endedAt IS NULL,1,NULL)));
ALTER TABLE AssignmentInterval ADD CONSTRAINT ck_interval CHECK (endedAt IS NULL OR endedAt>=startedAt);
CREATE UNIQUE INDEX ux_live_edition ON SyllabusEdition(schoolId,academicYearId,syllabusId,(IF(status='ARCHIVED',NULL,1)));
ALTER TABLE SyllabusEdition ADD CONSTRAINT ck_edition CHECK (version>0 AND (publishedAt IS NULL)=(publishedById IS NULL) AND (status='ARCHIVED')=(archivedAt IS NOT NULL) AND (status<>'PUBLISHED' OR publishedAt IS NOT NULL) AND (status<>'DRAFT' OR publishedAt IS NULL));
ALTER TABLE SyllabusProgress ADD CONSTRAINT ck_progress CHECK (percent BETWEEN 0 AND 100);
CREATE UNIQUE INDEX ux_live_schedule ON TimetableVersion(schoolId,academicYearId,(IF(archivedAt IS NULL,1,NULL)));
ALTER TABLE TimetableVersion ADD CONSTRAINT ck_revision CHECK (version>0 AND JSON_TYPE(snapshot)='ARRAY' AND JSON_LENGTH(snapshot)>0 AND (archivedAt IS NULL OR archivedAt>=publishedAt));
