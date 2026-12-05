"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api";
import { CheckCircle, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";

interface Service {
  service_id: number;
  service_name: string;
  description: string;
}

interface ServicesResponse {
  services: Service[];
}

interface CreateProjectResponse {
  message: string;
  project_id: number;
}

export default function CreateProjectPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectId, setProjectId] = useState<number | null>(null);
  const [services, setServices] = useState<Service[]>([]);

  const [form, setForm] = useState({
    service_id: "",
    title: "",
    description: "",
    budget_min: "",
    budget_max: "",
    deadline: "",
    notes: "",
  });

  useEffect(() => {
    const loadServices = async () => {
      try {
        const result = await apiRequest<ServicesResponse>("/api/services");
        setServices(result.services || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load project categories."
        );
      } finally {
        setServicesLoading(false);
      }
    };

    loadServices();
  }, []);

  const updateField = (field: string, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.service_id || !form.title.trim() || !form.description.trim()) {
        setError("Please complete all required project details.");
        return false;
      }

      if (form.title.trim().length > 150) {
        setError("Project title must be 150 characters or fewer.");
        return false;
      }
    }

    if (step === 2) {
      const minimum = Number(form.budget_min);
      const maximum = Number(form.budget_max);

      if (
        !form.budget_min ||
        !form.budget_max ||
        !Number.isFinite(minimum) ||
        !Number.isFinite(maximum) ||
        minimum < 0 ||
        maximum <= minimum
      ) {
        setError("Enter valid budgets. Maximum budget must exceed minimum budget.");
        return false;
      }

      if (!form.deadline) {
        setError("Please select a project deadline.");
        return false;
      }

      const selectedDate = new Date(`${form.deadline}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("The project deadline cannot be in the past.");
        return false;
      }
    }

    setError("");
    return true;
  };

  const handleContinue = () => {
    if (validateStep()) {
      setStep((current) => current + 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const fullDescription = form.notes.trim()
        ? `${form.description.trim()}\n\nSpecial Requirements / Notes:\n${form.notes.trim()}`
        : form.description.trim();

      const result = await apiRequest<CreateProjectResponse>(
        "/api/projects",
        {
          method: "POST",
          token,
          body: {
            service_id: Number(form.service_id),
            title: form.title.trim(),
            description: fullDescription,
            budget_min: Number(form.budget_min),
            budget_max: Number(form.budget_max),
            deadline: form.deadline,
          },
        }
      );

      setProjectId(result.project_id);
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Project creation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout variant="client">
        <div className="max-w-2xl mx-auto text-center pt-16">
          <div className="flex justify-center mb-6">
            <CheckCircle className="w-20 h-20 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold mb-3">Project Posted!</h1>
          <p className="text-gray-500 mb-3">
            Your project was successfully saved. Freelancers can now submit proposals.
          </p>
          <p className="text-sm text-gray-500 mb-8">
            Project ID: {projectId}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => router.push("/client/projects")}
              className="nexora-btn-primary px-6 py-3"
            >
              View My Projects
            </button>
            <button
              onClick={() => router.push("/client/proposals")}
              className="nexora-btn-secondary px-6 py-3"
            >
              View Proposals
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="client">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Create a Project</h1>
          <p className="text-gray-500">
            Tell us what you need. Find the right AI freelancer for your project.
          </p>
        </div>

        <div className="flex items-center gap-3 mb-8">
          {[1, 2, 3].map((number) => (
            <div key={number} className="flex-1">
              <div
                className={`h-2 rounded-full ${
                  step >= number ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
              <p className="text-xs text-gray-500 mt-2">
                {number === 1
                  ? "Project Details"
                  : number === 2
                    ? "Budget & Deadline"
                    : "Review"}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Project Details</h2>

              <div>
                <label className="nexora-label">Project Title *</label>
                <input
                  className="nexora-input"
                  placeholder="e.g. Build an AI Chatbot for Customer Support"
                  value={form.title}
                  maxLength={150}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>

              <div>
                <label className="nexora-label">AI Service Category *</label>
                <select
                  className="nexora-input"
                  value={form.service_id}
                  onChange={(e) => updateField("service_id", e.target.value)}
                  disabled={servicesLoading}
                >
                  <option value="">
                    {servicesLoading ? "Loading services..." : "Select a service"}
                  </option>
                  {services.map((service) => (
                    <option key={service.service_id} value={service.service_id}>
                      {service.service_name}
                    </option>
                  ))}
                </select>
                {!servicesLoading && services.length === 0 && (
                  <p className="text-sm text-red-600 mt-2">
                    No services were returned. Please check the services API.
                  </p>
                )}
              </div>

              <div>
                <label className="nexora-label">Project Description *</label>
                <textarea
                  className="nexora-input h-36 resize-none"
                  placeholder="Describe your project, goals, expected deliverables, and what you need the freelancer to build..."
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Budget & Deadline</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="nexora-label">Minimum Budget *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="nexora-input"
                    placeholder="1000"
                    value={form.budget_min}
                    onChange={(e) => updateField("budget_min", e.target.value)}
                  />
                </div>

                <div>
                  <label className="nexora-label">Maximum Budget *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="nexora-input"
                    placeholder="5000"
                    value={form.budget_max}
                    onChange={(e) => updateField("budget_max", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="nexora-label">Project Deadline *</label>
                <input
                  type="date"
                  className="nexora-input"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={form.deadline}
                  onChange={(e) => updateField("deadline", e.target.value)}
                />
              </div>

              <div>
                <label className="nexora-label">
                  Special Requirements / Notes
                </label>
                <textarea
                  className="nexora-input h-28 resize-none"
                  placeholder="Any specific requirements, constraints, or technical details..."
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold">Review Your Project</h2>

              <div className="rounded-lg bg-gray-50 p-5 space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Project Title</p>
                  <p className="font-semibold">{form.title}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Service Category</p>
                  <p className="font-semibold">
                    {services.find(
                      (service) => service.service_id === Number(form.service_id)
                    )?.service_name || "Not selected"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="whitespace-pre-wrap">{form.description}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Budget Range</p>
                  <p className="font-semibold">
                    {form.budget_min} – {form.budget_max}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Deadline</p>
                  <p className="font-semibold">{form.deadline}</p>
                </div>

                {form.notes.trim() && (
                  <div>
                    <p className="text-sm text-gray-500">Special Requirements</p>
                    <p className="whitespace-pre-wrap">{form.notes}</p>
                  </div>
                )}
              </div>

              <p className="text-sm text-gray-500">
                Please check your details before posting. Your project will be
                saved to the platform and assigned an Open status.
              </p>
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep((current) => current - 1);
                }}
                className="nexora-btn-secondary flex-1 py-3 flex items-center justify-center gap-2"
                disabled={loading}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleContinue}
                className="nexora-btn-primary flex-1 py-3 flex items-center justify-center gap-2"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="nexora-btn-primary flex-1 py-3 disabled:opacity-50"
              >
                {loading ? "Posting Project..." : "Post Project"}
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
