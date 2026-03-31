import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatKm, formatDate } from "@/lib/utils/format";
import { SERVICE_TYPE_LABELS } from "@/lib/utils/constants";

type HistoryLog = {
  id: string;
  service_date: string;
  odometer_km: number;
  service_type: string;
  service_type_other: string | null;
  cost_ars: number | null;
  vehicles: {
    id: string;
    nickname: string | null;
    license_plate: string;
    vehicle_makes: { name: string } | null;
    vehicle_models: { name: string } | null;
  } | null;
};

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logs } = await supabase
    .from("maintenance_logs")
    .select(`
      id, service_date, odometer_km, service_type, service_type_other, cost_ars, is_locked,
      vehicles(id, nickname, license_plate, vehicle_makes(name), vehicle_models(name))
    `)
    .eq("user_id", user!.id)
    .order("service_date", { ascending: false })
    .limit(50);

  return (
    <div className="px-4 pt-14 pb-6">
      <h1 className="text-2xl font-bold text-mantto-text-primary mb-6">Historial</h1>

      {!logs || logs.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-mantto-text-secondary text-sm">
            Todavía no hay entradas en el historial.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {(logs as unknown as HistoryLog[]).map((log) => (
            <Link key={log.id} href={`/vehicles/${log.vehicles?.id}`}>
              <div className="glass-card-hover p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-mantto-text-primary text-sm">
                      {SERVICE_TYPE_LABELS[log.service_type as keyof typeof SERVICE_TYPE_LABELS] || log.service_type_other || log.service_type}
                    </p>
                    <p className="text-xs text-mantto-text-secondary mt-0.5">
                      {log.vehicles?.nickname ||
                        `${log.vehicles?.vehicle_makes?.name ?? ""} ${log.vehicles?.vehicle_models?.name ?? ""}`.trim()}{" "}
                      • {log.vehicles?.license_plate}
                    </p>
                  </div>
                  <div className="text-right ml-3 shrink-0">
                    <p className="text-sm font-semibold text-mantto-text-primary">
                      {formatKm(log.odometer_km)}
                    </p>
                    <p className="text-xs text-mantto-text-tertiary mt-0.5">
                      {formatDate(log.service_date)}
                    </p>
                  </div>
                </div>
                {log.cost_ars != null && (
                  <p className="text-xs text-mantto-text-tertiary mt-2">
                    ARS {Number(log.cost_ars).toLocaleString("es-AR")}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
