import { createClient } from "@/lib/supabase/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { NextRequest, NextResponse } from "next/server";
import { MaintenanceReport } from "@/components/pdf/maintenance-report";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const vehicleId = request.nextUrl.searchParams.get("vehicleId");
  if (!vehicleId) {
    return NextResponse.json({ error: "Falta vehicleId" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select(
      `
      id, license_plate, year, nickname, verified_badge,
      vehicle_makes(name),
      vehicle_models(name),
      maintenance_logs(
        id, service_date, odometer_km, service_type, service_type_other,
        notes, cost_ars, mechanic_name, is_locked,
        maintenance_lubricants(
          quantity_liters,
          lubricant_catalog(brand, product_name, viscosity_grade)
        )
      )
    `
    )
    .eq("id", vehicleId)
    .eq("user_id", user.id)
    .single();

  if (error || !vehicle) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const buffer = await renderToBuffer(
    <MaintenanceReport vehicle={vehicle} />
  );

  const plate = (vehicle.license_plate || "vehiculo").replace(/\s+/g, "-");

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="mantto-${plate}-historial.pdf"`,
    },
  });
}
