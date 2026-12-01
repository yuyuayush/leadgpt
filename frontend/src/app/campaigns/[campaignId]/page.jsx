"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  Pause,
  Play,
  Square,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

function CampaignDetailContent() {
  const params = useParams();
  const campaignId = String(params.campaignId);
  const queryClient = useQueryClient();

  const [csvFile, setCsvFile] = useState(null);
  const [importSummary, setImportSummary] = useState(null);

  const { data: campaign, isLoading } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: async () => {
      const res = await apiClient.get(`/api/v1/campaigns/${campaignId}`);
      return res.data.campaign;
    },
  });

  const importMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiClient.post(
        `/api/v1/campaigns/${campaignId}/prospects/import`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data;
    },
    onSuccess: (summary) => {
      setImportSummary(summary);
      setCsvFile(null);
      toast.success(`Imported ${summary.importedCount} prospects`);
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    },
    onError: (err) => {
      toast.error(err.message || "CSV import failed");
    },
  });

  const activateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(
        `/api/v1/campaigns/${campaignId}/activate`
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(
        `Campaign activated! ${res.scheduledCount} jobs queued (${res.deliveryMode}).`
      );
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to activate campaign");
    },
  });

  const stopMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(
        `/api/v1/campaigns/${campaignId}/stop`
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(
        `Campaign stopped! ${res.cancelledJobsCount} scheduled job(s) cancelled.`
      );
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to stop campaign");
    },
  });

  const pauseMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(
        `/api/v1/campaigns/${campaignId}/pause`
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("Campaign paused");
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to pause campaign");
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(
        `/api/v1/campaigns/${campaignId}/resume`
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(`Campaign resumed! ${res.resumedCount} job(s) scheduled.`);
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to resume campaign");
    },
  });

  return (
    <DashboardShell
      title={campaign?.name || "Campaign Details"}
      subtitle={
        campaign?.mailboxId?.emailAddress
          ? `Sending from ${campaign.mailboxId.emailAddress}`
          : "Sequence steps, CSV prospects, and delivery progress"
      }
    >
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to campaigns
        </Link>

        <div className="flex items-center gap-3">
          {campaign && (
            <span className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium capitalize text-stone-700">
              Status: {campaign.status}
            </span>
          )}
          {campaign && campaign.status === "draft" && (
            <button
              type="button"
              disabled={activateMutation.isPending}
              onClick={() => activateMutation.mutate()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-5 py-2.5 shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              {activateMutation.isPending
                ? "Activating..."
                : "Activate Campaign"}
            </button>
          )}
          {campaign && campaign.status === "active" && (
            <button
              type="button"
              disabled={pauseMutation.isPending}
              onClick={() => pauseMutation.mutate()}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium px-5 py-2.5 shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5" />
              {pauseMutation.isPending ? "Pausing..." : "Pause Campaign"}
            </button>
          )}
          {campaign && campaign.status === "paused" && (
            <button
              type="button"
              disabled={resumeMutation.isPending}
              onClick={() => resumeMutation.mutate()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-5 py-2.5 shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              {resumeMutation.isPending ? "Resuming..." : "Resume Campaign"}
            </button>
          )}
          {campaign &&
            (campaign.status === "active" || campaign.status === "paused") && (
              <button
                type="button"
                disabled={stopMutation.isPending}
                onClick={() => stopMutation.mutate()}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium px-5 py-2.5 shadow-xs disabled:opacity-60 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5" />
                {stopMutation.isPending ? "Stopping..." : "Stop Campaign"}
              </button>
            )}
        </div>
      </div>

      {isLoading || !campaign ? (
        <div className="rounded-2xl bg-white border border-stone-200/70 p-10 text-center text-sm text-stone-500">
          Loading campaign...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Sequence Thread + CSV Import */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Gmail-like Sequence Cards */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-stone-200/80 p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h2 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#0f533a]" />
                  Email Sequence ({campaign.steps?.length || 0} steps)
                </h2>
                <span className="text-xs text-stone-500">
                  From: {campaign.mailboxId?.emailAddress || "—"}
                </span>
              </div>

              <div className="space-y-4">
                {campaign.steps?.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="rounded-xl border border-stone-200/80 bg-[#faf9f6] overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-white border-b border-stone-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0f533a]">
                        Step {step.stepNumber}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                        <Clock className="h-3 w-3" />
                        {step.delayAfterPreviousMinutes === 0
                          ? "Sent immediately"
                          : `Wait ${step.delayAfterPreviousMinutes} min after previous`}
                      </span>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <p className="text-sm font-semibold text-stone-900">
                        {step.subject}
                      </p>
                      <p className="text-xs text-stone-700 whitespace-pre-line leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: CSV Upload Card */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-stone-200/80 p-6 shadow-2xs space-y-4 h-fit">
              <h2 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0f533a]" />
                Import Prospects (CSV)
              </h2>
              <p className="text-xs text-stone-500">
                Required columns: <code>firstName</code>, <code>lastName</code>,{" "}
                <code>email</code>, <code>company</code>, <code>title</code>.
              </p>

              <div className="rounded-xl border border-dashed border-stone-300 bg-[#faf9f6] p-4 space-y-3">
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0f533a]/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#0f533a]"
                />
                <button
                  type="button"
                  disabled={!csvFile || importMutation.isPending}
                  onClick={() => csvFile && importMutation.mutate(csvFile)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-4 py-2.5 disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {importMutation.isPending ? "Importing..." : "Upload CSV"}
                </button>
              </div>

              {importSummary && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 text-xs space-y-1.5">
                  <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    {importSummary.importedCount} imported,{" "}
                    {importSummary.skippedCount} skipped
                  </p>
                  {importSummary.validationErrors?.length > 0 && (
                    <ul className="list-disc list-inside text-rose-700 space-y-0.5 pt-1">
                      {importSummary.validationErrors.map((err, i) => (
                        <li key={i}>
                          Row {err.rowNumber}: {err.reason}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Enrolled Prospects Table */}
          <div className="rounded-2xl bg-white border border-stone-200/80 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-900">
                Enrolled Prospects ({campaign.prospects?.length || 0})
              </h2>
            </div>

            {!campaign.prospects?.length ? (
              <div className="p-10 text-center text-sm text-stone-500">
                No prospects enrolled yet. Upload a CSV above to enroll
                prospects.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50/70 border-b border-stone-100 text-xs text-stone-500">
                    <tr>
                      <th className="px-6 py-3 font-medium">Prospect</th>
                      <th className="px-6 py-3 font-medium">Step</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium">Last Sent</th>
                      <th className="px-6 py-3 font-medium">Next Scheduled</th>
                      <th className="px-6 py-3 font-medium">Reply / Stop</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {campaign.prospects.map((cp) => {
                      const p = cp.prospectId || {};
                      const fullName =
                        [p.firstName, p.lastName].filter(Boolean).join(" ") ||
                        "—";
                      return (
                        <tr key={cp.id} className="hover:bg-stone-50/60">
                          <td className="px-6 py-3.5">
                            <p className="text-sm font-medium text-stone-900">
                              {fullName}
                            </p>
                            <p className="text-xs text-stone-500">{p.email}</p>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-stone-600">
                            Step {cp.nextStepIndex + 1}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-stone-700">
                              {cp.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-stone-500">
                            {cp.lastSentAt
                              ? new Date(cp.lastSentAt).toLocaleString()
                              : "—"}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-stone-500">
                            {cp.nextSendAt
                              ? new Date(cp.nextSendAt).toLocaleString()
                              : "—"}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-stone-600">
                            {cp.repliedAt
                              ? `Replied (${new Date(cp.repliedAt).toLocaleDateString()})`
                              : cp.stopReason || "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function CampaignDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center text-sm text-stone-500">
          Loading campaign...
        </div>
      }
    >
      <CampaignDetailContent />
    </Suspense>
  );
}
