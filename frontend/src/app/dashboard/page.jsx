"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Inbox,
  Mail,
  MessageSquare,
  Plus,
  Send,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

function StatusBadge({ status }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    completed: "bg-sky-50 text-sky-700 border-sky-200/70",
    draft: "bg-stone-100 text-stone-600 border-stone-200",
    paused: "bg-amber-50 text-amber-700 border-amber-200/70",
    cancelled: "bg-rose-50 text-rose-700 border-rose-200/70",
  };
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

function ClassificationPill({ label }) {
  const styles = {
    INTERESTED: "bg-emerald-50 text-emerald-700",
    NOT_INTERESTED: "bg-rose-50 text-rose-700",
    OOO_AUTOMATED: "bg-amber-50 text-amber-700",
    OTHER: "bg-stone-100 text-stone-600",
  };
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
        styles[label] || styles.OTHER
      }`}
    >
      {label || "OTHER"}
    </span>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/dashboard/stats");
      return res.data;
    },
  });

  const metrics = data?.metrics || {
    totalProspects: 0,
    totalRealEmailsSent: 0,
    totalSimulatedEmails: 0,
    totalReplies: 0,
    interestedReplies: 0,
    failedSends: 0,
    activeCampaigns: 0,
  };

  const dailySeries = data?.dailySeries || [];
  const maxSent = Math.max(1, ...dailySeries.map((d) => d.sent));

  return (
    <DashboardShell subtitle="Real-time outreach metrics, campaigns, and reply activity">
      {isError && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error?.message || "Failed to load dashboard metrics"}
        </div>
      )}

      {/* Row 1: 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl bg-white border border-stone-200/70 p-5 shadow-2xs">
          <div className="flex items-center gap-2.5 text-sm font-medium text-stone-700">
            <span className="h-8 w-8 rounded-full bg-emerald-50 text-[#0f533a] flex items-center justify-center">
              <Send className="h-4 w-4" />
            </span>
            Emails sent (real)
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-stone-900">
                {isLoading ? "—" : metrics.totalRealEmailsSent}
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                {metrics.activeCampaigns} active campaigns
              </p>
            </div>
            <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
              {metrics.totalSimulatedEmails} dry-run
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/70 p-5 shadow-2xs">
          <div className="flex items-center gap-2.5 text-sm font-medium text-stone-700">
            <span className="h-8 w-8 rounded-full bg-emerald-50 text-[#0f533a] flex items-center justify-center">
              <Users className="h-4 w-4" />
            </span>
            Total prospects
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-stone-900">
                {isLoading ? "—" : metrics.totalProspects}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Deduplicated contacts
              </p>
            </div>
            <Link
              href="/campaigns"
              className="rounded-lg bg-stone-100 hover:bg-stone-200/70 px-2.5 py-1 text-[11px] font-medium text-stone-700"
            >
              View campaigns
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/70 p-5 shadow-2xs">
          <div className="flex items-center gap-2.5 text-sm font-medium text-stone-700">
            <span className="h-8 w-8 rounded-full bg-emerald-50 text-[#0f533a] flex items-center justify-center">
              <MessageSquare className="h-4 w-4" />
            </span>
            Replies received
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-stone-900">
                {isLoading ? "—" : metrics.totalReplies}
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                {metrics.interestedReplies} interested
              </p>
            </div>
            <Link
              href="/inbox"
              className="rounded-lg bg-stone-100 hover:bg-stone-200/70 px-2.5 py-1 text-[11px] font-medium text-stone-700"
            >
              Open inbox
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/70 p-5 shadow-2xs">
          <div className="flex items-center gap-2.5 text-sm font-medium text-stone-700">
            <span className="h-8 w-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </span>
            Failed sends
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-stone-900">
                {isLoading ? "—" : metrics.failedSends}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Terminal &amp; dead-letter
              </p>
            </div>
            <Link
              href="/jobs"
              className="rounded-lg bg-stone-100 hover:bg-stone-200/70 px-2.5 py-1 text-[11px] font-medium text-stone-700"
            >
              Inspect jobs
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/70 p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                Emails sent per day
              </h2>
              <p className="text-xs text-stone-500">
                Last 5 UTC days (real outbound sends only)
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-200/70 px-3 py-1.5 text-xs font-medium text-stone-700">
              Total: {metrics.totalRealEmailsSent}
            </div>
          </div>

          <div className="h-52 flex items-end gap-3 pt-4 border-b border-stone-100 pb-2">
            {dailySeries.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                No send activity yet
              </div>
            ) : (
              dailySeries.map((day) => {
                const heightPct = Math.max(
                  10,
                  Math.round((day.sent / maxSent) * 100)
                );
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                  >
                    <span className="text-[11px] font-semibold text-stone-700">
                      {day.sent}
                    </span>
                    <div
                      className="w-full rounded-t-md border-t-4 border-[#0f533a] transition-all"
                      style={{
                        height: `${heightPct}%`,
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, #0f533a, #0f533a 3px, #2b6f55 3px, #2b6f55 6px)",
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {dailySeries.map((day) => (
              <span
                key={day.date}
                className="flex-1 text-center text-xs font-medium text-stone-500"
              >
                {day.label}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Actions 2x2 */}
        <div className="rounded-2xl bg-white border border-stone-200/70 p-6 shadow-2xs flex flex-col justify-between">
          <h2 className="text-base font-semibold text-stone-900 mb-4">
            Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-3 flex-1">
            <Link
              href="/campaigns"
              className="rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span className="text-xs font-medium">New campaign</span>
            </Link>

            <Link
              href="/settings/mailboxes"
              className="rounded-xl bg-[#edf2ef] hover:bg-[#e1ebe5] text-stone-800 p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
            >
              <Mail className="h-5 w-5 text-[#0f533a]" />
              <span className="text-xs font-medium">Connect Gmail</span>
            </Link>

            <Link
              href="/inbox"
              className="rounded-xl bg-[#edf2ef] hover:bg-[#e1ebe5] text-stone-800 p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
            >
              <Inbox className="h-5 w-5 text-[#0f533a]" />
              <span className="text-xs font-medium">View inbox</span>
            </Link>

            <Link
              href="/jobs"
              className="rounded-xl bg-[#edf2ef] hover:bg-[#e1ebe5] text-stone-800 p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
            >
              <Activity className="h-5 w-5 text-[#0f533a]" />
              <span className="text-xs font-medium">Monitor jobs</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Recent Campaigns Table + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/70 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-stone-900">
              Recent campaigns
            </h2>
            <Link
              href="/campaigns"
              className="text-xs font-medium text-[#0f533a] hover:underline"
            >
              View all
            </Link>
          </div>

          {!data?.recentCampaigns?.length ? (
            <div className="py-10 text-center text-sm text-stone-500">
              No campaigns created yet. Click <strong>New campaign</strong> to
              get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-xs text-stone-400">
                    <th className="pb-3 font-medium">Campaign</th>
                    <th className="pb-3 font-medium">Created</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.recentCampaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 font-medium text-stone-900">
                        {c.name}
                      </td>
                      <td className="py-3.5 text-xs text-stone-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/campaigns/${c.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0f533a] hover:underline"
                        >
                          Open <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-stone-200/70 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-stone-900">
              Recent replies
            </h2>
            <Link
              href="/inbox"
              className="text-xs font-medium text-[#0f533a] hover:underline"
            >
              Inbox
            </Link>
          </div>

          {!data?.recentActivity?.length ? (
            <div className="py-10 text-center text-sm text-stone-500">
              No inbound replies recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 truncate">
                      {item.from}
                    </p>
                    <p className="text-xs text-stone-500 truncate">
                      {item.subject}
                    </p>
                    <div className="mt-1">
                      <ClassificationPill label={item.classification} />
                    </div>
                  </div>
                  <span className="text-[11px] text-stone-400 shrink-0">
                    {new Date(item.receivedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
