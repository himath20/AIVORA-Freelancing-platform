"use client";

import { Search, Bell, ChevronDown, CheckCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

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

export function Header({ title, subtitle }: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  useEffect(() => {
    const loadNotifications = async () => {
      const token = localStorage.getItem("token");

      if (!token) return;

      try {
        setLoading(true);

        const data = await apiRequest<NotificationResponse>(
          "/api/notifications",
          { token }
        );

        setNotifications(data.notifications || []);
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();

    const interval = setInterval(loadNotifications, 15000);

    window.addEventListener("focus", loadNotifications);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", loadNotifications);
    };
  }, []);

  const markAsRead = async (notificationId: number) => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      await apiRequest(
        `/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          token,
        }
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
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
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  return (
    <header className="sticky top-0 z-20 h-[66px] bg-white/95 backdrop-blur-md border-b border-gray-100 px-7 flex items-center gap-6">

      {/* Search */}
      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-500 w-4 h-4" />

        <input
          type="text"
          placeholder="Search projects, services, or skills..."
          className="nexora-input pl-11 py-2.5 text-sm bg-white border-transparent shadow-[0_0_0_1px_rgba(17,24,39,0.025)]"
        />
      </div>

      {/* Title */}
      {title && (
        <div className="flex-1 text-center hidden lg:block">
          <p className="text-sm font-semibold text-gray-900">
            {title}
          </p>

          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 ml-auto">

        {/* Notifications */}
        <div className="relative">

          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-600" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 animate-fade-in">

              {/* Header */}
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Notifications
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {unreadCount} unread
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-violet-600 font-medium hover:text-violet-800"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">

                {loading && notifications.length === 0 && (
                  <p className="p-6 text-sm text-gray-500 text-center">
                    Loading notifications...
                  </p>
                )}

                {!loading && notifications.length === 0 && (
                  <div className="p-8 text-center">
                    <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />

                    <p className="text-sm text-gray-500">
                      No notifications yet.
                    </p>
                  </div>
                )}

                {notifications.map((notification) => (
                  <button
                    key={notification.notification_id}
                    onClick={() =>
                      !notification.is_read &&
                      markAsRead(notification.notification_id)
                    }
                    className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                      !notification.is_read
                        ? "bg-violet-50/50"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">

                      {!notification.is_read && (
                        <span className="w-2 h-2 mt-1.5 bg-violet-600 rounded-full shrink-0" />
                      )}

                      {notification.is_read && (
                        <CheckCheck className="w-4 h-4 mt-1 text-gray-400 shrink-0" />
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">
                          {notification.title}
                        </p>

                        <p className="text-sm text-gray-600 mt-1">
                          {notification.message}
                        </p>

                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(
                            notification.created_at
                          ).toLocaleString()}
                        </p>
                      </div>

                    </div>
                  </button>
                ))}

              </div>

              {/* Footer */}
              <div className="p-3 border-t border-gray-100 text-center">
                <span className="text-xs text-gray-400">
                  Notifications refresh automatically.
                </span>
              </div>

            </div>
          )}
        </div>

        {/* User Avatar */}
        <button className="flex items-center gap-2 hover:bg-gray-100 rounded-xl px-2 py-1.5 transition-colors">
          <img
            src="https://i.pravatar.cc/150?img=1"
            alt="User"
            className="w-8 h-8 rounded-full"
          />

          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>

      </div>
    </header>
  );
}