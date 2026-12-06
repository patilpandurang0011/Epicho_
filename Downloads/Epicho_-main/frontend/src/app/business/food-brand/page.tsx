"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Megaphone, Package, ShieldCheck, Trash2 } from "lucide-react";

export default function FoodBrandDashboardPage() {
  const [brand, setBrand] = useState<any>(null);
  const [brandName, setBrandName] = useState("");
  const [story, setStory] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [prodName, setProdName] = useState("");
  const [prodCat, setProdCat] = useState("Pantry");
  const [prodAllergens, setProdAllergens] = useState("");
  const [prodIngredients, setProdIngredients] = useState("");
  const [prodSuggestion, setProdSuggestion] = useState("");

  const [campTitle, setCampTitle] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    apiRequest("/business/food-brand/me")
      .then((data) => {
        setBrand(data);
        setBrandName(data.brand_name || "");
        setStory(data.story || "");
        setWebsiteUrl(data.website_url || "");
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/business/food-brand/me", {
      method: "PUT",
      body: JSON.stringify({ brand_name: brandName, story, website_url: websiteUrl || undefined }),
    });
    setMsg("Food brand profile saved.");
    load();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/business/food-brand/products", {
      method: "POST",
      body: JSON.stringify({
        name: prodName,
        category: prodCat,
        ingredients_text: prodIngredients,
        allergen_info: prodAllergens,
        recipe_suggestion: prodSuggestion,
      }),
    });
    setProdName("");
    setProdAllergens("");
    setProdIngredients("");
    setProdSuggestion("");
    load();
  };

  const handleDeleteProduct = async (id: string) => {
    await apiRequest(`/business/food-brand/products/${id}`, { method: "DELETE" });
    load();
  };

  const handleAddCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/business/food-brand/campaigns", {
      method: "POST",
      body: JSON.stringify({ title: campTitle, description: campDesc }),
    });
    setCampTitle("");
    setCampDesc("");
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="w-7 h-7 text-[var(--color-primary)]" /> Food Brand Dashboard
          </h1>
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
            Showcase your product catalogue, ingredients, allergen disclosures, recipe suggestions, and campaigns (catalogue-only, no direct e-commerce).
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          <Link href="/business/dashboard" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Restaurant
          </Link>
          <Link href="/business/chef" className="px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]">
            Chef
          </Link>
        </div>
      </div>

      {msg && <div className="p-3 rounded-xl bg-[var(--color-muted)] text-xs font-semibold">{msg}</div>}

      <form onSubmit={handleSaveBrand} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Brand Story & Verification</h2>
          <span className="text-xs font-bold flex items-center gap-1 capitalize">
            <ShieldCheck className="w-4 h-4 text-[var(--color-secondary)]" /> {brand?.verification_status || "pending"}
          </span>
        </div>
        <input required value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand Name" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="Website URL" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        <textarea value={story} onChange={(e) => setStory(e.target.value)} placeholder="Brand story & sourcing ethos" rows={2} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
        <button type="submit" className="px-5 py-2 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
          Save Brand Profile
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddProduct} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
          <h2 className="text-base font-bold">Add Catalogue Product</h2>
          <input required value={prodName} onChange={(e) => setProdName(e.target.value)} placeholder="Product Name" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={prodCat} onChange={(e) => setProdCat(e.target.value)} placeholder="Category (e.g., Spices, Cold-Pressed Oils)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={prodIngredients} onChange={(e) => setProdIngredients(e.target.value)} placeholder="Ingredients list" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={prodAllergens} onChange={(e) => setProdAllergens(e.target.value)} placeholder="Allergen disclosures (e.g., Contains Sesame)" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <input value={prodSuggestion} onChange={(e) => setProdSuggestion(e.target.value)} placeholder="Recipe suggestion" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
            Add to Catalogue
          </button>
        </form>

        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
          <h2 className="text-base font-bold">Product Catalogue ({brand?.products?.length || 0})</h2>
          {(brand?.products || []).map((p: any) => (
            <div key={p.product_id} className="p-3 rounded-xl border border-[var(--color-border)] text-xs flex justify-between gap-3">
              <div>
                <p className="font-bold">{p.name} ({p.category})</p>
                {p.allergen_info && <p className="text-amber-700 dark:text-amber-300">Allergens: {p.allergen_info}</p>}
                {p.recipe_suggestion && <p className="text-[var(--color-muted-foreground)]">Try with: {p.recipe_suggestion}</p>}
              </div>
              <button onClick={() => handleDeleteProduct(p.product_id)} className="text-[var(--color-muted-foreground)] hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddCampaign} className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3 h-fit">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[var(--color-accent)]" /> Launch Brand Campaign
          </h2>
          <input required value={campTitle} onChange={(e) => setCampTitle(e.target.value)} placeholder="Campaign Title" className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <textarea value={campDesc} onChange={(e) => setCampDesc(e.target.value)} placeholder="Campaign description" rows={2} className="w-full px-3 py-2 rounded-[10px] border border-[var(--color-border)] bg-transparent text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-[10px] bg-[var(--color-primary)] text-white text-xs font-bold">
            Create Campaign
          </button>
        </form>

        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
          <h2 className="text-base font-bold">Active Campaigns ({brand?.campaigns?.length || 0})</h2>
          {(brand?.campaigns || []).map((c: any) => (
            <div key={c.campaign_id} className="p-3 rounded-xl border border-[var(--color-border)] text-xs">
              <p className="font-bold">{c.title}</p>
              <p className="text-[var(--color-muted-foreground)]">{c.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
