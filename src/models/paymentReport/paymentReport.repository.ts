import { collectionDates } from "./collectionDates.js";
import prisma from "../../config/prisma.js";
import { PaymentTransactionStatus, } from "../../generated/prisma/index.js";
export interface StudentFeeReportQuery {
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


class PaymentReportsRepository {





  async getPaymentSummary(
    schoolId: number,
    query: any = {}
  ) {
    const {
      startDate,
      endDate,
      academicYearId,
      classId,
    } = query;

    // =====================================================
    // DATE RANGE - IST
    // =====================================================

    let start: Date | undefined;
    let end: Date | undefined;

    if (startDate) {
      start = new Date(
        `${startDate}T00:00:00+05:30`
      );
    }

    if (endDate) {
      end = new Date(
        `${endDate}T23:59:59.999+05:30`
      );
    }

    // =====================================================
    // STUDENT FEE WHERE
    // =====================================================

    const studentFeeWhere: any = {
      schoolId,
    };

    // =====================================================
    // ACADEMIC YEAR FILTER
    // =====================================================

    if (academicYearId) {
      studentFeeWhere.feeStructure = {
        ...(studentFeeWhere.feeStructure || {}),
        academicYearId: Number(academicYearId),
      };
    }

    // =====================================================
    // CLASS FILTER
    // =====================================================

    if (classId) {
      studentFeeWhere.feeStructure = {
        ...(studentFeeWhere.feeStructure || {}),
        classId: Number(classId),
      };
    }

    // =====================================================
    // GET STUDENT FEE IDS
    //
    // Important:
    // AcademicYear filter StudentFee par lagega
    // phir un StudentFee IDs ke payments niklenge.
    // =====================================================

    const studentFees =
      await prisma.studentFee.findMany({
        where: studentFeeWhere,

        select: {
          id: true,
          studentId: true,
        },
      });

    const studentFeeIds =
      studentFees.map(
        (fee) => fee.id
      );

    // =====================================================
    // PAYMENT WHERE
    // =====================================================

    const paymentWhere: any = {
      schoolId,

      status: "SUCCESS",

      // VERY IMPORTANT
      // Payment table me academicYearId nahi hai.
      // Isliye StudentFee ID ke through filter hoga.
      studentFeeId: {
        in: studentFeeIds,
      },
    };

    // =====================================================
    // PAYMENT DATE FILTER
    // =====================================================

    if (start || end) {
      paymentWhere.paymentDate = {};

      if (start) {
        paymentWhere.paymentDate.gte = start;
      }

      if (end) {
        paymentWhere.paymentDate.lte = end;
      }
    }

    // =====================================================
    // MAIN AGGREGATIONS
    // =====================================================

    const [
      totalCollection,
      totalTransactions,
      totalFee,
      totalDiscount,
      totalLateFee,
      overdueFee,
    ] = await Promise.all([

      // ===================================================
      // TOTAL COLLECTION
      // ===================================================

      prisma.payment.aggregate({
        where: paymentWhere,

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
      // TOTAL OVERDUE
      // ===================================================

      prisma.studentFee.aggregate({
        where: {
          ...studentFeeWhere,

          status: "OVERDUE",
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

    const totalDiscountAmount =
      Number(
        totalDiscount._sum.discount || 0
      );

    const totalLateFeeAmount =
      Number(
        totalLateFee._sum.lateFee || 0
      );

    // =====================================================
    // NET PAYABLE
    //
    // FEE - DISCOUNT + LATE FEE
    // =====================================================

    const netPayable =
      Math.max(
        0,
        totalFeeAmount -
        totalDiscountAmount +
        totalLateFeeAmount
      );

    // =====================================================
    // TOTAL PENDING
    // =====================================================

    const totalPending =
      Math.max(
        0,
        netPayable -
        totalCollected
      );

    // =====================================================
    // TOTAL OVERDUE
    // =====================================================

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
    // TODAY COLLECTION
    // =====================================================

    const {todayStart,todayEnd,weekStart,monthStart,monthEnd}=collectionDates(new Date());
    const todayCollection =
      await prisma.payment.aggregate({
        where: {
          ...paymentWhere,

          paymentDate: {
            gte: todayStart,
            lte: todayEnd,
          },
        },

        _sum: {
          amount: true,
        },
      });

    // =====================================================
    // WEEK COLLECTION
    // =====================================================

    const weekCollection =
      await prisma.payment.aggregate({
        where: {
          ...paymentWhere,

          paymentDate: {
            gte: weekStart,
            lte: todayEnd,
          },
        },

        _sum: {
          amount: true,
        },
      });

    // =====================================================
    // MONTH COLLECTION
    // =====================================================

    const monthCollection =
      await prisma.payment.aggregate({
        where: {
          ...paymentWhere,

          paymentDate: {
            gte: monthStart,
            lte: monthEnd,
          },
        },

        _sum: {
          amount: true,
        },
      });

    // =====================================================
    // RESPONSE
    // =====================================================

    return {
      totalStudents:
        new Set(
          studentFees.map(
            (fee) => fee.studentId
          )
        ).size,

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


  async getPaymentStats(
    schoolId: number,
    academicYearId?: number
  ) {
    return this.getPaymentSummary(
      schoolId,
      academicYearId
        ? { academicYearId }
        : {}
    );
  }
  async getPaymentMethodSummary(schoolId: number, query: any = {}) {
    const where: any = {
      schoolId,
      status: "SUCCESS",
    };

    if (query.startDate || query.endDate) {
      where.paymentDate = {};

      if (query.startDate) {
        where.paymentDate.gte = new Date(
          `${query.startDate}T00:00:00`
        );
      }

      if (query.endDate) {
        where.paymentDate.lte = new Date(
          `${query.endDate}T23:59:59.999`
        );
      }
    }

    const result = await prisma.payment.groupBy({
      by: ["paymentMethod"],
      where,
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    });

    return result.map((item) => ({
      method: item.paymentMethod,
      total: Number(item._sum.amount ?? 0),
      count: item._count._all,
    }));
  }

  async getDailyCollection(schoolId: number, query: any = {}) {
    const startDate = query.startDate
      ? new Date(`${query.startDate}T00:00:00`)
      : new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    const endDate = query.endDate
      ? new Date(`${query.endDate}T23:59:59.999`)
      : new Date();

    // const result: any[] = await prisma.$queryRaw`
    //   SELECT
    //     DATE(paymentDate) AS date,
    //     SUM(amount) AS total,
    //     COUNT(*) AS count
    //   FROM payment
    //   WHERE schoolId = ${schoolId}
    //     AND paymentDate BETWEEN ${startDate} AND ${endDate}
    //   GROUP BY DATE(paymentDate)
    //   ORDER BY date ASC
    // `;

    const result: any[] = await prisma.$queryRaw`
  SELECT
    DATE(p.paymentDate) AS date,
    SUM(p.amount) AS total,
    COUNT(*) AS count
  FROM Payment p
    WHERE p.schoolId = ${schoolId}
    AND p.status = 'SUCCESS'
    AND p.paymentDate BETWEEN ${startDate} AND ${endDate}
  GROUP BY DATE(p.paymentDate)
  ORDER BY date ASC
`;

    return result.map((item: any) => ({
      date: item.date,
      total: Number(item.total || 0),
      count: Number(item.count || 0),
    }));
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
}
export default new PaymentReportsRepository();