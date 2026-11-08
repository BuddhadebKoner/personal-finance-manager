import { DashboardService } from '../services/dashboard.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';
import { WebAuthnService } from '../services/webauthn.service.js';

export const DashboardController = {
  overview: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Dashboard overview fetched successfully', await DashboardService.overview(req.user.sub, req.query))
  ),
  cashFlow: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Cash flow fetched successfully', await DashboardService.cashFlow(req.user.sub, req.query))
  ),
  budgetSummary: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget summary fetched successfully', await DashboardService.budgetSummary(req.user.sub, req.query))
  ),
  incomeExpense: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Income expense data fetched successfully', await DashboardService.incomeExpense(req.user.sub, req.query))
  ),
  categoryBreakdown: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Category breakdown fetched successfully', await DashboardService.categoryBreakdown(req.user.sub, req.query))
  ),
  netWorth: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Net worth fetched successfully', await DashboardService.netWorth(req.user.sub))
  ),
  financialPeriod: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Financial period dashboard fetched successfully', await DashboardService.financialPeriod(req.user.sub, req.query))
  ),
  financialHealth: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Financial health fetched successfully', await DashboardService.financialHealth(req.user.sub, req.query))
  ),
  protectedSummary: asyncHandler(async (req, res) => {
    WebAuthnService.verifyStepUpToken(req.headers['x-step-up-token'], req.user.sub);
    return sendSuccess(
      res,
      'Protected dashboard summary fetched successfully',
      await DashboardService.protectedSummary(req.user.sub, req.query)
    );
  }),
};
