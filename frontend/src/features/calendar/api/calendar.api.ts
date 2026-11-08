import { apiRequest } from "@/services/api";
import { apiEndpoints } from "@/services/endpoints";
import type { QueryParams } from "@/types/api.types";
import type { CalendarData } from "@/types/finance.types";

interface CalendarRequest {
  params?: QueryParams;
  signal?: AbortSignal;
}

const requestCalendar = (path: string, { params, signal }: CalendarRequest = {}) =>
  apiRequest<CalendarData>({
    path,
    params,
    signal,
  });

export const calendarApi = {
  month(request?: CalendarRequest) {
    return requestCalendar(apiEndpoints.calendar.month, request);
  },

  day(request?: CalendarRequest) {
    return requestCalendar(apiEndpoints.calendar.day, request);
  },
};
