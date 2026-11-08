import { TransactionService } from '../services/transaction.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const TransactionController = {
  list: asyncHandler(async (req, res) => {
    const result = await TransactionService.getAll(req.user.sub, req.query);
    return sendSuccess(res, 'Transactions fetched successfully', result.transactions, 200, {
      pagination: result.pagination,
    });
  }),

  create: asyncHandler(async (req, res) => {
    return created(res, 'Transaction created successfully', await TransactionService.create(req.user.sub, req.body));
  }),

  get: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Transaction fetched successfully', await TransactionService.getById(req.user.sub, req.params.id));
  }),

  update: asyncHandler(async (req, res) => {
    return sendSuccess(
      res,
      'Transaction updated successfully',
      await TransactionService.update(req.user.sub, req.params.id, req.body)
    );
  }),

  remove: asyncHandler(async (req, res) => {
    await TransactionService.delete(req.user.sub, req.params.id);
    return noContent(res);
  }),

  summary: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Transaction summary fetched successfully', await TransactionService.getSummary(req.user.sub, req.query));
  }),

  bulk: asyncHandler(async (req, res) => {
    const items = Array.isArray(req.body.transactions) ? req.body.transactions : [];
    const createdItems = [];
    for (const item of items) createdItems.push(await TransactionService.create(req.user.sub, item));
    return created(res, 'Transactions created successfully', createdItems);
  }),
};
