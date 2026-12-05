"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Clock,
  Loader2,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api";

interface Notification {
  notification_id: number;
  title: string;
  message: string;
  notification_type: string;
  related_id: number | null;
  is_read: boolean;
  created_at: string;
}

type FilterType = "all" | "unread" | "read";

interface NotificationResponse {
  total: number;
  notifications: Notification[];
}

export default function FreelancerNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view your notifications.");
        return;
      }

      const data = await apiRequest<NotificationResponse>(
        "/api/notifications",
        { token }
      );

      setNotifications(data.notifications || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 15000);

    const handleWindowFocus = () => {
      loadNotifications();
    };

    window.addEventListener("focus", handleWindowFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [loadNotifications]);

  const markAsRead = async (notificationId: number) => {
    try {
      setUpdating(notificationId);

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in again.");
        return;
      }

      await apiRequest(
        `/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          token,
        }
      );

      await loadNotifications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update notification."
      );
    } finally {
      setUpdating(null);
    }
  };

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true);

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in again.");
        return;
      }

      await apiRequest("/api/notifications/read-all", {
        method: "PUT",
        token,
      });

      await loadNotifications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update notifications."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const readCount = notifications.length - unreadCount;

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.is_read;
    if (filter === "read") return notification.is_read;
    return true;
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  return (
    <DashboardLayout variant="freelancer">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Stay updated on your proposals and assignments.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => loadNotifications()}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0 || markingAll}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4" />
              )}
              Mark all read
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Notifications</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {notifications.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Unread</p>
            <p className="mt-2 text-2xl font-bold text-blue-600">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Read</p>
            <p className="mt-2 text-2xl font-bold text-green-600">
              {readCount}
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <h2 className="font-semibold text-gray-900">
              Notification History
            </h2>

            <div className="flex gap-2">
              {(["all", "unread", "read"] as FilterType[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium capitalize ${
                    filter === item
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-10 text-gray-500">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading notifications...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-10 text-center">
                <Bell className="mx-auto mb-3 h-10 w-10 text-gray-300" />
                <p className="font-medium text-gray-700">
                  No notifications found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Your notifications will appear here.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.notification_id}
                  className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between ${
                    !notification.is_read ? "bg-blue-50/50" : "bg-white"
                  }`}
                >
                  <div className="flex gap-3">
                    <div
                      className={`mt-1 rounded-full p-2 ${
                        notification.is_read
                          ? "bg-gray-100 text-gray-500"
                          : "bg-blue-100 text-blue-600"
                      }`}
                    >
                      <Bell className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {notification.title}
                        </h3>

                        {!notification.is_read && (
                          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-gray-600">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                        <Clock className="h-3 w-3" />
                        {formatDate(notification.created_at)}
                      </div>
                    </div>
                  </div>

                  {!notification.is_read && (
                    <button
                      onClick={() =>
                        markAsRead(notification.notification_id)
                      }
                      disabled={updating === notification.notification_id}
                      className="self-start rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                      {updating === notification.notification_id
                        ? "Updating..."
                        : "Mark as read"}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}