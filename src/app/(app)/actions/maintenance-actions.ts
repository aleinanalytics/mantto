"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { maintenanceLogSchema } from "@/lib/validators/maintenance";

export async function createMaintenanceLog(
  _prevState: unknown,
  formData: FormData
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  const lubricantIds = formData.getAll("lubricant_ids") as string[];
  const lubricantQtys = formData.getAll("lubricant_quantities").map(Number);

  const raw = {
    vehicle_id: formData.get("vehicle_id") as string,
    service_date: formData.get("service_date") as string,
    odometer_km: Number(formData.get("odometer_km")),
    service_type: formData.get("service_type") as string,
    service_type_other: (formData.get("service_type_other") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
    cost_ars: formData.get("cost_ars") ? Number(formData.get("cost_ars")) : null,
    mechanic_name: (formData.get("mechanic_name") as string) || undefined,
    lubricant_ids: lubricantIds,
    lubricant_quantities: lubricantQtys,
  };

  const parsed = maintenanceLogSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Datos inválidos", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  // Verificar que el vehículo pertenece al usuario
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", parsed.data.vehicle_id)
    .eq("user_id", user.id)
    .single();

  if (!vehicle) return { error: "Vehículo no encontrado" };

  // Insertar registro de mantenimiento
  const { data: newLog, error: logError } = await supabase
    .from("maintenance_logs")
    .insert({
      vehicle_id: parsed.data.vehicle_id,
      user_id: user.id,
      service_date: parsed.data.service_date,
      odometer_km: parsed.data.odometer_km,
      service_type: parsed.data.service_type,
      service_type_other: parsed.data.service_type_other,
      notes: parsed.data.notes,
      cost_ars: parsed.data.cost_ars,
      mechanic_name: parsed.data.mechanic_name,
    })
    .select("id")
    .single();

  if (logError || !newLog) return { error: logError?.message || "Error al guardar" };

  // Insertar lubricantes asociados
  if (parsed.data.lubricant_ids && parsed.data.lubricant_ids.length > 0) {
    const lubricantRows = parsed.data.lubricant_ids.map((lid, idx) => ({
      maintenance_log_id: newLog.id,
      lubricant_id: lid,
      quantity_liters: parsed.data.lubricant_quantities?.[idx] || null,
    }));
    await supabase.from("maintenance_lubricants").insert(lubricantRows);
  }

  // Verificar si es el primer registro del vehículo (para mostrar interval picker)
  const { count } = await supabase
    .from("maintenance_logs")
    .select("*", { count: "exact", head: true })
    .eq("vehicle_id", parsed.data.vehicle_id);

  const isFirstLog = (count || 0) <= 1;

  revalidatePath(`/vehicles/${parsed.data.vehicle_id}`);
  revalidatePath("/history");
  return { success: true, logId: newLog.id, isFirstLog };
}

export async function updateMaintenanceLog(
  logId: string,
  _prevState: unknown,
  formData: FormData
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  // CAPA DE APLICACIÓN: verificar ventana de edición antes del trigger de BD
  const { data: log } = await supabase
    .from("maintenance_logs")
    .select("id, lock_at, user_id, vehicle_id, is_locked")
    .eq("id", logId)
    .single();

  if (!log) return { error: "Registro no encontrado" };
  if (log.user_id !== user.id) return { error: "No autorizado" };

  if (log.is_locked || new Date(log.lock_at) <= new Date()) {
    // Registrar intento de manipulación a nivel de aplicación
    await supabase.from("odometer_tamper_attempts").insert({
      maintenance_log_id: logId,
      user_id: user.id,
      attempted_action: "update",
      old_odometer_km: undefined,
    });
    return {
      error:
        "Este registro está bloqueado. No se puede modificar después de los 15 minutos de creación.",
    };
  }

  const raw = {
    vehicle_id: log.vehicle_id,
    service_date: formData.get("service_date") as string,
    odometer_km: Number(formData.get("odometer_km")),
    service_type: formData.get("service_type") as string,
    service_type_other: (formData.get("service_type_other") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
    cost_ars: formData.get("cost_ars") ? Number(formData.get("cost_ars")) : null,
    mechanic_name: (formData.get("mechanic_name") as string) || undefined,
    lubricant_ids: formData.getAll("lubricant_ids") as string[],
    lubricant_quantities: formData.getAll("lubricant_quantities").map(Number),
  };

  const parsed = maintenanceLogSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Datos inválidos", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { error } = await supabase
    .from("maintenance_logs")
    .update({
      service_date: parsed.data.service_date,
      odometer_km: parsed.data.odometer_km,
      service_type: parsed.data.service_type,
      service_type_other: parsed.data.service_type_other,
      notes: parsed.data.notes,
      cost_ars: parsed.data.cost_ars,
      mechanic_name: parsed.data.mechanic_name,
    })
    .eq("id", logId)
    .eq("user_id", user.id);

  if (error) {
    if (error.message.includes("bloqueado") || error.message.includes("locked")) {
      await supabase.from("odometer_tamper_attempts").insert({
        maintenance_log_id: logId,
        user_id: user.id,
        attempted_action: "update",
      });
      return { error: "Registro bloqueado. No se puede modificar." };
    }
    return { error: error.message };
  }

  // Actualizar lubricantes: borrar y re-insertar
  await supabase
    .from("maintenance_lubricants")
    .delete()
    .eq("maintenance_log_id", logId);

  if (parsed.data.lubricant_ids && parsed.data.lubricant_ids.length > 0) {
    const lubricantRows = parsed.data.lubricant_ids.map((lid, idx) => ({
      maintenance_log_id: logId,
      lubricant_id: lid,
      quantity_liters: parsed.data.lubricant_quantities?.[idx] || null,
    }));
    await supabase.from("maintenance_lubricants").insert(lubricantRows);
  }

  revalidatePath(`/vehicles/${log.vehicle_id}`);
  revalidatePath("/history");
  return { success: true };
}

export async function deleteMaintenanceLog(logId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autorizado" };

  // CAPA DE APLICACIÓN: verificar ventana de edición
  const { data: log } = await supabase
    .from("maintenance_logs")
    .select("id, lock_at, user_id, vehicle_id, is_locked, odometer_km")
    .eq("id", logId)
    .single();

  if (!log) return { error: "Registro no encontrado" };
  if (log.user_id !== user.id) return { error: "No autorizado" };

  if (log.is_locked || new Date(log.lock_at) <= new Date()) {
    await supabase.from("odometer_tamper_attempts").insert({
      maintenance_log_id: logId,
      user_id: user.id,
      attempted_action: "delete",
      old_odometer_km: log.odometer_km,
    });
    return {
      error:
        "Este registro está bloqueado. No se puede eliminar después de los 15 minutos de creación.",
    };
  }

  const { error } = await supabase
    .from("maintenance_logs")
    .delete()
    .eq("id", logId)
    .eq("user_id", user.id);

  if (error) {
    if (error.message.includes("bloqueado") || error.message.includes("locked")) {
      await supabase.from("odometer_tamper_attempts").insert({
        maintenance_log_id: logId,
        user_id: user.id,
        attempted_action: "delete",
      });
      return { error: "Registro bloqueado. No se puede eliminar." };
    }
    return { error: error.message };
  }

  revalidatePath(`/vehicles/${log.vehicle_id}`);
  revalidatePath("/history");
  return { success: true };
}
