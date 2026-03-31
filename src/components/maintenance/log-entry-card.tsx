"use client";

import { useState, useTransition } from "react";
import GlassCard from "@/components/ui/glass-card";
import LockIndicator from "@/components/ui/lock-indicator";
import Button from "@/components/ui/button";
import BottomSheet from "@/components/ui/bottom-sheet";
import LogEntryForm from "@/components/maintenance/log-entry-form";
import { SERVICE_TYPE_LABELS } from "@/lib/utils/constants";
import { formatDateShort, formatKm, formatCurrencyARS } from "@/lib/utils/format";
import { deleteMaintenanceLog } from "@/app/(app)/actions/maintenance-actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";

type LubRow = {
  lubricant_id?: string;
  quantity_liters: number | null;
  lubricant_catalog: {
    brand: string;
    product_name: string;
    viscosity_grade: string | null;
  } | null;
};

export type MaintenanceLogCardData = {
  id: string;
  service_date: string;
  odometer_km: number;
  service_type: string;
  service_type_other: string | null;
  notes: string | null;
  cost_ars: number | null;
  mechanic_name: string | null;
  is_locked: boolean;
  lock_at: string;
  maintenance_lubricants?: LubRow[] | null;
};

export default function LogEntryCard({
  log,
  vehicleId,
  lubricants,
  onChanged,
}: {
  log: MaintenanceLogCardData;
  vehicleId: string;
  lubricants: {
    id: string;
    brand: string;
    product_name: string;
    viscosity_grade: string | null;
  }[];
  onChanged?: () => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  const locked =
    log.is_locked || new Date(log.lock_at) <= new Date();

  const label =
    SERVICE_TYPE_LABELS[log.service_type as keyof typeof SERVICE_TYPE_LABELS] ||
    log.service_type_other ||
    log.service_type;

  const maintenance_lubricants_for_form = (log.maintenance_lubricants || [])
    .filter((r) => r.lubricant_id)
    .map((r) => ({
      lubricant_id: r.lubricant_id as string,
      quantity_liters: r.quantity_liters,
    }));

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteMaintenanceLog(log.id);
      if (res?.error) toast.error(res.error);
      else {
        toast.success("Eliminado");
        setConfirmDelete(false);
        onChanged?.();
      }
    });
  };

  return (
    <>
      <GlassCard
        padding="md"
        className={cn(locked && "border-mantto-error/25")}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-mantto-text-primary">{label}</p>
            <p className="text-xs text-mantto-text-secondary mt-0.5">
              {formatDateShort(log.service_date)} • {formatKm(log.odometer_km)}
            </p>
          </div>
          <LockIndicator isLocked={locked} lockAt={log.lock_at} />
        </div>

        {log.maintenance_lubricants && log.maintenance_lubricants.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-xs text-mantto-text-tertiary">
            {log.maintenance_lubricants.map((row, i) => (
              <li key={i}>
                {row.lubricant_catalog?.brand} {row.lubricant_catalog?.product_name}
                {row.quantity_liters != null && ` — ${row.quantity_liters} L`}
              </li>
            ))}
          </ul>
        )}

        {log.cost_ars != null && (
          <p className="mt-2 text-sm font-medium text-mantto-text-primary">
            {formatCurrencyARS(Number(log.cost_ars))}
          </p>
        )}

        {log.notes && (
          <p className="mt-2 text-xs text-mantto-text-secondary line-clamp-3">{log.notes}</p>
        )}

        {!locked && (
          <div className="mt-3 flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
              Editar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setConfirmDelete(true)}
            >
              Eliminar
            </Button>
          </div>
        )}
      </GlassCard>

      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="glass-card max-w-sm p-6 w-full">
            <p className="font-semibold text-mantto-text-primary">¿Eliminar entrada?</p>
            <p className="text-sm text-mantto-text-secondary mt-2">
              Solo podés borrar dentro de los 15 minutos de creado el registro.
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" fullWidth onClick={() => setConfirmDelete(false)}>
                Cancelar
              </Button>
              <Button variant="destructive" fullWidth loading={pending} onClick={handleDelete}>
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}

      <BottomSheet open={editOpen} onOpenChange={setEditOpen} title="Editar service">
        <LogEntryForm
          vehicleId={vehicleId}
          lubricants={lubricants}
          mode="edit"
          log={{
            ...log,
            maintenance_lubricants: maintenance_lubricants_for_form,
          }}
          onSuccess={() => {
            setEditOpen(false);
            onChanged?.();
          }}
        />
      </BottomSheet>
    </>
  );
}
