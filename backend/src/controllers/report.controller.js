import { ReportService } from '../services/report.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';

export const ReportController = {
  daily: asyncHandler(async (req, res) => sendSuccess(res, 'Daily report fetched successfully', await ReportService.daily(req.user.sub, req.query))),
  monthly: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Monthly report fetched successfully', await ReportService.monthly(req.user.sub, req.query))
  ),
  yearly: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Yearly report fetched successfully', await ReportService.yearly(req.user.sub, req.query))
  ),
  category: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Category report fetched successfully', await ReportService.category(req.user.sub, req.query))
  ),
  cashFlow: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Cash flow report fetched successfully', await ReportService.cashFlow(req.user.sub, req.query))
  ),
  loan: asyncHandler(async (req, res) => sendSuccess(res, 'Loan report fetched successfully', await ReportService.loan(req.user.sub, req.query))),
  investments: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Investments report fetched successfully', await ReportService.investments(req.user.sub, req.query))
  ),
  netWorth: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Net worth report fetched successfully', await ReportService.netWorth(req.user.sub, req.query))
  ),
  history: asyncHandler(async (req, res) =>
    sendSuccess(res, 'History report fetched successfully', await ReportService.history(req.user.sub, req.query))
  ),
};
