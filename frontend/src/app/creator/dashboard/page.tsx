"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  BarChart3,
  Bookmark,
  Calendar,
  Eye,
  FileText,
  Film,
  Heart,
  MessageSquare,
  PlusCircle,
  Share2,
  Sparkles,
  Trash2,
  Users,
  Handshake,
} from "lucide-react";

type TabId = "overview" | "content" | "audience" | "calendar" | "ai-assist" | "collaborations";

export default function CreatorDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [contentFilter, setContentFilter] = useState<"all" | "published" | "draft">("all");
  const [overview, setOverview] = useState<any>(null);
  const [content, setContent] = useState<any>(null);
  const [calendar, setCalendar] = useState<any[]>([]);
  const [collabs, setCollabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Calendar form
  const [calTitle, setCalTitle] = useState("");
  const [calType, setCalType] = useState("recipe");
  const [calDate, setCalDate] = useState("");

  // AI Assistant form
  const [assistType, setAssistType] = useState("caption");
  const [assistTopic, setAssistTopic] = useState("");
  const [assistResult, setAssistResult] = useState<string[]>([]);

  // Collaboration form
  const [collabTarget, setCollabTarget] = useState("chef");
  const [collabTitle, setCollabTitle] = useState("");
  const [collabMessage, setCollabMessage] = useState("");

  const loadAll = async () => {
    try {
      const [ov, ct, cl, cb] = await Promise.all([
        apiRequest("/creator/overview").catch(() => null),
        apiRequest("/creator/content").catch(() => null),
        apiRequest("/creator/calendar").catch(() => []),
        apiRequest("/creator/collaborations").catch(() => []),
      ]);
      setOverview(ov);
      setContent(ct);
      setCalendar(Array.isArray(cl) ? cl : []);
      setCollabs(Array.isArray(cb) ? cb : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddCalendar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calTitle || !calDate) return;
    await apiRequest("/creator/calendar", {
      method: "POST",
      body: JSON.stringify({
        title: calTitle,
        content_type: calType,
        scheduled_for: new Date(calDate).toISOString(),
        status: "scheduled",
      }),
    });
    setCalTitle("");
    setCalDate("");
    loadAll();
  };

  const handleDeleteCalendar = async (id: string) => {
    await apiRequest(`/creator/calendar/${id}`, { method: "DELETE" });
    setCalendar((prev) => prev.filter((item) => item.calendar_id !== id));
  };

  const handleAIAssist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistTopic.trim()) return;
    const res = await apiRequest("/creator/ai-assist", {
      method: "POST",
      body: JSON.stringify({ assist_type: assistType, topic: assistTopic }),
    });
    setAssistResult(res.suggestions || []);
  };

  const handleCreateCollab = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/creator/collaborations", {
      method: "POST",
      body: JSON.stringify({
        target_type: collabTarget,
        title: collabTitle,
        message: collabMessage,
      }),
    });
    setCollabTitle("");
    setCollabMessage("");
    loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[var(--color-border)] gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Creator Dashboard</h1>
          <p className="text-[var(--color-muted-foreground)] mt-1 text-sm">
            Available to every EpiCho Community member — {user?.full_name || "Chef"}. Track reach, manage content, and plan collaborations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/upload-post"
            className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2 rounded-[10px] text-xs font-semibold"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[var(--color-accent)]" /> Photo Post
          </Link>
          <Link
            href="/create-recipe"
            className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2 rounded-[10px] text-xs font-semibold"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[var(--color-secondary)]" /> New Recipe
          </Link>
          <Link
            href="/create-blog"
            className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2 rounded-[10px] text-xs font-semibold"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--color-primary)]" /> Write Article
          </Link>
          <Link
            href="/upload-reel"
            className="inline-flex items-center gap-1.5 bg-[var(--color-primary)] text-white px-3.5 py-2 rounded-[10px] text-xs font-semibold"
          >
            <Film className="w-3.5 h-3.5" /> Upload Reel
          </Link>
        </div>
      </div>

      {/* Live Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: "Followers", value: overview?.followers ?? 0, icon: Users },
          { label: "Content Views", value: overview?.total_views ?? 0, icon: Eye },
          { label: "Likes", value: overview?.total_likes ?? 0, icon: Heart },
          { label: "Comments", value: overview?.total_comments ?? 0, icon: MessageSquare },
          { label: "Saves", value: overview?.total_saves ?? 0, icon: Bookmark },
          { label: "Shares", value: overview?.total_shares ?? 0, icon: Share2 },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)] shadow-sm">
              <div className="flex items-center justify-between text-[var(--color-muted-foreground)] mb-1">
                <span className="text-[11px] font-bold uppercase">{stat.label}</span>
                <Icon className="w-4 h-4 text-[var(--color-primary)]" />
              </div>
              <div className="text-2xl font-bold">{loading ? "—" : stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-[var(--color-border)] gap-1">
        {[
          { id: "overview", label: "Overview & Portfolio", icon: BarChart3 },
          { id: "content", label: "Content Manager", icon: Film },
          { id: "audience", label: "Audience", icon: Users },
          { id: "calendar", label: "Content Calendar", icon: Calendar },
          { id: "ai-assist", label: "AI Creator Assistant", icon: Sparkles },
          { id: "collaborations", label: "Collaboration Hub", icon: Handshake },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabId)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-semibold transition ${
                active
                  ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                  : "border-transparent text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
            <h2 className="text-lg font-bold">Top Performing Reels</h2>
            {!overview?.top_reels?.length ? (
              <p className="text-xs text-[var(--color-muted-foreground)]">No reels uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {overview.top_reels.map((rl: any) => (
                  <div key={rl.reel_id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] text-xs">
                    <span className="font-bold">{rl.title}</span>
                    <span className="text-[var(--color-muted-foreground)]">
                      {rl.views} views • {rl.likes} likes
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
            <h2 className="text-lg font-bold">Featured Recipe Portfolio</h2>
            {!overview?.top_recipes?.length ? (
              <p className="text-xs text-[var(--color-muted-foreground)]">No recipes published yet.</p>
            ) : (
              <div className="space-y-3">
                {overview.top_recipes.map((r: any) => (
                  <Link
                    key={r.recipe_id}
                    href={`/recipes/${r.slug}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] text-xs hover:border-[var(--color-primary)]"
                  >
                    <span className="font-bold">{r.title}</span>
                    <span className="text-[var(--color-muted-foreground)]">
                      {r.views} views • {r.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "content" && content && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {(["all", "published", "draft"] as const).map((statusFilter) => (
              <button
                key={statusFilter}
                type="button"
                onClick={() => setContentFilter(statusFilter)}
                className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold capitalize border ${
                  contentFilter === statusFilter
                    ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                    : "bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-muted-foreground)]"
                }`}
              >
                {statusFilter}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(["recipes", "reels", "posts", "blogs"] as const).map((group) => {
              const items = (content[group] || []).filter((item: any) =>
                contentFilter === "all" ? true : item.status === contentFilter
              );
              return (
                <div key={group} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
                  <h2 className="text-base font-bold capitalize">
                    {group} ({items.length})
                  </h2>
                  {items.length === 0 ? (
                    <p className="text-xs text-[var(--color-muted-foreground)]">No {group} matching filter.</p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item: any) => {
                        const href =
                          group === "recipes" && item.slug
                            ? `/recipes/${item.slug}`
                            : group === "blogs" && item.slug
                            ? `/blogs/${item.slug}`
                            : group === "posts"
                            ? `/posts/${item.id}`
                            : "/reels";
                        return (
                          <div key={item.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--color-border)] text-xs">
                            <Link href={href} className="font-semibold truncate max-w-52 hover:text-[var(--color-primary)]">
                              {item.title}
                            </Link>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {item.moderation_status && (
                                <span className="px-2 py-0.5 rounded-full border border-[var(--color-border)] text-[10px] font-medium capitalize">
                                  {item.moderation_status}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-[var(--color-muted)] text-[11px] font-bold capitalize">
                                {item.status}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "audience" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
            <h2 className="text-base font-bold">Audience Summary</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
                <span className="text-[var(--color-muted-foreground)]">Followers</span>
                <span className="font-bold">{overview?.followers ?? 0}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
                <span className="text-[var(--color-muted-foreground)]">Following</span>
                <span className="font-bold">{overview?.following ?? 0}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
                <span className="text-[var(--color-muted-foreground)]">Recipe Views</span>
                <span className="font-bold">{overview?.recipe_views ?? 0}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[var(--color-muted-foreground)]">Reel Views</span>
                <span className="font-bold">{overview?.reel_views ?? 0}</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
            <h2 className="text-base font-bold">Recent Followers</h2>
            {!overview?.recent_followers?.length ? (
              <p className="text-xs text-[var(--color-muted-foreground)]">No followers yet. Publish a recipe or Reel to grow your audience.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {overview.recent_followers.map((f: any) => (
                  <Link
                    key={f.user_id}
                    href={`/profile/${f.username}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-primary)] text-xs"
                  >
                    <div>
                      <p className="font-bold">{f.full_name}</p>
                      <p className="text-[var(--color-muted-foreground)]">@{f.username}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--color-primary)]">View Profile</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "calendar" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddCalendar} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
            <h2 className="text-base font-bold">Schedule Content</h2>
            <input
              required
              value={calTitle}
              onChange={(e) => setCalTitle(e.target.value)}
              placeholder="Content title"
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
            <select
              value={calType}
              onChange={(e) => setCalType(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs"
            >
              <option value="recipe">Recipe</option>
              <option value="reel">Reel</option>
              <option value="post">Photo Post</option>
              <option value="blog">Blog Article</option>
            </select>
            <input
              required
              type="datetime-local"
              value={calDate}
              onChange={(e) => setCalDate(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
              Add to Calendar
            </button>
          </form>

          <div className="lg:col-span-2 bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
            <h2 className="text-base font-bold">Scheduled Pipeline ({calendar.length})</h2>
            {calendar.length === 0 ? (
              <p className="text-xs text-[var(--color-muted-foreground)]">No scheduled items yet.</p>
            ) : (
              calendar.map((c) => (
                <div key={c.calendar_id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] text-xs">
                  <div>
                    <p className="font-bold">{c.title}</p>
                    <p className="text-[var(--color-muted-foreground)]">
                      {c.content_type.toUpperCase()} • {new Date(c.scheduled_for).toLocaleString()}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteCalendar(c.calendar_id)} className="text-[var(--color-muted-foreground)] hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "ai-assist" && (
        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
          <h2 className="text-lg font-bold">AI Creator Assistant</h2>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Generate caption drafts, hashtags, recipe descriptions, blog titles, or content ideas. Always review before publishing.
          </p>
          <form onSubmit={handleAIAssist} className="flex flex-wrap gap-3">
            <select
              value={assistType}
              onChange={(e) => setAssistType(e.target.value)}
              className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs"
            >
              <option value="caption">Caption Suggestions</option>
              <option value="hashtags">Hashtag Suggestions</option>
              <option value="recipe_description">Recipe Description</option>
              <option value="blog_title">Blog Titles</option>
              <option value="content_ideas">Content Ideas</option>
            </select>
            <input
              required
              value={assistTopic}
              onChange={(e) => setAssistTopic(e.target.value)}
              placeholder="Dish or topic (e.g., Crispy Millet Dosa)"
              className="flex-1 min-w-48 px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
            <button type="submit" className="px-5 py-2 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
              Generate Drafts
            </button>
          </form>
          {assistResult.length > 0 && (
            <div className="space-y-2 pt-2">
              {assistResult.map((s, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--color-muted)] text-xs">
                  {s}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "collaborations" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCollab} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
            <h2 className="text-base font-bold">New Collaboration Request</h2>
            <select
              value={collabTarget}
              onChange={(e) => setCollabTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs"
            >
              <option value="chef">Culinary Chef</option>
              <option value="restaurant">Restaurant</option>
              <option value="nutritionist">Nutritionist / Dietitian</option>
              <option value="creator">Community Creator</option>
            </select>
            <input
              required
              value={collabTitle}
              onChange={(e) => setCollabTitle(e.target.value)}
              placeholder="Collaboration title"
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
            <textarea
              required
              value={collabMessage}
              onChange={(e) => setCollabMessage(e.target.value)}
              placeholder="Describe the recipe, Reel, or joint event idea..."
              rows={3}
              className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
              Send Request
            </button>
          </form>

          <div className="lg:col-span-2 bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
            <h2 className="text-base font-bold">Collaboration Requests ({collabs.length})</h2>
            {collabs.length === 0 ? (
              <p className="text-xs text-[var(--color-muted-foreground)]">No collaboration requests yet.</p>
            ) : (
              collabs.map((c) => (
                <div key={c.collab_id} className="p-3 rounded-xl border border-[var(--color-border)] text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{c.title}</span>
                    <span className="uppercase text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-muted)]">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[var(--color-muted-foreground)]">{c.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
