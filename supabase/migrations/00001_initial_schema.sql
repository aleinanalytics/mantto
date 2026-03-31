-- ==========================================
-- MANTTO — Schema inicial
-- ==========================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- PROFILES
-- ==========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- DATOS DE REFERENCIA DE VEHÍCULOS (seeded)
-- ==========================================
CREATE TABLE public.vehicle_makes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.vehicle_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  make_id UUID NOT NULL REFERENCES public.vehicle_makes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'sedan',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(make_id, name)
);

CREATE TABLE public.vehicle_engine_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID NOT NULL REFERENCES public.vehicle_models(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  fuel_type TEXT NOT NULL DEFAULT 'gasoline',
  displacement_cc INTEGER,
  year_from INTEGER,
  year_to INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- VEHÍCULOS DE USUARIOS
-- ==========================================
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  license_plate TEXT NOT NULL,
  make_id UUID REFERENCES public.vehicle_makes(id),
  model_id UUID REFERENCES public.vehicle_models(id),
  engine_variant_id UUID REFERENCES public.vehicle_engine_variants(id),
  custom_make TEXT,
  custom_model TEXT,
  year INTEGER NOT NULL,
  color TEXT,
  nickname TEXT,
  photo_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  share_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  verified_badge BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicles_user_id ON public.vehicles(user_id);
CREATE INDEX idx_vehicles_share_token ON public.vehicles(share_token);

-- ==========================================
-- CATÁLOGO DE LUBRICANTES (seeded)
-- ==========================================
CREATE TABLE public.lubricant_catalog (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand TEXT NOT NULL,
  product_name TEXT NOT NULL,
  type TEXT NOT NULL,
  viscosity_grade TEXT,
  specification TEXT,
  is_synthetic BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lubricant_type ON public.lubricant_catalog(type);

-- ==========================================
-- REGISTROS DE MANTENIMIENTO
-- ==========================================
CREATE TYPE public.service_type AS ENUM (
  'oil_change',
  'oil_filter',
  'air_filter',
  'cabin_filter',
  'fuel_filter',
  'spark_plugs',
  'brake_pads',
  'brake_discs',
  'brake_fluid_change',
  'coolant_change',
  'transmission_fluid',
  'timing_belt',
  'serpentine_belt',
  'battery',
  'tires',
  'alignment',
  'balancing',
  'suspension',
  'general_inspection',
  'other'
);

CREATE TABLE public.maintenance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_date DATE NOT NULL,
  odometer_km INTEGER NOT NULL CHECK (odometer_km >= 0),
  service_type public.service_type NOT NULL,
  service_type_other TEXT,
  notes TEXT,
  cost_ars NUMERIC(12,2),
  mechanic_name TEXT,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  lock_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_maintenance_vehicle ON public.maintenance_logs(vehicle_id, service_date DESC);
CREATE INDEX idx_maintenance_user ON public.maintenance_logs(user_id);
CREATE INDEX idx_maintenance_lock ON public.maintenance_logs(is_locked, lock_at);

-- ==========================================
-- MANTENIMIENTO ↔ LUBRICANTE (join)
-- ==========================================
CREATE TABLE public.maintenance_lubricants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  maintenance_log_id UUID NOT NULL REFERENCES public.maintenance_logs(id) ON DELETE CASCADE,
  lubricant_id UUID NOT NULL REFERENCES public.lubricant_catalog(id),
  quantity_liters NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- INTERVALOS DE SERVICE
-- ==========================================
CREATE TABLE public.service_intervals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE UNIQUE,
  interval_km INTEGER NOT NULL CHECK (interval_km IN (5000, 7500, 10000)),
  interval_months INTEGER NOT NULL DEFAULT 12,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- REGISTROS DE COMBUSTIBLE
-- ==========================================
CREATE TABLE public.fuel_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  odometer_km INTEGER NOT NULL CHECK (odometer_km >= 0),
  liters NUMERIC(7,2) NOT NULL CHECK (liters > 0),
  price_per_liter_ars NUMERIC(10,2),
  total_cost_ars NUMERIC(12,2),
  fuel_type TEXT NOT NULL DEFAULT 'nafta_super',
  full_tank BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fuel_vehicle ON public.fuel_logs(vehicle_id, log_date DESC);

-- ==========================================
-- INTENTOS DE MANIPULACIÓN DE ODÓMETRO
-- ==========================================
CREATE TABLE public.odometer_tamper_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  maintenance_log_id UUID NOT NULL REFERENCES public.maintenance_logs(id),
  user_id UUID NOT NULL,
  attempted_action TEXT NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  old_odometer_km INTEGER,
  new_odometer_km INTEGER,
  ip_address TEXT,
  user_agent TEXT
);

-- ==========================================
-- ACCESOS TEMPORALES (modo mecánico)
-- ==========================================
CREATE TABLE public.access_grants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  granted_by UUID NOT NULL REFERENCES public.profiles(id),
  granted_to_email TEXT,
  access_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_access_grants_token ON public.access_grants(access_token);

-- ==========================================
-- NOTIFICACIONES IN-APP
-- ==========================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'reminder',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- ==========================================
-- TRIGGER: auto-crear profile en signup
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- TRIGGER: updated_at automático
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_service_intervals_updated_at
  BEFORE UPDATE ON public.service_intervals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
