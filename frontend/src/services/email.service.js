import { apiClient } from "@/lib/axios";

export const emailService = {
  listMessages: async (mailboxId, params = {}) => {
    const res = await apiClient.get(`/api/v1/mailboxes/${mailboxId}/messages`, {
      params,
    });
    return res.data;
  },

  searchMessages: async (mailboxId, params = {}) => {
    const res = await apiClient.get(
      `/api/v1/mailboxes/${mailboxId}/messages/search`,
      { params }
    );
    return res.data;
  },

  getMessage: async (mailboxId, messageId) => {
    const res = await apiClient.get(
      `/api/v1/mailboxes/${mailboxId}/messages/${encodeURIComponent(messageId)}`
    );
    return res.data.message;
  },

  listFolders: async (mailboxId) => {
    const res = await apiClient.get(`/api/v1/mailboxes/${mailboxId}/folders`);
    return res.data.folders || [];
  },
};
