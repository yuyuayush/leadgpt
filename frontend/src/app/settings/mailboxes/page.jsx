"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, RefreshCw, Unlink } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

function getOAuthBanner(oauthStatus, oauthError) {
  if (!oauthStatus) return null;

  if (oauthStatus === "connected") {
    return { tone: "success", text: "Mailbox connected successfully." };
  }
  if (oauthStatus === "cancelled") {
    return {
      tone: "warning",
      text: "Authorization cancelled. No mailbox was connected.",
    };
  }
  if (oauthStatus === "failed") {
    if (oauthError === "grant_verification_failed") {
      return {
        tone: "error",
        text: "Grant verification failed. Please try reconnecting your mailbox.",
      };
    }
    return {
      tone: "error",
      text: "Authorization failed. Please try again.",
    };
  }
  return null;
}

function MailboxSettingsContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const oauthStatus = searchParams.get("oauth_status");
  const oauthError = searchParams.get("oauth_error");
  const banner = getOAuthBanner(oauthStatus, oauthError);

  const [connecting, setConnecting] = useState(false);

  const { data: mailboxes = [], isLoading } = useQuery({
    queryKey: ["mailboxes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/mailboxes");
      return res.data.mailboxes || [];
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (mailboxId) => {
      await apiClient.delete(`/api/v1/mailboxes/${mailboxId}`);
    },
    onSuccess: () => {
      toast.success("Mailbox disconnected");
      queryClient.invalidateQueries({ queryKey: ["mailboxes"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to disconnect mailbox");
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (mailboxId) => {
      const res = await apiClient.get(
        `/api/v1/mailboxes/${mailboxId}/connection-status`
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(`Live grant status: ${res.liveStatus}`);
      queryClient.invalidateQueries({ queryKey: ["mailboxes"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to verify connection");
    },
  });

  async function handleConnectGmail() {
    setConnecting(true);
    try {
      const res = await apiClient.get(
        "/api/v1/mailboxes/nylas/connect?provider=google"
      );
      if (!res.data?.authorizationUrl) {
        throw new Error("Missing authorization URL from server");
      }
      window.location.assign(res.data.authorizationUrl);
    } catch (err) {
      toast.error(err.message || "Unable to start Gmail OAuth flow");
      setConnecting(false);
    }
  }

  return (
    <DashboardShell
      title="Mailbox Settings"
      subtitle="Connect and manage Gmail sender mailboxes via Nylas Hosted OAuth"
    >
      <div className="flex justify-end mb-6">
        <button
          type="button"
          onClick={handleConnectGmail}
          disabled={connecting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-sm font-medium px-5 py-2.5 shadow-xs disabled:opacity-60 cursor-pointer"
        >
          <Mail className="h-4 w-4" />
          {connecting ? "Redirecting to Nylas..." : "Connect Gmail"}
        </button>
      </div>

      {banner && (
        <div
          className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
            banner.tone === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : banner.tone === "warning"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      <section className="rounded-2xl border border-stone-200/70 bg-white shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900">
            Connected Mailboxes
          </h2>
          <span className="text-xs text-stone-400">
            {mailboxes.length} total
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading mailboxes...
          </div>
        ) : mailboxes.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-stone-500">
            No mailboxes connected yet. Click <strong>Connect Gmail</strong> to
            authorize your first sender account.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {mailboxes.map((mb) => {
              const isConnected = mb.status === "connected";
              const isBusy =
                disconnectMutation.isPending || verifyMutation.isPending;

              return (
                <div
                  key={mb.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-semibold text-stone-900">
                        {mb.emailAddress}
                      </span>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium uppercase text-stone-600">
                        {mb.provider}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          isConnected
                            ? "bg-emerald-50 text-emerald-700"
                            : mb.status === "error"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {mb.status}
                      </span>
                    </div>

                    <div className="text-xs text-stone-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        Connected:{" "}
                        {mb.connectedAt
                          ? new Date(mb.connectedAt).toLocaleDateString()
                          : "—"}
                      </span>
                      <span>
                        Daily Quota: {mb.dailySentCount} / {mb.dailySendLimit}{" "}
                        ({mb.quotaDate})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => verifyMutation.mutate(mb.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" /> Verify
                    </button>

                    {isConnected && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => disconnectMutation.mutate(mb.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                      >
                        <Unlink className="h-3 w-3" /> Disconnect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}

export default function MailboxSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center text-sm text-stone-500">
          Loading mailbox settings...
        </div>
      }
    >
      <MailboxSettingsContent />
    </Suspense>
  );
}
