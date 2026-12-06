"use client";

import React, { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { AdminShell } from "@/components/layout/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminSettingsPage() {
  const [configs, setConfigs] = useState<Record<string, string>>({});
  const [configKey, setConfigKey] = useState("hidden_gems_cycle_days");
  const [configValue, setConfigValue] = useState("2");
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    apiRequest("/admin/technical")
      .then((res) => setConfigs(res?.system_configs || {}))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/admin/config", {
      method: "PUT",
      body: JSON.stringify({ config_key: configKey, config_value: configValue }),
    });
    setMsg(`Saved '${configKey}' = '${configValue}'.`);
    load();
  };

  return (
    <AdminShell
      title="System Settings"
      subtitle="Configure platform-wide runtime parameters such as Hidden Gems rotation frequency."
    >
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
          {msg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Update Configuration Key</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="flex flex-wrap gap-3">
            <Input
              required
              value={configKey}
              onChange={(e) => setConfigKey(e.target.value)}
              placeholder="Config Key (e.g., hidden_gems_cycle_days)"
              className="flex-1 min-w-48"
            />
            <Input
              required
              value={configValue}
              onChange={(e) => setConfigValue(e.target.value)}
              placeholder="Value"
              className="w-40"
            />
            <Button type="submit" variant="primary" size="sm">
              Save Setting
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active System Configs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {Object.keys(configs).length === 0 ? (
            <p className="text-[var(--color-muted-foreground)]">Using default platform values.</p>
          ) : (
            Object.entries(configs).map(([k, v]) => (
              <div key={k} className="flex justify-between p-3 rounded-xl border border-[var(--color-border)]">
                <code className="font-bold">{k}</code>
                <span>{v}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
