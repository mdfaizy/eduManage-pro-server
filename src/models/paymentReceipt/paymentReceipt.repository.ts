import prisma from "../../config/prisma.js";
import { CreatePaymentReceiptDTO } from "./paymentReceipt.types.js";

const defaultIncludes = {
  payment: {
    include: {
      student: true,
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
    },
  },

  receivedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

class PaymentReceiptRepository {
  // =====================================================
  // GET ONE RECEIPT
  // =====================================================

  async getOne(id: number, schoolId: number) {
    return prisma.paymentReceipt.findFirst({
      where: {
        id,
        schoolId,
      },
      include: defaultIncludes,
    });
  }

  // =====================================================
  // GET ALL RECEIPTS
  // =====================================================

  async getAll(schoolId: number) {
    return prisma.paymentReceipt.findMany({
      where: {
        schoolId,
      },
      include: defaultIncludes,
      orderBy: {
        issuedAt: "desc",
      },
    });
  }

  // =====================================================
  // FIND BY RECEIPT NUMBER
  // =====================================================

  async findByReceiptNo(
    schoolId: number,
    receiptNo: string
  ) {
    return prisma.paymentReceipt.findFirst({
      where: {
        schoolId,
        receiptNo,
      },
      include: {
        payment: {
          include: {
            student: true,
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
          },
        },

        receivedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
  // =====================================================
  // GET RECEIPTS BY PAYMENT
  // =====================================================
  async getByPayment(
    paymentId: number,
    schoolId: number
  ) {
    return prisma.paymentReceipt.findMany({
      where: {
        paymentId,
        schoolId,
      },
      include: defaultIncludes,
      orderBy: {
        issuedAt: "desc",
      },
    });
  }
  // =====================================================
  // GET RECEIPTS BY STUDENT FEE
  // =====================================================
  async getByStudentFee(
    studentFeeId: number,
    schoolId: number
  ) {
    return prisma.paymentReceipt.findMany({
      where: {
        schoolId,
        payment: {
          studentFeeId,
        },
      },
      include: defaultIncludes,
      orderBy: {
        issuedAt: "desc",
      },
    });
  }
  // =====================================================
  // CREATE RECEIPT
  // =====================================================
  async create(data: CreatePaymentReceiptDTO) {
    return prisma.paymentReceipt.create({
      data: {
        schoolId: data.schoolId,
        paymentId: data.paymentId,
        receiptNo: data.receiptNo,
        issuedAt: data.issuedAt ?? new Date(),
        receivedById: data.receivedById ?? null,
        status: data.status,
      },

      include: defaultIncludes,
    });
  }
  // =====================================================
  // FIND PAYMENT
  // =====================================================
  async getPayment(
    paymentId: number,
    schoolId: number
  ) {
    return prisma.payment.findFirst({
      where: {
        id: paymentId,
        schoolId,
      },
    });
  }
  // =====================================================
  // CHECK EXISTING RECEIPT
  // =====================================================
  async findByPayment(
    paymentId: number,
    schoolId: number
  ) {
    return prisma.paymentReceipt.findFirst({
      where: {
        paymentId,
        schoolId,
      },
    });
  }
}

export default new PaymentReceiptRepository();