import { ExportService } from '../services/export.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendCsv } from '../utils/csv.utils.js';

export const ExportController = {
  transactions: asyncHandler(async (req, res) => {
    const csv = await ExportService.transactions(req.user.sub, req.query);
    return sendCsv(res, csv.filename, csv.rows, csv.columns);
  }),
  budgets: asyncHandler(async (req, res) => {
    const csv = await ExportService.budgets(req.user.sub, req.query);
    return sendCsv(res, csv.filename, csv.rows, csv.columns);
  }),
  monthlyReport: asyncHandler(async (req, res) => {
    const csv = await ExportService.monthlyReport(req.user.sub, req.query);
    return sendCsv(res, csv.filename, csv.rows, csv.columns);
  }),
  yearlyReport: asyncHandler(async (req, res) => {
    const csv = await ExportService.yearlyReport(req.user.sub, req.query);
    return sendCsv(res, csv.filename, csv.rows, csv.columns);
  }),
};
