import { z } from "zod";

// Formatos Argentina:
// Viejo: ABC 123 (3 letras + 3 dígitos)
// Mercosur: AB 123 CD (2 letras + 3 dígitos + 2 letras)
// Internacional: alfanumérico 2-10 chars
const ARGENTINA_OLD = /^[A-Z]{3}\s?\d{3}$/;
const ARGENTINA_MERCOSUR = /^[A-Z]{2}\s?\d{3}\s?[A-Z]{2}$/;
const INTERNATIONAL = /^[A-Z0-9\s\-]{2,10}$/;

export const licensePlateSchema = z
  .string()
  .min(2, "La patente debe tener al menos 2 caracteres")
  .max(10, "La patente no puede tener más de 10 caracteres")
  .transform((val) => val.toUpperCase().trim())
  .refine(
    (val) =>
      ARGENTINA_OLD.test(val) ||
      ARGENTINA_MERCOSUR.test(val) ||
      INTERNATIONAL.test(val),
    { message: "Formato de patente inválido" }
  );

export function formatLicensePlate(raw: string): string {
  const val = raw.toUpperCase().replace(/\s/g, "");
  // Mercosur: AB123CD → AB 123 CD
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(val)) {
    return `${val.slice(0, 2)} ${val.slice(2, 5)} ${val.slice(5)}`;
  }
  // Viejo: ABC123 → ABC 123
  if (/^[A-Z]{3}\d{3}$/.test(val)) {
    return `${val.slice(0, 3)} ${val.slice(3)}`;
  }
  return val;
}
