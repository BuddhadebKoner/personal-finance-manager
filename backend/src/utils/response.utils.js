export class AppError extends Error {
  constructor(message, statusCode = 400, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function sendSuccess(res, message, data = null, statusCode = 200, meta = {}) {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  if (meta.pagination) body.pagination = meta.pagination;
  return res.status(statusCode).json(body);
}

export function sendError(res, message, statusCode = 400, code = null) {
  const body = { success: false, message };
  if (code) body.error = code;
  return res.status(statusCode).json(body);
}

export function created(res, message, data) {
  return sendSuccess(res, message, data, 201);
}

export function noContent(res) {
  return res.status(204).end();
}