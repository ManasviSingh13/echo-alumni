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
  role: "student" | "alumni";
  graduationYear?: number | null;
  branch?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  verificationStatus?: string;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  githubUrl?: string | null;
  createdAt?: string;
};

type MeResponse = { user: { role: string } };
type UsersResponse = { users: User[] };

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function AdminUsersPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "student" | "alumni">("all");

  useEffect(() => {
    if (!token) { router.replace("/login"); return; }
    const run = async () => {
      try {
        const me = await apiJson<MeResponse>("/api/backend/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (me.user.role !== "admin") { router.replace("/dashboard"); return; }

        const data = await apiJson<UsersResponse>("/api/backend/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(data.users);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Failed to load users";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [token, router]);

  if (!token) return null;

  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.branch?.toLowerCase().includes(q) ||
      u.company?.toLowerCase().includes(q)
    );
  });

  const studentCount = users.filter((u) => u.role === "student").length;
  const alumniCount = users.filter((u) => u.role === "alumni").length;

  return (
    <div className="mx-auto flex max-w-7xl flex-1 flex-col gap-8 px-6 py-12">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">All Users</h1>
        <p className="text-gray-500 mt-1">
          {studentCount} students · {alumniCount} alumni
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {(["all", "student", "alumni"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={[
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize",
                roleFilter === r
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200",
              ].join(" ")}
            >
              {r === "all" ? `All (${users.length})` : r === "student" ? `Students (${studentCount})` : `Alumni (${alumniCount})`}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, branch…"
          className="h-10 w-full sm:w-72 sm:ml-auto rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {loading && <div className="text-sm text-gray-500">Loading…</div>}

      {!loading && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Branch / Year</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={[
                            "h-9 w-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0",
                            u.role === "alumni" ? "bg-emerald-600" : "bg-blue-600",
                          ].join(" ")}>
                            {initials(u.fullName)}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{u.fullName}</div>
                            <div className="text-xs text-gray-400">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={u.role === "alumni" ? "success" : "accent"}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {u.branch || "—"}
                        {u.graduationYear ? ` · ${u.graduationYear}` : ""}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {u.company
                          ? `${u.jobTitle ? u.jobTitle + " at " : ""}${u.company}`
                          : "—"}
                      </td>
                      <td className="px-5 py-4">
                        {u.role === "alumni" && u.verificationStatus ? (
                          <Badge
                            variant={
                              u.verificationStatus === "approved"
                                ? "success"
                                : u.verificationStatus === "rejected"
                                ? "default"
                                : "warning"
                            }
                          >
                            {u.verificationStatus}
                          </Badge>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <a
                            href={`mailto:${u.email}`}
                            className="text-xs text-blue-600 hover:underline"
                            title="Send email"
                          >
                            ✉
                          </a>
                          {u.linkedinUrl && (
                            <a href={u.linkedinUrl.startsWith("http") ? u.linkedinUrl : `https://${u.linkedinUrl}`} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-blue-600" title="LinkedIn">in</a>
                          )}
                          {u.twitterUrl && (
                            <a href={u.twitterUrl.startsWith("http") ? u.twitterUrl : `https://${u.twitterUrl}`} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-blue-600" title="X">𝕏</a>
                          )}
                          {u.githubUrl && (
                            <a href={u.githubUrl.startsWith("http") ? u.githubUrl : `https://${u.githubUrl}`} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-blue-600" title="GitHub">⌥</a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
