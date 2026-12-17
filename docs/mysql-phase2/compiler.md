# Client and application compatibility

First 250 characters per TypeScript diagnostic. Includes independent application issues.

```text
﻿src/app.ts(2,28): error TS7016: Could not find a declaration file for module 'cookie-parser'. 'node_modules/cookie-parser/index.js' implicitly has an 'any' type.
src/controllers/auth.controller.ts(2,29): error TS2306: File 'src/services/auth.service.ts' is not a module.
src/controllers/plan.controller.ts(5,16): error TS7006: Parameter 'req' implicitly has an 'any' type.
src/controllers/plan.controller.ts(5,21): error TS7006: Parameter 'res' implicitly has an 'any' type.
src/controllers/plan.controller.ts(14,14): error TS7006: Parameter 'req' implicitly has an 'any' type.
src/controllers/plan.controller.ts(14,19): error TS7006: Parameter 'res' implicitly has an 'any' type.
src/controllers/plan.controller.ts(23,23): error TS7006: Parameter 'req' implicitly has an 'any' type.
src/controllers/plan.controller.ts(23,28): error TS7006: Parameter 'res' implicitly has an 'any' type.
src/middlewares/permission.middleware.ts(2,11): error TS7006: Parameter 'req' implicitly has an 'any' type.
src/middlewares/permission.middleware.ts(2,16): error TS7006: Parameter 'res' implicitly has an 'any' type.
src/middlewares/permission.middleware.ts(2,21): error TS7006: Parameter 'next' implicitly has an 'any' type.
src/middlewares/subscription.middleware.ts(4,17): error TS7006: Parameter 'req' implicitly has an 'any' type.
src/middlewares/subscription.middleware.ts(4,22): error TS7006: Parameter 'res' implicitly has an 'any' type.
src/middlewares/subscription.middleware.ts(4,27): error TS7006: Parameter 'next' implicitly has an 'any' type.
src/middlewares/subscription.middleware.ts(22,10): error TS18047: 'subscription.plan.features' is possibly 'null'.
src/middlewares/subscription.middleware.ts(22,37): error TS2339: Property 'includes' does not exist on type 'string | number | boolean | JsonObject | JsonArray'.
src/models/admission/admission.repository.ts(2,10): error TS2305: Module '"@prisma/client"' has no exported member 'AdmissionStatus'.
src/models/admission/admission.repository.ts(37,5): error TS2322: Type '{ status?: string | undefined; academicYearId?: number | undefined; sectionId?: number | undefined; classId?: number | undefined; schoolId: number; }' is not assignable to type '
src/models/auditLog/auditLog.controller.ts(176,11): error TS2345: Argument of type 'string | string[]' is not assignable to parameter of type 'string'.
src/models/auditLog/auditLog.controller.ts(265,11): error TS2345: Argument of type 'string | string[]' is not assignable to parameter of type 'string'.
src/models/auth/auth.controller.ts(150,19): error TS2531: Object is possibly 'null'.
src/models/auth/auth.repository.ts(15,5): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/auth/auth.repository.ts(25,5): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/auth/auth.service.ts(25,5): error TS2322: Type '{ email: any; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/auth/auth.service.ts(118,7): error TS2345: Argument of type 'number | null' is not assignable to parameter of type 'number'.
src/models/auth/auth.service.ts(180,5): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/auth/auth.service.ts(216,13): error TS2551: Property 'school' does not exist on type '{ password: string; email: string | null; id: number; name: string; mobile: string | null; mustChangePassword: boolean; isActive: boolean; isDeleted: boo
src/models/auth/auth.service.ts(216,28): error TS2551: Property 'school' does not exist on type '{ password: string; email: string | null; id: number; name: string; mobile: string | null; mustChangePassword: boolean; isActive: boolean; isDeleted: boo
src/models/auth/auth.service.ts(227,22): error TS2339: Property 'roles' does not exist on type '{ password: string; email: string | null; id: number; name: string; mobile: string | null; mustChangePassword: boolean; isActive: boolean; isDeleted: bool
src/models/auth/auth.service.ts(227,33): error TS7006: Parameter 'ur' implicitly has an 'any' type.
src/models/auth/auth.service.ts(228,28): error TS2339: Property 'roles' does not exist on type '{ password: string; email: string | null; id: number; name: string; mobile: string | null; mustChangePassword: boolean; isActive: boolean; isDeleted: bool
src/models/auth/auth.service.ts(228,43): error TS7006: Parameter 'ur' implicitly has an 'any' type.
src/models/auth/auth.service.ts(229,30): error TS7006: Parameter 'rp' implicitly has an 'any' type.
src/models/auth/auth.service.ts(234,5): error TS2322: Type 'number | null' is not assignable to type 'number'.
src/models/auth/auth.service.ts(294,9): error TS2322: Type 'number | null' is not assignable to type 'number'.
src/models/auth/auth.service.ts(311,47): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/auth/auth.service.ts(338,5): error TS2322: Type 'string | null' is not assignable to type 'string'.
src/models/classTeacher/classTeacher.repository.ts(10,41): error TS2322: Type '{ teacherId: number; classId: number; sectionId: number; }' is not assignable to type '(Without<ClassTeacherCreateInput, ClassTeacherUncheckedCreateInput> & ClassTeacherUn
src/models/feeHead/feeHead.repository.ts(41,11): error TS2353: Object literal may only specify known properties, and 'mode' does not exist in type 'StringFilter<"FeeHead">'.
src/models/grade/grade.repository.ts(76,21): error TS2353: Object literal may only specify known properties, and 'not' does not exist in type 'BoolFieldUpdateOperationsInput'.
src/models/grade/grade.repository.ts(84,44): error TS2353: Object literal may only specify known properties, and 'order' does not exist in type 'GradeWhereInput'.
src/models/lateFeeWaiver/lateFeeWaiver.repository.ts(2,40): error TS2307: Cannot find module './lateFeeWaiver.types.js' or its corresponding type declarations.
src/models/payment/payment.repository.ts(58,7): error TS2353: Object literal may only specify known properties, and 'studentFee' does not exist in type 'PaymentReceiptInclude<DefaultArgs>'.
src/models/payment/payment.repository.ts(201,9): error TS2353: Object literal may only specify known properties, and 'studentFee' does not exist in type 'PaymentReceiptWhereInput'.
src/models/payment/payment.repository.ts(207,9): error TS2353: Object literal may only specify known properties, and 'studentFee' does not exist in type 'PaymentReceiptInclude<DefaultArgs>'.
src/models/payment/payment.repository.ts(223,9): error TS2353: Object literal may only specify known properties, and 'paymentDate' does not exist in type 'PaymentReceiptOrderByWithRelationInput | PaymentReceiptOrderByWithRelationInput[]'.
src/models/payment/payment.repository.ts(730,9): error TS2353: Object literal may only specify known properties, and 'studentFee' does not exist in type 'PaymentReceiptInclude<DefaultArgs>'.
src/models/payment/payment.repository.ts(1078,17): error TS2339: Property 'admissionNo' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: Dat
src/models/payment/payment.repository.ts(1475,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
src/models/payment/payment.service.ts(249,19): error TS2552: Cannot find name 'PaymentMethod'. Did you mean 'PaymentMethodData'?
src/models/payment/payment.types.ts(2,3): error TS2305: Module '"@prisma/client"' has no exported member 'PaymentMethod'.
src/models/payment/payment.types.ts(3,3): error TS2305: Module '"@prisma/client"' has no exported member 'PaymentTransactionStatus'.
src/models/payment/paymentReport.repository.ts(559,9): error TS2322: Type '"paymentMethod"[]' is not assignable to type 'PaymentReceiptScalarFieldEnum | PaymentReceiptScalarFieldEnum[]'.
src/models/payment/paymentReport.repository.ts(566,11): error TS2353: Object literal may only specify known properties, and 'amount' does not exist in type 'PaymentReceiptSumAggregateInputType'.
src/models/payment/paymentReport.repository.ts(772,9): error TS2304: Cannot find name 'PaymentTransactionStatus'.
src/models/payment/paymentReport.repository.ts(812,15): error TS2353: Object literal may only specify known properties, and 'paymentDate' does not exist in type 'PaymentReceiptOrderByWithRelationInput | PaymentReceiptOrderByWithRelationInput[]'.
src/models/payment/paymentReport.repository.ts(818,15): error TS2353: Object literal may only specify known properties, and 'studentFeeId' does not exist in type 'PaymentReceiptSelect<DefaultArgs>'.
src/models/payment/paymentReport.repository.ts(843,19): error TS2339: Property 'studentFeeId' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string
src/models/payment/paymentReport.repository.ts(851,17): error TS2339: Property 'studentFeeId' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string
src/models/payment/paymentReport.repository.ts(899,25): error TS2339: Property 'firstName' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: 
src/models/payment/paymentReport.repository.ts(900,24): error TS2339: Property 'lastName' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: D
src/models/payment/paymentReport.repository.ts(924,19): error TS2339: Property 'admissionNo' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt
src/models/paymentReceipt/paymentReceipt.controller.ts(49,9): error TS2353: Object literal may only specify known properties, and 'receiptNo' does not exist in type 'CreatePaymentReceiptDTO'.
src/models/paymentReceipt/paymentReceipt.controller.ts(128,49): error TS2345: Argument of type 'string | string[]' is not assignable to parameter of type 'number'.
src/models/paymentReceipt/paymentReceipt.controller.ts(199,35): error TS2339: Property 'studentFee' does not exist on type '{ payment: { student: { email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: numbe
src/models/paymentReceipt/paymentReceipt.controller.ts(238,44): error TS2339: Property 'studentFee' does not exist on type '{ payment: { student: { email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: numbe
src/models/paymentReceipt/paymentReceipt.controller.ts(245,48): error TS2339: Property 'paymentMethod' does not exist on type '{ payment: { student: { email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: nu
src/models/paymentReceipt/paymentReceipt.controller.ts(246,48): error TS2339: Property 'transactionId' does not exist on type '{ payment: { student: { email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: nu
src/models/paymentReceipt/paymentReceipt.controller.ts(255,46): error TS2339: Property 'amount' does not exist on type '{ payment: { student: { email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; c
src/models/paymentReceipt/paymentReceipt.repository.ts(147,25): error TS2339: Property 'receiptNo' does not exist on type 'CreatePaymentReceiptDTO'.
src/models/paymentReceipt/paymentReceipt.repository.ts(148,24): error TS2339: Property 'issuedAt' does not exist on type 'CreatePaymentReceiptDTO'.
src/models/paymentReceipt/paymentReceipt.repository.ts(150,22): error TS2339: Property 'status' does not exist on type 'CreatePaymentReceiptDTO'.
src/models/paymentReceipt/paymentReceipt.service.ts(24,15): error TS2339: Property 'receiptNo' does not exist on type 'CreatePaymentReceiptDTO'.
src/models/paymentReceipt/paymentReceipt.types.ts(2,3): error TS2305: Module '"@prisma/client"' has no exported member 'PaymentMethod'.
src/models/paymentReport/paymentReport.repository.ts(1007,19): error TS2339: Property 'admissionNo' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; up
src/models/paymentReport/paymentReport.service.ts(44,24): error TS2339: Property 'length' does not exist on type '{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; }; }'.
src/models/paymentReport/paymentReport.service.ts(61,33): error TS2339: Property 'length' does not exist on type '{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; }; }'.
src/models/paymentReport/paymentReport.service.ts(63,28): error TS2339: Property 'length' does not exist on type '{ data: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; }; }'.
src/models/plan/plan.repository.ts(3,10): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
src/models/plan/plan.repository.ts(3,18): error TS2305: Module '"@prisma/client"' has no exported member 'BillingCycle'.
src/models/plan/plan.route.ts(4,26): error TS2307: Cannot find module '../../middleware/validation.middleware.js' or its corresponding type declarations.
src/models/plan/plan.service.ts(2,10): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
src/models/plan/plan.type.ts(2,10): error TS2305: Module '"@prisma/client"' has no exported member 'BillingCycle'.
src/models/plan/plan.type.ts(2,24): error TS2305: Module '"@prisma/client"' has no exported member 'Prisma'.
src/models/plan/plan.type.ts(2,32): error TS2305: Module '"@prisma/client"' has no exported member 'Plan'.
src/models/report/report.repository.ts(297,9): error TS2353: Object literal may only specify known properties, and 'amount' does not exist in type 'PaymentReceiptSelect<DefaultArgs>'.
src/models/report/report.repository.ts(300,18): error TS2353: Object literal may only specify known properties, and 'paymentDate' does not exist in type 'PaymentReceiptOrderByWithRelationInput | PaymentReceiptOrderByWithRelationInput[]'.
src/models/report/report.repository.ts(304,37): error TS2551: Property 'paymentDate' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedA
src/models/report/report.repository.ts(308,47): error TS2339: Property 'amount' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt: Da
src/models/report/report.repository.ts(369,11): error TS2353: Object literal may only specify known properties, and 'receipts' does not exist in type 'StudentFeeInclude<DefaultArgs>'.
src/models/report/report.repository.ts(391,24): error TS2551: Property 'student' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: Decima
src/models/report/report.repository.ts(392,24): error TS2551: Property 'student' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: Decima
src/models/report/report.repository.ts(393,20): error TS2551: Property 'feeStructure' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: D
src/models/report/report.repository.ts(394,22): error TS2551: Property 'feeStructure' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: D
src/models/report/report.repository.ts(402,28): error TS2339: Property 'receipts' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: Decim
src/models/report/report.repository.ts(403,30): error TS2339: Property 'receipts' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: FeeStatus; year: number | null; lateFee: Decimal; lateFeeWaived: Decim
src/models/report/report.repository.ts(449,11): error TS2353: Object literal may only specify known properties, and 'studentFee' does not exist in type 'PaymentReceiptInclude<DefaultArgs>'.
src/models/report/report.repository.ts(480,20): error TS2353: Object literal may only specify known properties, and 'paymentDate' does not exist in type 'PaymentReceiptOrderByWithRelationInput | PaymentReceiptOrderByWithRelationInput[]'.
src/models/report/report.repository.ts(487,21): error TS2551: Property 'paymentDate' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedA
src/models/report/report.repository.ts(489,28): error TS2339: Property 'studentFee' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt
src/models/report/report.repository.ts(490,28): error TS2339: Property 'studentFee' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt
src/models/report/report.repository.ts(491,26): error TS2339: Property 'studentFee' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt
src/models/report/report.repository.ts(492,23): error TS2339: Property 'amount' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt: Da
src/models/report/report.repository.ts(493,30): error TS2339: Property 'paymentMethod' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issue
src/models/report/report.repository.ts(494,30): error TS2339: Property 'transactionId' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issue
src/models/report/report.repository.ts(496,24): error TS2339: Property 'remarks' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt: D
src/models/report/report.repository.ts(497,27): error TS2551: Property 'receivedBy' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt
src/models/reports/reports.repository.ts(154,13): error TS2353: Object literal may only specify known properties, and 'paymentDate' does not exist in type 'PaymentReceiptOrderByWithRelationInput | PaymentReceiptOrderByWithRelationInput[]'.
src/models/reports/reports.repository.ts(158,13): error TS2353: Object literal may only specify known properties, and 'amount' does not exist in type 'PaymentReceiptSelect<DefaultArgs>'.
src/models/reports/reports.repository.ts(186,23): error TS2339: Property 'amount' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issuedAt: 
src/models/reports/reports.repository.ts(202,31): error TS2339: Property 'firstName' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: Date; 
src/models/reports/reports.repository.ts(203,30): error TS2339: Property 'lastName' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: Date; u
src/models/reports/reports.repository.ts(210,28): error TS2339: Property 'admissionNo' does not exist on type '{ email: string | null; id: number; name: string; isActive: boolean; isDeleted: boolean; schoolId: number; createdAt: Date; updatedAt: Date
src/models/reports/reports.repository.ts(243,28): error TS2551: Property 'paymentDate' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issue
src/models/reports/reports.repository.ts(304,27): error TS2551: Property 'paymentDate' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issue
src/models/reports/reports.repository.ts(311,27): error TS2551: Property 'paymentDate' does not exist on type '{ id: number; schoolId: number; createdAt: Date; updatedAt: Date; status: PaymentReceiptStatus; paymentId: number; receiptNo: string; issue
src/models/school/school.controller.ts(24,31): error TS2307: Cannot find module '../models/school/school.service.js' or its corresponding type declarations.
src/models/school/school.types.ts(2,10): error TS2305: Module '"@prisma/client"' has no exported member 'SchoolStatus'.
src/models/student/student.service.ts(171,14): error TS2339: Property 'findUserByEmail' does not exist on type 'StudentRepository'.
src/models/student/student.service.ts(189,14): error TS2339: Property 'findRoleByName' does not exist on type 'StudentRepository'.
src/models/student/student.service.ts(207,14): error TS2339: Property 'createUser' does not exist on type 'StudentRepository'.
src/models/student/student.service.ts(232,12): error TS2339: Property 'createUserRole' does not exist on type 'StudentRepository'.
src/models/studentAttendance/studentAttendance.service.ts(260,11): error TS2322: Type '{ sessionId: number; studentId: number; status: "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "LEAVE"; remarks: string | null; }[]' is not assignable to type 'Stude
src/models/studentAttendance/studentAttendance.service.ts(321,11): error TS2322: Type '{ sessionId: number; studentId: number; status: "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "LEAVE"; remarks: string | null; }' is not assignable to type '(Withou
src/models/studentDiscount/studentDiscount.repository.ts(658,9): error TS2322: Type 'string' is not assignable to type 'DiscountApplyType | EnumDiscountApplyTypeFilter<"StudentDiscount"> | undefined'.
src/models/teacherSubject/teacherSubject.repository.ts(11,43): error TS2322: Type '{ teacherId: number; subjectId: number; classId: number; sectionId: number; }' is not assignable to type '(Without<TeacherSubjectCreateInput, TeacherSubjectUncheckedCr
src/models/timetable/timetable.repository.ts(14,38): error TS2322: Type '{ schoolId: number; classId: number; sectionId: number; subjectId: number; teacherId: number; dayId: number; periodId: number; academicYearId: number; }' is not assignable to ty
src/models/user/user.repository.ts(10,37): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/models/user/user.service.ts(58,7): error TS2322: Type 'string | null' is not assignable to type 'string'.
src/repositories/auth.repository.ts(14,5): error TS2322: Type '{ email: string; }' is not assignable to type 'UserWhereUniqueInput'.
src/repositories/auth.repository.ts(22,9): error TS2353: Object literal may only specify known properties, and 'token' does not exist in type 'Without<TokenCreateInput, TokenUncheckedCreateInput> & TokenUncheckedCreateInput'.
src/repositories/plan.repository.ts(15,7): error TS2322: Type '{ schoolId: number; planId: number; status: "ACTIVE"; startDate: Date; endDate: Date; }' is not assignable to type '(Without<SchoolSubscriptionCreateInput, SchoolSubscriptionUncheckedCrea
src/utils/admission.utils.ts(47,36): error TS18047: 'section.capacity' is possibly 'null'.
src/utils/feeCron.ts(116,28): error TS2339: Property 'totalFee' does not exist on type '{ items: { id: number; schoolId: number; createdAt: Date; updatedAt: Date; feeStructureId: number; frequency: FeeFrequency; amount: Decimal; feeHeadId: number; }[
src/utils/feeCron.ts(121,28): error TS2339: Property 'totalFee' does not exist on type '{ items: { id: number; schoolId: number; createdAt: Date; updatedAt: Date; feeStructureId: number; frequency: FeeFrequency; amount: Decimal; feeHeadId: number; }[
src/utils/password.ts(1,20): error TS7016: Could not find a declaration file for module 'bcrypt'. 'node_modules/bcrypt/bcrypt.js' implicitly has an 'any' type.
src/utils/sendEmail.ts(1,24): error TS7016: Could not find a declaration file for module 'nodemailer'. 'node_modules/nodemailer/lib/nodemailer.js' implicitly has an 'any' type.
```
