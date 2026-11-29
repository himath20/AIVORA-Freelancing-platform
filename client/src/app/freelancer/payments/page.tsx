"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DataTable } from "@/components/ui/DataTable";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DollarSign, TrendingUp, Clock } from "lucide-react";
import { apiRequest } from "@/lib/api";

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
  client_name: string;
}

interface PaymentResponse {
  message: string;
  total: number;
  payments: Payment[];
}

export default function FreelancerPaymentsPage() {
  const [myPayments, setMyPayments] = useState<Payment[]>([]);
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
          "/api/payments/freelancer",
          { token }
        );

        setMyPayments(result.payments || []);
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

  const netAmount = (payment: Payment) =>
    Number(payment.amount) - Number(payment.platform_fee);

  const total = myPayments
    .filter((p) => p.status.toUpperCase() === "COMPLETED")
    .reduce((sum, p) => sum + netAmount(p), 0);

  const pending = myPayments
    .filter((p) => p.status.toUpperCase() === "PENDING")
    .reduce((sum, p) => sum + netAmount(p), 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const thisMonth = myPayments
    .filter((p) => {
      const date = new Date(p.payment_date);
      return (
        p.status.toUpperCase() === "COMPLETED" &&
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    })
    .reduce((sum, p) => sum + netAmount(p), 0);

  const columns = [
    {
      key: "project_title",
      header: "Project",
      render: (row: Payment) => (
        <span className="font-medium text-gray-900">
          {row.project_title}
        </span>
      ),
    },
    {
      key: "client_name",
      header: "Client",
      render: (row: Payment) => (
        <span className="text-gray-600">{row.client_name}</span>
      ),
    },
    {
      key: "amount",
      header: "Gross Amount",
      render: (row: Payment) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(Number(row.amount))}
        </span>
      ),
    },
    {
      key: "platform_fee",
      header: "Platform Fee",
      render: (row: Payment) => (
        <span className="text-gray-600">
          {formatCurrency(Number(row.platform_fee))}
        </span>
      ),
    },
    {
      key: "net_amount",
      header: "Net Amount",
      render: (row: Payment) => (
        <span className="font-bold text-gray-900">
          {formatCurrency(netAmount(row))}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: Payment) => (
        <StatusBadge status={row.status.toLowerCase()} />
      ),
    },
    {
      key: "payment_method",
      header: "Method",
      render: (row: Payment) => (
        <span className="text-xs text-gray-500">
          {row.payment_method}
        </span>
      ),
    },
    {
      key: "payment_date",
      header: "Date",
      render: (row: Payment) => (
        <span className="text-xs text-gray-500">
          {formatDate(row.payment_date)}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout variant="freelancer">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-500 text-sm mt-1">
          Track your earnings and payment history
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <Card className="flex items-center gap-4 !p-5">
          <div className="p-3 bg-green-100 rounded-xl">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Earned</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(total)}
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
            <p className="text-xs text-gray-500">This Month</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(thisMonth)}
            </p>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold text-gray-900 mb-5">
          Payment History
        </h2>

        {loading ? (
          <p className="text-sm text-gray-500">Loading payments...</p>
        ) : (
          <DataTable
            columns={columns}
            data={myPayments as unknown as Record<string, unknown>[]}
            emptyMessage="No payments yet."
          />
        )}
      </Card>
    </DashboardLayout>
  );
}