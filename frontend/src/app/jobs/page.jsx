"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

const JOB_STATUSES = [
  "ALL",
  "scheduled",
  "queued",
  "processing",
  "retrying",
  "sent",
  "failed",
  "dead_letter",
  "cancelled",
  "simulated",
  "unknown",
];

export default function JobsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const queryClient = useQueryClient();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs", statusFilter],
    queryFn: async () => {
      const params =
        statusFilter !== "ALL" ? { status: statusFilter } : undefined;
      const res = await apiClient.get("/api/v1/jobs", { params });
      return res.data.jobs || [];
    },
  });

  const retryMutation = useMutation({
    mutationFn: async (jobId) => {
      await apiClient.post(`/api/v1/jobs/${jobId}/retry`);
    },
    onSuccess: () => {
      toast.success("Job re-queued for sending");
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => {
      toast.error(err.message || "Retry failed");
    },
  });

  return (
    <DashboardShell
      title="Send Jobs"
      subtitle="Monitor BullMQ-backed outbound email jobs, retries, and failures"
    >
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {JOB_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
              statusFilter === s
                ? "bg-[#0f533a] text-white"
                : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-stone-200/70 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading send jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-sm text-stone-500">
            No jobs found for this status.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50/70 border-b border-stone-100 text-xs text-stone-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Campaign</th>
                  <th className="px-6 py-3 font-medium">Recipient</th>
                  <th className="px-6 py-3 font-medium">Step</th>
                  <th className="px-6 py-3 font-medium">Mode</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Due / Error</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {jobs.map((job) => {
                  const canRetry =
                    job.status === "failed" || job.status === "dead_letter";
                  return (
                    <tr key={job.id}>
                      <td className="px-6 py-3.5 font-medium text-stone-900">
                        {job.campaignId?.name || "—"}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-stone-600">
                        {job.prospectId?.email || "—"}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-stone-600">
                        Step {job.stepIndex + 1}
                      </td>
                      <td className="px-6 py-3.5 text-xs uppercase text-stone-500">
                        {job.deliveryMode}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-lg bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-stone-500 max-w-xs truncate">
                        {job.lastError
                          ? job.lastError
                          : new Date(job.dueAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        {canRetry && (
                          <button
                            type="button"
                            disabled={retryMutation.isPending}
                            onClick={() => retryMutation.mutate(job.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                          >
                            <RotateCw className="h-3 w-3" /> Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
