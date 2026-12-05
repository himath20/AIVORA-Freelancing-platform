"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Clock, Save } from "lucide-react";

interface Assignment {
  assignment_id: number;
  project_id: number;
  agreed_amount: number;
  start_date: string | null;
  end_date: string | null;
  progress_pct: number;
  status: string;
  project_title: string;
  description: string;
  deadline: string | null;
  client_name: string;
}

interface AssignmentsResponse {
  message: string;
  total: number;
  assignments: Assignment[];
}

interface UpdateResponse {
  message: string;
  progress_pct: number;
}

export default function ProjectTrackingPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  const [progress, setProgress] = useState("0");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadAssignments() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await apiRequest<AssignmentsResponse>(
        "/api/assignments/freelancer",
        { token }
      );

      setAssignments(response.assignments);

      if (response.assignments.length > 0) {
        const current = response.assignments[0];

        setSelectedAssignment(current);
        setProgress(String(current.progress_pct ?? 0));
      } else {
        setSelectedAssignment(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load assignments."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
  }, []);

  async function handleProgressUpdate() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!selectedAssignment) {
        throw new Error("No assignment selected.");
      }

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const value = Number(progress);

      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 100
      ) {
        throw new Error("Progress must be a whole number between 0 and 100.");
      }

      const result = await apiRequest<UpdateResponse>(
        `/api/assignments/${selectedAssignment.assignment_id}/progress`,
        {
          method: "PUT",
          token,
          body: {
            progress_pct: value,
          },
        }
      );

      setSuccess(result.message);

      await loadAssignments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update progress."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout variant="freelancer">
        <div className="p-8 text-center">
          Loading project tracking...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="freelancer">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Project Tracking
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Monitor and update your active project progress.
          </p>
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

        {assignments.length > 0 && (
  <Card className="mb-6">
    <label
      htmlFor="assignmentSelect"
      className="block text-sm font-medium text-gray-700 mb-2"
    >
      Select Project to Track
    </label>

    <select
      id="assignmentSelect"
      value={selectedAssignment?.assignment_id ?? ""}
      onChange={(e) => {
        const selected = assignments.find(
          (assignment) =>
            assignment.assignment_id === Number(e.target.value)
        );

        if (selected) {
          setSelectedAssignment(selected);
          setProgress(String(selected.progress_pct ?? 0));
          setError("");
          setSuccess("");
        }
      }}
      className="w-full border rounded-lg p-3"
    >
      {assignments.map((assignment) => (
        <option
          key={assignment.assignment_id}
          value={assignment.assignment_id}
        >
          {assignment.project_title}
        </option>
      ))}
    </select>
  </Card>
)}

{assignments.length === 0 ? (
          <Card className="text-center py-16">
            <p className="text-gray-400">
              No assignments available to track.
            </p>
          </Card>
        ) : selectedAssignment ? (
          <div className="space-y-6">
            <Card>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedAssignment.project_title}
                  </h2>

                  <p className="text-sm text-gray-500 mt-2">
                    Client: {selectedAssignment.client_name}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Assignment ID: {selectedAssignment.assignment_id}
                  </p>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-3xl font-bold text-violet-700">
                    {selectedAssignment.progress_pct}%
                  </p>
                  <p className="text-sm text-gray-500">
                    Complete
                  </p>
                  <span className="inline-block mt-2 text-sm font-medium text-blue-600 capitalize">
                    {selectedAssignment.status.toLowerCase()}
                  </span>
                </div>
              </div>

              <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-violet-600 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, selectedAssignment.progress_pct)
                    )}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <p>
                  <span className="text-gray-500">Agreed Amount:</span>{" "}
                  <strong>
                    {formatCurrency(
                      Number(selectedAssignment.agreed_amount)
                    )}
                  </strong>
                </p>

                <p>
                  <span className="text-gray-500">Start Date:</span>{" "}
                  <strong>
                    {selectedAssignment.start_date
                      ? formatDate(selectedAssignment.start_date)
                      : "Not started"}
                  </strong>
                </p>

                <p>
                  <span className="text-gray-500">End Date:</span>{" "}
                  <strong>
                    {selectedAssignment.end_date
                      ? formatDate(selectedAssignment.end_date)
                      : "Not set"}
                  </strong>
                </p>

                <p>
                  <span className="text-gray-500">Deadline:</span>{" "}
                  <strong>
                    {selectedAssignment.deadline
                      ? formatDate(selectedAssignment.deadline)
                      : "Not set"}
                  </strong>
                </p>
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">
                Update Project Progress
              </h3>

              <p className="text-sm text-gray-500 mb-4">
                Enter the current completion percentage.
                The client will see the updated value in their dashboard.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="progress"
                    className="block text-sm font-medium mb-2"
                  >
                    Progress Percentage
                  </label>

                  <input
                    id="progress"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={progress}
                    onChange={(e) => setProgress(e.target.value)}
                    className="w-full border rounded-lg p-3"
                    disabled={saving}
                  />
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleProgressUpdate}
                    disabled={saving}
                    className="nexora-btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving..." : "Save Progress"}
                  </button>
                </div>
              </div>

              {Number(progress) === 100 && (
                <p className="mt-3 text-sm text-green-700">
                  Setting progress to 100% will mark the assignment as completed.
                </p>
              )}
            </Card>

            <Card>
              <h3 className="font-semibold text-gray-900 mb-3">
                Assignment Description
              </h3>

              <p className="text-sm text-gray-600 whitespace-pre-wrap">
                {selectedAssignment.description || "No description available."}
              </p>
            </Card>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}