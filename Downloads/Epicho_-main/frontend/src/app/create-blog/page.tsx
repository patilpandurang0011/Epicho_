"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BookOpen, Upload } from "lucide-react";

export default function CreateBlogPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("Culinary Stories");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [tags, setTags] = useState("culinary, heritage");
  const [isDraft, setIsDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    setSubmitting(true);
    setError(null);
    try {
      const created = await apiRequest("/blogs", {
        method: "POST",
        body: JSON.stringify({
          title,
          excerpt: excerpt || undefined,
          category,
          cover_image_url: coverImageUrl || undefined,
          content_markdown: contentMarkdown,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          is_draft: isDraft,
        }),
      });
      router.push(isDraft ? "/creator/dashboard" : `/blogs/${created.slug}`);
    } catch (err: any) {
      setError(err.message || "Failed to publish article.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-[var(--color-primary)]" /> Write a Culinary Article
        </h1>
        <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
          Publish stories, nutrition education, technique guides, or save as a draft in your Creator Dashboard.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4"
      >
        <div>
          <label className="block text-xs font-bold mb-1">Article Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., The Science of Slow Tempering"
            className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs"
            >
              <option value="Culinary Stories">Culinary Stories</option>
              <option value="Nutrition Education">Nutrition Education</option>
              <option value="Technique Guide">Technique Guide</option>
              <option value="Regional Heritage">Regional Heritage</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Tags (comma-separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Cover Image URL (optional)</label>
          <input
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Excerpt (optional)</label>
          <input
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short summary for search & cards..."
            className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Article Content (Markdown) *</label>
          <textarea
            required
            rows={10}
            value={contentMarkdown}
            onChange={(e) => setContentMarkdown(e.target.value)}
            placeholder="Write your culinary article..."
            className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" checked={isDraft} onChange={(e) => setIsDraft(e.target.checked)} />
          Save as Draft (do not publish publicly yet)
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Upload className="w-4 h-4" />
          {submitting ? "Saving..." : isDraft ? "Save Draft" : "Publish Article"}
        </button>
      </form>
    </div>
  );
}
