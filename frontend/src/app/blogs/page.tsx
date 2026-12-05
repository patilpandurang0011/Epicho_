"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { BookOpen, Clock, ArrowRight } from "lucide-react";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/blogs?limit=20")
      .then((data) => setBlogs(Array.isArray(data) ? data : []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, []);

  const featured = blogs[0];
  const rest = blogs.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] bg-[var(--color-muted)] px-3 py-1 rounded-full inline-block mb-3">
          The EpiCho Culinary Gazette
        </span>
        <h1 className="text-4xl font-black tracking-tight">
          Food Stories, Science & Heritage
        </h1>
        <p className="text-[var(--color-muted-foreground)] mt-2 text-sm">
          Deep-dives into cooking techniques, nutrition education, regional heritage stories, and culinary craft.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-[var(--color-muted-foreground)] text-sm">
          Loading culinary articles...
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-16 bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] space-y-2">
          <BookOpen className="w-10 h-10 mx-auto text-[var(--color-muted-foreground)]" />
          <h2 className="font-bold text-lg">No articles published yet</h2>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Community authors and nutritionists can publish articles from the Creator Dashboard.
          </p>
        </div>
      ) : (
        <>
          {featured && (
            <div className="bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-video md:aspect-auto min-h-[280px] bg-[var(--color-muted)]">
                {featured.cover_image_url && (
                  <img
                    src={featured.cover_image_url}
                    alt={featured.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <span className="absolute top-4 left-4 bg-[var(--color-primary)] text-white text-xs font-bold px-3 py-1 rounded-full">
                  Featured Story
                </span>
              </div>
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-[var(--color-muted-foreground)] mb-3">
                    <span className="font-semibold text-[var(--color-primary)]">{featured.category}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />{" "}
                      {featured.published_at
                        ? new Date(featured.published_at).toLocaleDateString()
                        : "Published"}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black mb-3 leading-snug">{featured.title}</h2>
                  <p className="text-[var(--color-muted-foreground)] text-sm leading-relaxed mb-6">
                    {featured.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
                  <span className="text-xs font-bold">By {featured.author_name || "EpiCho Author"}</span>
                  <Link
                    href={`/blogs/${featured.slug}`}
                    className="text-xs font-bold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {rest.map((blog) => (
              <div
                key={blog.blog_id}
                className="bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="relative aspect-video bg-[var(--color-muted)]">
                  {blog.cover_image_url && (
                    <img
                      src={blog.cover_image_url}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute top-3 left-3 bg-[var(--color-card)]/90 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {blog.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold mb-2 leading-snug">{blog.title}</h3>
                    <p className="text-xs text-[var(--color-muted-foreground)] line-clamp-3 mb-4 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
                    <span className="text-xs font-semibold">By {blog.author_name || "EpiCho Author"}</span>
                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="text-xs font-bold text-[var(--color-primary)] hover:underline"
                    >
                      Read More →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
