-- ==========================================
-- MANTTO — Políticas RLS
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_makes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_engine_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_lubricants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lubricant_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_intervals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fuel_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.odometer_tamper_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Usuarios ven su propio perfil"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Usuarios actualizan su propio perfil"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- DATOS DE REFERENCIA: cualquier autenticado puede leer
CREATE POLICY "Autenticados leen marcas"
  ON public.vehicle_makes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Autenticados leen modelos"
  ON public.vehicle_models FOR SELECT TO authenticated USING (true);
CREATE POLICY "Autenticados leen variantes de motor"
  ON public.vehicle_engine_variants FOR SELECT TO authenticated USING (true);
CREATE POLICY "Autenticados leen lubricantes"
  ON public.lubricant_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anon lee lubricantes (para páginas públicas)"
  ON public.lubricant_catalog FOR SELECT TO anon USING (true);
-- También se necesita leer marcas/modelos en páginas públicas
CREATE POLICY "Anon lee marcas"
  ON public.vehicle_makes FOR SELECT TO anon USING (true);
CREATE POLICY "Anon lee modelos"
  ON public.vehicle_models FOR SELECT TO anon USING (true);
CREATE POLICY "Anon lee variantes"
  ON public.vehicle_engine_variants FOR SELECT TO anon USING (true);

-- VEHÍCULOS
CREATE POLICY "Usuarios CRUD sus propios vehículos"
  ON public.vehicles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anon lee vehículos públicos"
  ON public.vehicles FOR SELECT TO anon
  USING (is_public = TRUE);

-- REGISTROS DE MANTENIMIENTO
CREATE POLICY "Usuarios leen sus registros"
  ON public.maintenance_logs FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Usuarios insertan sus registros"
  ON public.maintenance_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuarios actualizan registros no bloqueados"
  ON public.maintenance_logs FOR UPDATE
  USING (auth.uid() = user_id AND is_locked = FALSE);
CREATE POLICY "Usuarios eliminan registros no bloqueados"
  ON public.maintenance_logs FOR DELETE
  USING (auth.uid() = user_id AND is_locked = FALSE);
CREATE POLICY "Anon lee registros de vehículos públicos"
  ON public.maintenance_logs FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.vehicles
      WHERE vehicles.id = maintenance_logs.vehicle_id
      AND vehicles.is_public = TRUE
    )
  );

-- LUBRICANTES DE MANTENIMIENTO
CREATE POLICY "Usuarios gestionan lubricantes de sus registros"
  ON public.maintenance_lubricants FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.maintenance_logs
      WHERE maintenance_logs.id = maintenance_lubricants.maintenance_log_id
      AND maintenance_logs.user_id = auth.uid()
    )
  );
CREATE POLICY "Anon lee lubricantes de registros públicos"
  ON public.maintenance_lubricants FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.maintenance_logs ml
      JOIN public.vehicles v ON v.id = ml.vehicle_id
      WHERE ml.id = maintenance_lubricants.maintenance_log_id
      AND v.is_public = TRUE
    )
  );

-- INTERVALOS DE SERVICE
CREATE POLICY "Usuarios gestionan intervalos de sus vehículos"
  ON public.service_intervals FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.vehicles
      WHERE vehicles.id = service_intervals.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- REGISTROS DE COMBUSTIBLE
CREATE POLICY "Usuarios CRUD sus registros de combustible"
  ON public.fuel_logs FOR ALL
  USING (auth.uid() = user_id);

-- INTENTOS DE MANIPULACIÓN
CREATE POLICY "Sistema inserta intentos de manipulación"
  ON public.odometer_tamper_attempts FOR INSERT
  TO authenticated WITH CHECK (true);

-- ACCESOS TEMPORALES
CREATE POLICY "Usuarios gestionan sus accesos"
  ON public.access_grants FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.vehicles
      WHERE vehicles.id = access_grants.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );
CREATE POLICY "Anon lee accesos por token"
  ON public.access_grants FOR SELECT TO anon
  USING (expires_at > NOW());

-- NOTIFICACIONES
CREATE POLICY "Usuarios leen sus notificaciones"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Usuarios actualizan sus notificaciones"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Sistema inserta notificaciones"
  ON public.notifications FOR INSERT
  TO authenticated WITH CHECK (true);
