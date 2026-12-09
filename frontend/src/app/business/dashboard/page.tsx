"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import {
  Building2,
  Copy,
  PlusCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";

export default function BusinessDashboardPage() {
  const [biz, setBiz] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"menu" | "qr-menu" | "reviews" | "promotions" | "profile">("menu");
  const [msg, setMsg] = useState<string | null>(null);

  // Business setup form
  const [bizName, setBizName] = useState("");
  const [address, setAddress] = useState("");
  const [cuisineType, setCuisineType] = useState("Indian");
  const [fssai, setFssai] = useState("");

  // Menu form
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");

  // Promo form
  const [promoTitle, setPromoTitle] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoPct, setPromoPct] = useState("15");

  // Reply state
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  const loadBusiness = async () => {
    try {
      const data = await apiRequest("/restaurants/my-business");
      setBiz(data);
      setBizName(data.business_name);
      setAddress(data.address);
      setCuisineType(data.cuisine_type || "Indian");
      setFssai(data.fssai_license_no || "");

      const [an, rv, pr] = await Promise.all([
        apiRequest(`/restaurants/${data.business_id}/analytics`).catch(() => null),
        apiRequest(`/restaurants/${data.business_id}/reviews`).catch(() => []),
        apiRequest(`/restaurants/${data.business_id}/promotions`).catch(() => []),
      ]);
      setAnalytics(an);
      setReviews(Array.isArray(rv) ? rv : []);
      setPromos(Array.isArray(pr) ? pr : []);
    } catch {
      setBiz(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusiness();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/restaurants", {
        method: "POST",
        body: JSON.stringify({
          business_name: bizName,
          business_type: "Restaurant",
          address,
          cuisine_type: cuisineType,
          fssai_license_no: fssai || undefined,
          contact_info: { timings: "11:00 AM - 11:00 PM" },
        }),
      });
      setMsg("Restaurant profile saved.");
      loadBusiness();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!biz) return;
    try {
      await apiRequest(`/restaurants/${biz.business_id}/menu`, {
        method: "POST",
        body: JSON.stringify({
          name: newItemName,
          description: newItemDesc,
          price: parseFloat(newItemPrice),
          category: "Mains",
          is_available: true,
        }),
      });
      setNewItemName("");
      setNewItemPrice("");
      setNewItemDesc("");
      loadBusiness();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleToggleStock = async (itemId: string) => {
    if (!biz) return;
    await apiRequest(`/restaurants/${biz.business_id}/menu/${itemId}`, { method: "PATCH" });
    loadBusiness();
  };

  const handleDeleteMenuItem = async (itemId: string) => {
    if (!biz) return;
    await apiRequest(`/restaurants/${biz.business_id}/menu/${itemId}`, { method: "DELETE" });
    loadBusiness();
  };

  const handleReplyReview = async (reviewId: string) => {
    const owner_reply = replyMap[reviewId]?.trim();
    if (!owner_reply) return;
    await apiRequest(`/restaurants/reviews/${reviewId}/reply`, {
      method: "POST",
      body: JSON.stringify({ owner_reply }),
    });
    loadBusiness();
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!biz) return;
    await apiRequest(`/restaurants/${biz.business_id}/promotions`, {
      method: "POST",
      body: JSON.stringify({
        title: promoTitle,
        promo_code: promoCode || undefined,
        discount_percent: parseInt(promoPct, 10) || 10,
      }),
    });
    setPromoTitle("");
    setPromoCode("");
    loadBusiness();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Subtype Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Restaurant Dashboard</h1>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
            {biz ? `${biz.business_name} • ${biz.address}` : "Create your Restaurant profile to manage digital menus, reviews, and offers."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <Link href="/nutritionist/dashboard" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Nutritionist Dashboard
          </Link>
          <Link href="/business/chef" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Chef Dashboard
          </Link>
          <Link href="/business/food-brand" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Food Brand Dashboard
          </Link>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-[var(--color-muted)] text-xs font-semibold">{msg}</div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-[var(--color-muted-foreground)]">Loading restaurant profile...</div>
      ) : !biz ? (
        <form onSubmit={handleSaveProfile} className="max-w-xl bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[var(--color-primary)]" /> Register Restaurant Profile
          </h2>
          <input required value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Restaurant Name" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm" />
          <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City & Street Address" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm" />
          <input value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} placeholder="Cuisine Type" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm" />
          <input value={fssai} onChange={(e) => setFssai(e.target.value)} placeholder="FSSAI License No. (optional)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-sm" />
          <button type="submit" className="px-5 py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
            Create Restaurant Profile
          </button>
        </form>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
              <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Menu Items</p>
              <p className="text-2xl font-bold mt-1">{analytics?.menu_items_count ?? biz.menu_items?.length ?? 0}</p>
            </div>
            <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
              <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Average Rating</p>
              <p className="text-2xl font-bold mt-1">{analytics?.average_rating ?? 0} / 5</p>
            </div>
            <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
              <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Reviews</p>
              <p className="text-2xl font-bold mt-1">{analytics?.reviews_count ?? reviews.length}</p>
            </div>
            <div className="bg-[var(--color-card)] p-4 rounded-2xl border border-[var(--color-border)]">
              <p className="text-xs font-bold text-[var(--color-muted-foreground)]">Verification</p>
              <p className="text-sm font-bold mt-2 flex items-center gap-1 capitalize">
                <ShieldCheck className="w-4 h-4 text-[var(--color-secondary)]" /> {biz.verification_status}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap border-b border-[var(--color-border)] gap-2">
            {([
              { id: "menu", label: "Digital Menu" },
              { id: "qr-menu", label: "QR Menu" },
              { id: "reviews", label: "Reviews" },
              { id: "promotions", label: "Offers & Events" },
              { id: "profile", label: "Profile & Hours" },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 border-b-2 text-xs font-bold ${
                  activeTab === tab.id
                    ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-muted-foreground)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "menu" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-[var(--color-primary)]" /> Digital Menu
                </h2>
                {biz.menu_items?.length === 0 ? (
                  <p className="text-xs text-[var(--color-muted-foreground)]">No menu items yet.</p>
                ) : (
                  biz.menu_items.map((m: any) => (
                    <div key={m.item_id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] text-xs">
                      <div>
                        <p className="font-bold">{m.name}</p>
                        <p className="text-[var(--color-muted-foreground)]">₹{m.price} • {m.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleToggleStock(m.item_id)} className="px-2.5 py-1 rounded-full bg-[var(--color-muted)] font-bold">
                          {m.is_available ? "In Stock" : "Sold Out"}
                        </button>
                        <button onClick={() => handleDeleteMenuItem(m.item_id)} className="text-[var(--color-muted-foreground)] hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddMenuItem} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
                <h3 className="text-base font-bold flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4 text-[var(--color-primary)]" /> Add Menu Item
                </h3>
                <input required value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="Dish Name" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <input required type="number" step="0.01" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} placeholder="Price (INR)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <input value={newItemDesc} onChange={(e) => setNewItemDesc(e.target.value)} placeholder="Short description" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
                  Publish Dish
                </button>
              </form>
            </div>
          )}

          {activeTab === "qr-menu" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[var(--color-primary)]" /> Table QR Menu Card
                </h2>
                <p className="text-xs text-[var(--color-muted-foreground)]">
                  Share or print this menu link for guests to browse your live EpiCho digital menu and dishes.
                </p>
                <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)]/40 space-y-2">
                  <p className="text-xs font-bold">{biz.business_name}</p>
                  <p className="text-[11px] text-[var(--color-muted-foreground)] break-all">
                    {typeof window !== "undefined" ? `${window.location.origin}/restaurants/${biz.business_id}` : `/restaurants/${biz.business_id}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/restaurants/${biz.business_id}`;
                      navigator.clipboard?.writeText(url);
                      setMsg("Public menu URL copied to clipboard.");
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[var(--color-border)] text-xs font-semibold"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Menu Link
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-semibold"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print Menu Card
                  </button>
                  <Link
                    href={`/restaurants/${biz.business_id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[var(--color-border)] text-xs font-semibold"
                  >
                    Open Public Menu
                  </Link>
                </div>
              </div>
              <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
                <h3 className="text-sm font-bold">Live Menu Preview ({(biz.menu_items || []).filter((m: any) => m.is_available).length} available)</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(biz.menu_items || []).filter((m: any) => m.is_available).map((m: any) => (
                    <div key={m.item_id} className="flex items-center justify-between text-xs py-1.5 border-b border-[var(--color-border)] last:border-b-0">
                      <span className="font-medium">{m.name}</span>
                      <span className="font-bold">₹{m.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Star className="w-4 h-4 text-[var(--color-accent)]" /> Customer & Critic Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="text-xs text-[var(--color-muted-foreground)]">No reviews yet.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r.review_id} className="p-4 rounded-xl border border-[var(--color-border)] text-xs space-y-2">
                    <div className="flex justify-between font-bold">
                      <span>{r.author_name}</span>
                      <span>{r.rating} / 5</span>
                    </div>
                    <p>{r.review_text}</p>
                    {r.owner_reply ? (
                      <p className="p-2 rounded-lg bg-[var(--color-muted)]">
                        <strong>Owner Reply:</strong> {r.owner_reply}
                      </p>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          value={replyMap[r.review_id] || ""}
                          onChange={(e) => setReplyMap({ ...replyMap, [r.review_id]: e.target.value })}
                          placeholder="Write an owner reply..."
                          className="flex-1 px-3 py-1.5 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs"
                        />
                        <button onClick={() => handleReplyReview(r.review_id)} className="px-3 py-1.5 rounded-[10px] bg-[var(--color-primary)] text-white font-bold">
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "promotions" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleAddPromo} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[var(--color-accent)]" /> Create Offer / Event
                </h2>
                <input required value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} placeholder="Offer Title" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="Promo Code (optional)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <input type="number" value={promoPct} onChange={(e) => setPromoPct(e.target.value)} placeholder="Discount %" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
                  Publish Offer
                </button>
              </form>
              <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
                <h2 className="text-base font-bold">Active Offers ({promos.length})</h2>
                {promos.map((p) => (
                  <div key={p.promotion_id} className="p-3 rounded-xl border border-[var(--color-border)] text-xs flex justify-between">
                    <span className="font-bold">{p.title}</span>
                    <span>{p.discount_percent}% OFF</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="max-w-xl bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
              <h2 className="text-base font-bold">Update Restaurant Details</h2>
              <input required value={bizName} onChange={(e) => setBizName(e.target.value)} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <input value={fssai} onChange={(e) => setFssai(e.target.value)} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
              <button type="submit" className="px-5 py-2 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
                Save Changes
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
