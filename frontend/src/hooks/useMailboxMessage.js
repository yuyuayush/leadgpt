import { useQuery } from "@tanstack/react-query";
import { emailService } from "@/services/email.service";

export function useMailboxMessage(mailboxId, messageId) {
  return useQuery({
    queryKey: ["mailbox-message", mailboxId, messageId],
    queryFn: () => emailService.getMessage(mailboxId, messageId),
    enabled: Boolean(mailboxId && messageId),
    retry: false,
  });
}
