"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useCalendarEvents } from "@/hooks/useCalendarEvents";
import { useMailboxCalendars } from "@/hooks/useMailboxCalendars";
import { apiClient } from "@/lib/axios";
import { calendarService } from "@/services/calendar.service";

function getRangeForView(anchorDate, view) {
  const d = new Date(anchorDate);
  if (view === "day") {
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0);
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59);
    return { start, end };
  }
  if (view === "week") {
    const day = d.getDay();
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day, 0, 0, 0);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59);
    return { start, end };
  }
  const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
  return { start, end };
}

function formatEventTime(when, displayTimezone) {
  if (!when) return "—";
  if (when.date) return `${when.date} (All day)`;
  if (when.start_date) return `${when.start_date} – ${when.end_date}`;
  if (!when.start_time) return "—";

  const fmt = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: displayTimezone || when.start_timezone || undefined,
  });
  return `${fmt.format(new Date(when.start_time * 1000))} – ${new Intl.DateTimeFormat(
    "en-US",
    {
      timeStyle: "short",
      timeZone: displayTimezone || when.end_timezone || undefined,
    }
  ).format(new Date((when.end_time || when.start_time) * 1000))}`;
}

function toDatetimeLocalValue(unixSec) {
  if (!unixSec) return "";
  const d = new Date(unixSec * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function CalendarContent() {
  const queryClient = useQueryClient();
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const [selectedMailboxId, setSelectedMailboxId] = useState("");
  const [selectedCalendarId, setSelectedCalendarId] = useState("");
  const [view, setView] = useState("week");
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [displayTimezone, setDisplayTimezone] = useState(browserTimezone);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startLocal, setStartLocal] = useState("");
  const [endLocal, setEndLocal] = useState("");
  const [participantsText, setParticipantsText] = useState("");
  const [notifyParticipants, setNotifyParticipants] = useState(true);

  const { data: mailboxes = [] } = useQuery({
    queryKey: ["mailboxes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/mailboxes");
      return res.data.mailboxes || [];
    },
  });

  const activeMailbox =
    mailboxes.find((m) => m.id === selectedMailboxId) || mailboxes[0] || null;
  const activeMailboxId = activeMailbox?.id || "";
  const isDisconnected =
    activeMailbox && activeMailbox.status !== "connected";

  const {
    data: calendarsData,
    isLoading: loadingCalendars,
    isError: isCalendarsError,
    error: calendarsError,
  } = useMailboxCalendars(isDisconnected ? "" : activeMailboxId);

  const calendars = calendarsData?.calendars || [];
  const activeCalendar =
    calendars.find((c) => c.id === selectedCalendarId) ||
    calendars.find((c) => c.is_primary) ||
    calendars[0] ||
    null;
  const activeCalendarId = activeCalendar?.id || "";

  const { start, end } = useMemo(
    () => getRangeForView(anchorDate, view),
    [anchorDate, view]
  );

  const {
    data: eventsData,
    isLoading: loadingEvents,
    isError: isEventsError,
    error: eventsError,
  } = useCalendarEvents(isDisconnected ? "" : activeMailboxId, {
    calendar_id: activeCalendarId,
    start: Math.floor(start.getTime() / 1000),
    end: Math.floor(end.getTime() / 1000),
    limit: 50,
  });

  const events = eventsData?.events || [];

  const saveEventMutation = useMutation({
    mutationFn: async () => {
      const startSec = Math.floor(new Date(startLocal).getTime() / 1000);
      const endSec = Math.floor(new Date(endLocal).getTime() / 1000);
      const participants = participantsText
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
        .map((email) => ({ email }));

      const payload = {
        calendarId: activeCalendarId,
        title,
        description,
        location,
        startTime: startSec,
        endTime: endSec,
        timezone: displayTimezone,
        participants,
        notifyParticipants,
      };

      if (editingEvent) {
        return calendarService.updateEvent(
          activeMailboxId,
          editingEvent.id,
          payload
        );
      }
      return calendarService.createEvent(activeMailboxId, payload);
    },
    onSuccess: () => {
      toast.success(editingEvent ? "Event updated" : "Event created");
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save event");
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId) => {
      return calendarService.deleteEvent(
        activeMailboxId,
        eventId,
        activeCalendarId,
        true
      );
    },
    onSuccess: () => {
      toast.success("Event deleted");
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete event");
    },
  });

  function openCreateModal() {
    setEditingEvent(null);
    setTitle("");
    setDescription("");
    setLocation("");
    const nowSec = Math.floor(Date.now() / 1000) + 3600;
    setStartLocal(toDatetimeLocalValue(nowSec));
    setEndLocal(toDatetimeLocalValue(nowSec + 1800));
    setParticipantsText("");
    setNotifyParticipants(true);
    setModalOpen(true);
  }

  function openEditModal(ev) {
    setEditingEvent(ev);
    setTitle(ev.title || "");
    setDescription(ev.description || "");
    setLocation(ev.location || "");
    setStartLocal(toDatetimeLocalValue(ev.when?.start_time));
    setEndLocal(toDatetimeLocalValue(ev.when?.end_time));
    setParticipantsText(
      (ev.participants || []).map((p) => p.email).join(", ")
    );
    setNotifyParticipants(true);
    setModalOpen(true);
  }

  function navigateDate(direction) {
    const next = new Date(anchorDate);
    if (view === "day") next.setDate(next.getDate() + direction);
    else if (view === "week") next.setDate(next.getDate() + direction * 7);
    else next.setMonth(next.getMonth() + direction);
    setAnchorDate(next);
  }

  const isPermissionError =
    calendarsError?.code === "MISSING_CALENDAR_READ_PERMISSION" ||
    eventsError?.code === "MISSING_CALENDAR_READ_PERMISSION";

  return (
    <DashboardShell
      title="Calendar"
      subtitle="Manage Nylas-connected calendars, meetings, and prospect invites"
    >
      {/* Controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeMailboxId}
            onChange={(e) => {
              setSelectedMailboxId(e.target.value);
              setSelectedCalendarId("");
            }}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-800"
          >
            {mailboxes.length === 0 && (
              <option value="">No mailboxes connected</option>
            )}
            {mailboxes.map((mb) => (
              <option key={mb.id} value={mb.id}>
                {mb.emailAddress}
              </option>
            ))}
          </select>

          <select
            value={activeCalendarId}
            onChange={(e) => setSelectedCalendarId(e.target.value)}
            disabled={calendars.length === 0}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-800"
          >
            {calendars.length === 0 && <option value="">No calendars</option>}
            {calendars.map((cal) => (
              <option key={cal.id} value={cal.id}>
                {cal.name}
                {cal.is_primary ? " (Primary)" : ""}
                {cal.read_only ? " [Read-only]" : ""}
              </option>
            ))}
          </select>

          <select
            value={displayTimezone}
            onChange={(e) => setDisplayTimezone(e.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700"
          >
            <option value={browserTimezone}>{browserTimezone} (Local)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Europe/London">Europe/London</option>
            <option value="Asia/Kolkata">Asia/Kolkata</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
            {["month", "week", "day"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                  view === v
                    ? "bg-[#0f533a] text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigateDate(-1)}
            className="rounded-xl border border-stone-200 bg-white p-2 text-stone-700 hover:bg-stone-50 cursor-pointer"
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(new Date())}
            className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => navigateDate(1)}
            className="rounded-xl border border-stone-200 bg-white p-2 text-stone-700 hover:bg-stone-50 cursor-pointer"
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={!activeCalendarId || activeCalendar?.read_only}
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-4 py-2 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Event
          </button>
        </div>
      </div>

      {isDisconnected && (
        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0" />
          <div>
            Mailbox is disconnected. Reconnect it in{" "}
            <Link href="/settings/mailboxes" className="underline font-medium">
              Mailbox Settings
            </Link>
            .
          </div>
        </div>
      )}

      {isPermissionError && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-5 flex items-start gap-3 text-sm text-rose-900">
          <ShieldAlert className="h-5 w-5 text-rose-700 shrink-0" />
          <div>
            <p className="font-semibold">Calendar Permission Required</p>
            <p className="text-xs mt-1">
              {calendarsError?.message || eventsError?.message}
            </p>
            <Link
              href="/settings/mailboxes"
              className="inline-block mt-2 rounded-lg bg-rose-700 text-white text-xs font-medium px-3 py-1.5"
            >
              Reauthorize Mailbox
            </Link>
          </div>
        </div>
      )}

      {(isCalendarsError || isEventsError) &&
        !isPermissionError &&
        !isDisconnected && (
          <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
            {calendarsError?.message ||
              eventsError?.message ||
              "Failed to load calendar data"}
          </div>
        )}

      {/* Event List / Range View */}
      {!isDisconnected && !isPermissionError && (
        <div className="rounded-2xl bg-white border border-stone-200/70 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <CalendarIcon className="h-4 w-4 text-[#0f533a]" />
              <span>
                {start.toLocaleDateString()} – {end.toLocaleDateString()}
              </span>
            </div>
            <span className="text-xs text-stone-500">
              Timezone: {displayTimezone}
            </span>
          </div>

          {loadingCalendars || loadingEvents ? (
            <div className="p-10 text-center text-sm text-stone-500">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center text-sm text-stone-500">
              No events scheduled in this {view} range.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => !activeCalendar?.read_only && openEditModal(ev)}
                  className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                    activeCalendar?.read_only
                      ? ""
                      : "hover:bg-stone-50 cursor-pointer"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-stone-900">
                        {ev.title || "(Untitled event)"}
                      </span>
                      {ev.status === "cancelled" && (
                        <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                          Cancelled
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatEventTime(ev.when, displayTimezone)}
                      </span>
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {ev.location}
                        </span>
                      )}
                      {ev.participants?.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {ev.participants.length} attendee(s)
                        </span>
                      )}
                    </div>
                  </div>

                  {!activeCalendar?.read_only && (
                    <span className="text-xs font-medium text-[#0f533a]">
                      Edit
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Event Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900">
                {editingEvent ? "Edit Event" : "Create Event"}
              </h2>
              {editingEvent && (
                <button
                  type="button"
                  disabled={deleteEventMutation.isPending}
                  onClick={() => deleteEventMutation.mutate(editingEvent.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Start
                  </label>
                  <input
                    type="datetime-local"
                    value={startLocal}
                    onChange={(e) => setStartLocal(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    End
                  </label>
                  <input
                    type="datetime-local"
                    value={endLocal}
                    onChange={(e) => setEndLocal(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Google Meet / Office"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Participants (comma-separated emails)
                </label>
                <input
                  type="text"
                  value={participantsText}
                  onChange={(e) => setParticipantsText(e.target.value)}
                  placeholder="alice@example.com, bob@example.com"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-stone-700">
                <input
                  type="checkbox"
                  checked={notifyParticipants}
                  onChange={(e) => setNotifyParticipants(e.target.checked)}
                />
                Send calendar invitations / updates via Nylas
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-medium text-stone-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saveEventMutation.isPending}
                onClick={() => saveEventMutation.mutate()}
                className="rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white px-4 py-2 text-xs font-medium disabled:opacity-60 cursor-pointer"
              >
                {saveEventMutation.isPending ? "Saving..." : "Save Event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center text-sm text-stone-500">
          Loading calendar...
        </div>
      }
    >
      <CalendarContent />
    </Suspense>
  );
}
