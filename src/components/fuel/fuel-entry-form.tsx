"use client";

import { useFormState } from "react-dom";
import { useEffect, useRef } from "react";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import { createFuelLog } from "@/app/(app)/actions/fuel-actions";
import { FUEL_TYPE_OPTIONS } from "@/lib/utils/constants";
import { toast } from "sonner";

const initial: {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
} = { success: false };

export default function FuelEntryForm({
  vehicleId,
  onSuccess,
}: {
  vehicleId: string;
  onSuccess?: () => void;
}) {
  const [state, formAction] = useFormState(createFuelLog, initial);
  const done = useRef(false);

  useEffect(() => {
    done.current = false;
  }, [vehicleId]);

  useEffect(() => {
    if (state?.error && typeof state.error === "string") toast.error(state.error);
    if (state?.fieldErrors) {
      const f = Object.values(state.fieldErrors).flat()[0];
      if (f) toast.error(f);
    }
    if (state?.success && !done.current) {
      done.current = true;
      toast.success("Carga de combustible guardada");
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4 pb-2">
      <input type="hidden" name="vehicle_id" value={vehicleId} />
      <input type="hidden" name="full_tank" value="true" />

      <Input
        label="Fecha"
        name="log_date"
        type="date"
        required
        defaultValue={new Date().toISOString().slice(0, 10)}
      />
      <Input label="Odómetro (km)" name="odometer_km" type="number" required min={0} />
      <Input label="Litros" name="liters" type="number" step="0.01" required min={0.1} />
      <Input label="Precio por litro ARS (opcional)" name="price_per_liter_ars" type="number" step="0.01" min={0} />
      <Input label="Total ARS (opcional)" name="total_cost_ars" type="number" step="0.01" min={0} />
      <Select
        label="Combustible"
        name="fuel_type"
        defaultValue="nafta_super"
        options={FUEL_TYPE_OPTIONS}
      />
      <div>
        <label className="mb-1.5 block text-sm text-mantto-text-secondary">Notas</label>
        <textarea name="notes" rows={2} className="glass-input min-h-[72px] resize-none" />
      </div>
      <Button type="submit" fullWidth>
        Guardar
      </Button>
    </form>
  );
}
