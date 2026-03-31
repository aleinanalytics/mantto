import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export function formatKm(km: number): string {
  return `${km.toLocaleString("es-AR")} km`;
}

export function formatDate(dateStr: string | Date): string {
  const date = typeof dateStr === "string" ? new Date(dateStr + "T12:00:00") : dateStr;
  return format(date, "d 'de' MMMM yyyy", { locale: es });
}

export function formatDateShort(dateStr: string | Date): string {
  const date = typeof dateStr === "string" ? new Date(dateStr + "T12:00:00") : dateStr;
  return format(date, "dd/MM/yyyy");
}

export function formatRelativeTime(dateStr: string | Date): string {
  const date = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return formatDistanceToNow(date, { addSuffix: true, locale: es });
}

export function formatCurrencyARS(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
