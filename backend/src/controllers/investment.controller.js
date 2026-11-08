import { InvestmentService } from '../services/investment.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const InvestmentController = {
  list: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Investments fetched successfully', await InvestmentService.getAll(req.user.sub))
  ),
  create: asyncHandler(async (req, res) =>
    created(res, 'Investment created successfully', await InvestmentService.create(req.user.sub, req.body))
  ),
  summary: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Investment summary fetched successfully', await InvestmentService.getSummary(req.user.sub))
  ),
  get: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Investment fetched successfully', await InvestmentService.getById(req.user.sub, req.params.id))
  ),
  update: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Investment updated successfully', await InvestmentService.update(req.user.sub, req.params.id, req.body))
  ),
  remove: asyncHandler(async (req, res) => {
    await InvestmentService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),
  transactions: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Investment transactions fetched successfully',
      await InvestmentService.getTransactions(req.user.sub, req.params.id)
    )
  ),
  addTransaction: asyncHandler(async (req, res) =>
    created(
      res,
      'Investment transaction created successfully',
      await InvestmentService.addTransaction(req.user.sub, req.params.id, req.body)
    )
  ),
};
