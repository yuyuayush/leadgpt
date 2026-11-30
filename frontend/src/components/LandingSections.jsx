import React from "react";
import Link from "next/link";
import { ChronoLogoMark } from "@/components/Navbar";

const FEATURES = [
  {
    title: "Smart Task Scheduling",
    description:
      "Organize daily priorities with visual progress bars, due dates, and automated reminders.",
    badge: "Scheduling",
    accent: "bg-sky-50 text-sky-600 border-sky-100",
  },
  {
    title: "Real-Time Collaboration",
    description:
      "Keep everyone aligned with shared task boards, assignee avatars, and instant status updates.",
    badge: "Teamwork",
    accent: "bg-amber-50 text-amber-700 border-amber-100",
  },
  {
    title: "Queue-Backed Reliability",
    description:
      "Every reminder and scheduled workflow is persisted in MongoDB and processed reliably in the background.",
    badge: "Automation",
    accent: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Capture ideas & notes",
    detail: "Drop quick notes, action items, and meeting takeaways in seconds.",
  },
  {
    step: "02",
    title: "Schedule & assign",
    detail: "Set due dates, priorities, and automated reminders for your team.",
  },
  {
    step: "03",
    title: "Track progress to 100%",
    detail: "Monitor completion across campaigns and daily sprints at a glance.",
  },
];

const PRICING_TIERS = [
  {
    name: "Starter",
    price: "$0",
    period: "/month",
    description: "For individuals organizing daily tasks and personal notes.",
    features: [
      "Up to 3 active projects",
      "Sticky notes & reminders",
      "Core calendar integrations",
    ],
    cta: "Start for free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For power users and small teams automating their workflow.",
    features: [
      "Unlimited projects & tasks",
      "100+ tool integrations",
      "Priority background job queue",
      "Custom reminder schedules",
    ],
    cta: "Get free demo",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "/month",
    description: "For growing organizations needing shared visibility.",
    features: [
      "Everything in Pro",
      "Shared team workspaces",
      "Advanced analytics & exports",
      "Dedicated onboarding support",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function LandingSections() {
  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 space-y-20 py-14">
      {/* Features Section */}
      <section id="features" className="scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-sky-50 border border-sky-100 px-3.5 py-1 text-xs font-medium text-sky-700 mb-3">
            Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
            Everything you need to stay ahead
          </h2>
          <p className="mt-3 text-slate-600 text-[15px] sm:text-base">
            Designed to keep your team focused without clutter or steep learning
            curves.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow"
            >
              <span
                className={`inline-block rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${item.accent}`}
              >
                {item.badge}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions / Workflow Section */}
      <section
        id="solutions"
        className="scroll-mt-20 rounded-3xl dot-grid-bg border border-slate-200/70 p-8 sm:p-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block rounded-full bg-white border border-slate-200 px-3.5 py-1 text-xs font-medium text-slate-700 mb-3">
              Solutions
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
              Built for fast-moving teams
            </h2>
            <p className="mt-3 text-slate-600 text-[15px]">
              Turn scattered notes and meetings into structured execution in
              three simple steps.
            </p>

            <div className="mt-8 space-y-5">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="flex items-start gap-4">
                  <span className="h-8 w-8 rounded-xl bg-white border border-slate-200 shadow-xs text-xs font-bold text-[#1677ff] flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/login"
                className="inline-block rounded-xl bg-[#1677ff] hover:bg-blue-600 text-white text-sm font-medium px-5 py-2.5 shadow-sm transition-colors"
              >
                Open Workspace
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-semibold text-slate-900">
                Weekly Sprint Overview
              </span>
              <span className="rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium px-2.5 py-0.5">
                On Track
              </span>
            </div>

            <div className="space-y-3">
              {[
                { name: "Product Launch Checklist", pct: 85, color: "bg-[#1677ff]" },
                { name: "Customer Onboarding Flow", pct: 62, color: "bg-sky-500" },
                { name: "Q4 Marketing Assets", pct: 100, color: "bg-emerald-500" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="rounded-xl bg-slate-50 border border-slate-100 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-slate-800 mb-2">
                    <span>{row.name}</span>
                    <span className="text-slate-500">{row.pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Resources / Integrations Strip */}
      <section id="resources" className="scroll-mt-20 text-center">
        <span className="inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-700 mb-3">
          Resources &amp; Ecosystem
        </span>
        <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900">
          Connects seamlessly with your daily stack
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {[
            "Gmail",
            "Slack",
            "Google Calendar",
            "Notion",
            "Linear",
            "GitHub",
            "Microsoft Outlook",
          ].map((tool) => (
            <span
              key={tool}
              className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs"
            >
              {tool}
            </span>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="scroll-mt-20">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-sky-50 border border-sky-100 px-3.5 py-1 text-xs font-medium text-sky-700 mb-3">
            Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
            Simple, transparent pricing
          </h2>
          <p className="mt-3 text-slate-600 text-[15px]">
            Start free and upgrade as your team scales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-6 flex flex-col justify-between border ${
                tier.highlighted
                  ? "bg-white border-[#1677ff] shadow-[0_20px_40px_-15px_rgba(22,119,255,0.22)] ring-1 ring-[#1677ff]/20"
                  : "bg-white border-slate-200/80 shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    {tier.name}
                  </h3>
                  {tier.highlighted && (
                    <span className="rounded-full bg-sky-50 text-[#1677ff] text-[11px] font-semibold px-2.5 py-0.5">
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-slate-900">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {tier.description}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1677ff] shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/login"
                className={`mt-8 block text-center w-full rounded-xl py-2.5 text-sm font-medium transition-colors ${
                  tier.highlighted
                    ? "bg-[#1677ff] text-white hover:bg-blue-600"
                    : "bg-slate-50 text-slate-900 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-2.5">
          <ChronoLogoMark size="sm" />
          <span className="font-semibold text-slate-900">Leadgpt</span>
        </div>
        <p>&copy; 2026 Leadgpt. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#features" className="hover:text-slate-900">
            Features
          </a>
          <a href="#solutions" className="hover:text-slate-900">
            Solutions
          </a>
          <a href="#pricing" className="hover:text-slate-900">
            Pricing
          </a>
        </div>
      </footer>
    </div>
  );
}
