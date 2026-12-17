import paymentReportRepository from "./paymentReport.repository.js";

class PaymentReportService {
  // =====================================================
  // PAYMENT REPORT
  // =====================================================

  async getPaymentReport(
    schoolId: number,
    query: any = {}
  ) {
    const [
      studentFeeReport,
      summary,
      methodSummary,
      dailyCollection,
    ] = await Promise.all([
      paymentReportRepository.getStudentFeeReport(
        schoolId,
        query
      ),

      paymentReportRepository.getPaymentSummary(
        schoolId,
        query
      ),

      paymentReportRepository.getPaymentMethodSummary(
        schoolId,
        query
      ),

      paymentReportRepository.getDailyCollection(
        schoolId,
        query
      ),
    ]);

    return { summary, methodSummary, dailyCollection, payments: studentFeeReport.data, pagination: studentFeeReport.pagination };
  }

  // =====================================================
  // PAYMENT SUMMARY
  // =====================================================

  async getPaymentSummary(
    schoolId: number,
    query: any = {}
  ) {
    return paymentReportRepository.getPaymentSummary(
      schoolId,
      query
    );
  }

  // =====================================================
  // PAYMENT ANALYTICS
  // =====================================================

  async getPaymentAnalytics(
    schoolId: number,
    query: any = {}
  ) {
    const [
      methodSummary,
      dailyCollection,
    ] = await Promise.all([
      paymentReportRepository.getPaymentMethodSummary(
        schoolId,
        query
      ),

      paymentReportRepository.getDailyCollection(
        schoolId,
        query
      ),
    ]);

    return {
      methodSummary,
      dailyCollection,
    };
  }

  // =====================================================
  // PAYMENT STATS
  // =====================================================

  async getPaymentStats(
    schoolId: number,
    academicYearId?: number
  ) {
    return paymentReportRepository.getPaymentStats(
      schoolId,
      academicYearId
    );
  }
}

export default new PaymentReportService();