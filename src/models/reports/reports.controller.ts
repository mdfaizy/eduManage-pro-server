import { logFailure } from "../../utils/diagnostics.js";
import { Request, Response } from "express";
import {
  ReportsService,
} from "./reports.service.js";

export class ReportsController {
  // =====================================================
  // PAYMENT REPORT
  // =====================================================

  static async getPaymentReport(
    req: Request,
    res: Response
  ) {
    try {
      // -------------------------------------------------
      // SCHOOL ID
      // -------------------------------------------------

      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message:
            "School authentication required",
        });
      }

      // -------------------------------------------------
      // QUERY
      // -------------------------------------------------

      const {
        classId,
        sectionId,
        academicYearId,
        startDate,
        endDate,
      } = req.query;

      const query = {
        classId: classId
          ? Number(classId)
          : undefined,

        sectionId: sectionId
          ? Number(sectionId)
          : undefined,

        academicYearId:
          academicYearId
            ? Number(
                academicYearId
              )
            : undefined,

        startDate:
          startDate
            ? String(startDate)
            : undefined,

        endDate:
          endDate
            ? String(endDate)
            : undefined,
      };

      // -------------------------------------------------
      // DEBUG
      // -------------------------------------------------






      // -------------------------------------------------
      // SERVICE
      // -------------------------------------------------

      const report =
        await ReportsService
          .getPaymentReport(
            schoolId,
            query
          );

      // -------------------------------------------------
      // RESPONSE
      // -------------------------------------------------

      return res.status(200).json({
        success: true,

        data: report,
      });
    } catch (error: any) {
      logFailure("Payment Report Error:", error);

      return res.status(500).json({
        success: false,

        message:
          error?.message ||
          "Failed to generate payment report",
      });
    }
  }
}