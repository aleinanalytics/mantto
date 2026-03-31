import { notFound } from "next/navigation";
import { createServiceRoleClient } from "@/lib/supabase/service";
import PublicHistoryView from "@/components/share/public-history-view";

export default async function MechanicSharePage({
  params,
}: {
  params: { token: string };
}) {
  let svc;
  try {
    svc = createServiceRoleClient();
  } catch {
    notFound();
  }

  const { data: grant, error: gErr } = await svc
    .from("access_grants")
    .select("vehicle_id, expires_at")
    .eq("access_token", params.token)
    .single();

  if (gErr || !grant) notFound();
  if (new Date(grant.expires_at) <= new Date()) notFound();

  const { data: vehicle, error: vErr } = await svc
    .from("vehicles")
    .select(
      `
      id, year, nickname, license_plate, verified_badge,
      vehicle_makes(name),
      vehicle_models(name),
      vehicle_engine_variants(name),
      maintenance_logs (
        id, service_date, odometer_km, service_type, service_type_other, notes, cost_ars,
        maintenance_lubricants (
          lubricant_catalog (brand, product_name, viscosity_grade)
        )
      )
    `
    )
    .eq("id", grant.vehicle_id)
    .single();

  if (vErr || !vehicle) notFound();

  const logs = vehicle.maintenance_logs || [];
  const latestKm =
    logs.length > 0 ? Math.max(...logs.map((l: { odometer_km: number }) => l.odometer_km)) : 0;

  return (
    <PublicHistoryView
      vehicle={vehicle}
      latestKm={latestKm}
      mode="mechanic"
      expiresAt={grant.expires_at}
    />
  );
}
