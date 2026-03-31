"use client";

import { useFormState } from "react-dom";
import Button from "@/components/ui/button";
import { setServiceIntervalFromForm } from "@/app/(app)/actions/vehicle-actions";
import { toast } from "sonner";
import { useEffect, useRef } from "react";

const initial: { error?: string; success?: boolean } = { success: false };

export default function IntervalPicker({
  vehicleId,
  onDone,
}: {
  vehicleId: string;
  onDone: () => void;
}) {
  const action = setServiceIntervalFromForm.bind(null, vehicleId);
  const [state, formAction] = useFormState(action, initial);
  const doneRef = useRef(false);

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state && "success" in state && state.success && !doneRef.current) {
      doneRef.current = true;
      toast.success("Intervalo guardado");
      onDone();
    }
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-mantto-text-secondary">
        ¿Cada cuántos kilómetros hacés el service habitual? (o 1 año, lo que ocurra
        primero)
      </p>
      <div className="space-y-2">
        {([5000, 7500, 10000] as const).map((km) => (
          <label
            key={km}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-mantto-border bg-mantto-glass px-4 py-3"
          >
            <input
              type="radio"
              name="interval_km"
              value={km}
              required
              className="h-4 w-4 accent-mantto-accent"
            />
            <span className="text-mantto-text-primary font-medium">
              {km.toLocaleString("es-AR")} km
            </span>
          </label>
        ))}
      </div>
      <Button type="submit" fullWidth>
        Confirmar
      </Button>
    </form>
  );
}
