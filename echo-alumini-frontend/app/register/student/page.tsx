"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Alert, Button, Card, Field, Input } from "@/app/components/ui";
import { ApiError, apiJson } from "@/lib/api";
import { setToken } from "@/lib/auth";

type RegisterResponse = {
  token: string;
};

export default function StudentRegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [branch, setBranch] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="mx-auto flex max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="text-center space-y-2">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow mb-4">
          📚
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Student Registration</h1>
        <p className="text-gray-500">Create your account and connect with alumni.</p>
      </div>

      <Card>
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            try {
              const data = await apiJson<RegisterResponse>("/api/backend/auth/register", {
                method: "POST",
                body: {
                  fullName,
                  email,
                  password,
                  role: "student",
                  branch,
                  graduationYear: Number(graduationYear),
                  linkedinUrl: linkedinUrl || undefined,
                  twitterUrl: twitterUrl || undefined,
                  githubUrl: githubUrl || undefined,
                },
              });
              setToken(data.token);
              router.push("/dashboard");
            } catch (err) {
              const message = err instanceof ApiError ? err.message : "Something went wrong";
              setError(message);
            } finally {
              setLoading(false);
            }
          }}
        >
          {error && <Alert tone="error">{error}</Alert>}

          <Field label="Full name" required>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" placeholder="Your full name" />
          </Field>

          <Field label="Institution email" required>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="your.email@university.edu" />
          </Field>

          <Field label="Password" hint="Minimum 6 characters" required>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="Create a secure password" />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Branch" required>
              <Input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="e.g. CSE, ECE, IT" />
            </Field>
            <Field label="Expected graduation year" required>
              <Input value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} inputMode="numeric" placeholder="e.g. 2026" />
            </Field>
          </div>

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

          <Button type="submit" disabled={!canSubmit || loading} size="lg" className="w-full mt-2">
            {loading ? (
              <>
                <span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent" />
                Creating account…
              </>
            ) : (
              "Create student account"
            )}
          </Button>
        </form>
      </Card>

      <div className="text-center">
        <p className="text-gray-500 mb-4">Already graduated?</p>
        <Button variant="outline" asChild>
          <Link href="/register/alumni">Register as alumni instead</Link>
        </Button>
      </div>
    </div>
  );
}
