"use client";

import React, { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { AdminShell } from "@/components/layout/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    apiRequest("/admin/tickets").then(setTickets).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateTicket = async (ticketId: string, status: string) => {
    await apiRequest(`/admin/tickets/${ticketId}`, {
      method: "PATCH",
      body: JSON.stringify({
        status,
        resolution_notes: notes[ticketId] || undefined,
      }),
    });
    setMsg(`Ticket updated to '${status}'.`);
    load();
  };

  return (
    <AdminShell
      title="Customer Support Tickets"
      subtitle="Review and resolve user support enquiries with auditable resolution notes."
    >
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
          {msg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Tickets ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tickets.length === 0 ? (
            <p className="text-xs text-[var(--color-muted-foreground)]">No support tickets found.</p>
          ) : (
            tickets.map((t) => (
              <div
                key={t.ticket_id}
                className="p-4 rounded-xl border border-[var(--color-border)] space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">{t.subject}</p>
                    <p className="text-[var(--color-muted-foreground)]">
                      From {t.user_name} • Category: {t.category}
                    </p>
                  </div>
                  <Badge variant={t.status === "resolved" ? "emerald" : "amber"}>{t.status}</Badge>
                </div>
                <p>{t.description}</p>
                {t.resolution_notes && (
                  <p className="p-2 rounded-lg bg-[var(--color-muted)]">
                    <strong>Resolution:</strong> {t.resolution_notes}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Input
                    value={notes[t.ticket_id] || ""}
                    onChange={(e) => setNotes({ ...notes, [t.ticket_id]: e.target.value })}
                    placeholder="Add resolution notes..."
                    className="flex-1 min-w-48 h-8 text-xs"
                  />
                  <Button onClick={() => updateTicket(t.ticket_id, "in_progress")} size="sm" variant="outline">
                    In Progress
                  </Button>
                  <Button onClick={() => updateTicket(t.ticket_id, "resolved")} size="sm" variant="emerald">
                    Resolve
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
