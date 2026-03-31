"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { vehicleSchema } from "@/lib/validators/vehicle";

export async function createVehicle(_prevState: unknown, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const mid = (formData.get("make_id") as string)?.trim();
  const modid = (formData.get("model_id") as string)?.trim();
  const evid = (formData.get("engine_variant_id") as string)?.trim();
  const raw = {
    license_plate: formData.get("license_plate") as string,
    make_id: mid || null,
    model_id: modid || null,
    engine_variant_id: evid || null,
    custom_make: (formData.get("custom_make") as string) || undefined,
    custom_model: (formData.get("custom_model") as string) || undefined,
    year: Number(formData.get("year")),
    color: (formData.get("color") as string) || undefined,
    nickname: (formData.get("nickname") as string) || undefined,
  };

  const parsed = vehicleSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Datos inválidos", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { error } = await supabase.from("vehicles").insert({
    ...parsed.data,
    user_id: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/vehicles");
  revalidatePath("/home");
  return { success: true };
}

export async function updateVehicle(
  vehicleId: string,
  _prevState: unknown,
  formData: FormData
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const mid2 = (formData.get("make_id") as string)?.trim();
  const modid2 = (formData.get("model_id") as string)?.trim();
  const evid2 = (formData.get("engine_variant_id") as string)?.trim();
  const raw = {
    license_plate: formData.get("license_plate") as string,
    make_id: mid2 || null,
    model_id: modid2 || null,
    engine_variant_id: evid2 || null,
    custom_make: (formData.get("custom_make") as string) || undefined,
    custom_model: (formData.get("custom_model") as string) || undefined,
    year: Number(formData.get("year")),
    color: (formData.get("color") as string) || undefined,
    nickname: (formData.get("nickname") as string) || undefined,
  };

  const parsed = vehicleSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Datos inválidos", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { error } = await supabase
    .from("vehicles")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath(`/vehicles/${vehicleId}`);
  revalidatePath("/vehicles");
  return { success: true };
}

export async function deleteVehicle(vehicleId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const { error } = await supabase
    .from("vehicles")
    .delete()
    .eq("id", vehicleId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/vehicles");
  revalidatePath("/home");
  return { success: true };
}

export async function toggleVehiclePublic(vehicleId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("is_public, share_token")
    .eq("id", vehicleId)
    .eq("user_id", user.id)
    .single();

  if (!vehicle) return { error: "Vehículo no encontrado" };

  const { error } = await supabase
    .from("vehicles")
    .update({ is_public: !vehicle.is_public })
    .eq("id", vehicleId);

  if (error) return { error: error.message };

  revalidatePath(`/vehicles/${vehicleId}`);
  return {
    success: true,
    isPublic: !vehicle.is_public,
    shareUrl: `${process.env.NEXT_PUBLIC_APP_URL}/share/${vehicle.share_token}`,
    shareToken: vehicle.share_token,
  };
}

export async function setServiceInterval(vehicleId: string, intervalKm: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  if (![5000, 7500, 10000].includes(intervalKm)) {
    return { error: "Intervalo inválido" };
  }

  const { error } = await supabase
    .from("service_intervals")
    .upsert({
      vehicle_id: vehicleId,
      interval_km: intervalKm,
      interval_months: 12,
    }, { onConflict: "vehicle_id" });

  if (error) return { error: error.message };

  revalidatePath(`/vehicles/${vehicleId}`);
  return { success: true };
}

export async function setServiceIntervalFromForm(
  vehicleId: string,
  _prevState: unknown,
  formData: FormData
) {
  const km = Number(formData.get("interval_km"));
  if (![5000, 7500, 10000].includes(km)) {
    return { error: "Elegí un intervalo válido" };
  }
  return setServiceInterval(vehicleId, km);
}

export async function grantMechanicAccess(
  vehicleId: string,
  expiresInHours: number = 24
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const { data: v } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", vehicleId)
    .eq("user_id", user.id)
    .single();
  if (!v) return { error: "Vehículo no encontrado" };

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + expiresInHours);

  const { data, error } = await supabase
    .from("access_grants")
    .insert({
      vehicle_id: vehicleId,
      granted_by: user.id,
      expires_at: expiresAt.toISOString(),
    })
    .select("access_token")
    .single();

  if (error) return { error: error.message };

  const base = process.env.NEXT_PUBLIC_APP_URL || "";
  return {
    success: true,
    accessUrl: `${base}/share/mechanic/${data.access_token}`,
    expiresAt: expiresAt.toISOString(),
  };
}
