"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  Compass,
  FileText,
  Film,
  Home,
  PlusSquare,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {createOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center pb-20 px-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-4 shadow-xl space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border)]">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                Create on EpiCho
              </span>
              <button
                type="button"
                aria-label="Close create menu"
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--color-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <Link
                href="/upload-post"
                onClick={() => setCreateOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-muted)] hover:opacity-90"
              >
                <Camera className="w-4 h-4 text-[var(--color-accent)]" /> Photo Post
              </Link>
              <Link
                href="/upload-reel"
                onClick={() => setCreateOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-muted)] hover:opacity-90"
              >
                <Film className="w-4 h-4 text-[var(--color-primary)]" /> Reel (9:16)
              </Link>
              <Link
                href="/create-recipe"
                onClick={() => setCreateOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-muted)] hover:opacity-90"
              >
                <UtensilsCrossed className="w-4 h-4 text-[var(--color-secondary)]" /> Recipe
              </Link>
              <Link
                href="/create-blog"
                onClick={() => setCreateOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-muted)] hover:opacity-90"
              >
                <FileText className="w-4 h-4 text-[var(--color-primary)]" /> Blog / Article
              </Link>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[var(--color-card)]/95 backdrop-blur-md border-t border-[var(--color-border)] flex items-center justify-around px-2"
      >
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium px-3 py-1 rounded-xl ${
            isActive("/") ? "text-[var(--color-primary)] font-bold" : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>
        <Link
          href="/explore"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium px-3 py-1 rounded-xl ${
            isActive("/explore") ? "text-[var(--color-primary)] font-bold" : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </Link>
        <button
          type="button"
          onClick={() => setCreateOpen((v) => !v)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-bold px-3 py-1 rounded-xl text-[var(--color-accent)]"
          aria-label="Open Create Menu"
        >
          <PlusSquare className="w-6 h-6" />
          <span>Create</span>
        </button>
        <Link
          href="/reels"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium px-3 py-1 rounded-xl ${
            isActive("/reels") ? "text-[var(--color-primary)] font-bold" : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <Film className="w-5 h-5" />
          <span>Reels</span>
        </Link>
        <Link
          href="/profile"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium px-3 py-1 rounded-xl ${
            isActive("/profile") ? "text-[var(--color-primary)] font-bold" : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
};
