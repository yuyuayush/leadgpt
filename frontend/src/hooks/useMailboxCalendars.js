import { useQuery } from "@tanstack/react-query";
import { calendarService } from "@/services/calendar.service";

export function useMailboxCalendars(mailboxId) {
  return useQuery({
    queryKey: ["mailbox-calendars", mailboxId],
    queryFn: () => calendarService.listCalendars(mailboxId),
    enabled: Boolean(mailboxId),
    retry: false,
  });
}
