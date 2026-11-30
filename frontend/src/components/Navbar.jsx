import React from "react";
import Link from "next/link";

export function ChronoLogoMark({ size = "sm" }) {
  const dotSize = size === "lg" ? "h-3.5 w-3.5" : "h-2 w-2";
  const gap = size === "lg" ? "gap-1.5" : "gap-1";

  return (
    <div className={`grid grid-cols-2 ${gap}`} aria-hidden="true">
      <span className={`${dotSize} rounded-full bg-[#1a91ff]`} />
      <span className={`${dotSize} rounded-full bg-slate-900`} />
      <span className={`${dotSize} rounded-full bg-slate-900`} />
      <span className={`${dotSize} rounded-full bg-slate-900`} />
    </div>
  );
}

export function Navbar() {
  return (
    <header className="w-full max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2.5 group">
        <ChronoLogoMark size="sm" />
        <span className="text-[17px] font-semibold tracking-tight text-slate-900">
          Leadgpt
        </span>
      </Link>

      <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-slate-600">
        <a href="#features" className="hover:text-slate-900 transition-colors">
          Features
        </a>
        <a href="#solutions" className="hover:text-slate-900 transition-colors">
          Solutions
        </a>
        <a href="#resources" className="hover:text-slate-900 transition-colors">
          Resources
        </a>
        <a href="#pricing" className="hover:text-slate-900 transition-colors">
          Pricing
        </a>
      </nav>

      <div className="flex items-center gap-5">
        <Link
          href="/login"
          className="text-[14px] font-medium text-slate-700 hover:text-slate-900 transition-colors"
        >
          Sign in
        </Link>
        <Link
          href="/login"
          className="text-[14px] font-medium text-slate-900 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-all"
        >
          Get demo
        </Link>
      </div>
    </header>
  );
}
