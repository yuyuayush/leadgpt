"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, MoreHorizontal, RefreshCw, Send, Tag } from "lucide-react";
import { toast } from "sonner";
import { AiWriteButton } from "@/components/AiWriteButton";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

const CLASSIFICATIONS = [
  "ALL",
  "INTERESTED",
  "NOT_INTERESTED",
  "OOO_AUTOMATED",
  "OTHER",
];

function decodeEntities(text = "") {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function splitReplyAndQuote(rawText = "") {
  const clean = decodeEntities(rawText).trim();
  if (!clean) {
    return { latest: "(empty body)", quoted: "" };
  }

  // Match Gmail-style quote header: "On Mon, 30 Nov 2026, 21:50 ... wrote:"
  const quoteMatch = clean.match(
    /\s+(On\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s+\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}[\s\S]*?wrote:[\s\S]*)$/i
  );

  if (quoteMatch && quoteMatch.index !== undefined && quoteMatch.index > 0) {
    return {
      latest: clean.slice(0, quoteMatch.index).trim(),
      quoted: quoteMatch[1].trim(),
    };
  }

  return { latest: clean, quoted: "" };
}

function getInitials(nameOrEmail = "") {
  const clean = nameOrEmail.trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function ClassificationBadge({ label }) {
  const styles = {
    INTERESTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    NOT_INTERESTED: "bg-rose-50 text-rose-700 border-rose-200",
    OOO_AUTOMATED: "bg-amber-50 text-amber-700 border-amber-200",
    OTHER: "bg-stone-100 text-stone-700 border-stone-200",
  };
  return (
    <span
      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
        styles[label] || styles.OTHER
      }`}
    >
      {label || "OTHER"}
    </span>
  );
}

export default function InboxPage() {
  const [filter, setFilter] = useState("ALL");
  const [campaignFilter, setCampaignFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState(null);
  const [showQuoted, setShowQuoted] = useState(false);
  const [replyText, setReplyText] = useState("");
  const queryClient = useQueryClient();

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/campaigns");
      return res.data.campaigns || [];
    },
  });

  const { data: rawReplies = [], isLoading } = useQuery({
    queryKey: ["inbox", filter],
    queryFn: async () => {
      const params =
        filter !== "ALL" ? { classification: filter } : undefined;
      const res = await apiClient.get("/api/v1/inbox", { params });
      return res.data.replies || [];
    },
  });

  const replies = rawReplies.filter(
    (r) =>
      campaignFilter === "ALL" ||
      String(r.campaignId?._id || r.campaignId) === campaignFilter
  );

  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post("/api/v1/inbox/sync");
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(`Synced ${res.syncedMessages} message(s) from Nylas`);
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to sync replies from Nylas");
    },
  });

  const sendReplyMutation = useMutation({
    mutationFn: async ({ replyId, body }) => {
      const res = await apiClient.post(`/api/v1/inbox/${replyId}/reply`, {
        body,
      });
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(
        res.deliveryMode === "dry_run"
          ? "Reply simulated (DRY_RUN mode)"
          : "Reply sent via Nylas!"
      );
      setReplyText("");
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send reply");
    },
  });

  const updateClassificationMutation = useMutation({
    mutationFn: async ({ replyId, classification }) => {
      const res = await apiClient.patch(
        `/api/v1/inbox/${replyId}/classification`,
        { classification }
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(`Updated classification to ${res.classification}`);
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update classification");
    },
  });

  const activeReply =
    replies.find((r) => r.id === selectedId) || replies[0] || null;
  const activeParsed = activeReply
    ? splitReplyAndQuote(activeReply.bodyText)
    : { latest: "", quoted: "" };

  return (
    <DashboardShell
      title="Campaign Replies"
      subtitle="Matched prospect replies from your outreach campaigns"
    >
      {/* Top Filter & Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          {CLASSIFICATIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setFilter(c);
                setSelectedId(null);
                setShowQuoted(false);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === c
                  ? "bg-[#0f533a] text-white"
                  : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={campaignFilter}
            onChange={(e) => {
              setCampaignFilter(e.target.value);
              setSelectedId(null);
              setShowQuoted(false);
            }}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700"
          >
            <option value="ALL">All Campaigns</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={syncMutation.isPending}
            onClick={() => syncMutation.mutate()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-4 py-2 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                syncMutation.isPending ? "animate-spin" : ""
              }`}
            />
            {syncMutation.isPending ? "Syncing..." : "Sync Replies"}
          </button>
        </div>
      </div>

      {/* Gmail-Style Split Inbox */}
      {isLoading ? (
        <div className="rounded-2xl bg-white border border-stone-200/70 p-12 text-center text-sm text-stone-500">
          Loading campaign replies...
        </div>
      ) : replies.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200/70 p-12 text-center space-y-2">
          <Mail className="h-8 w-8 text-stone-300 mx-auto" />
          <p className="text-sm font-medium text-stone-700">
            {filter === "ALL"
              ? "No matched campaign replies yet"
              : `No ${filter} replies found`}
          </p>
          <p className="text-xs text-stone-500">
            When a prospect replies to one of your campaigns, it will appear
            here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Thread List */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs overflow-hidden divide-y divide-stone-100 max-h-[680px] overflow-y-auto">
            {replies.map((r) => {
              const prospectName =
                [r.prospectId?.firstName, r.prospectId?.lastName]
                  .filter(Boolean)
                  .join(" ") || r.from;
              const { latest } = splitReplyAndQuote(r.bodyText);
              const isActive = activeReply?.id === r.id;

              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(r.id);
                    setShowQuoted(false);
                  }}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                    isActive
                      ? "bg-[#0f533a]/5 border-l-4 border-l-[#0f533a]"
                      : "hover:bg-stone-50"
                  }`}
                >
                  <div className="h-9 w-9 rounded-full bg-[#0f533a]/10 text-[#0f533a] flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                    {getInitials(prospectName)}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-stone-900 truncate">
                        {prospectName}
                      </span>
                      <span className="text-[11px] text-stone-400 shrink-0">
                        {new Date(r.receivedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-stone-800 truncate">
                      {r.subject || "(no subject)"}
                    </p>

                    <p className="text-xs text-stone-500 truncate">{latest}</p>

                    <div className="flex items-center gap-2 pt-0.5">
                      <ClassificationBadge label={r.classification} />
                      {r.campaignId?.name && (
                        <span className="text-[10px] text-stone-400 truncate">
                          {r.campaignId.name}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Gmail-Style Reading Pane */}
          {activeReply && (
            <div className="lg:col-span-7 rounded-2xl bg-white border border-stone-200/80 shadow-2xs p-6 space-y-5">
              {/* Subject & Tags */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold text-stone-900">
                    {activeReply.subject || "(no subject)"}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <ClassificationBadge label={activeReply.classification} />
                    <select
                      aria-label="Change reply classification"
                      value={activeReply.classification || "OTHER"}
                      disabled={updateClassificationMutation.isPending}
                      onChange={(e) =>
                        updateClassificationMutation.mutate({
                          replyId: activeReply.id,
                          classification: e.target.value,
                        })
                      }
                      className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700 cursor-pointer disabled:opacity-60"
                    >
                      {CLASSIFICATIONS.filter((c) => c !== "ALL").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {activeReply.campaignId?.name && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                        <Tag className="h-3 w-3 text-stone-500" />
                        {activeReply.campaignId.name}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs text-stone-400">
                  {new Date(activeReply.receivedAt).toLocaleString()}
                </span>
              </div>

              {/* Sender Header */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#0f533a] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  {getInitials(
                    [
                      activeReply.prospectId?.firstName,
                      activeReply.prospectId?.lastName,
                    ]
                      .filter(Boolean)
                      .join(" ") || activeReply.from
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900">
                    {[
                      activeReply.prospectId?.firstName,
                      activeReply.prospectId?.lastName,
                    ]
                      .filter(Boolean)
                      .join(" ") || activeReply.from}{" "}
                    <span className="font-normal text-xs text-stone-500">
                      &lt;{activeReply.from}&gt;
                    </span>
                  </p>
                  <p className="text-xs text-stone-500">
                    to {activeReply.mailboxId?.emailAddress || activeReply.to}
                  </p>
                </div>
              </div>

              {/* Clean Latest Reply Body */}
              <div className="rounded-xl bg-[#faf9f6] border border-stone-100 p-4 text-sm text-stone-800 leading-relaxed whitespace-pre-line">
                {activeParsed.latest}
              </div>

              {/* Collapsible Quoted Thread History */}
              {activeParsed.quoted && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowQuoted((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600 cursor-pointer"
                    title="Toggle quoted thread"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                    {showQuoted ? "Hide quoted thread" : "Show quoted thread"}
                  </button>

                  {showQuoted && (
                    <div className="border-l-2 border-stone-300 pl-4 py-1 text-xs text-stone-500 leading-relaxed whitespace-pre-line">
                      {activeParsed.quoted}
                    </div>
                  )}
                </div>
              )}

              {/* Outbound Replies Sent from Leadgpt */}
              {activeReply.sentReplies?.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-stone-100">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Your Replies
                  </p>
                  {activeReply.sentReplies.map((sr) => (
                    <div
                      key={sr.id}
                      className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-emerald-950">
                          You ({sr.from})
                        </span>
                        <span className="text-[11px] text-emerald-700">
                          {sr.deliveryMode === "dry_run" ? "Simulated • " : ""}
                          {new Date(sr.sentAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-sm text-stone-800 whitespace-pre-line leading-relaxed">
                        {decodeEntities(
                          (sr.body || "")
                            .replace(/<br\s*\/?>/gi, "\n")
                            .replace(/<[^>]+>/g, "")
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Production Reply Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyText.trim()) return;
                  sendReplyMutation.mutate({
                    replyId: activeReply.id,
                    body: replyText.trim(),
                  });
                }}
                className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span>
                    Reply to <strong className="text-stone-800">{activeReply.from}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <span>
                      From: {activeReply.mailboxId?.emailAddress || activeReply.to}
                    </span>
                    <AiWriteButton
                      mode="reply"
                      placeholder="e.g. Confirm Thursday 3pm call and ask for invite"
                      context={{
                        recipientEmail: activeReply.from,
                        recipientName: [
                          activeReply.prospectId?.firstName,
                          activeReply.prospectId?.lastName,
                        ]
                          .filter(Boolean)
                          .join(" ") || undefined,
                        originalSubject: activeReply.subject,
                        originalMessage: activeParsed.latest,
                      }}
                      onGenerated={(draft) => setReplyText(draft.body)}
                    />
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && replyText.trim()) {
                      e.preventDefault();
                      sendReplyMutation.mutate({
                        replyId: activeReply.id,
                        body: replyText.trim(),
                      });
                    }
                  }}
                  placeholder="Write your reply... (Ctrl+Enter to send)"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#0f533a]/30 resize-y"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!replyText.trim() || sendReplyMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-5 py-2.5 shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sendReplyMutation.isPending ? "Sending..." : "Send Reply"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
