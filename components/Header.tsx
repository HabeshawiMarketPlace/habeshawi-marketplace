"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;

    supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setIsAdmin(data?.role === "admin");
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    function updateFavorites() {
      try {
        const favorites: string[] = JSON.parse(
          localStorage.getItem("habeshawi-favorites") ?? "[]"
        );

        setFavoriteCount(favorites.length);
      } catch {
        setFavoriteCount(0);
      }
    }

    updateFavorites();

    window.addEventListener("favorites-updated", updateFavorites);
    window.addEventListener("storage", updateFavorites);

    return () => {
      window.removeEventListener("favorites-updated", updateFavorites);
      window.removeEventListener("storage", updateFavorites);
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setMobileMenuOpen(false);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <>
      <div className="bg-[#064d2b] px-4 py-1 text-xs text-white sm:px-6 sm:text-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-3 sm:gap-5">
          <a href="tel:+12403918621" className="hover:underline">
            ☎ 240-391-8621
          </a>

          <a
            href="mailto:habeshawi2023@gmail.com"
            className="hidden hover:underline sm:inline"
          >
            ✉ habeshawi2023@gmail.com
          </a>
        </div>
      </div>

      <header className="z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur xl:sticky xl:top-0">
        <div className="mx-auto flex h-[82px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="flex h-[72px] w-[210px] shrink-0 items-center overflow-hidden sm:w-[250px]"
            onClick={closeMobileMenu}
          >
            <Image
              src="/logo/habeshawi-logo.png"
              alt="Habeshawi Marketplace"
              width={580}
              height={220}
              priority
              className="h-[76px] w-auto object-contain sm:h-[88px]"
            />
          </Link>

          <nav className="hidden items-center gap-4 text-sm font-semibold xl:flex 2xl:gap-6 2xl:text-base">
            <Link href="/housing" className="whitespace-nowrap transition hover:text-[#087531]">
              🏠 Rentals
            </Link>

            <Link href="/marketplace" className="whitespace-nowrap transition hover:text-[#087531]">
              🛒 Marketplace
            </Link>

            <Link href="/jobs" className="whitespace-nowrap transition hover:text-[#087531]">
              💼 Jobs
            </Link>

            <Link href="/businesses" className="whitespace-nowrap transition hover:text-[#087531]">
              🏪 Businesses
            </Link>

            <Link href="/services" className="whitespace-nowrap transition hover:text-[#087531]">
              🤝 Services
            </Link>

            <Link href="/favorites" className="whitespace-nowrap transition hover:text-[#087531]">
              ❤️ Favorites ({favoriteCount})
            </Link>

            <Link
              href="/post-ad"
              className="whitespace-nowrap rounded-lg bg-[#087531] px-4 py-2 font-bold text-white transition hover:bg-[#064d2b]"
            >
              📢 Post an Ad
            </Link>
          </nav>

          {user ? (
            <div className="hidden shrink-0 items-center gap-2 xl:flex">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="rounded-lg border border-[#087531] px-3 py-2 text-sm font-bold text-[#087531] transition hover:bg-green-50"
                >
                  Admin
                </Link>
              ) : null}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-red-600 px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden shrink-0 whitespace-nowrap rounded-lg border border-[#087531] px-4 py-2 text-sm font-bold text-[#087531] transition hover:bg-green-50 xl:inline-flex"
            >
              👤 Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-2xl text-slate-800 shadow-sm transition hover:bg-slate-50 xl:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        <div className="border-t border-slate-200 bg-white px-2 py-2 xl:hidden">
          <div className="grid grid-cols-5 gap-1 text-center text-[10px] font-bold sm:gap-2 sm:text-sm">
            <Link
              href="/housing"
              onClick={closeMobileMenu}
              className="rounded-xl bg-green-50 px-2 py-3 text-[#087531]"
            >
              <span className="block text-lg">🏠</span>
              Rentals
            </Link>

            <Link
              href="/marketplace"
              onClick={closeMobileMenu}
              className="rounded-xl bg-slate-100 px-2 py-3"
            >
              <span className="block text-lg">🛒</span>
              Marketplace
            </Link>

            <Link
              href="/jobs"
              onClick={closeMobileMenu}
              className="rounded-xl bg-slate-100 px-2 py-3"
            >
              <span className="block text-lg">💼</span>
              Jobs
            </Link>

            <Link
              href="/post-ad"
              onClick={closeMobileMenu}
              className="rounded-xl bg-[#087531] px-1 py-3 text-white"
            >
              <span className="block text-base sm:text-lg">📢</span>
              Post Ad
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-xl bg-yellow-400 px-1 py-3 text-slate-950"
            >
              <span className="block text-lg">☰</span>
              More
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg xl:hidden">
            <div className="mx-auto grid max-w-7xl gap-2">
              <Link
                href="/businesses"
                onClick={closeMobileMenu}
                className="rounded-xl bg-slate-50 px-4 py-3 font-semibold transition hover:bg-slate-100"
              >
                🏪 Businesses
              </Link>

              <Link
                href="/services"
                onClick={closeMobileMenu}
                className="rounded-xl bg-slate-50 px-4 py-3 font-semibold transition hover:bg-slate-100"
              >
                🤝 Services
              </Link>

              <Link
                href="/favorites"
                onClick={closeMobileMenu}
                className="rounded-xl bg-slate-50 px-4 py-3 font-semibold transition hover:bg-slate-100"
              >
                ❤️ Favorites ({favoriteCount})
              </Link>

              {user ? (
                <>
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      onClick={closeMobileMenu}
                      className="rounded-xl border border-[#087531] px-4 py-3 font-bold text-[#087531]"
                    >
                      Admin
                    </Link>
                  ) : null}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-red-600 px-4 py-3 text-left font-bold text-red-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-800"
                >
                  👤 Sign In
                </Link>
              )}
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}