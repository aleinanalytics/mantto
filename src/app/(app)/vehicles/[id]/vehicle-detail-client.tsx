"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ArrowLeft,
  Share2,
  QrCode,
  FileDown,
  Wrench,
  ChevronDown,
  ChevronUp,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import FAB from "@/components/ui/fab";
import BottomSheet from "@/components/ui/bottom-sheet";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import GlassCard from "@/components/ui/glass-card";
import LogEntryForm from "@/components/maintenance/log-entry-form";
import LogEntryCard from "@/components/maintenance/log-entry-card";
import IntervalPicker from "@/components/maintenance/interval-picker";
import FuelEntryForm from "@/components/fuel/fuel-entry-form";
import FuelEntryCard from "@/components/fuel/fuel-entry-card";
import CostChart, { type CostYearRow } from "@/components/vehicles/cost-chart";
import QrCodeDisplay from "@/components/share/qr-code-display";
import { calculateNextService } from "@/lib/utils/intervals";
import { formatKm, formatDateShort } from "@/lib/utils/format";
import {
  toggleVehiclePublic,
  grantMechanicAccess,
} from "@/app/(app)/actions/vehicle-actions";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function VehicleDetailClient({
  vehicle,
  logs,
  fuelLogs,
  interval,
  lubricants,
  costByYear,
  appUrl,
}: {
  vehicle: any;
  logs: any[];
  fuelLogs: any[];
  interval: { interval_km: number; interval_months: number } | null;
  lubricants: any[];
  costByYear: CostYearRow[];
  appUrl: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [logOpen, setLogOpen] = useState(false);
  const [fuelOpen, setFuelOpen] = useState(false);
  const [intervalOpen, setIntervalOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [fuelExpanded, setFuelExpanded] = useState(false);

  const refresh = () => router.refresh();

  const title =
    vehicle.nickname ||
    `${vehicle.vehicle_makes?.name || vehicle.custom_make || ""} ${vehicle.vehicle_models?.name || vehicle.custom_model || ""}`.trim() ||
    "Vehículo";

  const shareUrl = `${appUrl}/share/${vehicle.share_token}`;

  const sortedByDate = [...logs].sort(
    (a, b) =>
      new Date(b.service_date).getTime() - new Date(a.service_date).getTime()
  );
  const lastService = sortedByDate[0];

  const kmFromLogs = logs.map((l) => l.odometer_km as number);
  const kmFromFuel = fuelLogs.map((f) => f.odometer_km as number);
  const currentKm = Math.max(0, ...kmFromLogs, ...kmFromFuel);

  let nextBlock: React.ReactNode = null;
  if (interval && lastService) {
    const ns = calculateNextService(
      lastService.odometer_km,
      lastService.service_date,
      currentKm || lastService.odometer_km,
      interval.interval_km,
      interval.interval_months
    );
    const barPct = Math.min(
      100,
      Math.max(
        0,
        ((currentKm || lastService.odometer_km) - lastService.odometer_km) /
          interval.interval_km *
          100
      )
    );

    nextBlock = (
      <GlassCard className="mb-4">
        <p className="text-sm font-medium text-mantto-text-primary">Próximo service</p>
        <p className="text-xs text-mantto-text-secondary mt-1">
          Objetivo: {formatKm(ns.nextKm)} o antes del {formatDateShort(ns.nextDate)}
        </p>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mantto-surface-2">
          <div
            className="h-full rounded-full bg-mantto-accent transition-all"
            style={{ width: `${barPct}%` }}
          />
        </div>
        <p className="text-xs mt-2 text-mantto-text-tertiary">
          {ns.isOverdueKm || ns.isOverdueDate ? (
            <span className="text-mantto-error font-medium">¡Vencido!</span>
          ) : ns.kmRemaining <= 500 ? (
            <span className="text-mantto-warning">
              Faltan ~{Math.round(ns.kmRemaining)} km
            </span>
          ) : (
            <span>
              ~{Math.round(ns.kmRemaining)} km restantes •{" "}
              {ns.daysRemaining > 0 ? `${ns.daysRemaining} días` : "por tiempo"}
            </span>
          )}
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="px-4 pt-14 pb-28">
      <Link
        href="/vehicles"
        className="inline-flex items-center gap-1 text-sm text-mantto-accent mb-4"
      >
        <ArrowLeft size={16} />
        Mis autos
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-mantto-text-primary">{title}</h1>
          <p className="text-sm text-mantto-text-secondary mt-1">
            {vehicle.year} • {vehicle.license_plate}
          </p>
          {vehicle.vehicle_engine_variants?.name && (
            <p className="text-xs text-mantto-text-tertiary mt-1">
              {vehicle.vehicle_engine_variants.name}
              {vehicle.vehicle_engine_variants.fuel_type
                ? ` • ${vehicle.vehicle_engine_variants.fuel_type}`
                : ""}
            </p>
          )}
        </div>
        {vehicle.verified_badge && <Badge variant="verified">Verificado</Badge>}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={pending}
          onClick={() => {
            startTransition(async () => {
              const r = await toggleVehiclePublic(vehicle.id);
              if (r?.error) toast.error(r.error);
              else {
                toast.success(
                  r.isPublic ? "Historial público activado" : "Historial privado"
                );
                if (r.shareUrl) {
                  try {
                    await navigator.clipboard.writeText(r.shareUrl);
                    toast.message("Enlace copiado al portapapeles");
                  } catch {
                    /* ignore */
                  }
                }
                refresh();
              }
            });
          }}
        >
          <Share2 size={14} className="mr-1 inline" />
          {vehicle.is_public ? "Público: on" : "Hacer público"}
        </Button>

        {vehicle.is_public && (
          <Button type="button" variant="secondary" size="sm" onClick={() => setQrOpen(true)}>
            <QrCode size={14} className="mr-1 inline" />
            QR
          </Button>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            startTransition(async () => {
              const r = await grantMechanicAccess(vehicle.id, 24);
              if (r?.error) toast.error(r.error);
              else if (r.success && r.accessUrl) {
                try {
                  await navigator.clipboard.writeText(r.accessUrl);
                  toast.success("Enlace para mecánico copiado (24 h)");
                } catch {
                  toast.message(r.accessUrl);
                }
              }
            });
          }}
        >
          <Wrench size={14} className="mr-1 inline" />
          Mecánico
        </Button>

        <a
          href={`/api/export-pdf?vehicleId=${vehicle.id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center rounded-[12px] border border-mantto-border bg-mantto-glass px-3 py-1.5 text-sm font-medium text-mantto-text-primary"
        >
          <FileDown size={14} className="mr-1" />
          PDF
        </a>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
              toast.success("Enlace copiado");
            } catch {
              toast.error("No se pudo copiar");
            }
          }}
        >
          <Copy size={14} className="mr-1 inline" />
          Copiar link
        </Button>
      </div>

      {nextBlock}

      <h2 className="text-lg font-semibold text-mantto-text-primary mb-3">
        Mantenimiento
      </h2>
      <div className="space-y-3 mb-8">
        {logs.length === 0 ? (
          <p className="text-sm text-mantto-text-tertiary py-4 text-center">
            Sin registros todavía. Usá el botón + para agregar el primer service.
          </p>
        ) : (
          logs.map((log) => (
            <LogEntryCard
              key={log.id}
              log={log}
              vehicleId={vehicle.id}
              lubricants={lubricants}
              onChanged={refresh}
            />
          ))
        )}
      </div>

      <button
        type="button"
        onClick={() => setFuelExpanded((e) => !e)}
        className="mb-3 flex w-full items-center justify-between text-lg font-semibold text-mantto-text-primary"
      >
        Combustible
        {fuelExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      {fuelExpanded && (
        <div className="space-y-3 mb-8">
          <Button type="button" variant="secondary" size="sm" onClick={() => setFuelOpen(true)}>
            + Carga de combustible
          </Button>
          {fuelLogs.length === 0 ? (
            <p className="text-xs text-mantto-text-tertiary">Sin cargas registradas.</p>
          ) : (
            fuelLogs.map((f) => (
              <FuelEntryCard key={f.id} log={f} vehicleId={vehicle.id} onChanged={refresh} />
            ))
          )}
        </div>
      )}

      <h2 className="text-lg font-semibold text-mantto-text-primary mb-3">Costos por año</h2>
      <GlassCard className="mb-8">
        <CostChart data={costByYear} />
      </GlassCard>

      <FAB onClick={() => setLogOpen(true)} />

      <BottomSheet open={logOpen} onOpenChange={setLogOpen} title="Registrar service">
        <LogEntryForm
          vehicleId={vehicle.id}
          lubricants={lubricants}
          onSuccess={(r) => {
            setLogOpen(false);
            if (r.isFirstLog) setIntervalOpen(true);
            refresh();
          }}
        />
      </BottomSheet>

      <BottomSheet open={intervalOpen} onOpenChange={setIntervalOpen} title="Intervalo de service">
        <IntervalPicker
          vehicleId={vehicle.id}
          onDone={() => {
            setIntervalOpen(false);
            refresh();
          }}
        />
      </BottomSheet>

      <BottomSheet open={fuelOpen} onOpenChange={setFuelOpen} title="Combustible">
        <FuelEntryForm
          vehicleId={vehicle.id}
          onSuccess={() => {
            setFuelOpen(false);
            refresh();
          }}
        />
      </BottomSheet>

      <BottomSheet open={qrOpen} onOpenChange={setQrOpen} title="Código QR">
        {vehicle.is_public && (
          <QrCodeDisplay url={shareUrl} />
        )}
      </BottomSheet>
    </div>
  );
}
