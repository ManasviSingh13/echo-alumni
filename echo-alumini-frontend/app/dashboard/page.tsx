"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Card } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { getToken } from "@/lib/auth";

type MeResponse = {
  user: {
    id: string;
    fullName: string;
    email: string;
    role: "student" | "alumni" | "admin";
    verificationStatus?: string;
    graduationYear?: number | null;
    branch?: string | null;
    company?: string | null;
    jobTitle?: string | null;
    bio?: string | null;
  };
};

type EventsResponse = {
  events: Array<{
    id: string;
    title: string;
    date: string;
    location: string;
    createdBy?: { id: string; fullName: string };
  }>;
};

type JobsResponse = {
  jobs: Array<{
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    applyUrl: string;
    postedBy?: { id: string; fullName: string };
  }>;
};

export default function DashboardPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<MeResponse["user"] | null>(null);
  const [events, setEvents] = useState<EventsResponse["events"]>([]);
  const [jobs, setJobs] = useState<JobsResponse["jobs"]>([]);

  useEffect(() => {
    if (!token) router.replace("/login");
  }, [router, token]);

  useEffect(() => {
    const run = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const [meRes, eventsRes, jobsRes] = await Promise.all([
          apiJson<MeResponse>("/api/backend/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
          apiJson<EventsResponse>("/api/backend/events"),
          apiJson<JobsResponse>("/api/backend/jobs"),
        ]);
        setMe(meRes.user);
        setEvents(eventsRes.events);
        setJobs(jobsRes.jobs);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Failed to load dashboard";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [token]);

  if (!token) return null;

  const canPost = me?.role === "alumni" || me?.role === "admin";
  const myEvents = events.filter((e) => e.createdBy?.id === me?.id);
  const myJobs = jobs.filter((j) => j.postedBy?.id === me?.id);

  return (
    <div className="mx-auto flex max-w-7xl flex-1 flex-col gap-10 px-6 py-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back{me ? `, ${me.fullName.split(" ")[0]}` : ""}.</p>
        </div>
        <div className="flex gap-2">
          {canPost && (
            <>
              <Button size="sm" variant="outline" asChild>
                <Link href="/post-event">+ Post Event</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/post-job">+ Post Job</Link>
              </Button>
            </>
          )}
          {me?.role === "admin" && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">Admin console</Link>
            </Button>
          )}
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {loading && <div className="text-sm text-gray-500">Loading…</div>}

      {!loading && me && (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Profile Card */}
          <Card className="lg:col-span-1 p-6">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-lg font-bold text-white shadow">
                  {me.fullName.split(" ").map((n) => n[0]).join("").toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">{me.fullName}</h3>
                  <p className="text-sm text-gray-500 truncate">{me.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="accent">
                  {me.role.charAt(0).toUpperCase() + me.role.slice(1)}
                </Badge>
                {me.role === "alumni" && me.verificationStatus && (
                  <Badge variant={me.verificationStatus === "approved" ? "success" : "warning"}>
                    {me.verificationStatus}
                  </Badge>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Branch</span>
                  <span className="text-gray-900 font-medium">{me.branch || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Graduation</span>
                  <span className="text-gray-900 font-medium">{me.graduationYear ?? "—"}</span>
                </div>
                {me.company && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Company</span>
                    <span className="text-gray-900 font-medium">{me.company}</span>
                  </div>
                )}
                {me.jobTitle && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Title</span>
                    <span className="text-gray-900 font-medium">{me.jobTitle}</span>
                  </div>
                )}
              </div>

              {me.bio && (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 font-medium mb-1">Bio</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{me.bio}</p>
                </div>
              )}

              {/* My Posts Summary for alumni */}
              {canPost && (myEvents.length > 0 || myJobs.length > 0) && (
                <div className="pt-4 border-t border-gray-100 space-y-2">
                  <p className="text-xs text-gray-500 font-medium">Your posts</p>
                  <div className="flex gap-3">
                    {myEvents.length > 0 && (
                      <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                        <span>📅</span>
                        <span>{myEvents.length} event{myEvents.length !== 1 ? "s" : ""}</span>
                      </div>
                    )}
                    {myJobs.length > 0 && (
                      <div className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium">
                        <span>💼</span>
                        <span>{myJobs.length} job{myJobs.length !== 1 ? "s" : ""}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Main Content */}
          <div className="space-y-8 lg:col-span-2">
            {/* Events */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-50">
                    <span className="text-xl">📅</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Upcoming Events</h3>
                    <p className="text-sm text-gray-500">{events.length} events available</p>
                  </div>
                </div>
                {canPost && (
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/post-event">+ Add</Link>
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {events.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="text-4xl mb-3">🎪</div>
                    <p className="text-gray-500">No events yet</p>
                    {canPost && (
                      <Button size="sm" variant="outline" className="mt-4" asChild>
                        <Link href="/post-event">Post the first event</Link>
                      </Button>
                    )}
                  </div>
                ) : (
                  events.slice(0, 5).map((e) => {
                    const isOwn = e.createdBy?.id === me.id;
                    return (
                      <div
                        key={e.id}
                        className={[
                          "rounded-xl border p-4 transition-shadow hover:shadow-sm",
                          isOwn ? "border-blue-200 bg-blue-50/50" : "border-gray-200 bg-white",
                        ].join(" ")}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <h4 className="font-semibold text-gray-900 truncate">{e.title}</h4>
                              {isOwn && (
                                <span className="shrink-0 text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                                  Your post
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">📍 {e.location}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              By {isOwn ? "you" : e.createdBy?.fullName || "Unknown"}
                            </p>
                          </div>
                          <div className="text-sm font-medium text-blue-600 shrink-0">
                            {new Date(e.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Jobs */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50">
                    <span className="text-xl">💼</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Job Opportunities</h3>
                    <p className="text-sm text-gray-500">{jobs.length} positions available</p>
                  </div>
                </div>
                {canPost && (
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/post-job">+ Add</Link>
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {jobs.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="text-4xl mb-3">💼</div>
                    <p className="text-gray-500">No job postings yet</p>
                    {canPost && (
                      <Button size="sm" variant="outline" className="mt-4" asChild>
                        <Link href="/post-job">Post the first job</Link>
                      </Button>
                    )}
                  </div>
                ) : (
                  jobs.slice(0, 5).map((j) => {
                    const isOwn = j.postedBy?.id === me.id;
                    return (
                      <div
                        key={j.id}
                        className={[
                          "rounded-xl border p-4 transition-shadow hover:shadow-sm",
                          isOwn ? "border-emerald-200 bg-emerald-50/50" : "border-gray-200 bg-white",
                        ].join(" ")}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <h4 className="font-semibold text-gray-900 truncate">{j.title}</h4>
                              {isOwn && (
                                <span className="shrink-0 text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                                  Your post
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">{j.company} · {j.location}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              By {isOwn ? "you" : j.postedBy?.fullName || "Unknown"}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <Badge variant="accent">{j.type}</Badge>
                            <a
                              href={j.applyUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm font-medium text-blue-600 hover:underline"
                            >
                              Apply →
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
