"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Card } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { getToken } from "@/lib/auth";

type User = {
  id: string;
  fullName: string;
  email: string;
  role: "student" | "alumni" | "admin";
  graduationYear?: number | null;
  branch?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  bio?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  githubUrl?: string | null;
  verificationStatus?: string;
};

type UsersResponse = { users: User[] };

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: string }) {
  const url = href.startsWith("http") ? href : `https://${href}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-600 transition-colors"
      title={label}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </a>
  );
}

export default function AlumniDirectoryPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    const run = async () => {
      try {
        const data = await apiJson<UsersResponse>("/api/backend/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(data.users);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Failed to load directory";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [token, router]);

  if (!token) return null;

  const alumni = users.filter((u) => u.role === "alumni");

  const filtered = alumni.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.branch?.toLowerCase().includes(q) ||
      u.company?.toLowerCase().includes(q) ||
      u.jobTitle?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-1 flex-col gap-8 px-6 py-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alumni Directory</h1>
          <p className="text-gray-500 mt-1">
            {loading ? "Loading…" : `${alumni.length} verified alumni`}
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, branch, company…"
          className="h-10 w-full sm:w-72 rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {loading && (
        <div className="text-sm text-gray-500">Loading directory…</div>
      )}

      {!loading && filtered.length === 0 && !error && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🎓</div>
          <p className="text-gray-500 font-medium">
            {search ? "No alumni match your search." : "No verified alumni yet."}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => (
            <Card key={u.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="h-12 w-12 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center text-sm font-bold text-white shadow">
                  {initials(u.fullName)}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Name + badges */}
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900 truncate">{u.fullName}</h3>
                    {u.branch && (
                      <Badge variant="default" className="shrink-0 text-xs">
                        {u.branch}
                      </Badge>
                    )}
                  </div>

                  {/* Job */}
                  {(u.jobTitle || u.company) && (
                    <p className="text-sm text-gray-600 mt-0.5 truncate">
                      {[u.jobTitle, u.company].filter(Boolean).join(" at ")}
                    </p>
                  )}

                  {/* Graduation year */}
                  {u.graduationYear && (
                    <p className="text-xs text-gray-400 mt-0.5">Class of {u.graduationYear}</p>
                  )}

                  {/* Bio */}
                  {u.bio && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {u.bio}
                    </p>
                  )}

                  {/* Contact + Social */}
                  <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-3">
                    <a
                      href={`mailto:${u.email}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"
                    >
                      ✉ {u.email}
                    </a>
                    {u.linkedinUrl && (
                      <SocialLink href={u.linkedinUrl} label="LinkedIn" icon="in" />
                    )}
                    {u.twitterUrl && (
                      <SocialLink href={u.twitterUrl} label="X" icon="𝕏" />
                    )}
                    {u.githubUrl && (
                      <SocialLink href={u.githubUrl} label="GitHub" icon="⌥" />
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
