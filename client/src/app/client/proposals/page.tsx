"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle, XCircle } from "lucide-react";

interface Project {
  project_id: number;
  title: string;
  status: string;
}

interface ProjectsResponse {
  projects: Project[];
}

interface Proposal {
  proposal_id: number;
  project_id: number;
  freelancer_id: number;
  full_name: string;
  email: string;
  cover_letter: string;
  bid_amount: number;
  estimated_days: number;
  status: string;
  submitted_at: string;
}

interface ProposalsResponse {
  message: string;
  proposals: Proposal[];
}

interface ProposalActionResponse {
  message: string;
}

export default function ClientProposalsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingProposals, setLoadingProposals] = useState(false);

  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD CLIENT PROJECTS

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const result = await apiRequest<ProjectsResponse>(
          "/api/projects",
          { token }
        );

        setProjects(result.projects);

        const params = new URLSearchParams(window.location.search);
        const projectId = params.get("projectId");

        if (
          projectId &&
          result.projects.some(
            (project) => project.project_id === Number(projectId)
          )
        ) {
          setSelectedProjectId(projectId);
        } else if (result.projects.length > 0) {
          setSelectedProjectId(String(result.projects[0].project_id));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load projects."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [router]);

  // LOAD PROPOSALS FOR SELECTED PROJECT

  useEffect(() => {
    const loadProposals = async () => {
      if (!selectedProjectId) {
        setProposals([]);
        return;
      }

      try {
        setLoadingProposals(true);
        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const result = await apiRequest<ProposalsResponse>(
          `/api/proposals/${selectedProjectId}`,
          { token }
        );

        setProposals(result.proposals);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load proposals."
        );
        setProposals([]);
      } finally {
        setLoadingProposals(false);
      }
    };

    loadProposals();
  }, [selectedProjectId, router]);

  // ACCEPT PROPOSAL

  const handleAccept = async (proposalId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to accept this proposal? Other submitted proposals for this project will be rejected."
    );

    if (!confirmed) return;

    try {
      setAcceptingId(proposalId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const result = await apiRequest<ProposalActionResponse>(
        `/api/assignments/accept/${proposalId}`,
        {
          method: "PUT",
          token,
        }
      );

      setSuccess(result.message);

      const updated = await apiRequest<ProposalsResponse>(
        `/api/proposals/${selectedProjectId}`,
        { token }
      );

      setProposals(updated.proposals);

      // Update project status in the local state
      setProjects((previous) =>
        previous.map((project) =>
          project.project_id === Number(selectedProjectId)
            ? { ...project, status: "IN_PROGRESS" }
            : project
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to accept proposal."
      );
    } finally {
      setAcceptingId(null);
    }
  };

  // REJECT PROPOSAL

  const handleReject = async (proposalId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this proposal? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setRejectingId(proposalId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const result = await apiRequest<ProposalActionResponse>(
        `/api/proposals/reject/${proposalId}`,
        {
          method: "PUT",
          token,
        }
      );

      setSuccess(result.message);

      const updated = await apiRequest<ProposalsResponse>(
        `/api/proposals/${selectedProjectId}`,
        { token }
      );

      setProposals(updated.proposals);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reject proposal."
      );
    } finally {
      setRejectingId(null);
    }
  };

  const selectedProject = projects.find(
    (project) => project.project_id === Number(selectedProjectId)
  );

  if (loading) {
    return (
      <DashboardLayout variant="client">
        <p className="py-10 text-center text-gray-500">
          Loading your projects...
        </p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="client">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          View Proposals
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review and select the best freelancers for your projects.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* PROJECT SELECTION */}

      <Card className="mb-6">
        <label className="mb-2 block font-medium text-gray-700">
          Select Project
        </label>

        {projects.length === 0 ? (
          <p className="text-sm text-gray-500">
            You haven't posted any projects yet.
          </p>
        ) : (
          <select
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);

              window.history.replaceState(
                null,
                "",
                `/client/proposals?projectId=${e.target.value}`
              );
            }}
            className="nexora-input w-full"
          >
            {projects.map((project) => (
              <option
                key={project.project_id}
                value={project.project_id}
              >
                {project.title} ({project.status})
              </option>
            ))}
          </select>
        )}
      </Card>

      {/* PROPOSAL LIST */}

      {loadingProposals ? (
        <Card>
          <p className="text-center text-gray-500">
            Loading proposals...
          </p>
        </Card>
      ) : proposals.length === 0 ? (
        <Card>
          <p className="text-center text-gray-500">
            No proposals have been submitted for this project yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {proposals.map((proposal) => (
            <Card key={proposal.proposal_id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {proposal.full_name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {proposal.email}
                  </p>
                </div>

                <StatusBadge status={proposal.status} />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-gray-500">Bid Amount</p>
                  <p className="font-semibold">
                    {formatCurrency(proposal.bid_amount)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Estimated Duration</p>
                  <p className="font-semibold">
                    {proposal.estimated_days} days
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-1 text-sm font-medium text-gray-700">
                  Cover Letter
                </p>
                <p className="whitespace-pre-wrap text-sm text-gray-600">
                  {proposal.cover_letter}
                </p>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                Submitted: {new Date(proposal.submitted_at).toLocaleDateString()}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                {proposal.status === "SUBMITTED" && (
                  <button
                    onClick={() => handleAccept(proposal.proposal_id)}
                    disabled={
                      acceptingId !== null ||
                      rejectingId !== null ||
                      selectedProject?.status !== "OPEN"
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle size={16} />
                    {acceptingId === proposal.proposal_id
                      ? "Accepting..."
                      : "Accept Freelancer"}
                  </button>
                )}

                <button
                  onClick={() => handleReject(proposal.proposal_id)}
                  disabled={
                    proposal.status !== "SUBMITTED" ||
                    acceptingId !== null ||
                    rejectingId !== null ||
                    selectedProject?.status !== "OPEN"
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle size={16} />
                  {rejectingId === proposal.proposal_id
                    ? "Rejecting..."
                    : proposal.status === "ACCEPTED"
                    ? "Already Accepted"
                    : proposal.status === "REJECTED"
                    ? "Already Rejected"
                    : "Reject Proposal"}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

