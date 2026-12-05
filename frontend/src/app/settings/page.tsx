"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bell, Download, HelpCircle, KeyRound, Settings, ShieldCheck, Trash2 } from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const [mfaData, setMfaData] = useState<{ secret: string; provisioning_uri: string } | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>({
    likes: true,
    comments: true,
    follows: true,
    meal_reminders: true,
    hidden_gems: true,
  });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    apiRequest("/notifications/preferences")
      .then((res) => {
        if (res && typeof res === "object") setNotifPrefs((prev) => ({ ...prev, ...res }));
      })
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <Settings className="w-10 h-10 mx-auto text-[var(--color-primary)]" />
        <h1 className="text-2xl font-bold">Sign in to manage settings</h1>
        <Link href="/login"><Button>Log In</Button></Link>
      </div>
    );
  }

  const handleSetupMfa = async () => {
    const res = await apiRequest("/auth/mfa/setup", { method: "POST" });
    setMfaData(res);
  };

  const handleEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/auth/mfa/enable", { method: "POST", body: JSON.stringify({ code: mfaCode }) });
      await refreshUser();
      setMsg("TOTP Multi-Factor Authentication is now enabled on your account.");
      setMfaData(null);
      setMfaCode("");
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleSaveNotifPrefs = async () => {
    await apiRequest("/notifications/preferences", {
      method: "PUT",
      body: JSON.stringify({ preferences: notifPrefs }),
    });
    setMsg("Notification preferences updated.");
  };

  const handleExportData = async () => {
    const data = await apiRequest("/auth/export-data");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "epicho-account-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Your EpiCho account data export has been downloaded.");
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to deactivate your EpiCho account?")) return;
    await apiRequest("/auth/me", { method: "DELETE" });
    await logout();
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/admin/tickets", {
      method: "POST",
      body: JSON.stringify({ subject: ticketSubject, description: ticketDesc, category: "account" }),
    });
    setTicketSubject("");
    setTicketDesc("");
    setMsg("Support ticket submitted to EpiCho Customer Support.");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <Settings className="w-7 h-7 text-[var(--color-primary)]" /> Account, Privacy & Security Settings
      </h1>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          {msg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2"><KeyRound className="w-5 h-5 text-[var(--color-accent)]" /> Multi-Factor Authentication (TOTP)</span>
            <Badge variant={user.mfa_enabled ? "emerald" : "outline"}>
              {user.mfa_enabled ? "Enabled" : "Not Enabled"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Protect your account (required for administrative staff operations) with any RFC 6238 authenticator app.
          </p>
          {!mfaData ? (
            <Button onClick={handleSetupMfa} variant="emerald" size="sm">
              <ShieldCheck className="w-4 h-4" /> Generate MFA Secret
            </Button>
          ) : (
            <form onSubmit={handleEnableMfa} className="space-y-3 p-4 rounded-xl bg-[var(--color-muted)]">
              <p className="text-xs font-bold">Secret Key: <code className="px-2 py-0.5 bg-[var(--color-card)] rounded">{mfaData.secret}</code></p>
              <p className="text-[11px] break-all text-[var(--color-muted-foreground)]">URI: {mfaData.provisioning_uri}</p>
              <div className="flex gap-2">
                <Input required value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} placeholder="Enter 6-digit code" maxLength={6} />
                <Button type="submit" size="sm">Verify & Enable</Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[var(--color-primary)]" /> Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {Object.entries(notifPrefs).map(([key, val]) => (
              <label key={key} className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => setNotifPrefs({ ...notifPrefs, [key]: e.target.checked })}
                />
                <span className="capitalize font-semibold">{key.replace(/_/g, " ")}</span>
              </label>
            ))}
          </div>
          <Button onClick={handleSaveNotifPrefs} size="sm" variant="primary">
            Save Notification Preferences
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[var(--color-primary)]" /> Contact Customer Support
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitTicket} className="space-y-3">
            <Input required value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Subject (e.g., Verification question or billing)" />
            <Textarea required value={ticketDesc} onChange={(e) => setTicketDesc(e.target.value)} placeholder="Describe how our team can help..." />
            <Button type="submit" variant="primary" size="sm">Submit Support Ticket</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Privacy & Data Controls (DPDP)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={handleExportData} variant="outline" size="sm">
            <Download className="w-4 h-4" /> Export My Data (JSON)
          </Button>
          <Button onClick={handleDeleteAccount} variant="destructive" size="sm">
            <Trash2 className="w-4 h-4" /> Deactivate Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
