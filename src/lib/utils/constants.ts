export const SERVICE_TYPE_LABELS: Record<string, string> = {
  oil_change: "Cambio de aceite",
  oil_filter: "Filtro de aceite",
  air_filter: "Filtro de aire",
  cabin_filter: "Filtro de habitáculo",
  fuel_filter: "Filtro de combustible",
  spark_plugs: "Bujías",
  brake_pads: "Pastillas de freno",
  brake_discs: "Discos de freno",
  brake_fluid_change: "Cambio de líquido de frenos",
  coolant_change: "Cambio de refrigerante",
  transmission_fluid: "Aceite de caja",
  timing_belt: "Correa de distribución",
  serpentine_belt: "Correa serpentina",
  battery: "Batería",
  tires: "Neumáticos",
  alignment: "Alineación",
  balancing: "Balanceo",
  suspension: "Suspensión",
  general_inspection: "Revisión general",
  other: "Otro",
};

export const SERVICE_TYPE_OPTIONS = Object.entries(SERVICE_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

export const FUEL_TYPE_LABELS: Record<string, string> = {
  nafta_super: "Nafta súper",
  nafta_premium: "Nafta premium",
  diesel: "Diésel",
  gnc: "GNC",
};

export const FUEL_TYPE_OPTIONS = Object.entries(FUEL_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

export const LUBRICANT_TYPE_LABELS: Record<string, string> = {
  engine_oil: "Aceite de motor",
  gear_oil: "Aceite de caja",
  atf: "Aceite de transmisión automática",
  coolant: "Refrigerante",
  brake_fluid: "Líquido de frenos",
  power_steering: "Dirección hidráulica",
  grease: "Grasa",
};
