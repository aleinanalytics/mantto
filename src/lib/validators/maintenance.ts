import { z } from "zod";

export const SERVICE_TYPES = [
  "oil_change", "oil_filter", "air_filter", "cabin_filter",
  "fuel_filter", "spark_plugs", "brake_pads", "brake_discs",
  "brake_fluid_change", "coolant_change", "transmission_fluid",
  "timing_belt", "serpentine_belt", "battery", "tires",
  "alignment", "balancing", "suspension", "general_inspection", "other",
] as const;

export const maintenanceLogSchema = z.object({
  vehicle_id: z.string().uuid(),
  service_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  odometer_km: z
    .number({ invalid_type_error: "El odómetro debe ser un número" })
    .int()
    .min(0, "El odómetro no puede ser negativo")
    .max(9_999_999, "Valor de odómetro inválido"),
  service_type: z.enum(SERVICE_TYPES),
  service_type_other: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
  cost_ars: z
    .number()
    .min(0)
    .max(999_999_999)
    .nullable()
    .optional(),
  mechanic_name: z.string().max(200).optional(),
  lubricant_ids: z.array(z.string().uuid()).optional().default([]),
  lubricant_quantities: z.array(z.number().min(0).max(100)).optional().default([]),
});

export type MaintenanceLogFormData = z.infer<typeof maintenanceLogSchema>;
