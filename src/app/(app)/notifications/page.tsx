import { createClient } from "@/lib/supabase/server";
import { markAllNotificationsRead } from "@/app/(app)/actions/notification-actions";
import NotificationList from "@/components/notifications/notification-list";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, title, body, type, is_read, created_at, vehicle_id")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0;

  return (
    <div className="px-4 pt-14 pb-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-mantto-text-primary">Notificaciones</h1>
        {unreadCount > 0 && (
          <form action={markAllNotificationsRead}>
            <button
              type="submit"
              className="text-mantto-accent text-sm font-medium"
            >
              Marcar todo como leído
            </button>
          </form>
        )}
      </div>

      <NotificationList notifications={notifications || []} />
    </div>
  );
}
