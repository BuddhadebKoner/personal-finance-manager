import { CalendarService } from '../services/calendar.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';

export const CalendarController = {
  month: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Calendar month fetched successfully', await CalendarService.month(req.user.sub, req.query))
  ),

  day: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Calendar day fetched successfully', await CalendarService.day(req.user.sub, req.query))
  ),
};
