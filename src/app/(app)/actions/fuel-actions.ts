"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { fuelLogSchema } from "@/lib/validators/fuel";

export async function createFuelLog(_prevState: unknown, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const raw = {
    vehicle_id: formData.get("vehicle_id") as string,
    log_date: formData.get("log_date") as string,
    odometer_km: Number(formData.get("odometer_km")),
    liters: Number(formData.get("liters")),
    price_per_liter_ars: formData.get("price_per_liter_ars")
      ? Number(formData.get("price_per_liter_ars"))
      : null,
    total_cost_ars: formData.get("total_cost_ars")
      ? Number(formData.get("total_cost_ars"))
      : null,
    fuel_type: formData.get("fuel_type") as string,
    full_tank: formData.get("full_tank") === "true",
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = fuelLogSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Datos inválidos", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", parsed.data.vehicle_id)
    .eq("user_id", user.id)
    .single();

  if (!vehicle) return { error: "Vehículo no encontrado" };

  const { error } = await supabase.from("fuel_logs").insert({
    ...parsed.data,
    user_id: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath(`/vehicles/${parsed.data.vehicle_id}`);
  return { success: true };
}

export async function deleteFuelLog(logId: string, vehicleId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const { error } = await supabase
    .from("fuel_logs")
    .delete()
    .eq("id", logId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath(`/vehicles/${vehicleId}`);
  return { success: true };
}
