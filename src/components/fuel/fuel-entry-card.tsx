"use client";

import { useTransition } from "react";
import GlassCard from "@/components/ui/glass-card";
import Button from "@/components/ui/button";
import { formatDateShort, formatKm } from "@/lib/utils/format";
import { FUEL_TYPE_LABELS } from "@/lib/utils/constants";
import { deleteFuelLog } from "@/app/(app)/actions/fuel-actions";
import { toast } from "sonner";

export default function FuelEntryCard({
  log,
  vehicleId,
  onChanged,
}: {
  log: {
    id: string;
    log_date: string;
    odometer_km: number;
    liters: number;
    price_per_liter_ars: number | null;
    total_cost_ars: number | null;
    fuel_type: string;
    notes: string | null;
  };
  vehicleId: string;
  onChanged?: () => void;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <GlassCard className="flex items-start justify-between gap-2">
      <div>
        <p className="text-sm font-medium text-mantto-text-primary">
          {Number(log.liters).toLocaleString("es-AR")} L •{" "}
          {FUEL_TYPE_LABELS[log.fuel_type as keyof typeof FUEL_TYPE_LABELS] || log.fuel_type}
        </p>
        <p className="text-xs text-mantto-text-secondary mt-0.5">
          {formatDateShort(log.log_date)} • {formatKm(log.odometer_km)}
        </p>
        {log.total_cost_ars != null && (
          <p className="text-xs text-mantto-text-tertiary mt-1">
            ARS {Number(log.total_cost_ars).toLocaleString("es-AR")}
          </p>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        loading={pending}
        onClick={() => {
          startTransition(async () => {
            const res = await deleteFuelLog(log.id, vehicleId);
            if (res?.error) toast.error(res.error);
            else {
              toast.success("Eliminado");
              onChanged?.();
            }
          });
        }}
      >
        Borrar
      </Button>
    </GlassCard>
  );
}
