"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Calendar, CheckCircle2, ShieldCheck, Stethoscope, Video } from "lucide-react";

export default function NutritionistDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"appointments" | "credentials">("appointments");
  const [msg, setMsg] = useState<string | null>(null);

  const [qualification, setQualification] = useState("M.Sc Clinical Nutrition");
  const [specialization, setSpecialization] = useState("Metabolic & Preventive Health");
  const [fee, setFee] = useState("999");
  const [bio, setBio] = useState("");
  const [slots, setSlots] = useState("Mon 10:00 AM, Wed 04:00 PM, Fri 11:00 AM");

  const loadData = async () => {
    try {
      const [prof, appts] = await Promise.all([
        apiRequest("/consultations/nutritionist/me").catch(() => null),
        apiRequest("/consultations/my-appointments").catch(() => []),
      ]);
      if (prof) {
        setProfile(prof);
        setSpecialization((prof.specializations || []).join(", "));
        setFee(String(prof.consultation_fee || 999));
        setBio(prof.bio || "");
        setSlots((prof.availability_slots || []).join(", "));
      }
      setAppointments(Array.isArray(appts) ? appts : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    await apiRequest(`/consultations/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setMsg(`Appointment marked ${status}.`);
    loadData();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/consultations/nutritionist/me", {
      method: "PUT",
      body: JSON.stringify({
        qualification,
        specialization,
        consultation_fee: parseFloat(fee) || 999,
        bio,
        availability_slots: slots.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    setMsg("Nutritionist profile & availability updated.");
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[var(--color-border)] gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Nutritionist & Dietitian Dashboard</h1>
            {profile?.is_verified && (
              <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
            {profile?.credentials || "Manage consultation enquiries, availability slots, and educational content. General educational content is not medical advice."}
          </p>
        </div>
        <Link href="/consultations" className="px-4 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs font-semibold">
          Public Consultations Page
        </Link>
      </div>

      {msg && <div className="p-3 rounded-xl bg-[var(--color-muted)] text-xs font-semibold">{msg}</div>}

      <div className="flex border-b border-[var(--color-border)] gap-2">
        <button
          onClick={() => setActiveTab("appointments")}
          className={`px-4 py-2.5 border-b-2 text-xs font-bold ${
            activeTab === "appointments"
              ? "border-[var(--color-primary)] text-[var(--color-primary)]"
              : "border-transparent text-[var(--color-muted-foreground)]"
          }`}
        >
          Appointments ({appointments.length})
        </button>
        <button
          onClick={() => setActiveTab("credentials")}
          className={`px-4 py-2.5 border-b-2 text-xs font-bold ${
            activeTab === "credentials"
              ? "border-[var(--color-primary)] text-[var(--color-primary)]"
              : "border-transparent text-[var(--color-muted-foreground)]"
          }`}
        >
          Credentials & Availability
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[var(--color-muted-foreground)]">Loading appointments...</div>
      ) : activeTab === "appointments" ? (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-[var(--color-card)] p-10 rounded-2xl border border-[var(--color-border)] text-center text-xs text-[var(--color-muted-foreground)]">
              <Stethoscope className="w-8 h-8 mx-auto mb-2 text-[var(--color-primary)]" />
              No consultation appointments scheduled yet.
            </div>
          ) : (
            appointments.map((appt) => (
              <div key={appt.consultation_id} className="bg-[var(--color-card)] p-5 rounded-2xl border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{appt.client_name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--color-muted)] font-bold capitalize">
                      {appt.status}
                    </span>
                  </div>
                  <p className="text-[var(--color-muted-foreground)] flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" /> {new Date(appt.appointment_time).toLocaleString()} ({appt.duration_minutes}m)
                  </p>
                  {appt.share_health_data && (
                    <p className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Client health consent granted
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {appt.meet_link && (
                    <a href={appt.meet_link} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-[10px] bg-[var(--color-primary)] text-white font-bold flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" /> Join
                    </a>
                  )}
                  <button onClick={() => handleUpdateStatus(appt.consultation_id, "completed")} className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] font-semibold">
                    Mark Completed
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <form onSubmit={handleSaveProfile} className="max-w-xl bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
          <h2 className="text-base font-bold">Credentials & Availability Slots</h2>
          <input value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="Qualification" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="Specializations (comma-separated)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input type="number" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="Consultation Fee (INR)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={slots} onChange={(e) => setSlots(e.target.value)} placeholder="Availability slots (comma-separated)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Clinical bio" rows={3} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <button type="submit" className="px-5 py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
            Save Credentials
          </button>
        </form>
      )}
    </div>
  );
}
