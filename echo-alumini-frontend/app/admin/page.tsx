"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Card } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { getToken } from "@/lib/auth";

type MeResponse = {
  user: { id: string; role: "student" | "alumni" | "admin"; fullName: string; email: string };
};

type PendingResponse = {
  users: Array<{
    id: string;
    fullName: string;
    email: string;
    graduationYear?: number | null;
    branch?: string | null;
    company?: string | null;
    jobTitle?: string | null;
    verificationStatus?: string;
    createdAt?: string;
  }>;
};

export default function AdminPage() {
  const router = useRouter();
  const token = useMemo(() => getToken(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState<string | null>(null);
  const [users, setUsers] = useState<PendingResponse["users"]>([]);

  useEffect(() => {
    if (!token) router.replace("/login");
  }, [router, token]);

  useEffect(() => {
    const run = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      setForbidden(null);
      try {
        const me = await apiJson<MeResponse>("/api/backend/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (me.user.role !== "admin") {
          setForbidden("This area is restricted to administrators.");
          setLoading(false);
          return;
        }

        const pending = await apiJson<PendingResponse>("/api/backend/admin/users/pending-alumni", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(pending.users);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Failed to load admin data";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [token]);

  if (!token) return null;

  return (
    <div className="mx-auto flex max-w-7xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg">
            <div className="text-2xl">🛡️</div>
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Admin Console</h1>
            <p className="text-lg text-muted-foreground mt-2">
              Manage alumni verification and platform oversight
            </p>
          </div>
        </div>
        
        <Alert tone="info" title="Admin privileges">
          You can approve pending alumni accounts using the PATCH /api/admin/users/:id/verify endpoint.
        </Alert>
      </div>

      {forbidden ? (
        <Alert tone="error">
          {forbidden}{" "}
          <Link className="font-semibold underline-offset-4 hover:underline" href="/dashboard">
            Go to dashboard
          </Link>
        </Alert>
      ) : null}

      {error ? <Alert tone="error">{error}</Alert> : null}
      {loading ? <div className="text-sm text-gray-500">Loading…</div> : null}

      {!loading && !forbidden ? (
        <Card>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10">
                <div className="text-xl">⏳</div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">Pending alumni verification</h3>
                <p className="text-muted-foreground">{users.length} accounts awaiting approval</p>
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th className="border-b border-gray-200 py-3 pr-4">Name</th>
                  <th className="border-b border-gray-200 py-3 pr-4">Email</th>
                  <th className="border-b border-gray-200 py-3 pr-4">Branch</th>
                  <th className="border-b border-gray-200 py-3 pr-4">Year</th>
                  <th className="border-b border-gray-200 py-3 pr-4">Status</th>
                  <th className="border-b border-gray-200 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16">
                      <div className="text-center">
                        <div className="text-4xl mb-4">✅</div>
                        <p className="text-muted-foreground font-medium">All caught up!</p>
                        <p className="text-sm text-muted-foreground mt-1">No pending alumni accounts to review.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/50 transition-colors">
                      <td className="border-b border-border py-6 pr-4 align-top">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent to-accent/80 flex items-center justify-center text-sm font-bold text-white">
                            {u.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-foreground">{u.fullName}</div>
                            {u.company && u.jobTitle && (
                              <div className="text-sm text-muted-foreground">
                                {u.jobTitle} at {u.company}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-border py-6 pr-4 align-top text-muted-foreground">{u.email}</td>
                      <td className="border-b border-border py-6 pr-4 align-top">
                        <Badge variant="default">{u.branch || "Not specified"}</Badge>
                      </td>
                      <td className="border-b border-border py-6 pr-4 align-top text-foreground">
                        {u.graduationYear ?? "Not specified"}
                      </td>
                      <td className="border-b border-border py-6 pr-4 align-top">
                        <Badge variant="warning">{u.verificationStatus || "pending"}</Badge>
                      </td>
                      <td className="border-b border-border py-6 align-top">
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await apiJson(`/api/backend/admin/users/${u.id}/verify`, {
                                method: "PATCH",
                                headers: { Authorization: `Bearer ${token}` },
                              });
                              setUsers((prev) => prev.filter((x) => x.id !== u.id));
                            } catch (err) {
                              const message = err instanceof ApiError ? err.message : "Approve failed";
                              setError(message);
                            }
                          }}
                        >
                          ✅ Approve
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
