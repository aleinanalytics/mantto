"use client";

import { Bell, Car, Award } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils/format";
import { markNotificationRead } from "@/app/(app)/actions/notification-actions";

interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  is_read: boolean;
  created_at: string;
  vehicle_id: string | null;
}

const typeIcon: Record<string, React.ReactNode> = {
  reminder: <Bell size={18} className="text-mantto-accent" />,
  badge_earned: <Award size={18} className="text-mantto-success" />,
  system: <Car size={18} className="text-mantto-text-secondary" />,
};

export default function NotificationList({
  notifications,
}: {
  notifications: Notification[];
}) {
  if (notifications.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-4xl mb-3">🔔</p>
        <p className="text-mantto-text-secondary text-sm">
          No tenés notificaciones por el momento.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notifications.map((n) => (
        <form key={n.id} action={markNotificationRead.bind(null, n.id)}>
          <button
            type="submit"
            className={`w-full text-left rounded-glass border p-4 transition-all duration-200
              ${
                n.is_read
                  ? "border-mantto-border bg-mantto-glass"
                  : "border-mantto-glass-border bg-mantto-glass-hover"
              }`}
            style={{ backdropFilter: "blur(20px)" }}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {typeIcon[n.type] || typeIcon.system}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium leading-snug ${
                    n.is_read ? "text-mantto-text-secondary" : "text-mantto-text-primary"
                  }`}
                >
                  {n.title}
                </p>
                <p className="text-xs text-mantto-text-tertiary mt-0.5 leading-relaxed">
                  {n.body}
                </p>
                <p className="text-[11px] text-mantto-text-tertiary mt-1.5">
                  {formatRelativeTime(n.created_at)}
                </p>
              </div>
              {!n.is_read && (
                <div className="w-2 h-2 rounded-full bg-mantto-accent shrink-0 mt-1.5" />
              )}
            </div>
          </button>
        </form>
      ))}
    </div>
  );
}
