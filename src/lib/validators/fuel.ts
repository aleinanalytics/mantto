import { z } from "zod";

export const fuelLogSchema = z.object({
  vehicle_id: z.string().uuid(),
  log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  odometer_km: z
    .number({ invalid_type_error: "El odómetro debe ser un número" })
    .int()
    .min(0)
    .max(9_999_999),
  liters: z
    .number({ invalid_type_error: "Los litros deben ser un número" })
    .min(0.1, "Debe ingresar al menos 0.1 litros")
    .max(999),
  price_per_liter_ars: z.number().min(0).nullable().optional(),
  total_cost_ars: z.number().min(0).nullable().optional(),
  fuel_type: z.enum(["nafta_super", "nafta_premium", "diesel", "gnc"]),
  full_tank: z.boolean().default(true),
  notes: z.string().max(500).optional(),
});

export type FuelLogFormData = z.infer<typeof fuelLogSchema>;
