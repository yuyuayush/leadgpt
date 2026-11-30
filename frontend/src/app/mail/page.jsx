"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronRight,
  Mail,
  Paperclip,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useMailboxMessage } from "@/hooks/useMailboxMessage";
import {
  useMailboxFolders,
  useMailboxMessages,
} from "@/hooks/useMailboxMessages";
import { apiClient } from "@/lib/axios";

function formatUnixDate(unixSec) {
  if (!unixSec) return "—";
  return new Date(unixSec * 1000).toLocaleString();
}

export default function MailboxEmailPage() {
  const [selectedMailboxId, setSelectedMailboxId] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState("");
  const [searchText, setSearchText] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pageToken, setPageToken] = useState(undefined);
  const [cursorHistory, setCursorHistory] = useState([]);
  const [selectedMessageId, setSelectedMessageId] = useState(null);

  const { data: mailboxes = [], isLoading: loadingMailboxes } = useQuery({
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

  const queryParams = {
    limit: 20,
    ...(pageToken ? { page_token: pageToken } : {}),
    ...(selectedFolderId ? { in: selectedFolderId } : {}),
    ...(unreadOnly ? { unread: true } : {}),
    ...(searchText.trim() ? { subject: searchText.trim() } : {}),
  };

  const hasSearchFilters = Boolean(searchText.trim() || unreadOnly);

  const {
    data: messagesData,
    isLoading: loadingMessages,
    isError: isMessagesError,
    error: messagesError,
    refetch,
  } = useMailboxMessages(
    isDisconnected ? "" : activeMailboxId,
    queryParams,
    hasSearchFilters
  );

  const { data: folders = [] } = useMailboxFolders(
    isDisconnected ? "" : activeMailboxId
  );

  const {
    data: selectedMessage,
    isLoading: loadingDetail,
    isError: isDetailError,
    error: detailError,
  } = useMailboxMessage(
    isDisconnected ? "" : activeMailboxId,
    selectedMessageId
  );

  const messages = messagesData?.messages || [];
  const nextCursor = messagesData?.nextCursor || null;

  const isPermissionError =
    messagesError?.code === "MISSING_GMAIL_READ_PERMISSION" ||
    detailError?.code === "MISSING_GMAIL_READ_PERMISSION";

  function handleNextPage() {
    if (!nextCursor) return;
    setCursorHistory((prev) => [...prev, pageToken]);
    setPageToken(nextCursor);
    setSelectedMessageId(null);
  }

  function handlePrevPage() {
    if (cursorHistory.length === 0) return;
    const copy = [...cursorHistory];
    const prevToken = copy.pop();
    setCursorHistory(copy);
    setPageToken(prevToken);
    setSelectedMessageId(null);
  }

  return (
    <DashboardShell
      title="Mailbox Email"
      subtitle="Live messages fetched directly from Nylas (separate from Campaign Reply Inbox)"
    >
      {/* Top Controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeMailboxId}
            onChange={(e) => {
              setSelectedMailboxId(e.target.value);
              setSelectedFolderId("");
              setPageToken(undefined);
              setCursorHistory([]);
              setSelectedMessageId(null);
            }}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-800"
          >
            {mailboxes.length === 0 && (
              <option value="">No mailboxes connected</option>
            )}
            {mailboxes.map((mb) => (
              <option key={mb.id} value={mb.id}>
                {mb.emailAddress} ({mb.status})
              </option>
            ))}
          </select>

          <select
            value={selectedFolderId}
            onChange={(e) => {
              setSelectedFolderId(e.target.value);
              setPageToken(undefined);
              setCursorHistory([]);
              setSelectedMessageId(null);
            }}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-800"
          >
            <option value="">All Folders / Labels</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
                {typeof f.unread_count === "number"
                  ? ` (${f.unread_count})`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPageToken(undefined);
                setCursorHistory([]);
              }}
              placeholder="Search subject..."
              className="rounded-xl border border-stone-200 bg-white pl-8 pr-3 py-2 text-sm text-stone-800 w-52"
            />
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => {
                setUnreadOnly(e.target.checked);
                setPageToken(undefined);
                setCursorHistory([]);
              }}
            />
            Unread only
          </label>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={!activeMailboxId || isDisconnected}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* State Alerts */}
      {!loadingMailboxes && mailboxes.length === 0 && (
        <div className="rounded-2xl bg-white border border-stone-200 p-10 text-center space-y-3">
          <Mail className="h-8 w-8 text-stone-400 mx-auto" />
          <p className="text-sm text-stone-600">
            Connect a Gmail mailbox first to view your Nylas email inbox.
          </p>
          <Link
            href="/settings/mailboxes"
            className="inline-block rounded-xl bg-[#0f533a] text-white text-xs font-medium px-4 py-2"
          >
            Go to Mailbox Settings
          </Link>
        </div>
      )}

      {isDisconnected && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            <p className="font-semibold">Mailbox disconnected</p>
            <p className="text-xs mt-1">
              Reconnect <strong>{activeMailbox.emailAddress}</strong> in{" "}
              <Link href="/settings/mailboxes" className="underline font-medium">
                Mailbox Settings
              </Link>{" "}
              to read messages.
            </p>
          </div>
        </div>
      )}

      {isPermissionError && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-6 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" />
          <div className="text-sm text-rose-900">
            <p className="font-semibold">Gmail Read Permission Required</p>
            <p className="text-xs mt-1">
              {messagesError?.message || detailError?.message}
            </p>
            <Link
              href="/settings/mailboxes"
              className="inline-block mt-3 rounded-lg bg-rose-700 text-white text-xs font-medium px-3.5 py-1.5"
            >
              Reauthorize Mailbox
            </Link>
          </div>
        </div>
      )}

      {isMessagesError && !isPermissionError && !isDisconnected && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          {messagesError?.message || "Failed to load messages from Nylas"}
        </div>
      )}

      {/* Split List + Detail Pane */}
      {activeMailboxId && !isDisconnected && !isPermissionError && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Message List */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/70 shadow-2xs overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between text-xs text-stone-500">
              <span>{activeMailbox?.emailAddress}</span>
              <span>{messages.length} shown</span>
            </div>

            {loadingMessages ? (
              <div className="p-8 text-center text-sm text-stone-500">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                No messages found.
              </div>
            ) : (
              <div className="divide-y divide-stone-100 max-h-[600px] overflow-y-auto">
                {messages.map((msg) => {
                  const sender =
                    msg.from?.[0]?.name || msg.from?.[0]?.email || "Unknown";
                  const isSelected = selectedMessageId === msg.id;

                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => setSelectedMessageId(msg.id)}
                      className={`w-full text-left px-4 py-3.5 hover:bg-stone-50 transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                        isSelected ? "bg-[#0f533a]/5" : ""
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {msg.unread && (
                            <span className="h-2 w-2 rounded-full bg-[#0f533a] shrink-0" />
                          )}
                          <span
                            className={`text-xs truncate ${
                              msg.unread
                                ? "font-semibold text-stone-900"
                                : "font-medium text-stone-700"
                            }`}
                          >
                            {sender}
                          </span>
                          {msg.attachments?.length > 0 && (
                            <Paperclip className="h-3 w-3 text-stone-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-medium text-stone-800 truncate mt-0.5">
                          {msg.subject || "(no subject)"}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">
                          {msg.snippet || ""}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-stone-300 shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between bg-stone-50/50">
              <button
                type="button"
                disabled={cursorHistory.length === 0}
                onClick={handlePrevPage}
                className="rounded-lg border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!nextCursor}
                onClick={handleNextPage}
                className="rounded-lg border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-stone-200/70 shadow-2xs p-6 min-h-[420px]">
            {!selectedMessageId ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                Select a message to view its full content
              </div>
            ) : loadingDetail ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-500">
                Loading message body...
              </div>
            ) : isDetailError ? (
              <div className="text-sm text-rose-700">
                {detailError?.message || "Failed to load message details"}
              </div>
            ) : selectedMessage ? (
              <div className="space-y-4">
                <div className="border-b border-stone-100 pb-4">
                  <h2 className="text-lg font-semibold text-stone-900">
                    {selectedMessage.subject || "(no subject)"}
                  </h2>
                  <div className="mt-2 text-xs text-stone-600 space-y-1">
                    <p>
                      <strong>From:</strong>{" "}
                      {selectedMessage.from
                        ?.map((p) =>
                          p.name ? `${p.name} <${p.email}>` : p.email
                        )
                        .join(", ") || "—"}
                    </p>
                    <p>
                      <strong>To:</strong>{" "}
                      {selectedMessage.to?.map((p) => p.email).join(", ") || "—"}
                    </p>
                    <p>
                      <strong>Received:</strong>{" "}
                      {formatUnixDate(selectedMessage.date)}
                    </p>
                  </div>
                </div>

                {selectedMessage.attachments?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedMessage.attachments.map((att) => (
                      <span
                        key={att.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-xs text-stone-700"
                      >
                        <Paperclip className="h-3 w-3" />
                        {att.filename || "attachment"}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className="prose prose-sm max-w-none text-stone-800 overflow-x-auto"
                  dangerouslySetInnerHTML={{
                    __html:
                      selectedMessage.body ||
                      `<p>${selectedMessage.snippet || "(empty body)"}</p>`,
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
