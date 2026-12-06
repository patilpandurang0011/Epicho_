"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  CheckCircle2,
  ScrollText,
  History,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function HeritagePage() {
  const { user } = useAuth();
  const [heritageList, setHeritageList] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState("");
  const [festivalFilter, setFestivalFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Submission form state
  const [recipeId, setRecipeId] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [region, setRegion] = useState("");
  const [originalLanguage, setOriginalLanguage] = useState("Hindi");
  const [storyOriginal, setStoryOriginal] = useState("");
  const [storyEnglish, setStoryEnglish] = useState("");
  const [festival, setFestival] = useState("");
  const [storyMediaUrl, setStoryMediaUrl] = useState("");
  const [origMeasure, setOrigMeasure] = useState("1 katori");
  const [stdMeasure, setStdMeasure] = useState("150 ml / ~2/3 cup");

  const fetchHeritage = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (regionFilter.trim()) params.set("region", regionFilter.trim());
      if (festivalFilter.trim()) params.set("festival", festivalFilter.trim());
      const q = params.toString() ? `?${params.toString()}` : "";
      const data = await apiRequest(`/heritage${q}`);
      setHeritageList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeritage();
  }, [regionFilter, festivalFilter]);

  useEffect(() => {
    if (user) {
      apiRequest("/recipes?limit=40")
        .then((recs) => {
          setRecipes(recs || []);
          if (recs?.length > 0 && !recipeId) setRecipeId(recs[0].recipe_id);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/heritage", {
        method: "POST",
        body: JSON.stringify({
          recipe_id: recipeId,
          family_name: familyName,
          region,
          original_language: originalLanguage,
          story_original: storyOriginal,
          translations: storyEnglish ? { en: storyEnglish } : {},
          colloquial_measurements: origMeasure
            ? [{ original: origMeasure, standardized: stdMeasure }]
            : [],
          story_media_url: storyMediaUrl || undefined,
          festival_collection: festival || undefined,
        }),
      });
      setModalOpen(false);
      setFamilyName("");
      setRegion("");
      setStoryOriginal("");
      setStoryEnglish("");
      setMsg("Heritage recipe preserved with Verified by Family badge.");
      fetchHeritage();
    } catch (err: any) {
      alert(err.message || "Failed to preserve heritage recipe.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-muted)] text-[var(--color-primary)] text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Culinary Heritage Vault
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Grandmother&apos;s Recipes
          </h1>
          <p className="text-[var(--color-muted-foreground)] text-sm max-w-2xl">
            Preserving ancestral family recipes, regional dialects, heirloom measurements, and voice/video stories.
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" /> Preserve Family Recipe
          </button>
        )}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          placeholder="Filter by region (e.g., Maharashtra, Punjab)"
          className="px-3.5 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs min-w-56"
        />
        <input
          value={festivalFilter}
          onChange={(e) => setFestivalFilter(e.target.value)}
          placeholder="Filter by festival (e.g., Diwali, Pongal)"
          className="px-3.5 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs min-w-56"
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-[var(--color-muted-foreground)] text-sm">
          Gathering heirloom stories...
        </div>
      ) : heritageList.length === 0 ? (
        <div className="text-center py-20 bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] space-y-3">
          <ScrollText className="w-12 h-12 text-[var(--color-muted-foreground)] mx-auto" />
          <h3 className="font-bold text-lg">No heritage recipes archived yet</h3>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Be the first to immortalize your family&apos;s culinary legacy.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {heritageList.map((h) => (
            <div
              key={h.heritage_id}
              className="bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] p-6 sm:p-8 shadow-sm space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--color-muted)] flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    {h.festival_collection || "Family Heirloom"}
                  </span>

                  {h.verified_by_family && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified by Family
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-bold">{h.title}</h3>
                  <span className="text-xs font-semibold text-[var(--color-muted-foreground)] block">
                    Origin: {h.family_origin} • Original Language: {h.original_language}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--color-muted)] text-xs leading-relaxed italic space-y-2">
                  <p>&ldquo;{h.historical_story}&rdquo;</p>
                  {h.translations?.en && h.translations.en !== h.historical_story && (
                    <p className="not-italic text-[var(--color-muted-foreground)] border-t border-[var(--color-border)] pt-2">
                      <strong>English Translation:</strong> {h.translations.en}
                    </p>
                  )}
                </div>

                {Array.isArray(h.original_measurements) && h.original_measurements.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-[var(--color-muted-foreground)] uppercase tracking-wider text-[10px]">
                      Original Heirloom Measures:
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {h.original_measurements.map((m: any, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-[var(--color-muted)] font-semibold text-[11px]">
                          {m.original}: <strong>{m.standardized}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
                <a
                  href={`/recipes/${h.slug || h.recipe_id}`}
                  className="px-5 py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white font-bold text-xs hover:opacity-90 transition-opacity"
                >
                  View Standardized Cookable Recipe →
                </a>
                {h.story_media_url && (
                  <a
                    href={h.story_media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[var(--color-accent)] hover:underline"
                  >
                    Story Media
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-[var(--color-card)] rounded-2xl p-6 w-full max-w-lg border border-[var(--color-border)] shadow-2xl space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border)]">
              <h2 className="text-lg font-bold">Preserve a Family Heritage Recipe</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Select Linked Recipe</label>
              <select
                required
                value={recipeId}
                onChange={(e) => setRecipeId(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs"
              >
                {recipes.map((r) => (
                  <option key={r.recipe_id} value={r.recipe_id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input required value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder="Family Name (e.g., Kulkarni Family)" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input required value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region (e.g., Konkan, Maharashtra)" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input required value={originalLanguage} onChange={(e) => setOriginalLanguage(e.target.value)} placeholder="Original Language" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input value={festival} onChange={(e) => setFestival(e.target.value)} placeholder="Festival Collection (optional)" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
            </div>

            <textarea required value={storyOriginal} onChange={(e) => setStoryOriginal(e.target.value)} placeholder="Family story in original language or dialect..." rows={3} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
            <textarea value={storyEnglish} onChange={(e) => setStoryEnglish(e.target.value)} placeholder="English translation (optional)" rows={2} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />

            <div className="grid grid-cols-2 gap-3">
              <input value={origMeasure} onChange={(e) => setOrigMeasure(e.target.value)} placeholder="Original measure (e.g., 1 katori)" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input value={stdMeasure} onChange={(e) => setStdMeasure(e.target.value)} placeholder="Standardized (e.g., 150 ml)" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
            </div>

            <input value={storyMediaUrl} onChange={(e) => setStoryMediaUrl(e.target.value)} placeholder="Voice/Video Story URL (optional)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />

            <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
              Save to Heritage Vault
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
