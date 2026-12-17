import {
  PaymentReceiptStatus } from "../../generated/prisma/index.js";
export interface CreatePaymentReceiptDTO {
  schoolId: number;
  paymentId: number;
  receiptNo: string;
  issuedAt?: Date;
  status?: PaymentReceiptStatus;
  receivedById?: number | null;
  receiptDate?: Date;
}

export interface GetPaymentReceiptDTO {
  schoolId: number;
  receiptNo?: string;
  paymentId?: number;
}