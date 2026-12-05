"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DataTable } from "@/components/ui/DataTable";
import { formatCurrency, formatDate } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import { DollarSign, TrendingUp, Clock } from "lucide-react";

interface Payment {
  payment_id: number;
  assignment_id: number;
  amount: number;
  platform_fee: number;
  payment_method: string;
  payment_type: string;
  status: string;
  payment_date: string;
  project_title: string;
  freelancer_name: string;
}

interface PaymentResponse {
  message: string;
  total: number;
  payments: Payment[];
}

export default function ClientPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your payments.");
          return;
        }

        const result = await apiRequest<PaymentResponse>(
          "/api/payments/client",
          { token }
        );

        setPayments(result.payments || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load payments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const totalSpent = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const columns = [
    {
      key: "project_title",
      header: "Project",
      render: (r: Payment) => (
        <span className="font-medium text-gray-900">
          {r.project_title}
        </span>
      ),
    },
    {
      key: "freelancer_name",
      header: "Freelancer",
      render: (r: Payment) => (
        <span className="text-gray-600">
          {r.freelancer_name}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (r: Payment) => (
        <span className="font-bold text-gray-900">
          {formatCurrency(Number(r.amount))}
        </span>
      ),
    },
    {
      key: "payment_type",
      header: "Type",
      render: (r: Payment) => (
        <span className="text-xs text-gray-500">
          {r.payment_type}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r: Payment) => (
        <StatusBadge status={r.status.toLowerCase()} />
      ),
    },
    {
      key: "payment_method",
      header: "Method",
      render: (r: Payment) => (
        <span className="text-xs text-gray-500">
          {r.payment_method}
        </span>
      ),
    },
    {
      key: "payment_date",
      header: "Date",
      render: (r: Payment) => (
        <span className="text-xs text-gray-500">
          {r.payment_date
            ? formatDate(r.payment_date)
            : "Not available"}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout variant="client">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Payments
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage all project payments
        </p>
      </div>

      {loading ? (
        <Card>
          <p className="text-center py-8 text-gray-500">
            Loading payments...
          </p>
        </Card>
      ) : error ? (
        <Card>
          <p className="text-center py-8 text-red-600">
            {error}
          </p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <Card className="flex items-center gap-4 !p-5">
              <div className="p-3 bg-green-100 rounded-xl">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalSpent)}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4 !p-5">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(pending)}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4 !p-5">
              <div className="p-3 bg-violet-100 rounded-xl">
                <TrendingUp className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Transactions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {payments.length}
                </p>
              </div>
            </Card>
          </div>

          <Card>
            <h2 className="font-semibold text-gray-900 mb-5">
              Payment History
            </h2>

            <DataTable
              columns={columns}
              data={payments}
              emptyMessage="No payments found for your projects."
            />
          </Card>
        </>
      )}
    </DashboardLayout>
  );
}