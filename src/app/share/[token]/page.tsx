import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PublicHistoryView from "@/components/share/public-history-view";

export default async function PublicSharePage({
  params,
}: {
  params: { token: string };
}) {
  const supabase = await createClient();

  const { data: vehicle, error } = await supabase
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
    .eq("share_token", params.token)
    .eq("is_public", true)
    .single();

  if (error || !vehicle) notFound();

  const logs = vehicle.maintenance_logs || [];
  const latestKm =
    logs.length > 0 ? Math.max(...logs.map((l: { odometer_km: number }) => l.odometer_km)) : 0;

  return (
    <PublicHistoryView vehicle={vehicle} latestKm={latestKm} mode="public" />
  );
}
