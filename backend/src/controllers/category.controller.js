import { CategoryService } from '../services/category.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { created, noContent, sendSuccess } from '../utils/response.utils.js';

export const CategoryController = {
  list: asyncHandler(async (req, res) => {
    const includeArchived = req.query.includeArchived === 'true';
    return sendSuccess(
      res,
      'Categories fetched successfully',
      await CategoryService.getAll(req.user.sub, req.query.type || null, includeArchived)
    );
  }),

  tree: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Category tree fetched successfully', await CategoryService.getTree(req.user.sub));
  }),

  create: asyncHandler(async (req, res) => {
    return created(res, 'Category created successfully', await CategoryService.create(req.user.sub, req.body));
  }),

  get: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Category fetched successfully', await CategoryService.getById(req.user.sub, req.params.id));
  }),

  update: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Category updated successfully', await CategoryService.update(req.user.sub, req.params.id, req.body));
  }),

  remove: asyncHandler(async (req, res) => {
    await CategoryService.archive(req.user.sub, req.params.id);
    return noContent(res);
  }),
};
