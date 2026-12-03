"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/axios";

const TONES = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "concise", label: "Concise" },
  { value: "persuasive", label: "Persuasive" },
];

export function AiWriteButton({
  mode = "reply",
  context,
  onGenerated,
  buttonLabel = "Help me write",
  placeholder = "Tell AI what you want to say...",
}) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("professional");

  const draftMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post("/api/v1/ai/email-draft", {
        prompt: prompt.trim(),
        mode,
        tone,
        context,
      });
      return res.data.draft;
    },
    onSuccess: (draft) => {
      onGenerated(draft);
      toast.success("Email draft generated with AI");
      setPrompt("");
      setOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to generate email draft");
    },
  });

  const triggerGenerate = () => {
    if (!prompt.trim() || draftMutation.isPending) return;
    draftMutation.mutate();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100/80 px-2.5 py-1 text-[11px] font-medium text-[#0f533a] transition-colors cursor-pointer"
      >
        <Sparkles className="h-3 w-3" />
        {buttonLabel}
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0f533a]">
          <Sparkles className="h-3.5 w-3.5" />
          Help me write (AI)
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-stone-400 hover:text-stone-600 cursor-pointer"
          title="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {TONES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTone(t.value)}
            className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              tone === t.value
                ? "bg-[#0f533a] text-white"
                : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              triggerGenerate();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#0f533a]/30"
          autoFocus
        />
        <button
          type="button"
          onClick={triggerGenerate}
          disabled={!prompt.trim() || draftMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f533a] hover:bg-[#0c442f] text-white text-xs font-medium px-3 py-1.5 disabled:opacity-50 cursor-pointer shrink-0"
        >
          {draftMutation.isPending ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Writing...
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3" />
              Generate
            </>
          )}
        </button>
      </div>
    </div>
  );
}
