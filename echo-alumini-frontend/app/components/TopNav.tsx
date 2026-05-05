"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { apiJson } from "@/lib/api";
import { clearToken, getToken, subscribeAuth } from "@/lib/auth";
import { Button } from "@/app/components/ui";

type MeResponse = {
  user: {
    id: string;
    fullName: string;
    email: string;
    role: "student" | "alumni" | "admin";
    verificationStatus?: string;
  };
};

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const token = useSyncExternalStore(subscribeAuth, getToken, () => null);
  const [me, setMe] = useState<MeResponse["user"] | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setMe(null);
        return;
      }
      try {
        const data = await apiJson<MeResponse>("/api/backend/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMe(data.user);
      } catch {
        clearToken();
        setMe(null);
      }
    };
    void run();
  }, [token]);

  const canPost = me?.role === "alumni" || me?.role === "admin";

  const navLinks = token
    ? [
        { href: "/", label: "Home" },
        { href: "/dashboard", label: "Dashboard" },
        { href: "/alumni", label: "Alumni" },
        ...(canPost ? [
          { href: "/post-event", label: "Post Event" },
          { href: "/post-job", label: "Post Job" },
        ] : []),
        ...(me?.role === "admin" ? [
          { href: "/admin", label: "Admin" },
          { href: "/admin/users", label: "All Users" },
        ] : []),
      ]
    : [{ href: "/", label: "Home" }];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow">
            EA
          </span>
          <div className="leading-tight">
            <div className="text-base font-bold text-gray-900">Echo Alumni</div>
            <div className="text-xs text-gray-500">Verified campus network</div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={[
                  "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                ].join(" ")}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-3 md:flex">
          {me ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-semibold text-gray-900">{me.fullName}</div>
                <div className="text-xs text-gray-500 capitalize">{me.role}</div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  clearToken();
                  setMe(null);
                  router.push("/login");
                }}
              >
                Sign out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push("/register/student")}
              >
                Student
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push("/register/alumni")}
              >
                Alumni
              </Button>
              <Button type="button" size="sm" onClick={() => router.push("/login")}>
                Sign in
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white md:hidden">
          <div className="mx-auto max-w-7xl px-6 py-4 space-y-1">
            {navLinks.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={[
                    "flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  ].join(" ")}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {l.label}
                </Link>
              );
            })}

            <div className="pt-4 border-t border-gray-200 mt-4">
              {me ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 px-4 py-2">
                    <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                      {me.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{me.fullName}</div>
                      <div className="text-xs text-gray-500 capitalize">{me.role}</div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      clearToken();
                      setMe(null);
                      setMobileMenuOpen(false);
                      router.push("/login");
                    }}
                  >
                    Sign out
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      router.push("/login");
                    }}
                  >
                    Sign in
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/register/student");
                      }}
                    >
                      Student
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/register/alumni");
                      }}
                    >
                      Alumni
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
