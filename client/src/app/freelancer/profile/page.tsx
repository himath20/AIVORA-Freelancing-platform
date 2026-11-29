"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { apiRequest } from "@/lib/api";
import { Edit, Save, X, Building2, User, Mail, Phone, MapPin } from "lucide-react";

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
  const [form, setForm] = useState({
    org_name: "",
    contact_person: "",
    phone: "",
    country: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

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
      setError(err instanceof Error ? err.message : "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSave() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const result = await apiRequest<ProfileResponse>(
        "/api/profile/me",
        {
          method: "PUT",
          token,
          body: form,
        }
      );

      setProfile(result.profile);
      setEditing(false);
      setSuccess("Profile updated successfully!");

      await loadProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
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
              Manage your organization's profile information.
            </p>
          </div>

          {!editing ? (
            <button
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
                onClick={handleCancel}
                className="px-4 py-2 border rounded-lg flex items-center gap-2"
                disabled={saving}
              >
                <X className="w-4 h-4" />
                Cancel
              </button>

              <button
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
          <div className="mb-5 p-3 rounded-lg bg-red-50 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 rounded-lg bg-green-50 text-green-700">
            {success}
          </div>
        )}

        {profile && (
          <>
            <Card className="mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-violet-600" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {profile.org_name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Client ID: {profile.client_id}
                  </p>
                  <p className="text-sm text-gray-500">
                    Account Status: {profile.account_status}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Organization Name
                  </label>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <input
                      name="org_name"
                      value={form.org_name}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Contact Person
                  </label>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <input
                      name="contact_person"
                      value={form.contact_person}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <input
                      value={profile.email || ""}
                      disabled
                      className="w-full border rounded-lg p-3 bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone Number
                  </label>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Country
                  </label>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <input
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full border rounded-lg p-3 disabled:bg-gray-50"
                    />
                  </div>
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
              <h3 className="font-semibold text-gray-900 mb-4">
                Account Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <p>
                  <span className="text-gray-500">Average Rating:</span>{" "}
                  {profile.avg_rating ?? "Not rated"}
                </p>
                <p>
                  <span className="text-gray-500">Account Status:</span>{" "}
                  {profile.account_status}
                </p>
                <p>
                  <span className="text-gray-500">Member Since:</span>{" "}
                  {profile.joined_date
                    ? new Date(profile.joined_date).toLocaleDateString()
                    : "Not available"}
                </p>
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}