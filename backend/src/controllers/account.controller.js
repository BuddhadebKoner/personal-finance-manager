import { AccountService } from '../services/account.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const AccountController = {
  list: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Accounts fetched successfully', await AccountService.getAll(req.user.sub));
  }),

  create: asyncHandler(async (req, res) => {
    return created(res, 'Account created successfully', await AccountService.create(req.user.sub, req.body));
  }),

  get: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Account fetched successfully', await AccountService.getById(req.user.sub, req.params.id));
  }),

  update: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Account updated successfully', await AccountService.update(req.user.sub, req.params.id, req.body));
  }),

  remove: asyncHandler(async (req, res) => {
    await AccountService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),

  transactions: asyncHandler(async (req, res) => {
    const result = await TransactionService.getAll(req.user.sub, { ...req.query, accountId: req.params.id });
    return sendSuccess(res, 'Account transactions fetched successfully', result.transactions, 200, {
      pagination: result.pagination,
    });
  }),
};
