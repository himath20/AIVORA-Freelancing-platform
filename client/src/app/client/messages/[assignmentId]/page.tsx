"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { apiRequest } from "@/lib/api";
import { ArrowLeft, Send, RefreshCw } from "lucide-react";

interface AssignmentMessage {
  message_id: number;
  assignment_id: number;
  sender_id: number;
  sender_role: string;
  message_text: string;
  sent_at: string;
  is_read: boolean;
}

interface MessagesResponse {
  message: string;
  total: number;
  messages: AssignmentMessage[];
}

interface SendMessageResponse {
  message: string;
  data: AssignmentMessage;
}

export default function ClientMessagesPage() {
  const params = useParams<{ assignmentId: string }>();
  const router = useRouter();

  const assignmentId = params.assignmentId;

  const [messages, setMessages] = useState<AssignmentMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view messages.");
        return;
      }

      const response = await apiRequest<MessagesResponse>(
        `/api/messages/${assignmentId}`,
        { token }
      );

      setMessages(response.messages);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!assignmentId) return;

    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);

    return () => clearInterval(interval);
  }, [assignmentId]);

  const handleSendMessage = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || sending) return;

    try {
      setSending(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to send messages.");
        return;
      }

      await apiRequest<SendMessageResponse>(
        `/api/messages/${assignmentId}`,
        {
          method: "POST",
          token,
          body: {
            message_text: trimmedMessage,
          },
        }
      );

      setMessageText("");
      setSuccess("Message sent successfully!");

      await fetchMessages();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send message."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout variant="client">
      <div className="mb-6">
        <Link
          href="/client/assignments"
          className="inline-flex items-center gap-2 text-sm text-violet-600 hover:text-violet-800 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assignments
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Messages
        </h1>

        <p className="text-gray-500 text-sm mt-1">
          Assignment #{assignmentId}
        </p>
      </div>

      <Card className="flex flex-col min-h-[550px]">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Freelancer Conversation
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Messages refresh automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchMessages}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
            title="Refresh messages"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto max-h-[450px] py-3">
          {loading ? (
            <p className="text-center text-gray-500 py-10">
              Loading messages...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-center text-gray-400 py-16">
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((message) => {
              const isMine = message.sender_role === "client";

              return (
                <div
                  key={message.message_id}
                  className={`flex ${
                    isMine ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      isMine
                        ? "bg-violet-600 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1 opacity-75">
                      {isMine ? "You" : "Freelancer"}
                    </p>

                    <p className="text-sm whitespace-pre-wrap break-words">
                      {message.message_text}
                    </p>

                    <p className="text-[10px] mt-2 opacity-70 text-right">
                      {new Date(message.sent_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {error && (
          <p className="text-sm text-red-500 mt-3">
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm text-green-600 mt-3">
            {success}
          </p>
        )}

        <form
          onSubmit={handleSendMessage}
          className="flex gap-3 border-t border-gray-100 pt-4 mt-4"
        >
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Write a message..."
            className="nexora-input flex-1"
            disabled={sending}
            maxLength={5000}
          />

          <button
            type="submit"
            disabled={sending || !messageText.trim()}
            className="nexora-btn-primary px-5 flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </Card>
    </DashboardLayout>
  );
}