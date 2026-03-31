import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    return new Response("Missing env", { status: 500, headers: corsHeaders });
  }

  const supabase = createClient(url, key);

  const { data: vehicles, error: vErr } = await supabase
    .from("vehicles")
    .select(
      `
      id, user_id, nickname,
      vehicle_makes(name),
      vehicle_models(name),
      service_intervals(interval_km, interval_months)
    `
    )
    .not("service_intervals", "is", null);

  if (vErr) {
    return new Response(vErr.message, { status: 500, headers: corsHeaders });
  }

  if (!vehicles?.length) {
    return new Response(JSON.stringify({ ok: true, processed: 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const today = new Date().toISOString().split("T")[0];

  for (const vehicle of vehicles) {
    const interval = (vehicle as { service_intervals?: { interval_km: number; interval_months: number }[] }).service_intervals?.[0];
    if (!interval) continue;

    const { data: latestLog } = await supabase
      .from("maintenance_logs")
      .select("odometer_km, service_date")
      .eq("vehicle_id", vehicle.id)
      .order("service_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latestLog) continue;

    const nextKm = latestLog.odometer_km + interval.interval_km;
    const nextDate = new Date(latestLog.service_date + "T12:00:00");
    nextDate.setMonth(nextDate.getMonth() + interval.interval_months);

    const { data: latestFuel } = await supabase
      .from("fuel_logs")
      .select("odometer_km")
      .eq("vehicle_id", vehicle.id)
      .order("log_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    const currentKm = Math.max(
      latestLog.odometer_km,
      latestFuel?.odometer_km ?? 0
    );

    const kmRemaining = nextKm - currentKm;
    const now = new Date();
    const daysRemaining = Math.ceil(
      (nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    const vName = vehicle as {
      nickname?: string;
      vehicle_makes?: { name?: string };
      vehicle_models?: { name?: string };
      user_id: string;
    };

    const vehicleName =
      vName.nickname ||
      `${vName.vehicle_makes?.name || ""} ${vName.vehicle_models?.name || ""}`.trim();

    let shouldNotify = false;
    let title = "";
    let body = "";

    if (kmRemaining <= 500 && kmRemaining > 0) {
      shouldNotify = true;
      title = `Service próximo: ${vehicleName}`;
      body = `Quedan ${kmRemaining} km hasta el próximo service (${nextKm.toLocaleString("es-AR")} km).`;
    } else if (kmRemaining <= 0) {
      shouldNotify = true;
      title = `Service vencido: ${vehicleName}`;
      body = `El service correspondía a ${nextKm.toLocaleString("es-AR")} km. Odómetro actual: ${currentKm.toLocaleString("es-AR")} km.`;
    } else if (daysRemaining <= 30 && daysRemaining > 0) {
      shouldNotify = true;
      title = `Recordatorio: ${vehicleName}`;
      body = `Por tiempo, el próximo service en ${daysRemaining} días (${nextDate.toLocaleDateString("es-AR")}).`;
    } else if (daysRemaining <= 0) {
      shouldNotify = true;
      title = `Service vencido: ${vehicleName}`;
      body = `Por tiempo, el service venció el ${nextDate.toLocaleDateString("es-AR")}.`;
    }

    if (!shouldNotify) continue;

    const { data: existing } = await supabase
      .from("notifications")
      .select("id")
      .eq("user_id", vName.user_id)
      .eq("vehicle_id", vehicle.id)
      .eq("type", "reminder")
      .gte("created_at", `${today}T00:00:00Z`)
      .limit(1);

    if (existing?.length) continue;

    await supabase.from("notifications").insert({
      user_id: vName.user_id,
      vehicle_id: vehicle.id,
      title,
      body,
      type: "reminder",
    });
  }

  return new Response(JSON.stringify({ ok: true, processed: vehicles.length }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
