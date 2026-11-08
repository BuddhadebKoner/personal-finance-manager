import { BudgetService } from '../services/budget.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const BudgetController = {
  list: asyncHandler(async (req, res) => sendSuccess(res, 'Budgets fetched successfully', await BudgetService.getAll(req.user.sub))),
  active: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Active financial period fetched successfully', await BudgetService.getActive(req.user.sub))
  ),
  nextPreview: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Next budget period preview fetched successfully', await BudgetService.previewNextPeriod(req.user.sub, req.body))
  ),
  create: asyncHandler(async (req, res) => created(res, 'Budget created successfully', await BudgetService.create(req.user.sub, req.body))),
  resetMonth: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget month reset completed successfully', await BudgetService.resetMonth(req.user.sub, req.body))
  ),
  carryForward: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget rollover applied successfully', await BudgetService.carryForward(req.user.sub, req.body))
  ),
  carryForwardPreview: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Budget carry-forward preview fetched successfully',
      await BudgetService.previewCarryForward(req.user.sub, req.params.id, req.query)
    )
  ),
  applyCarryForwardFromSource: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Budget rollover applied successfully',
      await BudgetService.carryForward(req.user.sub, { ...req.body, sourceBudgetId: req.params.id })
    )
  ),
  activate: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget activated successfully', await BudgetService.activate(req.user.sub, req.params.id))
  ),
  get: asyncHandler(async (req, res) => sendSuccess(res, 'Budget fetched successfully', await BudgetService.getById(req.user.sub, req.params.id))),
  update: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget updated successfully', await BudgetService.update(req.user.sub, req.params.id, req.body))
  ),
  remove: asyncHandler(async (req, res) => {
    await BudgetService.delete(req.user.sub, req.params.id);
    return noContent(res);
  }),
  performance: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget performance fetched successfully', await BudgetService.getPerformance(req.user.sub, req.params.id))
  ),
  addAllocation: asyncHandler(async (req, res) =>
    created(res, 'Budget allocation created successfully', await BudgetService.addAllocation(req.user.sub, req.params.id, req.body))
  ),
  addAllocations: asyncHandler(async (req, res) =>
    created(res, 'Budget allocations created successfully', await BudgetService.addAllocations(req.user.sub, req.params.id, req.body))
  ),
  updateAllocation: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Budget allocation updated successfully',
      await BudgetService.updateAllocation(req.user.sub, req.params.id, req.params.allocationId, req.body)
    )
  ),
  removeAllocation: asyncHandler(async (req, res) => {
    await BudgetService.removeAllocation(req.user.sub, req.params.id, req.params.allocationId);
    return noContent(res);
  }),
  close: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget closed successfully', await BudgetService.close(req.user.sub, req.params.id, req.body))
  ),
  forecast: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget forecast fetched successfully', await BudgetService.forecast(req.user.sub, req.params.id))
  ),
};
