"use client";

import { useFormState } from "react-dom";
import { useEffect, useRef, useState } from "react";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import {
  createMaintenanceLog,
  updateMaintenanceLog,
} from "@/app/(app)/actions/maintenance-actions";
import { SERVICE_TYPE_OPTIONS } from "@/lib/utils/constants";
import { toast } from "sonner";

type Lubricant = {
  id: string;
  brand: string;
  product_name: string;
  viscosity_grade: string | null;
};

type LogRow = {
  id: string;
  service_date: string;
  odometer_km: number;
  service_type: string;
  service_type_other: string | null;
  notes: string | null;
  cost_ars: number | null;
  mechanic_name: string | null;
  maintenance_lubricants?: {
    lubricant_id: string;
    quantity_liters: number | null;
  }[];
};

const initial: {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
  isFirstLog?: boolean;
  logId?: string;
} = { success: false, isFirstLog: false };

export default function LogEntryForm({
  vehicleId,
  lubricants,
  mode = "create",
  log,
  onSuccess,
}: {
  vehicleId: string;
  lubricants: Lubricant[];
  mode?: "create" | "edit";
  log?: LogRow;
  onSuccess?: (result: { isFirstLog?: boolean }) => void;
}) {
  const action =
    mode === "edit" && log?.id
      ? updateMaintenanceLog.bind(null, log.id)
      : createMaintenanceLog;

  /* useFormState + server actions: unión de retornos de Zod no coincide con el genérico de React */
  const [state, formAction] = useFormState(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    action as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initial as any
  );
  const prevSuccess = useRef(false);

  const initialLub: Record<string, number> = {};
  if (log?.maintenance_lubricants) {
    for (const ml of log.maintenance_lubricants) {
      if (ml.lubricant_id) {
        initialLub[ml.lubricant_id] = ml.quantity_liters ?? 4;
      }
    }
  }
  const [lubQty, setLubQty] = useState<Record<string, number>>(initialLub);

  useEffect(() => {
    prevSuccess.current = false;
  }, [log?.id, mode]);

  useEffect(() => {
    const s = state as {
      error?: string;
      fieldErrors?: Record<string, string[]>;
      success?: boolean;
      isFirstLog?: boolean;
    };
    if (s.error && typeof s.error === "string") toast.error(s.error);
    if (s.fieldErrors) {
      const f = Object.values(s.fieldErrors).flat()[0];
      if (typeof f === "string") toast.error(f);
    }
    if (s.success && !prevSuccess.current) {
      prevSuccess.current = true;
      toast.success(mode === "edit" ? "Registro actualizado" : "Service registrado");
      const isFirst = mode === "create" && Boolean(s.isFirstLog);
      onSuccess?.({ isFirstLog: isFirst });
    }
  }, [state, mode, onSuccess]);

  const toggleLub = (id: string, checked: boolean) => {
    setLubQty((prev) => {
      const next = { ...prev };
      if (checked) next[id] = prev[id] ?? 4;
      else delete next[id];
      return next;
    });
  };

  return (
    <form action={formAction} className="space-y-4 pb-2">
      <input type="hidden" name="vehicle_id" value={vehicleId} />

      <Input
        label="Fecha"
        name="service_date"
        type="date"
        required
        defaultValue={log?.service_date?.slice(0, 10) || new Date().toISOString().slice(0, 10)}
        error={(state as { fieldErrors?: Record<string, string[]> }).fieldErrors?.service_date?.[0]}
      />

      <Input
        label="Odómetro (km)"
        name="odometer_km"
        type="number"
        required
        min={0}
        defaultValue={log?.odometer_km ?? ""}
        error={(state as { fieldErrors?: Record<string, string[]> }).fieldErrors?.odometer_km?.[0]}
      />

      <Select
        label="Tipo de service"
        name="service_type"
        defaultValue={log?.service_type || "oil_change"}
        options={SERVICE_TYPE_OPTIONS}
        required
        error={(state as { fieldErrors?: Record<string, string[]> }).fieldErrors?.service_type?.[0]}
      />

      <Input
        label="Otro (si elegiste &quot;Otro&quot;)"
        name="service_type_other"
        defaultValue={log?.service_type_other || ""}
      />

      <Input
        label="Costo ARS (opcional)"
        name="cost_ars"
        type="number"
        step="0.01"
        min={0}
        defaultValue={log?.cost_ars ?? ""}
      />

      <Input
        label="Taller / mecánico (opcional)"
        name="mechanic_name"
        defaultValue={log?.mechanic_name || ""}
      />

      <div>
        <p className="mb-2 text-sm text-mantto-text-secondary">Lubricantes usados</p>
        <div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border border-mantto-border p-2">
          {lubricants.map((l) => (
            <label
              key={l.id}
              className="flex items-center gap-2 rounded-lg bg-mantto-surface-2/80 px-2 py-1.5 text-sm"
            >
              <input
                type="checkbox"
                checked={lubQty[l.id] != null}
                onChange={(e) => toggleLub(l.id, e.target.checked)}
                className="accent-mantto-accent"
              />
              <span className="flex-1 text-mantto-text-primary truncate">
                {l.brand} {l.product_name}
              </span>
              {lubQty[l.id] != null && (
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  className="w-16 rounded-lg border border-mantto-border bg-mantto-bg px-2 py-1 text-xs"
                  value={lubQty[l.id]}
                  onChange={(e) =>
                    setLubQty((p) => ({
                      ...p,
                      [l.id]: Number(e.target.value) || 0,
                    }))
                  }
                />
              )}
            </label>
          ))}
        </div>
      </div>

      {Object.entries(lubQty).map(([id, qty]) => (
        <div key={id}>
          <input type="hidden" name="lubricant_ids" value={id} />
          <input type="hidden" name="lubricant_quantities" value={qty} />
        </div>
      ))}

      <div>
        <label className="mb-1.5 block text-sm text-mantto-text-secondary">Notas</label>
        <textarea
          name="notes"
          rows={3}
          defaultValue={log?.notes || ""}
          className="glass-input min-h-[88px] resize-none"
        />
      </div>

      <Button type="submit" fullWidth size="lg">
        {mode === "edit" ? "Guardar" : "Registrar"}
      </Button>
    </form>
  );
}
