import { RecurringService } from '../services/recurring.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const RecurringController = {
  list: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Recurring rules fetched successfully', await RecurringService.getAll(req.user.sub))
  ),
  create: asyncHandler(async (req, res) =>
    created(res, 'Recurring rule created successfully', await RecurringService.create(req.user.sub, req.body))
  ),
  update: asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      'Recurring rule updated successfully',
      await RecurringService.update(req.user.sub, req.params.id, req.body)
    )
  ),
  remove: asyncHandler(async (req, res) => {
    await RecurringService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),
  execute: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Recurring rule executed successfully', await RecurringService.execute(req.user.sub, req.params.id))
  ),
};
