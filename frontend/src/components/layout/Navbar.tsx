"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/layout/ThemeProvider";
import { apiRequest } from "@/lib/api";
import {
  Bell,
  Bookmark,
  BookOpen,
  CalendarDays,
  ChefHat,
  Compass,
  Crown,
  Film,
  Flame,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Sun,
  Trophy,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const router = useRouter();
  const { user, logout, isAdmin } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!user) return;
    apiRequest<{ unread_count: number }>("/notifications")
      .then((res) => setUnreadCount(res.unread_count || 0))
      .catch(() => {});
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?search=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-background)]/92 backdrop-blur-md border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo: Nature Fresh Forest Green + Saffron Accent */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-xl px-1"
          >
            <div className="w-9 h-9 rounded-xl bg-[#173D2D] flex items-center justify-center shadow-sm relative">
              <ChefHat className="w-5 h-5 text-white" aria-hidden="true" />
              <span className="w-2 h-2 rounded-full bg-[#E9A15B] absolute -top-0.5 -right-0.5" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-semibold tracking-tight text-[var(--color-primary)]">
                EpiCho
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#6B9B62]">
                Nature Fresh
              </span>
            </div>
          </Link>

          {/* Primary Desktop Nav */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-4 text-xs font-semibold text-[var(--color-muted-foreground)]"
          >
            <Link href="/feed" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5 text-[#173D2D] dark:text-[#A7C4AE]" aria-hidden="true" />
              Home
            </Link>
            <Link href="/explore" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#6B9B62]" aria-hidden="true" />
              Explore
            </Link>
            <Link href="/reels" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <Film className="w-3.5 h-3.5 text-[#E9A15B]" aria-hidden="true" />
              Reels
            </Link>
            <Link href="/ai-kitchen" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#E9A15B]" aria-hidden="true" />
              AI Kitchen
            </Link>
            <Link href="/recipes" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />
              Recipes
            </Link>
            <Link href="/heritage" className="hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5 text-[#6B9B62]" aria-hidden="true" />
              Heritage
            </Link>
          </nav>

          {/* Global Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 text-[var(--color-muted-foreground)]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes, chefs, restaurants..."
              aria-label="Global search"
              className="w-full pl-8 pr-3 py-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </form>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              title={`Theme: ${mode} (click to cycle)`}
              aria-label={`Color theme: ${mode}`}
              className="p-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
            >
              {mode === "dark" ? (
                <Moon className="w-4 h-4" />
              ) : mode === "light" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Monitor className="w-4 h-4" />
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setCreateMenuOpen((prev) => !prev)}
                    aria-expanded={createMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#173D2D] text-white text-xs font-medium hover:opacity-90 transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Create
                  </button>
                  {createMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg py-1.5 z-50"
                    >
                      <Link
                        href="/upload-post"
                        onClick={() => setCreateMenuOpen(false)}
                        className="block px-3.5 py-2 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                      >
                        Photo Post
                      </Link>
                      <Link
                        href="/upload-reel"
                        onClick={() => setCreateMenuOpen(false)}
                        className="block px-3.5 py-2 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                      >
                        Reel (9:16)
                      </Link>
                      <Link
                        href="/create-recipe"
                        onClick={() => setCreateMenuOpen(false)}
                        className="block px-3.5 py-2 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                      >
                        Recipe
                      </Link>
                      <Link
                        href="/create-blog"
                        onClick={() => setCreateMenuOpen(false)}
                        className="block px-3.5 py-2 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                      >
                        Blog / Article
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/notifications"
                  aria-label="Notifications"
                  className="relative p-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E9A15B] text-[#17231D] text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Creator Dashboard is available automatically to every Community User */}
                <Link
                  href="/creator/dashboard"
                  className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] text-xs font-semibold hover:border-[var(--color-primary)] transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#6B9B62]" aria-hidden="true" />
                  Dashboard
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin/dashboard"
                    className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] bg-[#17231D] text-[#E9A15B] text-xs font-bold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Admin
                  </Link>
                )}

                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)] transition-colors"
                >
                  <User className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-bold max-w-[85px] truncate">
                    {user.full_name.split(" ")[0]}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  className="p-2 rounded-[10px] text-[var(--color-muted-foreground)] hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/pricing"
                  className="hidden sm:inline-flex px-3 py-1.5 rounded-[10px] text-xs font-semibold text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)]"
                >
                  Pricing
                </Link>
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-[10px] text-xs font-bold border border-[var(--color-border)] bg-[var(--color-card)]"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-1.5 rounded-[10px] text-xs font-bold bg-[#173D2D] text-white hover:opacity-90 transition-colors"
                >
                  Join Free
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="xl:hidden p-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[var(--color-border)] bg-[var(--color-card)] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-semibold">
            <Link href="/feed" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#E9A15B]" /> Home Feed
            </Link>
            <Link href="/explore" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#6B9B62]" /> Explore
            </Link>
            <Link href="/ai-kitchen" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E9A15B]" /> AI Kitchen
            </Link>
            <Link href="/recipes" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" /> Recipes
            </Link>
            <Link href="/reels" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Film className="w-4 h-4" /> Reels
            </Link>
            <Link href="/blogs" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Blogs
            </Link>
            <Link href="/restaurants" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" /> Restaurants
            </Link>
            <Link href="/rankings" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#E9A15B]" /> Rankings
            </Link>
            <Link href="/hidden-gems" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E9A15B]" /> Hidden Gems
            </Link>
            <Link href="/heritage" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[#6B9B62]" /> Heritage
            </Link>
            <Link href="/meal-planner" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <CalendarDays className="w-4 h-4" /> Meal Planner
            </Link>
            <Link href="/grocery" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" /> Grocery
            </Link>
            <Link href="/saved-recipes" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Bookmark className="w-4 h-4" /> Saved
            </Link>
            <Link href="/consultations" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Nutritionists
            </Link>
            <Link href="/creator/dashboard" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" /> Creator Dashboard
            </Link>
            <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Settings className="w-4 h-4" /> Settings
            </Link>
            <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="p-2.5 rounded-xl hover:bg-[var(--color-muted)] flex items-center gap-2">
              <Crown className="w-4 h-4" /> Pricing
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
