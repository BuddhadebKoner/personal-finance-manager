import { useQuery } from "@tanstack/react-query";

import { calendarApi } from "@/features/calendar/api/calendar.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

const calendarQueryOptions = {
  staleTime: 60_000,
  gcTime: 10 * 60_000,
};

export function useCalendarMonth(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.calendar.month(params),
    queryFn: ({ signal }) => calendarApi.month({ params, signal }),
    ...calendarQueryOptions,
  });
}

export function useCalendarDay(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.calendar.day(params),
    queryFn: ({ signal }) => calendarApi.day({ params, signal }),
    enabled: Boolean(params?.date),
    ...calendarQueryOptions,
  });
}
