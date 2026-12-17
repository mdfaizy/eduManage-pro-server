import {
  PaymentMethod,
  PaymentTransactionStatus,
} from "../../generated/prisma/index.js";

// =====================================================
// CREATE PAYMENT
// =====================================================

export interface CreatePaymentDTO {
  studentId: number;

  studentFeeId: number;

  amount: number;

  paymentMethod: PaymentMethod;

  transactionId?: string;

  referenceNo?: string;

  paymentDate?: Date;

  remarks?: string;

  status?: PaymentTransactionStatus;
}

// =====================================================
// UPDATE PAYMENT
// =====================================================

export interface UpdatePaymentDTO {
  amount?: number;

  paymentMethod?: PaymentMethod;

  transactionId?: string;

  referenceNo?: string;

  paymentDate?: Date;

  remarks?: string;

  status?: PaymentTransactionStatus;
}