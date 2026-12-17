-- Test-only synthetic rows. Offline disposable server only.
INSERT INTO review_School VALUES(1,'OLD','Asia/Kolkata');
INSERT INTO review_Plan VALUES(1,'INR',true);
INSERT INTO review_Staff VALUES(1,'S-01','ACTIVE',NOW(),NOW());
INSERT INTO review_Designation VALUES(1,NULL,NOW(),NOW());
INSERT INTO review_Payroll VALUES(1,2,2026,0,0,'PAID',100.25,NOW(),'CASH',NULL,NOW(),NOW());
INSERT INTO review_SchoolSubscription VALUES(1,200.25,'INR');
INSERT INTO review_transaction VALUES(1,'INR',NOW());
