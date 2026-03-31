"use client";

import { useFormState } from "react-dom";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import { createVehicle, updateVehicle } from "@/app/(app)/actions/vehicle-actions";
import { toast } from "sonner";

type Make = { id: string; name: string };

type VehicleRow = {
  id: string;
  license_plate: string;
  make_id: string | null;
  model_id: string | null;
  engine_variant_id: string | null;
  custom_make: string | null;
  custom_model: string | null;
  year: number;
  color: string | null;
  nickname: string | null;
};

interface VehicleFormProps {
  makes: Make[];
  mode?: "create" | "edit";
  vehicle?: VehicleRow | null;
  onSuccess?: () => void;
}

const initialState: {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
} = { success: false };

export default function VehicleForm({
  makes,
  mode = "create",
  vehicle,
  onSuccess,
}: VehicleFormProps) {
  const boundUpdate =
    mode === "edit" && vehicle?.id
      ? updateVehicle.bind(null, vehicle.id)
      : null;
  const action = boundUpdate ?? createVehicle;

  const [state, formAction] = useFormState(action, initialState);
  const prevSuccess = useRef(false);

  const [makeId, setMakeId] = useState(vehicle?.make_id || "");
  const [modelId, setModelId] = useState(vehicle?.model_id || "");
  const [engineVariantId, setEngineVariantId] = useState(
    vehicle?.engine_variant_id || ""
  );
  const [models, setModels] = useState<{ id: string; name: string }[]>([]);
  const [variants, setVariants] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    prevSuccess.current = false;
  }, [vehicle?.id, mode]);

  useEffect(() => {
    if (!makeId) {
      setModels([]);
      setVariants([]);
      setModelId("");
      setEngineVariantId("");
      return;
    }
    const supabase = createClient();
    supabase
      .from("vehicle_models")
      .select("id, name")
      .eq("make_id", makeId)
      .order("name")
      .then(({ data }) => setModels(data || []));
  }, [makeId]);

  useEffect(() => {
    if (!modelId) {
      setVariants([]);
      setEngineVariantId("");
      return;
    }
    const supabase = createClient();
    supabase
      .from("vehicle_engine_variants")
      .select("id, name")
      .eq("model_id", modelId)
      .order("name")
      .then(({ data }) => setVariants(data || []));
  }, [modelId]);

  useEffect(() => {
    if (state?.error && typeof state.error === "string") {
      toast.error(state.error);
    }
    if (state?.fieldErrors) {
      const first = Object.values(state.fieldErrors).flat()[0];
      if (first) toast.error(first);
    }
    if (state && "success" in state && state.success && !prevSuccess.current) {
      prevSuccess.current = true;
      toast.success(mode === "edit" ? "Vehículo actualizado" : "Vehículo agregado");
      onSuccess?.();
    }
  }, [state, mode, onSuccess]);

  const makeOptions = makes.map((m) => ({ value: m.id, label: m.name }));
  const modelOptions = models.map((m) => ({ value: m.id, label: m.name }));
  const variantOptions = [
    { value: "", label: "Sin especificar" },
    ...variants.map((v) => ({ value: v.id, label: v.name })),
  ];

  return (
    <form action={formAction} className="space-y-4 pb-2">
      <input type="hidden" name="make_id" value={makeId} />
      <input type="hidden" name="model_id" value={modelId} />
      <input type="hidden" name="engine_variant_id" value={engineVariantId} />

      <Input
        label="Patente"
        name="license_plate"
        defaultValue={vehicle?.license_plate || ""}
        placeholder="AB 123 CD o ABC 123"
        required
        error={state?.fieldErrors?.license_plate?.[0]}
      />

      <Select
        label="Marca"
        value={makeId}
        onChange={(e) => {
          setMakeId(e.target.value);
          setModelId("");
          setEngineVariantId("");
        }}
        options={makeOptions}
        placeholder="Elegí marca"
      />

      <Select
        label="Modelo"
        value={modelId}
        onChange={(e) => {
          setModelId(e.target.value);
          setEngineVariantId("");
        }}
        options={modelOptions}
        placeholder={makeId ? "Elegí modelo" : "Primero la marca"}
        disabled={!makeId}
      />

      <Select
        label="Motor / versión"
        value={engineVariantId}
        onChange={(e) => setEngineVariantId(e.target.value)}
        options={variantOptions}
        placeholder={modelId ? "Opcional" : "Primero el modelo"}
        disabled={!modelId}
      />

      <Input
        label="Año"
        name="year"
        type="number"
        defaultValue={vehicle?.year || new Date().getFullYear()}
        required
        min={1900}
        max={new Date().getFullYear() + 1}
        error={state?.fieldErrors?.year?.[0]}
      />

      <Input
        label="Color (opcional)"
        name="color"
        defaultValue={vehicle?.color || ""}
      />

      <Input
        label="Apodo (opcional)"
        name="nickname"
        defaultValue={vehicle?.nickname || ""}
      />

      <Input
        label="Marca personalizada (si no está en la lista)"
        name="custom_make"
        defaultValue={vehicle?.custom_make || ""}
      />

      <Input
        label="Modelo personalizado"
        name="custom_model"
        defaultValue={vehicle?.custom_model || ""}
      />

      <Button type="submit" variant="primary" size="lg" fullWidth>
        {mode === "edit" ? "Guardar cambios" : "Agregar vehículo"}
      </Button>
    </form>
  );
}
