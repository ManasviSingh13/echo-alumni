"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { setToken } from "@/lib/auth";

type LoginResponse = {
  token: string;
  user: { id: string; role: "student" | "alumni" | "admin" };
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => email.trim().length > 3 && password.length >= 6, [email, password]);

  const redirectAfterLogin = (role: LoginResponse["user"]["role"]) => {
    if (role === "admin") return "/admin";
    return "/dashboard";
  };

  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="text-center space-y-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent/80 text-xl font-bold text-white shadow-lg mb-6">
          EA
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Welcome back</h1>
        <p className="text-base text-muted-foreground">Sign in to your Echo Alumni account</p>
      </div>

      <Card>
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            try {
              const data = await apiJson<LoginResponse>("/api/backend/auth/login", {
                method: "POST",
                body: { email, password },
              });
              setToken(data.token);
              router.push(redirectAfterLogin(data.user.role));
            } catch (err) {
              const message = err instanceof ApiError ? err.message : "Something went wrong";
              setError(message);
            } finally {
              setLoading(false);
            }
          }}
        >
          {error ? <Alert tone="error">{error}</Alert> : null}

          <Field label="Email">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>

          <Field label="Password" hint="Minimum 6 characters" required>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Enter your password"
            />
          </Field>

          <div className="text-right">
            <Link href="/forgot-password" className="text-sm text-accent hover:underline">
              Forgot password?
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            <Button type="submit" disabled={!canSubmit || loading} size="lg" className="w-full">
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Signing in...
                </>
              ) : (
                "Sign in to Echo Alumni"
              )}
            </Button>
          </div>
        </form>
      </Card>

      <div className="text-center">
        <p className="text-muted-foreground mb-4">New to Echo Alumni?</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button variant="outline" asChild>
            <Link href="/register/student">Create student account</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/register/alumni">Register as alumni</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
