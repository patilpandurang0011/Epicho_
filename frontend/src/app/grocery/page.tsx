"use client";

import React, { useState, useEffect } from "react";
import {
  ShoppingCart,
  Check,
  Trash2,
  Package,
  Plus,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function GroceryPage() {
  const [groceryList, setGroceryList] = useState<any>(null);
  const [pantryItems, setPantryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState("1");
  const [newItemUnit, setNewItemUnit] = useState("unit");
  const [newItemCategory, setNewItemCategory] = useState("Vegetables");

  const [pantryName, setPantryName] = useState("");
  const [pantryQty, setPantryQty] = useState("1");
  const [pantryUnit, setPantryUnit] = useState("kg");

  const fetchGrocery = async () => {
    try {
      const [data, pantry] = await Promise.all([
        apiRequest("/grocery/current"),
        apiRequest("/grocery/pantry").catch(() => []),
      ]);
      setGroceryList(data);
      setPantryItems(pantry || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrocery();
  }, []);

  const handleToggleItem = async (itemId: string) => {
    try {
      const res = await apiRequest(`/grocery/items/${itemId}/toggle`, { method: "PATCH" });
      setGroceryList({
        ...groceryList,
        items: groceryList.items.map((it: any) =>
          it.item_id === itemId ? { ...it, purchased: res.purchased } : it
        ),
      });
    } catch {
      alert("Failed to toggle item.");
    }
  };

  const handleAddManualItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    try {
      await apiRequest("/grocery/items", {
        method: "POST",
        body: JSON.stringify({
          ingredient_name: newItemName.trim(),
          category: newItemCategory,
          quantity: parseFloat(newItemQty) || 1,
          unit: newItemUnit.trim() || "unit",
        }),
      });
      setNewItemName("");
      setNewItemQty("1");
      await fetchGrocery();
    } catch (err: any) {
      alert(err.message || "Failed to add grocery item.");
    }
  };

  const handleDeleteItem = async (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    try {
      await apiRequest(`/grocery/items/${itemId}`, { method: "DELETE" });
      setGroceryList({
        ...groceryList,
        items: groceryList.items.filter((it: any) => it.item_id !== itemId),
      });
    } catch {
      alert("Failed to remove item.");
    }
  };

  const handleAddPantry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pantryName.trim()) return;
    try {
      await apiRequest("/grocery/pantry", {
        method: "POST",
        body: JSON.stringify({
          ingredient_name: pantryName.trim(),
          quantity: parseFloat(pantryQty) || 1,
          unit: pantryUnit.trim() || "kg",
        }),
      });
      setPantryName("");
      setPantryQty("1");
      await fetchGrocery();
    } catch (err: any) {
      alert(err.message || "Failed to add pantry item.");
    }
  };

  const handleDeletePantry = async (pantryId: string) => {
    try {
      await apiRequest(`/grocery/pantry/${pantryId}`, { method: "DELETE" });
      setPantryItems((prev) => prev.filter((p) => p.pantry_id !== pantryId));
    } catch {
      alert("Failed to remove pantry item.");
    }
  };

  const categories =
    groceryList?.items?.reduce((acc: any, it: any) => {
      const cat = it.category || "General";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(it);
      return acc;
    }, {}) || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            Manual Grocery & Pantry
          </span>
          <h1 className="text-3xl font-black tracking-tight">
            Grocery Lists & Pantry Inventory
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            Generate lists from your meal plans or add items manually. Pantry items are tracked locally with zero third-party ordering.
          </p>
        </div>
      </div>

      {/* Add Manual Grocery Item */}
      <form
        onSubmit={handleAddManualItem}
        className="bg-[var(--color-card)] rounded-2xl p-5 border border-[var(--color-border)] shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Ingredient</label>
          <input
            type="text"
            required
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="e.g., Fresh Coriander"
            className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Category</label>
          <select
            value={newItemCategory}
            onChange={(e) => setNewItemCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] text-sm"
          >
            {["Vegetables", "Dairy", "Spices", "Grains", "Protein", "General"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <div className="w-20">
            <label className="block text-xs font-bold mb-1">Qty</label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={newItemQty}
              onChange={(e) => setNewItemQty(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold mb-1">Unit</label>
            <input
              type="text"
              value={newItemUnit}
              onChange={(e) => setNewItemUnit(e.target.value)}
              placeholder="g / bunch"
              className="w-full px-2.5 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[var(--color-primary)] text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </form>

      {loading ? (
        <div className="text-center py-16 text-[var(--color-muted-foreground)] font-medium">
          Loading your grocery list...
        </div>
      ) : !groceryList || groceryList.items?.length === 0 ? (
        <div className="text-center py-16 bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] space-y-4">
          <ShoppingCart className="w-12 h-12 text-[var(--color-muted-foreground)] mx-auto" />
          <div className="space-y-1">
            <h3 className="font-bold text-lg">Your Grocery List is Empty</h3>
            <p className="text-xs text-[var(--color-muted-foreground)] max-w-sm mx-auto">
              Add items above, schedule meals in your weekly planner, or tap &lsquo;Add to Grocery&rsquo; from any recipe.
            </p>
          </div>
          <a
            href="/meal-planner"
            className="inline-block px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white font-bold text-xs"
          >
            Go to Meal Planner
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(categories).map(([catName, items]: [string, any]) => (
            <div
              key={catName}
              className="bg-[var(--color-card)] rounded-2xl p-6 border border-[var(--color-border)] shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                <h3 className="font-black text-sm uppercase tracking-wider">{catName}</h3>
                <span className="text-xs font-semibold text-[var(--color-muted-foreground)]">
                  {items.length} items
                </span>
              </div>

              <ul className="space-y-2 text-xs">
                {items.map((it: any) => (
                  <li
                    key={it.item_id}
                    onClick={() => handleToggleItem(it.item_id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                      it.purchased
                        ? "bg-[var(--color-muted)] border-[var(--color-border)] text-[var(--color-muted-foreground)] line-through"
                        : "border-[var(--color-border)] hover:border-[var(--color-primary)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                          it.purchased
                            ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                            : "border-[var(--color-border)]"
                        }`}
                      >
                        {it.purchased && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="font-semibold">{it.ingredient_name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {it.in_pantry && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                          Pantry Deducted
                        </span>
                      )}
                      <span className="font-bold">
                        {it.quantity} {it.unit}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${it.ingredient_name}`}
                        onClick={(e) => handleDeleteItem(e, it.item_id)}
                        className="p-1 text-[var(--color-muted-foreground)] hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Pantry Inventory Section */}
      <div className="bg-[var(--color-card)] rounded-2xl p-6 border border-[var(--color-border)] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-[var(--color-primary)]" /> My Pantry Inventory
          </h2>
          <span className="text-xs text-[var(--color-muted-foreground)]">{pantryItems.length} stocked items</span>
        </div>

        <form onSubmit={handleAddPantry} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            value={pantryName}
            onChange={(e) => setPantryName(e.target.value)}
            placeholder="Stocked ingredient (e.g., Basmati Rice)"
            className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-xs"
          />
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={pantryQty}
            onChange={(e) => setPantryQty(e.target.value)}
            className="w-20 px-3 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-xs"
          />
          <input
            type="text"
            value={pantryUnit}
            onChange={(e) => setPantryUnit(e.target.value)}
            className="w-20 px-3 py-2 rounded-xl border border-[var(--color-border)] bg-transparent text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[var(--color-secondary)] text-white font-bold text-xs"
          >
            Add to Pantry
          </button>
        </form>

        {pantryItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pantryItems.map((p) => (
              <div
                key={p.pantry_id}
                className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] text-xs"
              >
                <div>
                  <p className="font-bold">{p.ingredient_name}</p>
                  <p className="text-[var(--color-muted-foreground)]">
                    {p.quantity} {p.unit}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete pantry ${p.ingredient_name}`}
                  onClick={() => handleDeletePantry(p.pantry_id)}
                  className="text-[var(--color-muted-foreground)] hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
