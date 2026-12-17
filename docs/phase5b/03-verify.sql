-- All result sets must be empty before commit. These are record IDs for reconciliation.
SELECT 'year',schoolId,id FROM AcademicYear WHERE lifecycle IS NULL OR timetableState IS NULL OR (closedAt IS NOT NULL AND activatedAt>closedAt) OR archivedAt<closedAt;
SELECT 'timing',schoolId,id FROM SchoolTiming WHERE openingTime IS NULL OR closingTime IS NULL OR timezone IS NULL;
SELECT 'period',p.schoolId,p.id FROM Period p LEFT JOIN SchoolTiming s ON s.schoolId=p.schoolId AND s.academicYearId=p.academicYearId AND s.type=p.timingType WHERE s.id IS NULL OR p.startTime<s.openingTime OR p.endTime>s.closingTime;
SELECT 'class archive',schoolId,id FROM Class WHERE isDeleted AND archivedAt IS NULL;
SELECT 'section archive',s.schoolId,s.id FROM Section s WHERE s.archivedAt IS NULL AND (NOT s.isActive OR EXISTS(SELECT 1 FROM AuditLog e WHERE e.schoolId=s.schoolId AND e.entity='Section' AND e.entityId=s.id AND e.action='academic.archive'));
SELECT 'unmatched actor',a.schoolId,a.id FROM AuditLog a LEFT JOIN User u ON u.id=a.userId AND u.schoolId=a.schoolId WHERE a.action LIKE 'academic.%' AND u.id IS NULL;
SELECT 'syllabus needs approved year and version',s.schoolId,s.id FROM Syllabus s WHERE NOT EXISTS(SELECT 1 FROM SyllabusEdition e WHERE e.schoolId=s.schoolId AND e.syllabusId=s.id);
SELECT 'annual offering',t.schoolId,t.id FROM TeacherSubject t LEFT JOIN SubjectOffering o ON o.schoolId=t.schoolId AND o.academicYearId=t.academicYearId AND o.classId=t.classId AND o.subjectId=t.subjectId WHERE o.id IS NULL;
SELECT 'historic assignment chain',schoolId,entity,entityId FROM AuditLog WHERE entity IN ('ClassTeacher','TeacherSubject') AND action IN ('academic.replace','academic.remove') GROUP BY schoolId,entity,entityId;
SELECT 'ClassTeacher',s.schoolId,s.id FROM ClassTeacher s LEFT JOIN AssignmentInterval h ON h.schoolId=s.schoolId AND h.slotId=s.id AND h.teacherId=s.teacherId AND h.endedAt IS NULL AND h.subjectId IS NULL WHERE h.id IS NULL;
SELECT 'TeacherSubject',s.schoolId,s.id FROM TeacherSubject s LEFT JOIN AssignmentInterval h ON h.schoolId=s.schoolId AND h.slotId=s.id AND h.teacherId=s.teacherId AND h.endedAt IS NULL AND h.subjectId =s.subjectId WHERE h.id IS NULL;
