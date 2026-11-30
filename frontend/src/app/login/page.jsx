"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChronoLogoMark } from "@/components/Navbar";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authApi.login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen dot-grid-bg flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200/80 shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <ChronoLogoMark size="sm" />
            <span className="text-[17px] font-semibold tracking-tight text-slate-900">
              Leadgpt
            </span>
          </Link>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
            Operator Login
          </span>
        </div>

        <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">
          Authenticate as the application operator to manage connected
          mailboxes.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="operator-email"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Operator Email
            </label>
            <input
              id="operator-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@company.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="operator-password"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Password
            </label>
            <input
              id="operator-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1677ff] hover:bg-blue-600 text-white text-sm font-medium py-2.5 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-600 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800">
              Operator Credentials
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail("operator@example.com");
                setPassword("ChangeMe123!");
              }}
              className="text-[#1677ff] font-medium hover:underline cursor-pointer"
            >
              Fill
            </button>
          </div>
          <p>
            Email: <code className="text-slate-900">operator@example.com</code>
          </p>
          <p>
            Password: <code className="text-slate-900">ChangeMe123!</code>
          </p>
        </div>
      </div>
    </div>
  );
}
