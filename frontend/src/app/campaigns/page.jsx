"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ChevronRight,
  Clock,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AiWriteButton } from "@/components/AiWriteButton";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiClient } from "@/lib/axios";

const campaignSchema = z.object({
  name: z.string().min(2, "Campaign name is required"),
  description: z.string().optional(),
  mailboxId: z.string().min(1, "Select a connected mailbox"),
  steps: z
    .array(
      z.object({
        stepNumber: z.number().min(1),
        subject: z.string().min(1, "Subject is required"),
        body: z.string().min(1, "Body is required"),
        delayAfterPreviousMinutes: z.number().min(0),
      })
    )
    .min(2, "At least 2 steps are required"),
});

const STATUS_TABS = [
  "ALL",
  "active",
  "draft",
  "paused",
  "completed",
  "cancelled",
];

function StatusPill({ status }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-sky-50 text-sky-700 border-sky-200",
    draft: "bg-stone-100 text-stone-700 border-stone-200",
    paused: "bg-amber-50 text-amber-700 border-amber-200",
    cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

function CampaignsContent() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [statusTab, setStatusTab] = useState("ALL");
  const [search, setSearch] = useState("");

  const { data: campaignsData, isLoading } = useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/campaigns");
      return res.data.campaigns || [];
    },
  });

  const { data: mailboxesData } = useQuery({
    queryKey: ["mailboxes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/mailboxes");
      return (res.data.mailboxes || []).filter(
        (m) => m.status === "connected"
      );
    },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      description: "",
      mailboxId: "",
      steps: [
        {
          stepNumber: 1,
          subject: "Quick question about {{company}}",
          body: "Hi {{firstName}},\n\nNoticed your work at {{company}} as {{title}}.",
          delayAfterPreviousMinutes: 0,
        },
        {
          stepNumber: 2,
          subject: "Re: Quick question about {{company}}",
          body: "Hi {{firstName}},\n\nFollowing up on my previous note.",
          delayAfterPreviousMinutes: 5,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "steps",
  });

  const createMutation = useMutation({
    mutationFn: async (values) => {
      const payload = {
        ...values,
        steps: values.steps.map((s, idx) => ({
          ...s,
          stepNumber: idx + 1,
          delayAfterPreviousMinutes:
            idx === 0 ? 0 : Number(s.delayAfterPreviousMinutes || 0),
        })),
      };
      const res = await apiClient.post("/api/v1/campaigns", payload);
      return res.data.campaign;
    },
    onSuccess: () => {
      toast.success("Campaign created");
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      setShowCreate(false);
      reset();
    },
    onError: (err) => {
      toast.error(err.message || "Failed to create campaign");
    },
  });

  const campaigns = (campaignsData || []).filter((c) => {
    const matchesStatus = statusTab === "ALL" || c.status === statusTab;
    const matchesSearch =
      !search.trim() ||
      c.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.mailboxId?.emailAddress
        ?.toLowerCase()
        .includes(search.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const connectedMailboxes = mailboxesData || [];

  return (
    <DashboardShell
      title="Campaigns"
      subtitle="Compose multi-step outreach sequences and monitor prospect replies"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                statusTab === tab
                  ? "bg-[#0f533a] text-white"
                  : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campaigns..."
              className="rounded-xl border border-stone-200 bg-white pl-8 pr-3 py-2 text-xs text-stone-800 w-48 sm:w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-4 py-2.5 shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Compose Campaign
          </button>
        </div>
      </div>

      {/* Gmail-Style Campaign List */}
      <div className="rounded-2xl bg-white border border-stone-200/80 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-stone-500">
            Loading campaigns...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="p-14 text-center space-y-3">
            <Send className="h-8 w-8 text-stone-300 mx-auto" />
            <p className="text-sm font-medium text-stone-700">
              No campaigns found
            </p>
            <p className="text-xs text-stone-500">
              Click <strong>Compose Campaign</strong> to create your first
              multi-step email sequence.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {campaigns.map((c) => {
              const senderEmail = c.mailboxId?.emailAddress || "Unassigned";
              return (
                <Link
                  key={c.id}
                  href={`/campaigns/${c.id}`}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#faf9f6] transition-colors group"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#0f533a]/10 text-[#0f533a] flex items-center justify-center shrink-0 mt-0.5">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-sm font-semibold text-stone-900 group-hover:text-[#0f533a] transition-colors truncate">
                          {c.name}
                        </span>
                        <StatusPill status={c.status} />
                      </div>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        From: <span className="text-stone-700">{senderEmail}</span>
                        {c.description ? ` — ${c.description}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 shrink-0 text-xs text-stone-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-stone-400" />
                      {c.steps?.length || 0} steps
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-stone-400" />
                      {c.stats?.totalProspects || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {c.stats?.repliedCount || 0}
                    </span>
                    <ChevronRight className="h-4 w-4 text-stone-300 group-hover:text-stone-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Gmail-Compose Style Create Campaign Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-2xs p-4"
          onClick={() => setShowCreate(false)}
        >
          <form
            onSubmit={handleSubmit((values) => createMutation.mutate(values))}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-stone-200 overflow-hidden"
          >
            {/* Compose Header */}
            <div className="px-6 py-3.5 bg-[#0f533a] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                <h2 className="text-sm font-semibold">New Outreach Campaign</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Campaign Name
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Q4 Founder Outreach"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f533a]/30"
                  />
                  {errors.name && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    From (Connected Mailbox)
                  </label>
                  <select
                    {...register("mailboxId")}
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f533a]/30"
                  >
                    <option value="">Select connected mailbox...</option>
                    {connectedMailboxes.map((mb) => (
                      <option key={mb.id} value={mb.id}>
                        {mb.emailAddress} ({mb.provider})
                      </option>
                    ))}
                  </select>
                  {errors.mailboxId && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.mailboxId.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <input
                  {...register("description")}
                  placeholder="Optional description or campaign goal..."
                  className="w-full border-b border-stone-200 pb-2 text-xs text-stone-700 focus:outline-none focus:border-[#0f533a]"
                />
              </div>

              {/* Variable Hint Chips */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                <span>Variables:</span>
                {[
                  "{{firstName}}",
                  "{{lastName}}",
                  "{{email}}",
                  "{{company}}",
                  "{{title}}",
                ].map((v) => (
                  <code
                    key={v}
                    className="rounded-md bg-stone-100 px-2 py-0.5 text-stone-700 font-mono"
                  >
                    {v}
                  </code>
                ))}
              </div>

              {/* Steps */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Email Sequence ({fields.length} steps)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      append({
                        stepNumber: fields.length + 1,
                        subject: "",
                        body: "",
                        delayAfterPreviousMinutes: 1440,
                      })
                    }
                    className="text-xs font-medium text-[#0f533a] hover:underline cursor-pointer"
                  >
                    + Add follow-up step
                  </button>
                </div>

                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-xl border border-stone-200 bg-[#faf9f6] overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-white border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0f533a]">
                        Step {index + 1}
                        {index === 0 ? " (Initial Email)" : " (Follow-up)"}
                      </span>
                      <div className="flex items-center gap-3">
                        <AiWriteButton
                          mode="campaign"
                          placeholder="e.g. Short cold outreach asking for a 15-min demo"
                          context={{ stepNumber: index + 1 }}
                          onGenerated={(draft) => {
                            if (draft.subject) {
                              setValue(`steps.${index}.subject`, draft.subject, {
                                shouldValidate: true,
                                shouldDirty: true,
                              });
                            }
                            setValue(`steps.${index}.body`, draft.body, {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }}
                        />
                        <div className="flex items-center gap-1.5 text-xs text-stone-500">
                          <span>Delay (mins):</span>
                          <input
                            type="number"
                            disabled={index === 0}
                            {...register(
                              `steps.${index}.delayAfterPreviousMinutes`,
                              { valueAsNumber: true }
                            )}
                            className="w-20 rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs disabled:bg-stone-100"
                          />
                        </div>
                        {fields.length > 2 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-rose-600 hover:text-rose-700 cursor-pointer"
                            title="Remove step"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <input
                        {...register(`steps.${index}.subject`)}
                        placeholder="Subject line..."
                        className="w-full border-b border-stone-200 bg-transparent pb-2 text-sm font-medium text-stone-900 focus:outline-none focus:border-[#0f533a]"
                      />
                      <textarea
                        rows={3}
                        {...register(`steps.${index}.body`)}
                        placeholder="Write your email body..."
                        className="w-full bg-transparent text-sm text-stone-800 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 bg-stone-50 border-t border-stone-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="rounded-xl bg-[#0f533a] hover:bg-[#0c442f] text-white px-5 py-2 text-xs font-medium disabled:opacity-60 cursor-pointer"
              >
                {createMutation.isPending ? "Saving..." : "Save Campaign"}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

export default function CampaignsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center text-sm text-stone-500">
          Loading campaigns...
        </div>
      }
    >
      <CampaignsContent />
    </Suspense>
  );
}
