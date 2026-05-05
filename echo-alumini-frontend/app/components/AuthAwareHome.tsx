"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Badge, Card, Button } from "@/app/components/ui";
import { apiJson } from "@/lib/api";
import { getToken, subscribeAuth } from "@/lib/auth";

type MeResponse = {
  user: {
    id: string;
    fullName: string;
    role: "student" | "alumni" | "admin";
    verificationStatus?: string;
  };
};

export function AuthAwareHome() {
  const token = useSyncExternalStore(subscribeAuth, getToken, () => null);
  const [me, setMe] = useState<MeResponse["user"] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setMe(null);
        setLoading(false);
        return;
      }
      try {
        const data = await apiJson<MeResponse>("/api/backend/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMe(data.user);
      } catch {
        setMe(null);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [token]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  // Authenticated user - show personalized dashboard
  if (me) {
    return (
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-emerald-500/5" />
        
        <main className="relative mx-auto flex max-w-7xl flex-1 flex-col gap-12 px-6 py-16">
          <div className="text-center space-y-6">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent/80 text-xl font-bold text-white shadow-lg mb-6">
              {me.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                Welcome back, {me.fullName.split(' ')[0]}! 👋
              </h1>
              <div className="flex justify-center gap-3">
                <Badge variant="accent">{me.role.charAt(0).toUpperCase() + me.role.slice(1)}</Badge>
                {me.verificationStatus && (
                  <Badge variant={me.verificationStatus === "approved" ? "success" : "warning"}>
                    {me.verificationStatus}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6 hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-accent/10 p-3">
                  <div className="text-2xl">📊</div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground mb-2">Dashboard</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    View your profile, events, and opportunities
                  </p>
                  <Button size="sm" asChild>
                    <Link href="/dashboard">Open Dashboard</Link>
                  </Button>
                </div>
              </div>
            </Card>

            {me.role === "admin" && (
              <Card className="p-6 hover:shadow-lg transition-all">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-red-500/10 p-3">
                    <div className="text-2xl">⚙️</div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground mb-2">Admin Console</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Manage alumni verifications and platform settings
                    </p>
                    <Button size="sm" asChild>
                      <Link href="/admin">Open Console</Link>
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            <Card className="p-6 hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-emerald-500/10 p-3">
                  <div className="text-2xl">🔐</div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground mb-2">Account Settings</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Update your profile and security settings
                  </p>
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/forgot-password">Reset Password</Link>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Not authenticated - show public landing page
  return (
    <div className="relative flex-1 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-emerald-500/5" />
      <div className="pointer-events-none absolute top-0 left-1/4 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

      <main className="relative mx-auto flex max-w-7xl flex-1 flex-col gap-16 px-6 py-20">
        <section className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div className="space-y-8">
            <div className="flex flex-wrap gap-3">
              <Badge variant="accent">Verified alumni access</Badge>
              <Badge variant="success">Events + mentorship</Badge>
              <Badge variant="default">Jobs board</Badge>
            </div>

            <div className="space-y-6">
              <h1 className="text-balance text-5xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                The alumni network your{" "}
                <span className="text-transparent bg-gradient-to-r from-accent to-emerald-500 bg-clip-text">
                  institution
                </span>{" "}
                can govern
              </h1>

              <p className="max-w-2xl text-xl leading-relaxed text-muted-foreground">
                Echo Alumni centralizes profiles, approvals, events, mentorship requests, and opportunities—so engagement stays authentic,
                structured, and scalable.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button size="lg" asChild>
                <Link href="/register/alumni">Alumni registration</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/register/student">Student signup</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in →</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="p-6 group hover:shadow-xl transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-accent/10 p-3">
                    <div className="text-2xl">🛡️</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-base font-bold text-foreground">Institution control</div>
                    <div className="mt-2 text-sm text-muted-foreground leading-relaxed">Admin verification before alumni accounts go live.</div>
                  </div>
                </div>
              </Card>
              <Card className="p-6 group hover:shadow-xl transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-emerald-500/10 p-3">
                    <div className="text-2xl">⚡</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-base font-bold text-foreground">Modern modules</div>
                    <div className="mt-2 text-sm text-muted-foreground leading-relaxed">Events, mentorship, jobs—wired to one API.</div>
                  </div>
                </div>
              </Card>
              <Card className="p-6 group hover:shadow-xl transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-amber-500/10 p-3">
                    <div className="text-2xl">🔐</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-base font-bold text-foreground">Secure recovery</div>
                    <div className="mt-2 text-sm text-muted-foreground leading-relaxed">OTP reset password via Gmail SMTP.</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <Card className="relative overflow-hidden bg-blue-600">
            <div className="relative space-y-5">
              <div className="text-sm font-semibold text-white/80">Platform preview</div>
              <div className="grid gap-3">
                <div className="rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur">
                  <div className="text-xs text-white/60">Dashboard</div>
                  <div className="mt-2 text-base font-semibold">Welcome back</div>
                  <div className="mt-1 text-sm text-white/80">
                    Pick up mentorship threads, RSVP to events, and browse roles posted by alumni.
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur">
                    <div className="text-xs text-white/60">Events</div>
                    <div className="mt-2 text-sm font-semibold">Campus meetups</div>
                  </div>
                  <div className="rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur">
                    <div className="text-xs text-white/60">Jobs</div>
                    <div className="mt-2 text-sm font-semibold">Referrals + openings</div>
                  </div>
                </div>
              </div>
              <div className="text-xs text-white/60">
                Real-time data via{" "}
                <span className="font-mono">/api/backend</span>
              </div>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}