import { apiClient } from "@/lib/axios";

export const calendarService = {
  listCalendars: async (mailboxId) => {
    const res = await apiClient.get(
      `/api/v1/mailboxes/${mailboxId}/calendars`
    );
    return res.data;
  },

  listEvents: async (mailboxId, params) => {
    const res = await apiClient.get(`/api/v1/mailboxes/${mailboxId}/events`, {
      params,
    });
    return res.data;
  },

  getEvent: async (mailboxId, eventId, calendarId) => {
    const res = await apiClient.get(
      `/api/v1/mailboxes/${mailboxId}/events/${encodeURIComponent(eventId)}`,
      { params: { calendar_id: calendarId } }
    );
    return res.data.event;
  },

  createEvent: async (mailboxId, payload) => {
    const res = await apiClient.post(
      `/api/v1/mailboxes/${mailboxId}/events`,
      payload
    );
    return res.data.event;
  },

  updateEvent: async (mailboxId, eventId, payload) => {
    const res = await apiClient.put(
      `/api/v1/mailboxes/${mailboxId}/events/${encodeURIComponent(eventId)}`,
      payload
    );
    return res.data.event;
  },

  deleteEvent: async (
    mailboxId,
    eventId,
    calendarId,
    notifyParticipants = true
  ) => {
    const res = await apiClient.delete(
      `/api/v1/mailboxes/${mailboxId}/events/${encodeURIComponent(eventId)}`,
      {
        params: {
          calendar_id: calendarId,
          notify_participants: notifyParticipants,
        },
      }
    );
    return res.data;
  },
};
