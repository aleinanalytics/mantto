import { z } from "zod";
import { licensePlateSchema } from "@/lib/utils/license-plate";

export const vehicleSchema = z.object({
  license_plate: licensePlateSchema,
  make_id: z.string().uuid().nullable().optional(),
  model_id: z.string().uuid().nullable().optional(),
  engine_variant_id: z.string().uuid().nullable().optional(),
  custom_make: z.string().max(100).optional(),
  custom_model: z.string().max(100).optional(),
  year: z
    .number({ invalid_type_error: "El año debe ser un número" })
    .int()
    .min(1900, "Año inválido")
    .max(new Date().getFullYear() + 1, "Año inválido"),
  color: z.string().max(50).optional(),
  nickname: z.string().max(50).optional(),
});

export type VehicleFormData = z.infer<typeof vehicleSchema>;
