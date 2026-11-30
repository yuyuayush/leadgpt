import { useQuery } from "@tanstack/react-query";
import { emailService } from "@/services/email.service";

export function useMailboxMessages(mailboxId, params = {}, isSearch = false) {
  return useQuery({
    queryKey: ["mailbox-messages", mailboxId, params, isSearch],
    queryFn: () =>
      isSearch
        ? emailService.searchMessages(mailboxId, params)
        : emailService.listMessages(mailboxId, params),
    enabled: Boolean(mailboxId),
    retry: false,
  });
}

export function useMailboxFolders(mailboxId) {
  return useQuery({
    queryKey: ["mailbox-folders", mailboxId],
    queryFn: () => emailService.listFolders(mailboxId),
    enabled: Boolean(mailboxId),
    retry: false,
  });
}
