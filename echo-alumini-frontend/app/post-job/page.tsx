"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input, Textarea } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { getToken } from "@/lib/auth";

type MeResponse = {
  user: { id: string; role: "student" | "alumni" | "admin" };
};

const JOB_TYPES = ["full-time", "part-time", "internship"] as const;
type JobType = (typeof JOB_TYPES)[number];

export default function PostJobPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<JobType>("full-time");
  const [description, setDescription] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    apiJson<MeResponse>("/api/backend/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((data) => {
        if (data.user.role === "student") {
          router.replace("/dashboard");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setChecking(false));
  }, [token, router]);

  const canSubmit =
    title.trim() && company.trim() && location.trim() && description.trim() && applyUrl.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiJson("/api/backend/jobs", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: {
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          type,
          description: description.trim(),
          applyUrl: applyUrl.trim(),
        },
      });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to post job";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!token || checking) return null;

  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Post a Job</h1>
        <p className="text-gray-500">Share an opportunity with students and alumni.</p>
      </div>

      <Card>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && <Alert tone="error">{error}</Alert>}

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Job Title" required>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Software Engineer"
              />
            </Field>

            <Field label="Company" required>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Corp"
              />
            </Field>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Location" required>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bangalore / Remote"
              />
            </Field>

            <Field label="Job Type" required>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as JobType)}
                className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 shadow-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 capitalize"
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Description" required>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the role, responsibilities, and requirements…"
            />
          </Field>

          <Field label="Apply URL" required hint="Link where candidates can apply">
            <Input
              type="url"
              value={applyUrl}
              onChange={(e) => setApplyUrl(e.target.value)}
              placeholder="https://careers.company.com/role"
            />
          </Field>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={!canSubmit || loading} size="lg">
              {loading ? (
                <>
                  <span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent" />
                  Posting…
                </>
              ) : (
                "Post Job"
              )}
            </Button>
            <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
