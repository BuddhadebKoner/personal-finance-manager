import { FinancialGoalService } from '../services/financialGoal.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const FinancialGoalController = {
  list: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Financial goals fetched successfully', await FinancialGoalService.getAll(req.user.sub))
  ),
  create: asyncHandler(async (req, res) =>
    created(res, 'Financial goal created successfully', await FinancialGoalService.create(req.user.sub, req.body))
  ),
  get: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Financial goal fetched successfully', await FinancialGoalService.getById(req.user.sub, req.params.id))
  ),
  update: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Financial goal updated successfully',
      await FinancialGoalService.update(req.user.sub, req.params.id, req.body)
    )
  ),
  remove: asyncHandler(async (req, res) => {
    await FinancialGoalService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),
  contribution: asyncHandler(async (req, res) =>
    created(
      res,
      'Goal contribution recorded successfully',
      await FinancialGoalService.addContribution(req.user.sub, req.params.id, req.body)
    )
  ),
  progress: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Goal progress fetched successfully', await FinancialGoalService.getProgress(req.user.sub, req.params.id))
  ),
};
