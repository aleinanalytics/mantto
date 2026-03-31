"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import FAB from "@/components/ui/fab";
import BottomSheet from "@/components/ui/bottom-sheet";
import VehicleForm from "@/components/vehicles/vehicle-form";
import Badge from "@/components/ui/badge";
import { formatKm } from "@/lib/utils/format";
import { createClient } from "@/lib/supabase/client";

type Make = { id: string; name: string };

function VehiclesInner({
  vehicles: initialVehicles,
  makes,
}: {
  // Supabase client infiere relaciones anidadas de forma inconsistente en TS
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vehicles: any[];
  makes: Make[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [vehicles, setVehicles] = useState<any[]>(initialVehicles);

  useEffect(() => {
    if (searchParams.get("add") === "1") {
      setOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    setVehicles(initialVehicles);
  }, [initialVehicles]);

  const [kmMap, setKmMap] = useState<Record<string, number>>({});

  const refreshLatestKm = useCallback(async () => {
    const supabase = createClient();
    const ids = vehicles.map((v) => v.id);
    if (ids.length === 0) return;
    const { data } = await supabase
      .from("maintenance_logs")
      .select("vehicle_id, odometer_km")
      .in("vehicle_id", ids)
      .order("odometer_km", { ascending: false });
    const maxByVehicle: Record<string, number> = {};
    for (const row of data || []) {
      const vid = row.vehicle_id as string;
      const km = row.odometer_km as number;
      if (maxByVehicle[vid] == null || km > maxByVehicle[vid]) {
        maxByVehicle[vid] = km;
      }
    }
    setKmMap(maxByVehicle);
  }, [vehicles]);

  useEffect(() => {
    void refreshLatestKm();
  }, [refreshLatestKm]);

  return (
    <>
      <div className="px-4 pt-14 pb-6">
        <h1 className="text-2xl font-bold text-mantto-text-primary mb-6">
          Mis autos
        </h1>

        {vehicles.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <p className="text-4xl mb-3">🚗</p>
            <p className="text-mantto-text-secondary text-sm mb-4">
              Agregá tu primer vehículo para registrar mantenimiento.
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="text-mantto-accent text-sm font-medium"
            >
              Agregar vehículo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {vehicles.map((v) => {
              const make =
                Array.isArray(v.vehicle_makes) ? v.vehicle_makes[0]?.name : v.vehicle_makes?.name;
              const model =
                Array.isArray(v.vehicle_models) ? v.vehicle_models[0]?.name : v.vehicle_models?.name;
              return (
              <Link key={v.id} href={`/vehicles/${v.id}`}>
                <div className="glass-card-hover p-4 flex gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-mantto-surface-2 text-2xl">
                    {v.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.photo_url}
                        alt=""
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      "🚙"
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-mantto-text-primary truncate">
                        {v.nickname ||
                          `${make || ""} ${model || ""}`.trim() ||
                          "Vehículo"}
                      </p>
                      {v.verified_badge && (
                        <Badge variant="verified">Verificado</Badge>
                      )}
                    </div>
                    <p className="text-sm text-mantto-text-secondary mt-0.5">
                      {v.year} • {v.license_plate}
                    </p>
                    {kmMap[v.id] != null && (
                      <p className="text-xs text-mantto-text-tertiary mt-1">
                        Último registro: {formatKm(kmMap[v.id])}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
            })}
          </div>
        )}
      </div>

      <FAB onClick={() => setOpen(true)} />

      <BottomSheet open={open} onOpenChange={setOpen} title="Nuevo vehículo">
        <VehicleForm
          makes={makes}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </BottomSheet>
    </>
  );
}

export default function VehiclesClientPage({
  vehicles,
  makes,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vehicles: any[];
  makes: Make[];
}) {
  return (
    <Suspense fallback={<div className="px-4 pt-14 text-mantto-text-secondary">Cargando…</div>}>
      <VehiclesInner vehicles={vehicles} makes={makes} />
    </Suspense>
  );
}
