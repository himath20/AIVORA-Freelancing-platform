"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function AdminActivationPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleActivation = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest<{ message: string }>(
        "/api/auth/activate-admin",
        {
          method: "POST",
          body: {
            email: email.trim(),
            activationCode: activationCode.trim(),
            password,
          },
        }
      );

      setSuccess(data.message);

      setEmail("");
      setActivationCode("");
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Account activation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-violet-600 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>

          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-violet-800 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-200">
            <span className="text-white font-bold text-xl">N</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Activate Admin Account
          </h1>

          <p className="text-gray-500 mt-1 text-sm">
            Create your secure NEXORA administrator password.
          </p>
        </div>

        <div className="nexora-card p-8">

          <form onSubmit={handleActivation} className="space-y-5">

            <div>
              <label htmlFor="email" className="nexora-label">
                Registered email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nexora-input"
                placeholder="admin@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="activationCode" className="nexora-label">
                Activation code
              </label>

              <input
                id="activationCode"
                type="text"
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value)}
                className="nexora-input"
                placeholder="Enter your unique activation code"
                autoComplete="off"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="nexora-label">
                Create password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nexora-input pr-10"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="nexora-label">
                Confirm password
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="nexora-input"
                placeholder="Enter your password again"
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-sm text-green-700">
                {success}
                <Link
                  href="/login"
                  className="block mt-2 font-semibold underline"
                >
                  Go to login
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="nexora-btn-primary w-full text-center block py-3 disabled:opacity-60"
            >
              {loading ? "Activating account..." : "Activate Account"}
            </button>

          </form>
        </div>

        <div className="mt-4 p-3.5 bg-violet-50 border border-violet-100 rounded-xl text-xs text-violet-700 text-center">
          <strong>Security Notice:</strong> Your activation code is unique and can only be used once. It expires after 48 hours.
        </div>

      </div>
    </div>
  );
}