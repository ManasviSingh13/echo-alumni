"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input, Textarea } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { getToken } from "@/lib/auth";

type MeResponse = {
  user: { id: string; role: "student" | "alumni" | "admin" };
};

export default function PostEventPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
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

  const canSubmit = title.trim() && description.trim() && date && location.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const form = new FormData();
      form.append("title", title.trim());
      form.append("description", description.trim());
      form.append("date", date);
      form.append("location", location.trim());

      const res = await fetch("/api/backend/events", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        const msg =
          payload && typeof payload === "object" && "message" in payload
            ? String(payload.message)
            : res.statusText;
        throw new ApiError(msg, res.status, payload);
      }

      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to create event";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!token || checking) return null;

  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Post an Event</h1>
        <p className="text-gray-500">Share an event with students and fellow alumni.</p>
      </div>

      <Card>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && <Alert tone="error">{error}</Alert>}

          <Field label="Event Title" required>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Alumni Networking Night"
            />
          </Field>

          <Field label="Description" required>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the event, agenda, and what attendees can expect…"
            />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Date & Time" required>
              <Input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>

            <Field label="Location" required>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Main Auditorium / Online"
              />
            </Field>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={!canSubmit || loading} size="lg">
              {loading ? (
                <>
                  <span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent" />
                  Posting…
                </>
              ) : (
                "Post Event"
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
