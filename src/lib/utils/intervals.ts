import { addMonths, differenceInDays } from "date-fns";

export interface NextServiceResult {
  nextKm: number;
  nextDate: Date;
  kmRemaining: number;
  daysRemaining: number;
  isOverdueKm: boolean;
  isOverdueDate: boolean;
  isApproachingKm: boolean;
  isApproachingDate: boolean;
}

export function calculateNextService(
  lastServiceKm: number,
  lastServiceDate: string | Date,
  currentKm: number,
  intervalKm: number,
  intervalMonths: number
): NextServiceResult {
  const lastDate =
    typeof lastServiceDate === "string"
      ? new Date(lastServiceDate + "T12:00:00")
      : lastServiceDate;

  const nextKm = lastServiceKm + intervalKm;
  const nextDate = addMonths(lastDate, intervalMonths);
  const now = new Date();
  const kmRemaining = nextKm - currentKm;
  const daysRemaining = differenceInDays(nextDate, now);

  return {
    nextKm,
    nextDate,
    kmRemaining,
    daysRemaining,
    isOverdueKm: kmRemaining <= 0,
    isOverdueDate: daysRemaining <= 0,
    isApproachingKm: kmRemaining > 0 && kmRemaining <= 500,
    isApproachingDate: daysRemaining > 0 && daysRemaining <= 30,
  };
}
