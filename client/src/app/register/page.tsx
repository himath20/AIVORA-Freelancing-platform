"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<"freelancer" | "client">("freelancer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (role === "freelancer" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (role === "client" && (!orgName.trim() || !contactPerson.trim())) {
      setError("Please enter your organization and contact person.");
      return;
    }

    setLoading(true);

    try {
      const body =
        role === "freelancer"
          ? {
              name: name.trim(),
              email: email.trim(),
              password,
              role,
            }
          : {
              org_name: orgName.trim(),
              contact_person: contactPerson.trim(),
              email: email.trim(),
              password,
              role,
            };

      const result = await apiRequest<{ message: string }>(
        "/api/auth/register",
        {
          method: "POST",
          body,
        }
      );

      setSuccess(result.message || "Registration successful!");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/landing" className="text-sm text-violet-600">
            ← Back to home
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mt-5">
            Create your account
          </h1>

          <p className="text-gray-500 mt-2">
            Join the AIVORA freelancing platform
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <h2 className="font-semibold text-gray-900 mb-4">
            Choose your account type
          </h2>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole("freelancer")}
              className={`p-4 rounded-xl border-2 ${
                role === "freelancer"
                  ? "border-violet-600 bg-violet-50"
                  : "border-gray-200"
              }`}
            >
              Freelancer
            </button>

            <button
              type="button"
              onClick={() => setRole("client")}
              className={`p-4 rounded-xl border-2 ${
                role === "client"
                  ? "border-violet-600 bg-violet-50"
                  : "border-gray-200"
              }`}
            >
              Client
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {role === "freelancer" ? (
              <div>
                <label className="block text-sm font-medium mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border rounded-lg p-3"
                  placeholder="Your full name"
                  maxLength={100}
                  required
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Organization name
                  </label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full border rounded-lg p-3"
                    placeholder="Your organization"
                    maxLength={120}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contact person
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full border rounded-lg p-3"
                    placeholder="Full name"
                    maxLength={100}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="you@example.com"
                maxLength={120}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-violet-600 font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
