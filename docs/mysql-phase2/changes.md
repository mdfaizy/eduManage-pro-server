# Changes against the inspected database

Column | Previous and target definitions | Gate
---|---|---
ClassTeacher.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
ClassTeacher.academicYearId | absent → INTEGER NULL | Expand
TeacherSubject.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
TeacherSubject.academicYearId | absent → INTEGER NULL | Expand
SchoolTiming.academicYearId | absent → INTEGER NULL | Expand
StudentAttendanceSession.academicYearId | absent → INTEGER NULL | Expand
StudentAttendanceSession.updatedById | absent → INTEGER NULL | Expand
StudentAttendanceSession.isLocked | absent → BOOLEAN NOT NULL DEFAULT false | Expand and verify required values
StudentAttendanceRecord.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
SchoolHoliday | New empty table | Create with target keys, attach foreign keys last
AttendancePolicy | New empty table | Create with target keys, attach foreign keys last
User.mobile | absent → VARCHAR(191) NULL | Expand
User.email | varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL → VARCHAR(191) NULL | Verify conversion
User.mustChangePassword | absent → BOOLEAN NOT NULL DEFAULT false | Expand and verify required values
User.failedLoginAttempts | absent → INTEGER NOT NULL DEFAULT 0 | Expand and verify required values
User.lockedUntil | absent → DATETIME(3) NULL | Expand
User.lastLoginAt | absent → DATETIME(3) NULL | Expand
User.createdById | absent → INTEGER NULL | Expand
Role.description | absent → VARCHAR(191) NULL | Expand
Role.isSystem | absent → BOOLEAN NOT NULL DEFAULT false | Expand and verify required values
ExamSubject.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
ExamMark.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
FeeHead.frequency | enum('ONE_TIME','MONTHLY','YEARLY') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MONTHLY' → ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'ONE_TIME') NOT NULL DEFAULT 'MONTHLY' | Verify conversion and verify required values
FeeStructure.monthlyFee | double NOT NULL DEFAULT '0' → DECIMAL(12, 2) NOT NULL DEFAULT 0 | Verify conversion and verify required values
FeeStructure.yearlyFee | double NOT NULL DEFAULT '0' → DECIMAL(12, 2) NOT NULL DEFAULT 0 | Verify conversion and verify required values
FeeStructure.oneTimeFee | double NOT NULL DEFAULT '0' → DECIMAL(12, 2) NOT NULL DEFAULT 0 | Verify conversion and verify required values
FeeStructureItem.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
StudentFeeItem.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
Report | New empty table | Create with target keys, attach foreign keys last
Scholarship.amount | double NOT NULL → DECIMAL(12, 2) NOT NULL | Verify conversion and verify required values
TransportRoute.amount | double NOT NULL → DECIMAL(12, 2) NOT NULL | Verify conversion and verify required values
BookPackage.amount | double NOT NULL → DECIMAL(12, 2) NOT NULL | Verify conversion and verify required values
FeeRefund | New empty table | Create with target keys, attach foreign keys last
Payment.paymentMethod | varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL → ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL | Verify conversion and verify required values
Payment.status | varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SUCCESS' → ENUM('SUCCESS', 'FAILED', 'PENDING', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'SUCCESS' | Verify conversion and verify required values
Payment.updatedAt | datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) → DATETIME(3) NOT NULL | Verify conversion and verify required values
PaymentReceipt.paymentId | int DEFAULT NULL → INTEGER NOT NULL | Verify conversion and verify required values
PaymentReceipt.issuedAt | datetime(3) DEFAULT NULL → DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) | Verify conversion and verify required values
PaymentReceipt.updatedAt | datetime(3) DEFAULT NULL → DATETIME(3) NOT NULL | Verify conversion and verify required values
Refund.refundMethod | varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL → ENUM('CASH', 'ONLINE', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER') NOT NULL | Verify conversion and verify required values
Refund.status | varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING' → ENUM('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING' | Verify conversion and verify required values
Refund.updatedAt | datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) → DATETIME(3) NOT NULL | Verify conversion and verify required values
AuditLog.userId | int NOT NULL → INTEGER NULL | Verify conversion
School.code | absent → VARCHAR(191) NOT NULL | Expand and verify required values
School.city | absent → VARCHAR(191) NULL | Expand
School.state | absent → VARCHAR(191) NULL | Expand
School.pincode | absent → VARCHAR(191) NULL | Expand
School.board | absent → VARCHAR(191) NULL | Expand
School.slug | absent → VARCHAR(191) NULL | Expand
School.timezone | absent → VARCHAR(191) NOT NULL DEFAULT 'Asia/Kolkata' | Expand and verify required values
School.blockedReason | absent → VARCHAR(191) NULL | Expand
School.createdById | absent → INTEGER NULL | Expand
School.deletedAt | absent → DATETIME(3) NULL | Expand
SubscriptionChange | New empty table | Create with target keys, attach foreign keys last
SchoolSubscription.priceAtPurchase | absent → DECIMAL(12, 2) NOT NULL | Expand and verify required values
SchoolSubscription.currency | absent → VARCHAR(191) NOT NULL DEFAULT 'INR' | Expand and verify required values
SchoolSubscription.status | enum('ACTIVE','EXPIRED','CANCELLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL → ENUM('TRIAL', 'PENDING_PAYMENT', 'ACTIVE', 'EXPIRED', 'CANCELLED') NOT NULL | Verify conversion and verify required values
SchoolRequest.source | absent → VARCHAR(191) NULL | Expand
SchoolRequest.notes | absent → VARCHAR(191) NULL | Expand
SchoolRequest.schoolId | absent → INTEGER NULL | Expand
SchoolRequest.reviewedById | absent → INTEGER NULL | Expand
SchoolRequest.reviewedAt | absent → DATETIME(3) NULL | Expand
SchoolRequest.rejectionReason | absent → VARCHAR(191) NULL | Expand
transaction.subscriptionId | absent → INTEGER NULL | Expand
transaction.amount | double NOT NULL → DECIMAL(12, 2) NOT NULL | Verify conversion and verify required values
transaction.currency | absent → VARCHAR(191) NOT NULL DEFAULT 'INR' | Expand and verify required values
transaction.gatewayPaymentId | absent → VARCHAR(191) NULL | Expand
transaction.status | enum('SUCCESS','FAILED','PENDING') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL → ENUM('SUCCESS', 'FAILED', 'PENDING', 'REFUNDED') NOT NULL DEFAULT 'PENDING' | Verify conversion and verify required values
transaction.rawPayload | absent → JSON NULL | Expand
transaction.updatedAt | absent → DATETIME(3) NOT NULL | Expand and verify required values
Plan.price | double NOT NULL → DECIMAL(12, 2) NOT NULL | Verify conversion and verify required values
Plan.duration | int NOT NULL → INTEGER NULL | Verify conversion
Plan.code | absent → VARCHAR(30) NULL | Expand
Plan.description | absent → VARCHAR(1000) NULL | Expand
Plan.currency | absent → CHAR(3) NOT NULL DEFAULT 'INR' | Expand and verify required values
Plan.billingCycle | absent → ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'LIFETIME') NULL | Expand
Plan.trialDays | absent → INTEGER NOT NULL DEFAULT 0 | Expand and verify required values
Plan.studentLimit | absent → INTEGER NULL | Expand
Plan.teacherLimit | absent → INTEGER NULL | Expand
Plan.adminLimit | absent → INTEGER NULL | Expand
Plan.classLimit | absent → INTEGER NULL | Expand
Plan.storageLimit | absent → DECIMAL(12, 2) NULL | Expand
Plan.isActive | absent → BOOLEAN NOT NULL DEFAULT true | Expand and verify required values
Plan.sortOrder | absent → INTEGER NOT NULL DEFAULT 0 | Expand and verify required values
Admission.previousPercentage | double DEFAULT NULL → DECIMAL(5, 2) NULL | Verify conversion
Admission.admissionDate | datetime(3) DEFAULT CURRENT_TIMESTAMP(3) → DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) | Verify conversion and verify required values
Admission.updatedAt | absent → DATETIME(3) NOT NULL | Expand and verify required values
StudentParent.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
Teacher.designationId | absent → INTEGER NULL | Expand
Teacher.status | absent → ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE' | Expand and verify required values
Teacher.leavingDate | absent → DATETIME(3) NULL | Expand
Teacher.leavingReason | absent → VARCHAR(191) NULL | Expand
Teacher.deletedAt | absent → DATETIME(3) NULL | Expand
Designation.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
Designation.description | absent → VARCHAR(191) NULL | Expand
Designation.createdAt | absent → DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) | Expand and verify required values
Designation.updatedAt | absent → DATETIME(3) NOT NULL | Expand and verify required values
Staff.employeeCode | absent → VARCHAR(191) NOT NULL | Expand and verify required values
Staff.joiningDate | absent → DATETIME(3) NULL | Expand
Staff.gender | absent → VARCHAR(191) NULL | Expand
Staff.qualification | absent → VARCHAR(191) NULL | Expand
Staff.status | absent → ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE' | Expand and verify required values
Staff.leavingDate | absent → DATETIME(3) NULL | Expand
Staff.leavingReason | absent → VARCHAR(191) NULL | Expand
Staff.deletedAt | absent → DATETIME(3) NULL | Expand
Staff.createdAt | absent → DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) | Expand and verify required values
Staff.updatedAt | absent → DATETIME(3) NOT NULL | Expand and verify required values
Payroll.schoolId | absent → INTEGER NOT NULL | Expand and verify required values
Payroll.staffId | int NOT NULL → INTEGER NULL | Verify conversion
Payroll.teacherId | absent → INTEGER NULL | Expand
Payroll.salary | double NOT NULL → DECIMAL(10, 2) NOT NULL | Verify conversion and verify required values
Payroll.allowances | absent → DECIMAL(10, 2) NOT NULL DEFAULT 0 | Expand and verify required values
Payroll.deductions | absent → DECIMAL(10, 2) NOT NULL DEFAULT 0 | Expand and verify required values
Payroll.netSalary | absent → DECIMAL(10, 2) NOT NULL | Expand and verify required values
Payroll.month | VARCHAR → INT | Preserve legacyMonth, map periodMonth and year from approved payroll evidence
Payroll.year | absent → INTEGER NOT NULL | Expand and verify required values
Payroll.status | absent → ENUM('PENDING', 'APPROVED', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING' | Expand and verify required values
Payroll.paidAt | absent → DATETIME(3) NULL | Expand
Payroll.paymentMode | absent → VARCHAR(191) NULL | Expand
Payroll.paymentReference | absent → VARCHAR(191) NULL | Expand
Payroll.createdAt | absent → DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) | Expand and verify required values
Payroll.updatedAt | absent → DATETIME(3) NOT NULL | Expand and verify required values
