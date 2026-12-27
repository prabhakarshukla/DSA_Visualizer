"use client";

import { useEffect, useState, useTransition } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Star,
  UserPlus,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { logoutAction } from "@/app/auth/actions";

const links = [
  { label: "Home", href: "/" },
  { label: "Algorithms", href: "/algorithms" },
  { label: "About", href: "/about" },
];

const GITHUB_URL = "https://github.com/prabhakarshukla/DSA_Visualizer";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingOut, startLogoutTransition] = useTransition();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    let active = true;
    const supabase = createClient();

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;
        setUser(error ? null : data.user);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    setOpen(false);
    startLogoutTransition(async () => {
      await logoutAction();
    });
  };

  const navClasses = scrolled
    ? "border border-[#D8CCA3] bg-[#F7F1DD] shadow-[0_8px_24px_rgba(52,51,31,0.08)]"
    : "border border-transparent";

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4"
    >
      <nav className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-300 sm:px-6 ${navClasses}`}>
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/logo.png"
            alt="DSA Visualizer logo"
            width={36}
            height={36}
            className="size-9 rounded-xl object-contain"
            priority
          />
          <span className="font-heading text-[15px] font-extrabold tracking-tight text-foreground">
            DSA Visualizer
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground flex items-center gap-1"
            >
              <Star className="size-4" /> GitHub
            </a>
          </li>
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link
                href="/my-progress"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium text-[#4B5320] transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <LayoutDashboard className="size-4" />
                My Progress
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7D8F3B] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#556B2F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-4" />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-transparent px-3.5 py-2 text-sm font-medium text-[#556B2F] transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <LogIn className="size-4" />
                Login
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7D8F3B] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#556B2F]"
              >
                <UserPlus className="size-4" />
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-2 max-w-7xl rounded-2xl border border-border bg-card p-3 shadow-lg lg:hidden"
        >
          <ul className="grid gap-1">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent flex items-center gap-1"
              >
                <Star className="size-4" /> GitHub
              </a>
            </li>
          </ul>
          <div className="mt-2 grid gap-2 border-t border-border pt-2">
            {user ? (
              <>
                <Link
                  href="/my-progress"
                  onClick={() => setOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-[#FBF7E9] px-4 py-2.5 text-sm font-medium text-[#4B5320] hover:bg-accent"
                >
                  <LayoutDashboard className="size-4" />
                  My Progress
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7D8F3B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#556B2F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="size-4" />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-[#FBF7E9] px-4 py-2.5 text-sm font-medium text-[#556B2F] hover:bg-accent"
                >
                  <LogIn className="size-4" />
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7D8F3B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#556B2F]"
                >
                  <UserPlus className="size-4" />
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
