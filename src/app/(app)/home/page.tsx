import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Bell } from "lucide-react";
import HomeFab from "./home-fab";

type HomeVehicle = {
  id: string;
  nickname: string | null;
  year: number;
  license_plate: string;
  verified_badge: boolean;
  vehicle_makes: { name: string } | null;
  vehicle_models: { name: string } | null;
};

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single();

  const { data: vehicles } = await supabase
    .from("vehicles")
    .select(`
      id, nickname, year, license_plate, verified_badge,
      vehicle_makes(name),
      vehicle_models(name)
    `)
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id)
    .eq("is_read", false);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Buenos días" : hour < 18 ? "Buenas tardes" : "Buenas noches";

  const firstName = profile?.full_name?.split(" ")[0] || "Conductora/r";

  return (
    <div className="px-4 pt-14 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-mantto-text-secondary text-sm">{greeting},</p>
          <h1 className="text-2xl font-bold text-mantto-text-primary">{firstName}</h1>
        </div>
        <Link href="/notifications" className="relative p-2">
          <Bell size={24} className="text-mantto-text-secondary" />
          {unreadCount != null && unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-mantto-error text-[9px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
      </div>

      {/* Vehicles */}
      <h2 className="text-lg font-semibold text-mantto-text-primary mb-4">
        Mis vehículos
      </h2>

      {!vehicles || vehicles.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <p className="text-4xl mb-3">🚗</p>
          <p className="text-mantto-text-secondary text-sm">
            Todavía no agregaste ningún vehículo.
          </p>
          <Link
            href="/vehicles"
            className="inline-block mt-4 text-mantto-accent text-sm font-medium"
          >
            Agregar mi primer auto
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {(vehicles as unknown as HomeVehicle[]).map((v) => (
            <Link key={v.id} href={`/vehicles/${v.id}`}>
              <div className="glass-card-hover p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-mantto-text-primary">
                      {v.nickname || `${v.vehicle_makes?.name || ""} ${v.vehicle_models?.name || ""}`}
                    </p>
                    <p className="text-sm text-mantto-text-secondary mt-0.5">
                      {v.year} • {v.license_plate}
                    </p>
                  </div>
                  {v.verified_badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-mantto-success/15 px-2.5 py-1 text-xs text-mantto-success font-medium">
                      ✓ Verificado
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <HomeFab />
    </div>
  );
}
