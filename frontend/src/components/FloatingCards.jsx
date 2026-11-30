import React from "react";

export function StickyNoteCard() {
  return (
    <div className="relative w-[220px] select-none">
      {/* Subtle frosted backing card */}
      <div className="absolute -bottom-6 left-4 right-2 h-28 rounded-2xl bg-white/75 backdrop-blur-xs border border-white shadow-lg -rotate-3" />

      {/* Yellow Sticky Note */}
      <div className="relative bg-[#fef08a] rounded-sm p-5 pt-6 shadow-[0_14px_30px_-8px_rgba(15,23,42,0.12)] -rotate-3 border border-yellow-200/80">
        {/* Red Pushpin */}
        <div
          className="absolute -top-2 left-1/2 -translate-x-1/2 flex flex-col items-center"
          aria-hidden="true"
        >
          <span className="h-3 w-3 rounded-full bg-red-500 shadow-sm border border-red-600/40" />
          <span className="h-1.5 w-0.5 bg-slate-400/70 -mt-0.5" />
        </div>

        <p className="font-[family-name:var(--font-handwriting)] text-[19px] leading-[1.2] text-slate-800">
          Take notes to keep track of crucial details, and accomplish more tasks
          with ease.
        </p>
      </div>

      {/* Raised Blue Checkmark Squircle */}
      <div className="absolute -bottom-5 left-8 h-14 w-14 rounded-2xl bg-white shadow-[0_12px_24px_-4px_rgba(15,23,42,0.16)] border border-slate-100 flex items-center justify-center rotate-2">
        <div className="h-9 w-9 rounded-xl bg-[#1d6fe8] flex items-center justify-center shadow-inner">
          <svg
            className="h-5 w-5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function RemindersCard() {
  return (
    <div className="relative w-[235px] select-none">
      {/* Folder-style white card */}
      <div className="relative rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-100 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.12)] p-4 rotate-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-semibold text-slate-800">
            Reminders
          </span>
          <span className="text-[10px] font-medium text-slate-400">
            Meetings
          </span>
        </div>

        <div className="rounded-xl bg-slate-50/90 border border-slate-100 p-3">
          <p className="text-[12px] font-semibold text-slate-800">
            Today&apos;s Meeting
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Call with marketing team
          </p>

          <div className="mt-3">
            <span className="text-[9px] font-medium text-slate-400 block mb-1">
              Time
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-100 px-2.5 py-1 text-[11px] font-medium text-sky-700">
              <svg
                className="h-3 w-3 text-sky-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15 14" />
              </svg>
              13:00 - 13:45
            </div>
          </div>
        </div>
      </div>

      {/* Raised Stopwatch Squircle */}
      <div className="absolute -left-8 top-4 h-14 w-14 rounded-2xl bg-white shadow-[0_12px_24px_-4px_rgba(15,23,42,0.15)] border border-slate-100 flex items-center justify-center -rotate-6">
        <svg className="h-9 w-9" viewBox="0 0 40 40" fill="none">
          <rect x="17" y="4" width="6" height="3" rx="1" fill="#334155" />
          <line
            x1="20"
            y1="7"
            x2="20"
            y2="9"
            stroke="#334155"
            strokeWidth="2"
          />
          <circle
            cx="20"
            cy="22"
            r="12"
            fill="#f8fafc"
            stroke="#1e293b"
            strokeWidth="2.2"
          />
          <line
            x1="20"
            y1="22"
            x2="20"
            y2="14"
            stroke="#1e293b"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="22"
            x2="25"
            y2="25"
            stroke="#ef4444"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="20" cy="22" r="1.5" fill="#1e293b" />
        </svg>
      </div>
    </div>
  );
}

export function TodaysTasksCard() {
  return (
    <div className="w-[290px] rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-100 shadow-[0_20px_44px_-12px_rgba(15,23,42,0.12)] p-4 -rotate-2 select-none">
      <h3 className="text-[13px] font-semibold text-slate-800 mb-3">
        Today&apos;s tasks
      </h3>

      <div className="space-y-3">
        {/* Task 1 */}
        <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-4 w-4 rounded-sm bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                8
              </span>
              <span className="text-[11px] font-medium text-slate-800 truncate">
                New Ideas for campaign
              </span>
            </div>
            <div className="flex -space-x-1.5 shrink-0">
              <span className="h-5 w-5 rounded-full bg-amber-200 border-2 border-white text-[8px] font-bold text-amber-900 flex items-center justify-center">
                AL
              </span>
              <span className="h-5 w-5 rounded-full bg-sky-200 border-2 border-white text-[8px] font-bold text-sky-900 flex items-center justify-center">
                MK
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="text-[10px] text-slate-400 shrink-0">Sep 10</span>
            <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full w-[60%] rounded-full bg-sky-500" />
            </div>
            <span className="text-[10px] font-medium text-slate-500 shrink-0">
              60%
            </span>
          </div>
        </div>

        {/* Task 2 */}
        <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-4 w-4 rounded-sm bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span className="text-[11px] font-medium text-slate-800 truncate">
                Design PPT #4
              </span>
            </div>
            <div className="flex -space-x-1.5 shrink-0">
              <span className="h-5 w-5 rounded-full bg-rose-200 border-2 border-white text-[8px] font-bold text-rose-900 flex items-center justify-center">
                SR
              </span>
              <span className="h-5 w-5 rounded-full bg-indigo-200 border-2 border-white text-[8px] font-bold text-indigo-900 flex items-center justify-center">
                JD
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="text-[10px] text-slate-400 shrink-0">Sep 18</span>
            <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden flex">
              <div className="h-full w-[78%] bg-sky-500" />
              <div className="h-full w-[22%] bg-orange-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-500 shrink-0">
              112%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function IntegrationsCard() {
  return (
    <div className="w-[275px] rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-100 shadow-[0_20px_44px_-12px_rgba(15,23,42,0.12)] p-4 pb-5 rotate-3 select-none">
      <h3 className="text-[13px] font-semibold text-slate-800 mb-4">
        100+ Integrations
      </h3>

      <div className="flex items-center justify-center gap-2.5">
        {/* Gmail Badge */}
        <div className="h-16 w-16 rounded-2xl bg-white shadow-[0_10px_22px_-4px_rgba(15,23,42,0.12)] border border-slate-100 flex items-center justify-center -rotate-6">
          <svg className="h-8 w-8" viewBox="0 0 32 32" fill="none">
            <path d="M4 9.5V23.5C4 24.6 4.9 25.5 6 25.5H8.5V14.5L16 20L23.5 14.5V25.5H26C27.1 25.5 28 24.6 28 23.5V9.5L16 18.2L4 9.5Z" fill="#EA4335" />
            <path d="M4 9.5C4 7.8 5.9 6.9 7.2 7.9L16 14.4L24.8 7.9C26.1 6.9 28 7.8 28 9.5L16 18.2L4 9.5Z" fill="#FBBC05" opacity="0.2" />
            <path d="M4 9.5V23.5C4 24.6 4.9 25.5 6 25.5H8.5V14.5L4 11.2V9.5Z" fill="#4285F4" />
            <path d="M28 9.5V23.5C28 24.6 27.1 25.5 26 25.5H23.5V14.5L28 11.2V9.5Z" fill="#34A853" />
          </svg>
        </div>

        {/* Slack Badge */}
        <div className="h-16 w-16 rounded-2xl bg-white shadow-[0_10px_22px_-4px_rgba(15,23,42,0.12)] border border-slate-100 flex items-center justify-center -mt-2">
          <svg className="h-8 w-8" viewBox="0 0 32 32" fill="none">
            <rect x="6" y="13" width="8" height="3.2" rx="1.6" fill="#E01E5A" />
            <rect x="10.8" y="6" width="3.2" height="8" rx="1.6" fill="#E01E5A" />
            <rect x="18" y="15.8" width="8" height="3.2" rx="1.6" fill="#2EB67D" />
            <rect x="18" y="18" width="3.2" height="8" rx="1.6" fill="#2EB67D" />
            <rect x="15.8" y="6" width="3.2" height="8" rx="1.6" fill="#36C5F0" />
            <rect x="18" y="10.8" width="8" height="3.2" rx="1.6" fill="#36C5F0" />
            <rect x="13" y="18" width="3.2" height="8" rx="1.6" fill="#ECB22E" />
            <rect x="6" y="18" width="8" height="3.2" rx="1.6" fill="#ECB22E" />
          </svg>
        </div>

        {/* Google Calendar Badge */}
        <div className="h-16 w-16 rounded-2xl bg-white shadow-[0_10px_22px_-4px_rgba(15,23,42,0.12)] border border-slate-100 flex items-center justify-center rotate-6">
          <div className="h-9 w-9 rounded-lg border-2 border-[#4285F4] bg-white flex flex-col items-center justify-center overflow-hidden">
            <div className="w-full h-2 bg-[#4285F4]" />
            <span className="text-[12px] font-bold text-[#1a73e8] leading-none my-auto">
              31
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
