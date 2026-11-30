"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  Calendar,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  Send,
  Settings,
} from "lucide-react";
import { apiClient } from "@/lib/axios";

const MAIN_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/campaigns", label: "Campaigns", icon: Send },
  { href: "/inbox", label: "Campaign Replies", icon: Inbox },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/jobs", label: "Send Jobs", icon: Activity },
];

const CONFIG_NAV = [
  { href: "/settings/mailboxes", label: "Mailboxes", icon: Mail },
];

export function DashboardShell({ children, title, subtitle }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/auth/me");
      return res.data.user;
    },
    retry: false,
  });

  useEffect(() => {
    if (isError && (error?.status === 401 || error?.status === 403)) {
      router.replace("/login");
    }
  }, [isError, error, router]);

  async function handleLogout() {
    await apiClient.post("/api/v1/auth/logout").catch(() => undefined);
    router.push("/login");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center text-sm text-stone-500">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="h-screen overflow-hidden bg-[#f8f6f2] text-stone-900 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex h-screen overflow-y-auto w-64 bg-white border-r border-stone-200/80 flex-col justify-between px-4 py-6 shrink-0">
        <div className="space-y-8">
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2">
            <span className="h-8 w-8 rounded-xl bg-[#0f533a] text-white flex items-center justify-center font-bold text-sm">
              LG
            </span>
            <span className="text-lg font-semibold tracking-tight text-stone-900">
              Leadgpt
            </span>
          </Link>

          <div className="space-y-6">
            <div>
              <p className="px-3 text-[10px] font-semibold tracking-wider text-stone-400 uppercase mb-2">
                Main Menu
              </p>
              <nav className="space-y-1">
                {MAIN_NAV.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#0f533a] text-white shadow-xs"
                          : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="px-3 text-[10px] font-semibold tracking-wider text-stone-400 uppercase mb-2">
                Configuration
              </p>
              <nav className="space-y-1">
                {CONFIG_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#0f533a] text-white shadow-xs"
                          : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        <div className="space-y-1 border-t border-stone-100 pt-4">
          <Link
            href="/settings/mailboxes"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="px-6 sm:px-8 py-5 flex items-center justify-between gap-4 border-b border-stone-200/60 bg-[#f8f6f2]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-[#0f533a]/10 text-[#0f533a] flex items-center justify-center font-semibold text-sm shrink-0">
              {user.name?.slice(0, 2).toUpperCase() || "OP"}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-stone-900 truncate">
                {title || `Welcome back, ${user.name}`}
              </h1>
              <p className="text-xs text-stone-500 truncate">
                {subtitle || user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/inbox"
              className="h-9 w-9 rounded-xl bg-white border border-stone-200/80 flex items-center justify-center text-stone-600 hover:bg-stone-50"
              aria-label="Inbox notifications"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white border border-stone-200/80 px-3 py-1.5 text-xs font-medium text-stone-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Operator
            </div>
          </div>
        </header>

        <main className="flex-1 px-6 sm:px-8 py-6 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
