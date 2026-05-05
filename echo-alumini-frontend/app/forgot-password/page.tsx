"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRequestOtp = useMemo(() => email.includes("@"), [email]);
  const canReset = useMemo(() => email.includes("@") && otp.trim().length >= 4 && newPassword.length >= 6, [email, newPassword, otp]);

  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="text-center space-y-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-xl font-bold text-white shadow-lg mb-6">
          🔐
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Reset Password</h1>
        <p className="text-lg leading-relaxed text-muted-foreground max-w-md mx-auto">
          We&apos;ll send a secure OTP to your email address to verify your identity and reset your password.
        </p>
      </div>

      <Card>
        {step === 1 ? (
          <form
            className="space-y-6"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setMessage(null);
              setLoading(true);
              try {
                const res = await apiJson<{ message: string }>("/api/backend/auth/forgot-password/otp", {
                  method: "POST",
                  body: { email },
                });
                setMessage(res.message);
                setStep(2);
              } catch (err) {
                const msg = err instanceof ApiError ? err.message : "Something went wrong";
                setError(msg);
              } finally {
                setLoading(false);
              }
            }}
          >
            {error ? <Alert tone="error">{error}</Alert> : null}
            {message ? <Alert tone="info">{message}</Alert> : null}

            <Field label="Email address" hint="Enter your registered Echo Alumni email" required>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="your.email@example.com" />
            </Field>

            <div className="flex flex-col gap-4">
              <Button type="submit" disabled={!canRequestOtp || loading} size="lg" className="w-full">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending OTP...
                  </>
                ) : (
                  "Send verification code"
                )}
              </Button>
              <div className="text-center">
                <Button variant="ghost" asChild>
                  <Link href="/login">← Back to sign in</Link>
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setMessage(null);
              setLoading(true);
              try {
                const res = await apiJson<{ message: string }>("/api/backend/auth/reset-password/otp", {
                  method: "POST",
                  body: { email, otp, newPassword },
                });
                setMessage(res.message);
              } catch (err) {
                const msg = err instanceof ApiError ? err.message : "Something went wrong";
                setError(msg);
              } finally {
                setLoading(false);
              }
            }}
          >
            {error ? <Alert tone="error">{error}</Alert> : null}
            {message ? <Alert tone="success">{message}</Alert> : null}

            <Field label="Email">
              <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>

            <Field label="OTP">
              <Input value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" />
            </Field>

            <Field label="New password">
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
            </Field>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button type="button" variant="secondary" onClick={() => setStep(1)} disabled={loading}>
                Resend OTP
              </Button>
              <Button type="submit" disabled={!canReset || loading}>
                {loading ? "Updating..." : "Update password"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
