"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input, Textarea } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";

type AlumniRegisterResponse = {
  message: string;
  user: { id: string; email: string; verificationStatus: string };
};

export default function AlumniRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [branch, setBranch] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [bio, setBio] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    const year = Number(graduationYear);
    return (
      fullName.trim().length > 1 &&
      email.includes("@") &&
      password.length >= 6 &&
      branch.trim().length > 1 &&
      Number.isFinite(year) &&
      year > 1990 &&
      year < 2100
    );
  }, [branch, email, fullName, graduationYear, password]);

  return (
    <div className="mx-auto flex max-w-3xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="text-center space-y-2">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow mb-4">
          🎓
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Alumni Registration</h1>
        <p className="text-gray-500">Create your alumni profile. An admin will verify your account before you can sign in.</p>
      </div>

      <Card>
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setSuccess(null);
            setLoading(true);
            try {
              const data = await apiJson<AlumniRegisterResponse>("/api/backend/auth/register/alumni", {
                method: "POST",
                body: {
                  fullName,
                  email,
                  password,
                  graduationYear: Number(graduationYear),
                  branch,
                  company: company || undefined,
                  jobTitle: jobTitle || undefined,
                  bio: bio || undefined,
                  linkedinUrl: linkedinUrl || undefined,
                  twitterUrl: twitterUrl || undefined,
                  githubUrl: githubUrl || undefined,
                },
              });
              setSuccess(`${data.message} — your account is pending admin approval.`);
            } catch (err) {
              const message = err instanceof ApiError ? err.message : "Something went wrong";
              setError(message);
            } finally {
              setLoading(false);
            }
          }}
        >
          {error && <Alert tone="error">{error}</Alert>}
          {success && <Alert tone="success">{success}</Alert>}

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Full name" required>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" placeholder="Your full name" />
            </Field>
            <Field label="Email" required>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="your.email@example.com" />
            </Field>
          </div>

          <Field label="Password" hint="Minimum 6 characters" required>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="Create a secure password" />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Graduation year" required>
              <Input value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} inputMode="numeric" placeholder="e.g. 2024" />
            </Field>
            <Field label="Branch" required>
              <Input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="e.g. CSE, ECE, IT" />
            </Field>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Company">
              <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Current or previous company" />
            </Field>
            <Field label="Job title">
              <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Your role or position" />
            </Field>
          </div>

          <Field label="Bio">
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about your journey, achievements, or what you'd like to contribute…" />
          </Field>

          <div className="border-t border-gray-100 pt-6 space-y-4">
            <p className="text-sm font-semibold text-gray-700">Social profiles <span className="font-normal text-gray-400">(optional)</span></p>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="LinkedIn">
                <Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="linkedin.com/in/you" />
              </Field>
              <Field label="X / Twitter">
                <Input value={twitterUrl} onChange={(e) => setTwitterUrl(e.target.value)} placeholder="x.com/yourhandle" />
              </Field>
              <Field label="GitHub">
                <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="github.com/you" />
              </Field>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Button type="submit" disabled={!canSubmit || loading} size="lg" className="w-full">
              {loading ? (
                <>
                  <span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent" />
                  Submitting…
                </>
              ) : (
                "Submit for verification"
              )}
            </Button>
            <div className="text-center">
              <Button variant="ghost" asChild>
                <Link href="/login">← Back to sign in</Link>
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
