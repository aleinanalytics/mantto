import Link from "next/link";
import { formatDateShort, formatKm, formatCurrencyARS } from "@/lib/utils/format";
import { SERVICE_TYPE_LABELS } from "@/lib/utils/constants";
import Badge from "@/components/ui/badge";
import GlassCard from "@/components/ui/glass-card";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function PublicHistoryView({
  vehicle,
  latestKm,
  mode = "public",
  expiresAt,
}: {
  vehicle: any;
  latestKm: number;
  mode?: "public" | "mechanic";
  expiresAt?: string | null;
}) {
  const logs = [...(vehicle.maintenance_logs || [])].sort(
    (a: any, b: any) =>
      new Date(a.service_date).getTime() - new Date(b.service_date).getTime()
  );

  const title =
    vehicle.nickname ||
    `${vehicle.vehicle_makes?.name || ""} ${vehicle.vehicle_models?.name || ""}`.trim() ||
    "Vehículo";

  const hideCosts = mode === "public";
  const showPlate = mode === "mechanic";

  return (
    <div className="min-h-screen bg-mantto-bg px-4 py-10 pb-16">
      <header className="mb-8 text-center">
        <p className="text-sm font-semibold tracking-wide text-mantto-accent">Mantto</p>
        <h1 className="mt-2 text-2xl font-bold text-mantto-text-primary">
          {mode === "mechanic" ? "Vista mecánica" : "Historial público"}
        </h1>
      </header>

      <GlassCard className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-mantto-text-primary">{title}</h2>
            <p className="text-sm text-mantto-text-secondary mt-1">
              {vehicle.year}
              {showPlate && vehicle.license_plate ? ` • ${vehicle.license_plate}` : ""}
            </p>
            {vehicle.vehicle_engine_variants?.name && (
              <p className="text-xs text-mantto-text-tertiary mt-1">
                {vehicle.vehicle_engine_variants.name}
              </p>
            )}
          </div>
          {vehicle.verified_badge && <Badge variant="verified">Verificado</Badge>}
        </div>
        <p className="mt-4 text-lg font-semibold text-mantto-accent">
          Último odómetro registrado: {formatKm(latestKm)}
        </p>
        {mode === "mechanic" && expiresAt && (
          <p className="mt-2 text-xs text-mantto-warning">
            Acceso mecánico válido hasta {formatDateShort(expiresAt)}
          </p>
        )}
      </GlassCard>

      <h3 className="text-lg font-semibold text-mantto-text-primary mb-3">Servicios</h3>
      <div className="space-y-3">
        {logs.length === 0 ? (
          <p className="text-sm text-mantto-text-tertiary">Sin registros.</p>
        ) : (
          logs.map((log: any) => {
            const label =
              SERVICE_TYPE_LABELS[log.service_type as keyof typeof SERVICE_TYPE_LABELS] ||
              log.service_type_other ||
              log.service_type;
            return (
              <GlassCard key={log.id} padding="md">
                <p className="text-sm font-medium text-mantto-text-primary">{label}</p>
                <p className="text-xs text-mantto-text-secondary mt-1">
                  {formatDateShort(log.service_date)} • {formatKm(log.odometer_km)}
                </p>
                {log.maintenance_lubricants?.length > 0 && (
                  <ul className="mt-2 text-xs text-mantto-text-tertiary space-y-0.5">
                    {log.maintenance_lubricants.map((row: any, i: number) => (
                      <li key={i}>
                        {row.lubricant_catalog?.brand} {row.lubricant_catalog?.product_name}
                      </li>
                    ))}
                  </ul>
                )}
                {!hideCosts && log.cost_ars != null && (
                  <p className="mt-2 text-sm text-mantto-text-primary">
                    {formatCurrencyARS(Number(log.cost_ars))}
                  </p>
                )}
                {log.notes && mode === "mechanic" && (
                  <p className="mt-2 text-xs text-mantto-text-secondary">{log.notes}</p>
                )}
              </GlassCard>
            );
          })
        )}
      </div>

      <footer className="mt-12 text-center text-xs text-mantto-text-tertiary">
        <p>Generado con Mantto</p>
        <Link href="/" className="text-mantto-accent mt-1 inline-block">
          Abrir app
        </Link>
      </footer>
    </div>
  );
}
