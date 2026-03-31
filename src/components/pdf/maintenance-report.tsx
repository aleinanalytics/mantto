import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { SERVICE_TYPE_LABELS } from "@/lib/utils/constants";

/* eslint-disable @typescript-eslint/no-explicit-any */

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 9,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingBottom: 8,
  },
  brand: { fontSize: 11, color: "#0A84FF", marginBottom: 4 },
  title: { fontSize: 16, fontWeight: "bold" },
  meta: { fontSize: 9, color: "#666", marginTop: 4 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingVertical: 6,
    marginTop: 12,
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
    paddingVertical: 5,
  },
  c1: { width: "14%" },
  c2: { width: "12%" },
  c3: { width: "22%" },
  c4: { width: "22%" },
  c5: { width: "15%" },
  c6: { width: "15%" },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 36,
    right: 36,
    fontSize: 8,
    color: "#888",
    textAlign: "center",
  },
});

function labelFor(type: string, other: string | null) {
  return (
    SERVICE_TYPE_LABELS[type as keyof typeof SERVICE_TYPE_LABELS] ||
    other ||
    type
  );
}

export function MaintenanceReport({ vehicle }: { vehicle: any }) {
  const logs = [...(vehicle.maintenance_logs || [])].sort(
    (a: any, b: any) =>
      new Date(a.service_date).getTime() - new Date(b.service_date).getTime()
  );

  const title =
    vehicle.nickname ||
    `${vehicle.vehicle_makes?.name || ""} ${vehicle.vehicle_models?.name || ""}`.trim();

  let totalCost = 0;
  for (const l of logs) {
    if (l.cost_ars != null) totalCost += Number(l.cost_ars);
  }

  const exported = new Date().toLocaleDateString("es-AR");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Mantto</Text>
          <Text style={styles.title}>Historial de mantenimiento</Text>
          <Text style={styles.meta}>
            {title} • {vehicle.year} • Patente {vehicle.license_plate}
            {vehicle.verified_badge ? " • Verificado" : ""}
          </Text>
          <Text style={styles.meta}>Exportado: {exported}</Text>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.c1}>Fecha</Text>
          <Text style={styles.c2}>Km</Text>
          <Text style={styles.c3}>Servicio</Text>
          <Text style={styles.c4}>Lubricantes</Text>
          <Text style={styles.c5}>Costo ARS</Text>
          <Text style={styles.c6}>Estado</Text>
        </View>

        {logs.map((log: any) => {
          const lubs = (log.maintenance_lubricants || [])
            .map(
              (m: any) =>
                `${m.lubricant_catalog?.brand || ""} ${m.lubricant_catalog?.product_name || ""}`.trim()
            )
            .filter(Boolean)
            .join("; ");
          return (
            <View key={log.id} style={styles.row} wrap={false}>
              <Text style={styles.c1}>{log.service_date}</Text>
              <Text style={styles.c2}>{log.odometer_km}</Text>
              <Text style={styles.c3}>
                {labelFor(log.service_type, log.service_type_other)}
              </Text>
              <Text style={styles.c4}>{lubs || "—"}</Text>
              <Text style={styles.c5}>
                {log.cost_ars != null ? String(log.cost_ars) : "—"}
              </Text>
              <Text style={styles.c6}>{log.is_locked ? "Bloqueado" : "Editable"}</Text>
            </View>
          );
        })}

        <View style={{ marginTop: 16 }}>
          <Text style={{ fontSize: 10, fontWeight: "bold" }}>
            Costo total registrado: ARS {totalCost.toLocaleString("es-AR")}
          </Text>
        </View>

        <Text style={styles.footer} fixed>
          Generado por Mantto — mantto.xyz
        </Text>
      </Page>
    </Document>
  );
}
