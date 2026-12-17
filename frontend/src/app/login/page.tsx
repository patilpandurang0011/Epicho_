"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Flame, Lock, Mail, KeyRound } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth, type AuthUser } from "@/lib/auth";

interface LoginResponse {
  access_token: string;
  refresh_token?: string | null;
  mfa_required?: boolean;
  mfa_challenge_token?: string | null;
  user?: AuthUser | null;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const finishLogin = (res: LoginResponse) => {
    if (!res.access_token || !res.refresh_token || !res.user) {
      throw new Error("The authentication response was incomplete. Please try again.");
    }
    login(res.access_token, res.refresh_token, res.user);
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    const adminRoles = new Set([
      "super_admin",
      "sysadmin",
      "infra_admin",
      "tech_admin",
      "content_moderator",
      "moderator",
      "verification_admin",
      "bizadmin",
      "ranking_admin",
      "finance_admin",
      "finance",
      "customer_support",
      "analytics_admin",
    ]);
    let safePath = res.user.roles.some((role) => adminRoles.has(role.toLowerCase()))
      ? "/admin/dashboard"
      : "/feed";
    if (requestedPath) {
      try {
        const target = new URL(requestedPath, window.location.origin);
        if (
          target.origin === window.location.origin &&
          target.pathname !== "/login" &&
          target.pathname !== "/register"
        ) {
          safePath = `${target.pathname}${target.search}${target.hash}`;
        }
      } catch {
        // Keep the role-appropriate default for malformed redirect targets.
      }
    }
    router.replace(safePath);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.mfa_required && res.mfa_challenge_token) {
        setChallengeToken(res.mfa_challenge_token);
        setMfaCode("");
        return;
      }
      finishLogin(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiRequest<LoginResponse>("/auth/mfa/verify", {
        method: "POST",
        body: JSON.stringify({
          code: mfaCode,
          challenge_token: challengeToken,
        }),
      });
      finishLogin(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to verify MFA.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Creative Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] relative overflow-hidden min-h-[540px]">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-30"
            style={{ background: "radial-gradient(circle, var(--primary), transparent 70%)" }}
          />
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)] flex items-center justify-center text-white shadow-lg luxury-float">
              <Flame className="w-6 h-6" />
            </div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--highlight)]">
              EpiCho Culinary Network
            </p>
            <h1 className="text-3xl font-bold tracking-tight leading-tight">
              Where Culinary Craft Meets Intelligence.
            </h1>
            <p className="text-sm text-[var(--secondary-text)] leading-relaxed">
              Sign in to share dishes, generate AI recipes, plan weekly meals, and connect with verified chefs and nutritionists.
            </p>
          </div>

          <div className="space-y-3 pt-8 border-t border-[var(--border)] relative z-10 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
              <span>AI Kitchen Studio &amp; Heritage Recipe Vault</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[var(--highlight)]" />
              <span>9:16 Cooking Reels &amp; Community Feed</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
              <span>Dedicated Creator, Chef &amp; Restaurant Portals</span>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <div className="lg:col-span-7 max-w-md w-full mx-auto bg-white rounded-3xl p-8 border border-[#F2E6E2] shadow-xl space-y-6 luxury-card-3d">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#9A3412] to-[#C2410C] flex items-center justify-center text-white mx-auto shadow-md">
            <Flame className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Welcome to EpiCho</h2>
          <p className="text-xs text-stone-500">Sign in to your culinary account to continue cooking.</p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
            {notice}
          </div>
        )}

        {!challengeToken ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9A3412]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9A3412]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                disabled={isResending || !email}
                onClick={async () => {
                  setIsResending(true);
                  setError(null);
                  setNotice(null);
                  try {
                    const res = await apiRequest<{ message: string }>("/auth/resend-verification", {
                      method: "POST",
                      body: JSON.stringify({ email }),
                    });
                    setNotice(res.message);
                  } catch (err: unknown) {
                    setError(err instanceof Error ? err.message : "Unable to resend verification link.");
                  } finally {
                    setIsResending(false);
                  }
                }}
                className="font-semibold text-[#9A3412] hover:underline disabled:opacity-50"
              >
                {isResending ? "Sending link..." : "Resend verification link"}
              </button>
              <a href="/forgot-password" className="font-semibold text-[#9A3412] hover:underline">
                Forgot password?
              </a>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#9A3412] text-white font-bold text-xs hover:bg-[#802B0F] transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-[#9A3412]/20"
            >
              {isLoading ? "Signing in..." : "Log In to EpiCho"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="h-4 w-4" />
              Enter the six-digit code from your authenticator app.
            </div>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm tracking-widest"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#9A3412] text-white font-bold text-xs disabled:opacity-60"
            >
              {isLoading ? "Verifying..." : "Verify and sign in"}
            </button>
            <button
              type="button"
              className="w-full text-xs font-semibold text-stone-600"
              onClick={() => {
                setChallengeToken(null);
                setMfaCode("");
                setError(null);
              }}
            >
              Back to password
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-stone-200 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 text-center">
            Quick Demo Login by User Category
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { label: "Foodie", email: "foodie@epicho.dev" },
              { label: "Creator", email: "creator@epicho.dev" },
              { label: "Chef", email: "chef@epicho.dev" },
              { label: "Restaurant", email: "restaurant@epicho.dev" },
              { label: "Nutritionist", email: "nutritionist@epicho.dev" },
              { label: "Critic", email: "critic@epicho.dev" },
              { label: "Food Brand", email: "brand@epicho.dev" },
            ].map((item) => (
              <button
                key={item.email}
                type="button"
                onClick={() => {
                  setEmail(item.email);
                  setPassword("Password123!");
                  setError(null);
                }}
                className="px-2 py-1.5 rounded-lg border border-stone-200 text-[11px] font-semibold hover:border-[#9A3412] hover:text-[#9A3412] transition-colors"
              >
                {item.label}
              </button>
            ))}
            <a
              href="/admin/login"
              className="px-2 py-1.5 rounded-lg border border-stone-200 text-[11px] font-semibold text-center hover:border-[#9A3412] hover:text-[#9A3412] transition-colors"
            >
              Admin
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-stone-500">
          Don&apos;t have an account yet?{" "}
          <a href="/register" className="font-bold text-[#9A3412] hover:underline">
            Register free
          </a>
        </p>
        </div>
      </div>
    </div>
  );
}
