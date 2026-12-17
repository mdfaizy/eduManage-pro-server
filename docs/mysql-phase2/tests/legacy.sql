-- Test-only synthetic rows. Offline disposable server only.
INSERT INTO School(id,name,email,updatedAt) VALUES (1,'Legacy','legacy@example.invalid',NOW());
INSERT INTO User(id,schoolId,name,email,password,updatedAt) VALUES(1,1,'Legacy','staff@example.invalid',UUID(),NOW());
INSERT INTO Designation(id,name) VALUES(1,'Staff');
INSERT INTO Staff(id,userId,schoolId,designationId) VALUES(1,1,1,1);
INSERT INTO Payroll(id,staffId,salary,month) VALUES(1,1,100.25,'Feb 2026');
INSERT INTO Plan(id,name,price,duration,features,updatedAt) VALUES(1,'Original',250.25,30,JSON_OBJECT(),NOW());
INSERT INTO SchoolSubscription(id,schoolId,planId,startDate,endDate,status,updatedAt) VALUES(1,1,1,'2026-02-01','2026-03-01','EXPIRED',NOW());
INSERT INTO `transaction`(id,schoolId,amount,gateway,reference,status) VALUES(1,1,200.25,'Test','test','SUCCESS');
