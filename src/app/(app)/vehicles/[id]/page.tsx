import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VehicleDetailClient from "./vehicle-detail-client";
import type { CostYearRow } from "@/components/vehicles/cost-chart";

export default async function VehicleDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: vehicle, error: vErr } = await supabase
    .from("vehicles")
    .select(
      `
      id, user_id, license_plate, year, color, nickname, photo_url,
      is_public, share_token, verified_badge,
      make_id, model_id, engine_variant_id, custom_make, custom_model,
      vehicle_makes(name),
      vehicle_models(name),
      vehicle_engine_variants(name, fuel_type)
    `
    )
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (vErr || !vehicle) notFound();

  const { data: logs } = await supabase
    .from("maintenance_logs")
    .select(
      `
      id, service_date, odometer_km, service_type, service_type_other,
      notes, cost_ars, mechanic_name, is_locked, lock_at,
      maintenance_lubricants (
        lubricant_id,
        quantity_liters,
        lubricant_catalog (brand, product_name, viscosity_grade)
      )
    `
    )
    .eq("vehicle_id", params.id)
    .order("service_date", { ascending: false });

  const { data: fuelLogs } = await supabase
    .from("fuel_logs")
    .select(
      "id, log_date, odometer_km, liters, price_per_liter_ars, total_cost_ars, fuel_type, notes"
    )
    .eq("vehicle_id", params.id)
    .order("log_date", { ascending: false });

  const { data: interval } = await supabase
    .from("service_intervals")
    .select("interval_km, interval_months")
    .eq("vehicle_id", params.id)
    .maybeSingle();

  const { data: lubricants } = await supabase
    .from("lubricant_catalog")
    .select("id, brand, product_name, viscosity_grade")
    .order("brand")
    .limit(300);

  const costByYear: CostYearRow[] = [];
  const yearTotals: Record<string, number> = {};
  for (const log of logs || []) {
    if (log.cost_ars == null) continue;
    const y = new Date(log.service_date + "T12:00:00").getFullYear().toString();
    yearTotals[y] = (yearTotals[y] || 0) + Number(log.cost_ars);
  }
  for (const y of Object.keys(yearTotals).sort()) {
    costByYear.push({ year: y, total: yearTotals[y] });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";

  return (
    <VehicleDetailClient
      vehicle={vehicle}
      logs={logs || []}
      fuelLogs={fuelLogs || []}
      interval={interval}
      lubricants={lubricants || []}
      costByYear={costByYear}
      appUrl={appUrl}
    />
  );
}
