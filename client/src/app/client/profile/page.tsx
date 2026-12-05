"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { apiRequest } from "@/lib/api";
import { Edit, Save, X } from "lucide-react";

interface ClientProfile {
  client_id: number;
  org_name: string;
  contact_person: string;
  email: string;
  phone: string;
  country: string;
  client_type: string;
  avg_rating: number;
  account_status: string;
  joined_date: string;
}

interface ProfileResponse {
  message: string;
  profile: ClientProfile;
}

export default function ClientProfilePage() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    org_name: "",
    contact_person: "",
    phone: "",
    country: "",
  });

  async function loadProfile() {
    try {
      setError("");
      const token = localStorage.getItem("token");

      if (!token) throw new Error("Please log in again.");

      const result = await apiRequest<ProfileResponse>(
        "/api/profile/me",
        { token }
      );

      setProfile(result.profile);
      setForm({
        org_name: result.profile.org_name || "",
        contact_person: result.profile.contact_person || "",
        phone: result.profile.phone || "",
        country: result.profile.country || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSave() {
  try {
    setSaving(true);
    setError("");
    setSuccess("");

    const token = localStorage.getItem("token");
    if (!token) throw new Error("Please log in again.");

    const result = await apiRequest<{ message: string }>(
      "/api/profile/me",
      {
        method: "PUT",
        token,
        body: form,
      }
    );

    setEditing(false);

    await loadProfile();

    setSuccess(result.message || "Profile updated successfully!");
  } catch (err) {
    setError(err instanceof Error ? err.message : "Unable to update profile.");
  } finally {
    setSaving(false);
  }
}
  function handleCancel() {
    if (profile) {
      setForm({
        org_name: profile.org_name || "",
        contact_person: profile.contact_person || "",
        phone: profile.phone || "",
        country: profile.country || "",
      });
    }

    setEditing(false);
    setError("");
  }

  if (loading) {
    return (
      <DashboardLayout variant="client">
        <div className="p-8 text-center">Loading profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="client">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Organization Profile
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage your organization profile.
            </p>
          </div>

          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setSuccess("");
                setEditing(true);
              }}
              className="nexora-btn-primary flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="nexora-btn-secondary flex items-center gap-2"
              >
                <X className="w-4 h-4" /> Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="nexora-btn-primary flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {profile && (
          <>
            <Card className="mb-6">
              <h2 className="text-xl font-bold mb-6">
                {profile.org_name}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                  { label: "Organization Name", name: "org_name" },
                  { label: "Contact Person", name: "contact_person" },
                  { label: "Phone Number", name: "phone" },
                  { label: "Country", name: "country" },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium mb-2">
                      {field.label}
                    </label>
                    <input
                      name={field.name}
                      value={form[field.name as keyof typeof form]}
                      onChange={(e) =>
                        setForm({ ...form, [field.name]: e.target.value })
                      }
                      disabled={!editing}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-50"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    value={profile.email || ""}
                    disabled
                    className="w-full border rounded-lg p-3 bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Client Type
                  </label>
                  <input
                    value={profile.client_type || ""}
                    disabled
                    className="w-full border rounded-lg p-3 bg-gray-50"
                  />
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold mb-4">Account Information</h3>
              <p>Client ID: {profile.client_id}</p>
              <p>Account Status: {profile.account_status}</p>
              <p>Average Rating: {profile.avg_rating ?? "Not rated"}</p>
              <p>
                Member Since:{" "}
                {profile.joined_date
                  ? new Date(profile.joined_date).toLocaleDateString()
                  : "Not available"}
              </p>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}