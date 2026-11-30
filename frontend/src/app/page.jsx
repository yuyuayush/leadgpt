import React from "react";
import { Navbar, ChronoLogoMark } from "@/components/Navbar";
import {
  StickyNoteCard,
  RemindersCard,
  TodaysTasksCard,
  IntegrationsCard,
} from "@/components/FloatingCards";
import { LandingSections } from "@/components/LandingSections";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 pb-8 flex flex-col">
        <section className="relative w-full max-w-[1360px] mx-auto rounded-3xl dot-grid-bg border border-slate-200/70 overflow-hidden flex flex-col items-center justify-center px-6 py-24 lg:py-32 min-h-[680px]">
          {/* Desktop Floating Corner Cards */}
          <div className="hidden lg:block absolute top-10 left-10">
            <StickyNoteCard />
          </div>

          <div className="hidden lg:block absolute top-10 right-10">
            <RemindersCard />
          </div>

          <div className="hidden lg:block absolute bottom-8 left-12">
            <TodaysTasksCard />
          </div>

          <div className="hidden lg:block absolute bottom-8 right-12">
            <IntegrationsCard />
          </div>

          {/* Center Hero Content */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
            <div className="mb-8 h-16 w-16 rounded-2xl bg-white shadow-[0_16px_32px_-8px_rgba(15,23,42,0.14)] border border-slate-100 flex items-center justify-center">
              <ChronoLogoMark size="lg" />
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-medium tracking-[-0.03em] leading-[1.08] text-slate-900">
              Think, plan, and track
              <span className="block text-slate-400 mt-1">
                all in one place
              </span>
            </h1>

            <p className="mt-5 text-[15px] sm:text-[17px] text-slate-600 max-w-md">
              Efficiently manage your tasks and boost productivity.
            </p>

            <div className="mt-8">
              <Link
                href="/login"
                className="inline-block rounded-xl bg-[#1677ff] hover:bg-blue-600 text-white text-[15px] font-medium px-6 py-3 shadow-[0_10px_24px_-4px_rgba(22,119,255,0.45)] transition-all"
              >
                Get free demo
              </Link>
            </div>
          </div>

          {/* Mobile/Tablet Responsive Cards Grid */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-8 place-items-center lg:hidden">
            <StickyNoteCard />
            <RemindersCard />
            <TodaysTasksCard />
            <IntegrationsCard />
          </div>
        </section>

        <LandingSections />
      </main>
    </div>
  );
}
