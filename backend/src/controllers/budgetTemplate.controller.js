import { BudgetTemplateService } from '../services/budgetTemplate.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const BudgetTemplateController = {
  list: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget templates fetched successfully', await BudgetTemplateService.getAll(req.user.sub))
  ),
  create: asyncHandler(async (req, res) =>
    created(res, 'Budget template created successfully', await BudgetTemplateService.create(req.user.sub, req.body))
  ),
  get: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Budget template fetched successfully', await BudgetTemplateService.getById(req.user.sub, req.params.id))
  ),
  update: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Budget template updated successfully',
      await BudgetTemplateService.update(req.user.sub, req.params.id, req.body)
    )
  ),
  remove: asyncHandler(async (req, res) => {
    await BudgetTemplateService.delete(req.user.sub, req.params.id);
    return noContent(res);
  }),
  apply: asyncHandler(async (req, res) =>
    created(res, 'Budget template applied successfully', await BudgetTemplateService.apply(req.user.sub, req.params.id, req.body))
  ),
};
