import { createClient } from "@/lib/supabase/server";
import VehiclesClientPage from "./vehicles-client";

export default async function VehiclesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: vehicles } = await supabase
    .from("vehicles")
    .select(`
      id, nickname, year, license_plate, verified_badge, color, photo_url,
      vehicle_makes(name),
      vehicle_models(name)
    `)
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const { data: makes } = await supabase
    .from("vehicle_makes")
    .select("id, name")
    .order("name");

  return <VehiclesClientPage vehicles={vehicles || []} makes={makes || []} />;
}
