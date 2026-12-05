"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Award, ChefHat, ShieldCheck } from "lucide-react";

export default function ChefDashboardPage() {
  const [chef, setChef] = useState<any>(null);
  const [specialties, setSpecialties] = useState("");
  const [dishes, setDishes] = useState("");
  const [techniques, setTechniques] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [bio, setBio] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiRequest("/business/chef/me")
      .then((data) => {
        setChef(data);
        setSpecialties((data.cuisine_specialties || []).join(", "));
        setDishes((data.signature_dishes || []).join(", "));
        setTechniques((data.techniques || []).join(", "));
        setPortfolioUrl(data.portfolio_url || "");
        setBio(data.bio || "");
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/business/chef/me", {
      method: "PUT",
      body: JSON.stringify({
        cuisine_specialties: specialties.split(",").map((s) => s.trim()).filter(Boolean),
        signature_dishes: dishes.split(",").map((s) => s.trim()).filter(Boolean),
        techniques: techniques.split(",").map((s) => s.trim()).filter(Boolean),
        portfolio_url: portfolioUrl || undefined,
        bio,
      }),
    });
    setMsg("Culinary Chef portfolio saved.");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ChefHat className="w-7 h-7 text-[var(--color-primary)]" /> Culinary Chef Dashboard
          </h1>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
            Manage your chef portfolio, signature recipes, technique library, and culinary collaborations.
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          <Link href="/business/dashboard" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Restaurant
          </Link>
          <Link href="/business/food-brand" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Food Brand
          </Link>
        </div>
      </div>

      {msg && <div className="p-3 rounded-xl bg-[var(--color-muted)] text-xs font-semibold">{msg}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Verification</p>
          <p className="text-sm font-bold mt-1 flex items-center gap-1 capitalize">
            <ShieldCheck className="w-4 h-4 text-[var(--color-secondary)]" /> {chef?.verification_status || "pending"}
          </p>
        </div>
        <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Chef Pro Entitlement</p>
          <p className="text-sm font-bold mt-1 flex items-center gap-1">
            <Award className="w-4 h-4 text-[var(--color-accent)]" /> {chef?.is_pro ? "Chef Pro Active" : "Business Free"}
          </p>
        </div>
        <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Rankings & Challenges</p>
          <Link href="/rankings?category=creators" className="text-xs font-bold text-[var(--color-primary)] hover:underline mt-1 inline-block">
            View Chef Leaderboard →
          </Link>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
        <h2 className="text-lg font-bold">Chef Portfolio & Technique Library</h2>
        <div>
          <label className="block text-xs font-bold mb-1">Cuisine Specializations (comma-separated)</label>
          <input value={specialties} onChange={(e) => setSpecialties(e.target.value)} placeholder="Awadhi, Coastal, Fermentation" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Signature Dishes (comma-separated)</label>
          <input value={dishes} onChange={(e) => setDishes(e.target.value)} placeholder="Smoked Dal, Millet Risotto" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Technique Library (comma-separated)</label>
          <input value={techniques} onChange={(e) => setTechniques(e.target.value)} placeholder="Dum Sealing, Tempering, Sous-Vide" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Portfolio URL</label>
          <input value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Chef Bio</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
          Save Chef Portfolio
        </button>
      </form>
    </div>
  );
}
