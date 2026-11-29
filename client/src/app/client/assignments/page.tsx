"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import { User, Calendar } from "lucide-react";

interface ClientAssignment {
  assignment_id: number;
  project_id: number;
  proposal_id: number;
  freelancer_id: number;
  agreed_amount: number;
  start_date: string | null;
  end_date: string | null;
  progress_pct: number;
  status: string;
  project_title: string;
  description: string;
  deadline: string | null;
  freelancer_name: string;
}

interface AssignmentsResponse {
  message: string;
  total: number;
  assignments: ClientAssignment[];
}

export default function ClientAssignmentsPage() {
  const [myAssignments, setMyAssignments] = useState<ClientAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your assignments.");
          return;
        }

        const response = await apiRequest<AssignmentsResponse>(
          "/api/assignments/client",
          { token }
        );

        setMyAssignments(response.assignments);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load assignments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  return (
    <DashboardLayout variant="client">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
        <p className="text-gray-500 text-sm mt-1">
          Monitor your active freelancer assignments
        </p>
      </div>

      {loading ? (
        <Card className="text-center py-16">
          <p className="text-gray-500">Loading your assignments...</p>
        </Card>
      ) : error ? (
        <Card className="text-center py-16">
          <p className="text-red-500">{error}</p>
        </Card>
      ) : myAssignments.length === 0 ? (
        <Card className="text-center py-16">
          <p className="text-gray-400">
            No assignments found. Accept a freelancer proposal to get started!
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {myAssignments.map((a) => (
            <Card
              key={a.assignment_id}
              className="hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {a.project_title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 mt-1.5 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      {a.freelancer_name}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {a.start_date ? formatDate(a.start_date) : "Not started"}
                      {" – "}
                      {a.end_date ? formatDate(a.end_date) : "End date not set"}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <StatusBadge status={a.status} />
                  <p className="text-xl font-bold text-gray-900 mt-2">
                    {formatCurrency(Number(a.agreed_amount))}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 font-medium">
                    Progress
                  </span>
                  <span className="font-bold text-violet-700">
                    {a.progress_pct}%
                  </span>
                </div>

                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-violet-600 transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(0, a.progress_pct))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                <p>Project ID: {a.project_id}</p>
                <p>Freelancer ID: {a.freelancer_id}</p>
                {a.deadline && (
                  <p>Project deadline: {formatDate(a.deadline)}</p>
                )}
              </div>
              <div className="mt-4">
  <Link
    href={`/client/messages/${a.assignment_id}`}
    className="nexora-btn-primary inline-flex items-center gap-2 text-sm py-2 px-4"
  >
    Message Freelancer
  </Link>
</div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}