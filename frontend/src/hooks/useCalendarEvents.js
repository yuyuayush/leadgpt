import { useQuery } from "@tanstack/react-query";
import { calendarService } from "@/services/calendar.service";

export function useCalendarEvents(mailboxId, params) {
  return useQuery({
    queryKey: ["calendar-events", mailboxId, params],
    queryFn: () => calendarService.listEvents(mailboxId, params),
    enabled: Boolean(mailboxId && params?.calendar_id),
    retry: false,
  });
}
