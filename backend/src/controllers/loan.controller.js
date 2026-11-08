import { LoanService } from '../services/loan.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const LoanController = {
  list: asyncHandler(async (req, res) => sendSuccess(res, 'Loans fetched successfully', await LoanService.getAll(req.user.sub))),
  create: asyncHandler(async (req, res) => created(res, 'Loan created successfully', await LoanService.create(req.user.sub, req.body))),
  get: asyncHandler(async (req, res) => sendSuccess(res, 'Loan fetched successfully', await LoanService.getById(req.user.sub, req.params.id))),
  update: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Loan updated successfully', await LoanService.update(req.user.sub, req.params.id, req.body))
  ),
  remove: asyncHandler(async (req, res) => {
    await LoanService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),
  transactions: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Loan transactions fetched successfully', await LoanService.getTransactions(req.user.sub, req.params.id))
  ),
  addTransaction: asyncHandler(async (req, res) =>
    created(res, 'Loan transaction created successfully', await LoanService.addTransaction(req.user.sub, req.params.id, req.body))
  ),
  summary: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Loan summary fetched successfully', await LoanService.getSummary(req.user.sub, req.params.id))
  ),
  amortization: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Loan amortization fetched successfully', await LoanService.getAmortization(req.user.sub, req.params.id))
  ),
};
