-- Isolated rehearsal only. Requires clean synthetic database and a verified isolated server.
DELIMITER //
CREATE PROCEDURE phase2_fixture()
BEGIN
 DECLARE rejected INT DEFAULT 0;
 DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
 IF @@skip_networking <> 1 OR DATABASE() NOT LIKE 'trial%' OR EXISTS(SELECT 1 FROM School) THEN
 SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Requires empty, offline trial database';
 END IF;
 START TRANSACTION;
 INSERT INTO School(id,code,name,email,updatedAt) VALUES (1,'AAA','A','a@example.invalid',NOW()),(2,'BBB','B','b@example.invalid',NOW());
 INSERT INTO User(id,schoolId,name,email,mobile,password,updatedAt) VALUES (1,1,'A','a@example.invalid',NULL,UUID(),NOW()),(2,2,'B','a@example.invalid',NULL,UUID(),NOW()),(3,NULL,'G','g@example.invalid','+91 99999-00000',UUID(),NOW());
 INSERT INTO Role(id,name,schoolId,updatedAt) VALUES(1,'teacher',1,NOW()),(2,'teacher',2,NOW()),(3,'admin',NULL,NOW());
 INSERT INTO UserRole(userId,roleId) VALUES (1,1),(2,2),(3,3);
 INSERT INTO Teacher(id,userId,schoolId,teacherCode,updatedAt) VALUES (1,1,1,'T',NOW());
 INSERT INTO Payroll(schoolId,teacherId,salary,netSalary,month,year,updatedAt) VALUES (1,1,500,500,1,2026,NOW());
 INSERT INTO Plan(id,name,price,features,updatedAt) VALUES(1,'Trial',100,JSON_OBJECT(),NOW());
 INSERT INTO SchoolSubscription(schoolId,planId,startDate,endDate,priceAtPurchase,status,updatedAt) VALUES(1,1,'2026-01-01','2027-01-01',100,'ACTIVE',NOW());
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1062 SET rejected=rejected+1;
  INSERT INTO User(name,email,password,updatedAt) VALUES('G',' G@example.invalid',UUID(),NOW());
 END;
 IF rejected<>1 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 1'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1062 SET rejected=rejected+1;
  INSERT INTO User(name,mobile,password,updatedAt) VALUES('G','9999900000',UUID(),NOW());
 END;
 IF rejected<>2 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 2'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1062 SET rejected=rejected+1;
  INSERT INTO Role(name,updatedAt) VALUES('ADMIN',NOW());
 END;
 IF rejected<>3 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 3'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1644 SET rejected=rejected+1;
  INSERT INTO UserRole(userId,roleId) VALUES(1,2);
 END;
 IF rejected<>4 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 4'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1644 SET rejected=rejected+1;
  UPDATE UserRole SET roleId=3 WHERE userId=1;
 END;
 IF rejected<>5 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 5'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1644 SET rejected=rejected+1;
  UPDATE Role SET schoolId=NULL WHERE id=1;
 END;
 IF rejected<>6 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 6'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1452 SET rejected=rejected+1;
  INSERT INTO Teacher(userId,schoolId,teacherCode,updatedAt) VALUES (2,1,'T2',NOW());
 END;
 IF rejected<>7 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 7'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1452 SET rejected=rejected+1;
  INSERT INTO Payroll(schoolId,teacherId,salary,netSalary,month,year,updatedAt) VALUES (2,1,500,500,2,2026,NOW());
 END;
 IF rejected<>8 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 8'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 3819 SET rejected=rejected+1;
  INSERT INTO Payroll(schoolId,salary,netSalary,month,year,updatedAt) VALUES (1,500,500,2,2026,NOW());
 END;
 IF rejected<>9 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 9'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 3819 SET rejected=rejected+1;
  UPDATE Payroll SET netSalary=900;
 END;
 IF rejected<>10 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 10'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1062 SET rejected=rejected+1;
  INSERT INTO Payroll(schoolId,teacherId,salary,netSalary,month,year,updatedAt) VALUES (1,1,500,500,1,2026,NOW());
 END;
 IF rejected<>11 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 11'; END IF;
 BEGIN
  DECLARE CONTINUE HANDLER FOR 1062 SET rejected=rejected+1;
  INSERT INTO SchoolSubscription(schoolId,planId,startDate,endDate,priceAtPurchase,status,updatedAt) VALUES(1,1,'2026-02-01','2027-02-01',100,'TRIAL',NOW());
 END;
 IF rejected<>12 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Expected rejection 12'; END IF;
 ROLLBACK;
 SELECT rejected AS expected_rejections;
END//
DELIMITER ;
CALL phase2_fixture();

