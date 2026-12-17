import prisma from "../../config/prisma.js";
import { PaymentTransactionStatus,} from "../../generated/prisma/index.js";
interface StudentFeeReportQuery {
  page?: number | string;
  limit?: number | string;

  academicYearId?: number | string;
  classId?: number | string;
  studentId?: number | string;

  search?: string;

  startDate?: string;
  endDate?: string;

  status?: string;
  paymentMethod?: string;

  sortBy?: string;
  sortOrder?: string;
}


 const paymentDefaultIncludes = {
  student: { include: { academicRecords: { where: {isCurrent:true}, select:{admissionNo:true}, take:1 } } },

  studentFee: {
    include: {
      feeStructure: {
        include: {
          class: true,
          academicYear: true,
        },
      },
    },
  },

  collector: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },

  receipts: true,
  refunds: true,
};
export class PaymentRepository {

  // =====================================================
// FIND BY ID + SCHOOL
// =====================================================
async findById(schoolId: number, id: number) {
  return prisma.payment.findFirst({
    where: { id, schoolId },
    include: {
      studentFee: {
        include: {
          student: { include: { academicRecords: { where: {isCurrent:true}, select:{admissionNo:true}, take:1 } } },
          feeStructure: {
            include: {
              class: true,
              academicYear: true,
            },
          },
          items: {
            include: {
              feeHead: true,
            },
          },
        },
      },
      collector: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      school: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
  // =====================================================
  // FIND PAYMENTS
  // =====================================================
async findBySchool(schoolId: number, query: any = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const where: any = { schoolId };
  if (query.studentFeeId !== undefined) where.studentFeeId = Number(query.studentFeeId);

  if (query.startDate || query.endDate) {
    where.paymentDate = {};

    if (query.startDate) {
      where.paymentDate = {
        ...where.paymentDate,
        gte: new Date(`${query.startDate}T00:00:00`),
      };
    }

    if (query.endDate) {
      where.paymentDate = {
        ...where.paymentDate,
        lte: new Date(`${query.endDate}T23:59:59.999`),
      };
    }
  }

  if (query.paymentMethod && query.paymentMethod !== "ALL") {
    where.paymentMethod = query.paymentMethod;
  }

  if (query.status && query.status !== "ALL") {
    where.status = query.status;
  }

  if (query.classId || query.academicYearId) {
    where.studentFee = {
      feeStructure: {
        ...(query.classId && {
          classId: Number(query.classId),
        }),

        ...(query.academicYearId && {
          academicYearId: Number(query.academicYearId),
        }),
      },
    };
  }

  if (query.search?.trim()) {
    const search = query.search.trim();

    where.OR = [
      { referenceNo: { contains: search } },
      { transactionId: { contains: search } },
      { student: { name: { contains: search } } },
      {
        studentFee: {
          invoiceNo: { contains: search },
        },
      },
    ];
  }

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: paymentDefaultIncludes,
      skip,
      take: limit,
      orderBy: {
        paymentDate: "desc",
      },
    }),

    prisma.payment.count({
      where,
    }),
  ]);

  return {
    payments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
 // =====================================================
  // STUDENT PAYMENTS
  // =====================================================
  async findByStudent(
    schoolId: number,
    studentId: number
  ) {
    return prisma.payment.findMany({
      where: {
        schoolId,

        studentFee: {
          studentId,
        },
      },

      include: {
        studentFee: {
          include: {
            student: { include: { academicRecords: { where: {isCurrent:true}, select:{admissionNo:true}, take:1 } } },
            feeStructure: {
              include: {
                class: true,
                academicYear: true,
              },
            },
          },
        },

        collector: { select: {id:true,name:true} },
      },

      orderBy: {
        paymentDate: "desc",
      },
    });
  }
    // =====================================================
  // UPDATE
  // =====================================================
  async update(
    schoolId: number,
    id: number,
    data: any
  ) {
    return prisma.payment.updateMany({
      where: {
        id,
        schoolId,
      },

      data,
    });
  }
// =====================================================
// DELETE
// =====================================================
async delete(schoolId: number, id: number) {
  return prisma.payment.deleteMany({
    where: { id, schoolId },
  });
}
// =====================================================
// TOTAL PAID BY STUDENT FEE
// =====================================================
async getTotalAmountByStudentFee(studentFeeId: number) {
  return prisma.payment.aggregate({
    where: {
      studentFeeId,
      status: PaymentTransactionStatus.SUCCESS,
    },
    _sum: {
      amount: true,
    },
  });
}
///-----------------------------------------------------------------------------------------
// =====================================================
// SUMMARY
// =====================================================
async getPaymentSummary(
  schoolId: number,
  query: any = {}
) {
  // =====================================================
  // PAYMENT WHERE
  // paymentDate Payment table mein hai
  // =====================================================

  const paymentWhere: any = {
    schoolId,
  };

  // Payment Method
  if (
    query.paymentMethod &&
    query.paymentMethod !== "ALL"
  ) {
    paymentWhere.paymentMethod =
      String(query.paymentMethod).toUpperCase();
  }

  // Payment Status
  if (
    query.status &&
    query.status !== "ALL"
  ) {
    paymentWhere.status =
      String(query.status).toUpperCase();
  }

  // =====================================================
  // STUDENT FEE FILTER
  // =====================================================

  const studentFeeWhere: any = {
    schoolId,
  };

  if (query.classId) {
    studentFeeWhere.feeStructure = {
      ...(studentFeeWhere.feeStructure || {}),
      classId: Number(query.classId),
    };
  }

  if (query.academicYearId) {
    studentFeeWhere.feeStructure = {
      ...(studentFeeWhere.feeStructure || {}),
      academicYearId: Number(
        query.academicYearId
      ),
    };
  }

  // =====================================================
  // DATE FILTER
  // IMPORTANT:
  // paymentDate Payment table mein hai
  // =====================================================

  const dateFilter: any = {};

  if (query.startDate) {
    dateFilter.gte = new Date(
      `${query.startDate}T00:00:00`
    );
  }

  if (query.endDate) {
    dateFilter.lte = new Date(
      `${query.endDate}T23:59:59.999`
    );
  }

  if (
    dateFilter.gte ||
    dateFilter.lte
  ) {
    paymentWhere.paymentDate =
      dateFilter;
  }

  // =====================================================
  // DATE RANGE HELPER
  // =====================================================

  const now = new Date();

  const startOfToday = new Date(now);
  startOfToday.setHours(
    0,
    0,
    0,
    0
  );

  const startOfTomorrow = new Date(
    startOfToday
  );

  startOfTomorrow.setDate(
    startOfTomorrow.getDate() + 1
  );

  // Monday
  const startOfWeek = new Date(
    startOfToday
  );

  const day =
    startOfWeek.getDay();

  const diff =
    day === 0
      ? 6
      : day - 1;

  startOfWeek.setDate(
    startOfWeek.getDate() - diff
  );

  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  // =====================================================
  // TODAY PAYMENT WHERE
  // =====================================================

  const todayPaymentWhere: any = {
    ...paymentWhere,
    paymentDate: {
      ...(paymentWhere.paymentDate || {}),
      gte: startOfToday,
      lt: startOfTomorrow,
    },
  };

  // =====================================================
  // WEEK PAYMENT WHERE
  // =====================================================

  const weekPaymentWhere: any = {
    ...paymentWhere,
    paymentDate: {
      ...(paymentWhere.paymentDate || {}),
      gte: startOfWeek,
    },
  };

  // =====================================================
  // MONTH PAYMENT WHERE
  // =====================================================

  const monthPaymentWhere: any = {
    ...paymentWhere,
    paymentDate: {
      ...(paymentWhere.paymentDate || {}),
      gte: startOfMonth,
    },
  };

  // =====================================================
  // AGGREGATIONS
  // =====================================================

  const [
    totalCollection,
    todayCollection,
    weekCollection,
    monthCollection,
    totalTransactions,

    totalFee,
    totalPaid,
    totalDue,
    totalDiscount,
    totalLateFee,

    totalStudents,
    overdueFee,
  ] = await Promise.all([

    // ===================================================
    // TOTAL COLLECTION
    // FROM PAYMENT
    // ===================================================

    prisma.payment.aggregate({
      where: paymentWhere,

      _sum: {
        amount: true,
      },
    }),

    // ===================================================
    // TODAY COLLECTION
    // ===================================================

    prisma.payment.aggregate({
      where: todayPaymentWhere,

      _sum: {
        amount: true,
      },
    }),

    // ===================================================
    // WEEK COLLECTION
    // ===================================================

    prisma.payment.aggregate({
      where: weekPaymentWhere,

      _sum: {
        amount: true,
      },
    }),

    // ===================================================
    // MONTH COLLECTION
    // ===================================================

    prisma.payment.aggregate({
      where: monthPaymentWhere,

      _sum: {
        amount: true,
      },
    }),

    // ===================================================
    // TOTAL TRANSACTIONS
    // ===================================================

    prisma.payment.count({
      where: paymentWhere,
    }),

    // ===================================================
    // TOTAL FEE
    // ===================================================

    prisma.studentFee.aggregate({
      where: studentFeeWhere,

      _sum: {
        totalAmount: true,
      },
    }),

    // ===================================================
    // TOTAL PAID
    // ===================================================

    prisma.studentFee.aggregate({
      where: studentFeeWhere,

      _sum: {
        paidAmount: true,
      },
    }),

    // ===================================================
    // TOTAL DUE
    // ===================================================

    prisma.studentFee.aggregate({
      where: studentFeeWhere,

      _sum: {
        dueAmount: true,
      },
    }),

    // ===================================================
    // TOTAL DISCOUNT
    // ===================================================

    prisma.studentFee.aggregate({
      where: studentFeeWhere,

      _sum: {
        discount: true,
      },
    }),

    // ===================================================
    // TOTAL LATE FEE
    // ===================================================

    prisma.studentFee.aggregate({
      where: studentFeeWhere,

      _sum: {
        lateFee: true,
      },
    }),

    // ===================================================
    // TOTAL STUDENTS
    // ===================================================

    prisma.studentFee.findMany({
      where: studentFeeWhere,

      select: {
        studentId: true,
      },

      distinct: [
        "studentId",
      ],
    }),

    // ===================================================
    // OVERDUE
    // ===================================================

    prisma.studentFee.aggregate({
      where: {
        ...studentFeeWhere,

        dueAmount: {
          gt: 0,
        },

        dueDate: {
          lt: now,
        },
      },

      _sum: {
        dueAmount: true,
      },
    }),
  ]);

  // =====================================================
  // NORMALIZE
  // =====================================================

  const totalFeeAmount =
    Number(
      totalFee._sum.totalAmount || 0
    );

  const totalCollected =
    Number(
      totalCollection._sum.amount || 0
    );

  const totalPending =
    Number(
      totalDue._sum.dueAmount || 0
    );

  const totalDiscountAmount =
    Number(
      totalDiscount._sum.discount || 0
    );

  const totalLateFeeAmount =
    Number(
      totalLateFee._sum.lateFee || 0
    );

  const totalOverdue =
    Number(
      overdueFee._sum.dueAmount || 0
    );

  // =====================================================
  // COLLECTION RATE
  // =====================================================

  const collectionRate =
    totalFeeAmount > 0
      ? Number(
          (
            (totalCollected /
              totalFeeAmount) *
            100
          ).toFixed(2)
        )
      : 0;

  // =====================================================
  // PENDING RATE
  // =====================================================

  const pendingRate =
    totalFeeAmount > 0
      ? Number(
          (
            (totalPending /
              totalFeeAmount) *
            100
          ).toFixed(2)
        )
      : 0;

  // =====================================================
  // RESPONSE
  // =====================================================

  return {
    totalStudents:
      totalStudents.length,

    totalFeeAmount,

    totalCollected,

    totalPending,

    totalDiscount:
      totalDiscountAmount,

    totalOverdue,

    totalLateFee:
      totalLateFeeAmount,

    collectionRate,

    pendingRate,

    todayCollection:
      Number(
        todayCollection._sum.amount || 0
      ),

    weekCollection:
      Number(
        weekCollection._sum.amount || 0
      ),

    monthCollection:
      Number(
        monthCollection._sum.amount || 0
      ),

    totalTransactions,
  };
}
  // =====================================================
  // CREATE PAYMENT
  // =====================================================
  async create(
    data: any
  ) {
    return prisma.payment.create({
      data,

      include: {
        studentFee: {
          include: {
            student: { include: { academicRecords: { where: {isCurrent:true}, select:{admissionNo:true}, take:1 } } },
            feeStructure: true,
          },
        },

        collector: { select: {id:true,name:true} },
      },
    });
  }
async getStudentFeeReport(
  schoolId: number,
  query: StudentFeeReportQuery = {}
) {
  // =====================================================
  // 1. STUDENT FEE WHERE
  // =====================================================

  const where: any = {
    schoolId,
  };

  if (query.studentId) {
    where.studentId = Number(query.studentId);
  }

  if (query.classId) {
    where.feeStructure = {
      ...(where.feeStructure || {}),
      classId: Number(query.classId),
    };
  }

  if (query.academicYearId) {
    where.feeStructure = {
      ...(where.feeStructure || {}),
      academicYearId: Number(query.academicYearId),
    };
  }

  // =====================================================
  // SEARCH STUDENT
  // =====================================================

  if (query.search) {
    const search = String(query.search).trim();

    where.student = {
      OR: [
        {
          name: {
            contains: search,
          },
        },
        {
          studentCode: {
            contains: search,
          },
        },
      ],
    };
  }

  // =====================================================
  // DEBUG
  // =====================================================


  // =====================================================
  // 2. GET STUDENT FEES
  // =====================================================

  const studentFees =
    await prisma.studentFee.findMany({
      where,

      include: {
        student: { include: { academicRecords: { where: {isCurrent:true}, select:{admissionNo:true}, take:1 } } },

        feeStructure: {
          include: {
            class: true,
            academicYear: true,
          },
        },
      },

      orderBy: {
        id: "desc",
      },
    });


  // =====================================================
  // 3. STUDENT FEE IDS
  // =====================================================

  const studentFeeIds = studentFees.map(
    (fee) => fee.id
  );

  const hasDateFilter = Boolean(
    query.startDate || query.endDate
  );

  // =====================================================
  // 4. PAYMENT WHERE
  //
  // IMPORTANT:
  // PaymentReceipt does NOT contain:
  // - studentFeeId
  // - paymentDate
  // - paymentMethod
  //
  // These are inside Payment.
  // =====================================================

  const paymentWhere: any = {
    schoolId,

    studentFeeId: {
      in: studentFeeIds,
    },

    status: PaymentTransactionStatus.SUCCESS,
  };

  // =====================================================
  // PAYMENT DATE FILTER
  // =====================================================

  if (hasDateFilter) {
    paymentWhere.paymentDate = {};

    if (query.startDate) {
      paymentWhere.paymentDate.gte =
        new Date(
          `${query.startDate}T00:00:00`
        );
    }

    if (query.endDate) {
      paymentWhere.paymentDate.lte =
        new Date(
          `${query.endDate}T23:59:59.999`
        );
    }
  }

  // =====================================================
  // PAYMENT METHOD FILTER
  // =====================================================

  if (
    query.paymentMethod &&
    query.paymentMethod !== "ALL"
  ) {
    paymentWhere.paymentMethod =
      String(
        query.paymentMethod
      ).toUpperCase();
  }

  // =====================================================
  // 5. GET PAYMENTS
  //
  // IMPORTANT:
  // Query prisma.payment, NOT paymentReceipt.
  // =====================================================

  const payments =
    studentFeeIds.length > 0
      ? await prisma.payment.findMany({
          where: paymentWhere,

          orderBy: {
            paymentDate: "desc",
          },

          // select: {
          //   id: true,
          //   studentFeeId: true,
          //   amount: true,
          //   paymentDate: true,
          //   paymentMethod: true,
          //   transactionId: true,
          //   referenceNo: true,
          //   status: true,

          //   // Get receipt number through relation
          //   paymentReceipts: {
          //     select: {
          //       receiptNo: true,
          //     },

          //     orderBy: {
          //       issuedAt: "desc",
          //     },

          //     take: 1,
          //   },
          // },
          select: {
  id: true,
  studentFeeId: true,
  amount: true,
  paymentDate: true,
  paymentMethod: true,
  transactionId: true,
  referenceNo: true,
  status: true,

  receipts: {
    select: {
      receiptNo: true,
    },
    orderBy: {
      issuedAt: "desc",
    },
    take: 1,
  },
}
        })
      : [];

  // =====================================================
  // 6. GROUP PAYMENTS BY STUDENT FEE
  // =====================================================

  const paymentMap =
    new Map<number, any[]>();

  for (const payment of payments) {
    const existingPayments =
      paymentMap.get(
        payment.studentFeeId
      ) || [];

    existingPayments.push(
      payment
    );

    paymentMap.set(
      payment.studentFeeId,
      existingPayments
    );
  }

  // =====================================================
  // 7. PROCESS STUDENT FEES
  // =====================================================

  const studentMap =
    new Map<number, any>();

  for (const fee of studentFees) {
    const studentId =
      fee.studentId;

    const feePayments =
      paymentMap.get(fee.id) || [];

    // ---------------------------------------------------
    // If date filter is active and this fee has no
    // payment in selected period, skip it.
    // ---------------------------------------------------

    if (
      hasDateFilter &&
      feePayments.length === 0
    ) {
      continue;
    }

    // ===================================================
    // PAID IN SELECTED PERIOD
    // ===================================================

    const paidInPeriod =
      feePayments.reduce(
        (
          total,
          payment
        ) =>
          total +
          Number(
            payment.amount || 0
          ),
        0
      );

    // ===================================================
    // STUDENT NAME
    // ===================================================

    const studentName =
      fee.student?.name ||
      "-";

    // ===================================================
    // LATEST PAYMENT
    // ===================================================

    const latestPayment =
      feePayments[0];

    // const latestReceiptNo =
    //   latestPayment
    //     ?.paymentReceipts?.[0]
    //     ?.receiptNo || "";
    const latestReceiptNo =
  latestPayment
    ?.receipts?.[0]
    ?.receiptNo || "";

    // ===================================================
    // CREATE STUDENT ENTRY
    // ===================================================

    if (
      !studentMap.has(studentId)
    ) {
      studentMap.set(
        studentId,
        {
          studentId,

          studentName,

          studentCode:
            fee.student
              ?.studentCode || "",

          admissionNo:
            fee.student?.academicRecords[0]?.admissionNo || "",

          invoiceNo:
            fee.invoiceNo || "",

          receiptNo:
            latestReceiptNo,

          totalFee: 0,

          discount: 0,

          lateFee: 0,

          netPayable: 0,

          paidAmount: 0,

          paidInPeriod: 0,

          dueAmount: 0,

          lastPaymentDate:
            latestPayment
              ?.paymentDate ||
            null,

          paymentMethod:
            latestPayment
              ?.paymentMethod ||
            null,

          transactionId:
            latestPayment
              ?.transactionId ||
            null,

          status: "PENDING",
        }
      );
    }

    const student =
      studentMap.get(studentId);

    // ===================================================
    // ADD FEE VALUES
    // ===================================================

    student.totalFee +=
      Number(
        fee.totalAmount || 0
      );

    student.discount +=
      Number(
        fee.discount || 0
      );

    student.lateFee +=
      Number(
        fee.lateFee || 0
      );

    student.paidAmount +=
      Number(
        fee.paidAmount || 0
      );

    student.paidInPeriod +=
      paidInPeriod;

    student.dueAmount +=
      Number(
        fee.dueAmount || 0
      );

    // ===================================================
    // UPDATE LATEST PAYMENT
    // ===================================================

    if (latestPayment) {
      const latestDate =
        new Date(
          latestPayment.paymentDate
        ).getTime();

      const existingDate =
        student.lastPaymentDate
          ? new Date(
              student.lastPaymentDate
            ).getTime()
          : 0;

      if (
        !student.lastPaymentDate ||
        latestDate > existingDate
      ) {
        student.lastPaymentDate =
          latestPayment.paymentDate;

        student.paymentMethod =
          latestPayment.paymentMethod ||
          null;

        student.transactionId =
          latestPayment.transactionId ||
          null;

        student.receiptNo =
          latestReceiptNo;

        // Keep invoice updated as well
        student.invoiceNo =
          fee.invoiceNo || "";
      }
    }
  }

  // =====================================================
  // 8. COMPUTE FINAL VALUES
  // =====================================================

  let result =
    Array.from(
      studentMap.values()
    ).map((student) => {
      // -------------------------------------------------
      // NET PAYABLE
      // -------------------------------------------------

      student.netPayable =
        Math.max(
          0,
          Number(
            student.totalFee || 0
          ) -
            Number(
              student.discount || 0
            ) +
            Number(
              student.lateFee || 0
            )
        );

      // -------------------------------------------------
      // STATUS
      // -------------------------------------------------

      let status = "PENDING";

      if (
        Number(
          student.dueAmount
        ) <= 0
      ) {
        status = "PAID";
      } else if (
        Number(
          student.paidAmount
        ) > 0
      ) {
        status = "PARTIAL";
      }

      student.status =
        status;

      return student;
    });

  // =====================================================
  // 9. STATUS FILTER
  // =====================================================

  if (
    query.status &&
    query.status !== "ALL"
  ) {
    const requestedStatus =
      String(
        query.status
      ).toUpperCase();

    result =
      result.filter(
        (student) =>
          student.status ===
          requestedStatus
      );
  }

  // =====================================================
  // 10. SORTING
  // =====================================================

  const allowedSortFields = [
    "studentName",
    "totalFee",
    "discount",
    "lateFee",
    "netPayable",
    "paidAmount",
    "paidInPeriod",
    "dueAmount",
    "lastPaymentDate",
  ];

  const requestedSort =
    String(
      query.sortBy ||
        "studentName"
    );

  const sortBy =
    allowedSortFields.includes(
      requestedSort
    )
      ? requestedSort
      : "studentName";

  const sortDirection =
    String(
      query.sortOrder
    ).toLowerCase() ===
    "desc"
      ? -1
      : 1;

  result.sort(
    (a, b) => {
      const valueA =
        a[sortBy];

      const valueB =
        b[sortBy];

      // -------------------------------------------------
      // DATE
      // -------------------------------------------------

      if (
        sortBy ===
        "lastPaymentDate"
      ) {
        const dateA =
          valueA
            ? new Date(
                valueA
              ).getTime()
            : 0;

        const dateB =
          valueB
            ? new Date(
                valueB
              ).getTime()
            : 0;

        return (
          (dateA - dateB) *
          sortDirection
        );
      }

      // -------------------------------------------------
      // STRING
      // -------------------------------------------------

      if (
        typeof valueA ===
          "string" &&
        typeof valueB ===
          "string"
      ) {
        return (
          valueA.localeCompare(
            valueB
          ) *
          sortDirection
        );
      }

      // -------------------------------------------------
      // NUMBER
      // -------------------------------------------------

      return (
        (Number(
          valueA || 0
        ) -
          Number(
            valueB || 0
          )) *
        sortDirection
      );
    }
  );

  // =====================================================
  // 11. PAGINATION
  // =====================================================

  const total =
    result.length;

  const page =
    Number(query.page) > 0
      ? Number(query.page)
      : 1;

  const limit =
    Number(query.limit) > 0
      ? Math.min(
          Number(query.limit),
          100
        )
      : 25;

  const totalPages =
    total > 0
      ? Math.ceil(
          total / limit
        )
      : 0;

  const startIndex =
    (page - 1) *
    limit;

  const data =
    result.slice(
      startIndex,
      startIndex + limit
    );

  // =====================================================
  // DEBUG
  // =====================================================






  // =====================================================
  // RETURN
  // =====================================================

  return {
    data,

    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}
// =====================================================
// CREATE REFUND
// =====================================================
async createRefund(data: {
  schoolId: number;
  paymentId: number;
  studentId: number;
  studentFeeId: number;
  amount: number;
  reason?: string;
  referenceNo?: string;
  refundedBy?: number;
}) {
  const payment = await prisma.payment.findUniqueOrThrow({where:{id:data.paymentId,schoolId:data.schoolId}});
    return prisma.refund.create({
    data: {
      schoolId: data.schoolId,
      paymentId: data.paymentId,
      studentId: data.studentId,
      studentFeeId: data.studentFeeId,
      amount: data.amount,
      reason: data.reason ?? "",
        transactionId: data.referenceNo,
        refundMethod: payment.paymentMethod,
      refundedBy: data.refundedBy,
      status: "COMPLETED",
    },
  });
}
// =====================================================
// GET PAYMENT REFUNDS
// =====================================================
async getPaymentRefunds(paymentId: number, schoolId: number) {
  return prisma.refund.findMany({
    where: { paymentId, schoolId },
    orderBy: { createdAt: "desc" },
  });
}
// =====================================================
// CANCEL PAYMENT
// =====================================================
async cancelPayment(paymentId: number, schoolId: number) {
  return prisma.$transaction(async (tx) => {
    // 1. Find payment
    const payment = await tx.payment.findFirst({
      where: { id: paymentId, schoolId },
      include: { refunds: true },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    // 2. Validate payment status
    if (payment.status === "CANCELLED") {
      throw new Error("Payment is already cancelled");
    }

    if (payment.status !== "SUCCESS") {
      throw new Error("Only successful payments can be cancelled");
    }

    // 3. Check for existing refunds
    const refundedAmount = payment.refunds.reduce((sum, refund) => {
      if (["COMPLETED", "APPROVED"].includes(refund.status)) {
        return sum + Number(refund.amount);
      }
      return sum;
    }, 0);

    if (refundedAmount > 0) {
      throw new Error("Payment cannot be cancelled because refund already exists");
    }

    // 4. Find student fee
    const studentFee = await tx.studentFee.findUnique({
      where: { id: payment.studentFeeId },
    });

    if (!studentFee) {
      throw new Error("Student fee not found");
    }

    // 5. Reverse payment amounts & update status
    const newPaidAmount = Math.max(
      0,
      Number(studentFee.paidAmount) - Number(payment.amount)
    );
    const newDueAmount = Number(studentFee.totalAmount) - newPaidAmount;

    let newStatus: "PAID" | "PARTIAL" | "PENDING" | "OVERDUE" = "PARTIAL";
    if (newPaidAmount <= 0) {
      newStatus = "PENDING";
    } else if (newPaidAmount >= Number(studentFee.totalAmount)) {
      newStatus = "PAID";
    }

    await tx.studentFee.update({
      where: { id: studentFee.id },
      data: {
        paidAmount: newPaidAmount,
        dueAmount: newDueAmount,
        status: newStatus,
      },
    });

    // 6. Update payment status
    return tx.payment.update({
      where: { id: payment.id },
      data: { status: "CANCELLED" },
    });
  });
}
  
}