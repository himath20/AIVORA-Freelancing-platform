"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Clock,
  Inbox,
  Loader2,
  RefreshCw,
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

interface NotificationResponse {
  total: number;
  notifications: Notification[];
}

type FilterType = "all" | "unread" | "read";

export default function ClientNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async (manual = false) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in to view your notifications.");
      setLoading(false);
      return;
    }

    if (manual) setRefreshing(true);

    try {
      setError("");

      const data = await apiRequest<NotificationResponse>(
        "/api/notifications",
        { token }
      );

      setNotifications(data.notifications || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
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

  const markAsRead = async (id: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      await apiRequest(`/api/notifications/${id}/read`, {
        method: "PUT",
        token,
      });

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === id
            ? { ...notification, is_read: true }
            : notification
        )
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update notification."
      );
    }
  };

  const markAllAsRead = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      await apiRequest("/api/notifications/read-all", {
        method: "PUT",
        token,
      });

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update notifications."
      );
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

  const filters: { label: string; value: FilterType }[] = [
    { label: "All", value: "all" },
    { label: "Unread", value: "unread" },
    { label: "Read", value: "read" },
  ];

  return (
    <DashboardLayout variant="client">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="w-6 h-6 text-violet-600" />
              <h1 className="text-2xl font-bold text-gray-900">
                Notifications
              </h1>
            </div>

            <p className="text-sm text-gray-500 mt-1">
              Stay updated with your projects and activities.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => loadNotifications(true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </button>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Notifications</p>
              <Inbox className="w-5 h-5 text-violet-500" />
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mt-3">
              {notifications.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Unread</p>
              <Bell className="w-5 h-5 text-orange-500" />
            </div>

            <h2 className="text-3xl font-bold text-orange-600 mt-3">
              {unreadCount}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Read</p>
              <CheckCheck className="w-5 h-5 text-green-500" />
            </div>

            <h2 className="text-3xl font-bold text-green-600 mt-3">
              {readCount}
            </h2>
          </div>

        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 p-2 flex gap-2 shadow-sm">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                filter === item.value
                  ? "bg-violet-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {item.label}
              {item.value === "unread" && unreadCount > 0 && (
                <span className="ml-2 text-xs">
                  ({unreadCount})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">
              {filter === "all"
                ? "All Notifications"
                : filter === "unread"
                ? "Unread Notifications"
                : "Read Notifications"}
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              {filteredNotifications.length} notification(s)
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-violet-600 animate-spin mx-auto" />
              <p className="text-sm text-gray-500 mt-3">
                Loading notifications...
              </p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => loadNotifications(true)}
                className="mt-4 text-sm text-violet-600 font-medium"
              >
                Try again
              </button>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Inbox className="w-12 h-12 text-gray-300 mx-auto" />

              <h3 className="font-semibold text-gray-800 mt-4">
                No notifications found
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {filter === "unread"
                  ? "You're all caught up!"
                  : "Your notifications will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.notification_id}
                  className={`p-5 flex items-start gap-4 transition-colors ${
                    !notification.is_read
                      ? "bg-violet-50/40"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    notification.is_read
                      ? "bg-gray-100"
                      : "bg-violet-100"
                  }`}>
                    <Bell className={`w-5 h-5 ${
                      notification.is_read
                        ? "text-gray-500"
                        : "text-violet-600"
                    }`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {notification.title}
                      </h3>

                      {!notification.is_read && (
                        <span className="text-[10px] font-semibold uppercase tracking-wide bg-violet-100 text-violet-700 px-2 py-1 rounded-full">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>

                    <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                      <Clock className="w-3.5 h-3.5" />

                      <span>
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!notification.is_read && (
                    <button
                      onClick={() =>
                        markAsRead(notification.notification_id)
                      }
                      className="text-xs font-medium text-violet-600 hover:text-violet-800 whitespace-nowrap"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </DashboardLayout>
  );
}