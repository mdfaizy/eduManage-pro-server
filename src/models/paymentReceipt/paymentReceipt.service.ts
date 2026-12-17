import repository from "./paymentReceipt.repository.js";
import { CreatePaymentReceiptDTO } from "./paymentReceipt.types.js";

class PaymentReceiptService {
  // =====================================================
  // CREATE RECEIPT
  // =====================================================

  async create(data: CreatePaymentReceiptDTO) {
    if (
      !Number.isInteger(data.schoolId) ||
      data.schoolId <= 0
    ) {
      throw new Error("Invalid school ID");
    }

    if (
      !Number.isInteger(data.paymentId) ||
      data.paymentId <= 0
    ) {
      throw new Error("Invalid payment ID");
    }

    if (!data.receiptNo?.trim()) {
      throw new Error("Receipt number is required");
    }

    const payment = await repository.getPayment(
      data.paymentId,
      data.schoolId
    );

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (
      payment.status === "CANCELLED" ||
      payment.status === "REFUNDED"
    ) {
      throw new Error(
        "Receipt cannot be generated for cancelled/refunded payment"
      );
    }

    const existingReceipt =
      await repository.findByPayment(
        data.paymentId,
        data.schoolId
      );

    if (existingReceipt) {
      throw new Error(
        "Receipt already exists for this payment"
      );
    }

    return repository.create(data);
  }

  // =====================================================
  // GET ALL
  // =====================================================

  async getAll(schoolId: number) {
    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error("Invalid school ID");
    }

    return repository.getAll(schoolId);
  }

  // =====================================================
  // GET ONE
  // =====================================================

  async getOne(
    id: number,
    schoolId: number
  ) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Invalid receipt ID");
    }

    const receipt = await repository.getOne(
      id,
      schoolId
    );

    if (!receipt) {
      throw new Error("Receipt not found");
    }

    return receipt;
  }

  // =====================================================
  // GET BY RECEIPT NUMBER
  // =====================================================

  async getByReceiptNo(
    schoolId: number,
    receiptNo: string
  ) {
    if (!receiptNo?.trim()) {
      throw new Error(
        "Receipt number is required"
      );
    }

    const receipt =
      await repository.findByReceiptNo(
        schoolId,
        receiptNo.trim()
      );

    if (!receipt) {
      throw new Error(
        `Payment receipt ${receiptNo} not found`
      );
    }

    return receipt;
  }

  // =====================================================
  // GET BY PAYMENT
  // =====================================================

  async getByPayment(
    paymentId: number,
    schoolId: number
  ) {
    if (
      !Number.isInteger(paymentId) ||
      paymentId <= 0
    ) {
      throw new Error("Invalid payment ID");
    }

    return repository.getByPayment(
      paymentId,
      schoolId
    );
  }

  // =====================================================
  // GET BY STUDENT FEE
  // =====================================================

  async getByStudentFee(
    studentFeeId: number,
    schoolId: number
  ) {
    if (
      !Number.isInteger(studentFeeId) ||
      studentFeeId <= 0
    ) {
      throw new Error(
        "Invalid student fee ID"
      );
    }

    return repository.getByStudentFee(
      studentFeeId,
      schoolId
    );
  }
}

export default new PaymentReceiptService();