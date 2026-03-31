-- ==========================================
-- MANTTO — Triggers de inmutabilidad del odómetro
-- ==========================================

-- Auto-set lock_at = created_at + 15 minutos en INSERT
CREATE OR REPLACE FUNCTION public.set_lock_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.lock_at := NEW.created_at + INTERVAL '15 minutes';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_lock_at
  BEFORE INSERT ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_lock_at();

-- Bloquear UPDATE después del período de edición
CREATE OR REPLACE FUNCTION public.enforce_immutability()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.lock_at <= NOW() THEN
    -- Registrar intento de manipulación
    INSERT INTO public.odometer_tamper_attempts (
      maintenance_log_id, user_id, attempted_action,
      old_odometer_km, new_odometer_km
    ) VALUES (
      OLD.id, auth.uid(), 'update',
      OLD.odometer_km, NEW.odometer_km
    );
    RAISE EXCEPTION 'Registro bloqueado. No se puede modificar después de los 15 minutos de creación.';
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_enforce_immutability
  BEFORE UPDATE ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_immutability();

-- Bloquear DELETE después del período de edición
CREATE OR REPLACE FUNCTION public.enforce_delete_immutability()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.lock_at <= NOW() THEN
    INSERT INTO public.odometer_tamper_attempts (
      maintenance_log_id, user_id, attempted_action,
      old_odometer_km
    ) VALUES (
      OLD.id, auth.uid(), 'delete',
      OLD.odometer_km
    );
    RAISE EXCEPTION 'Registro bloqueado. No se puede eliminar después de los 15 minutos de creación.';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_enforce_delete_immutability
  BEFORE DELETE ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_delete_immutability();

-- Función para bloquear registros expirados (ejecutar via pg_cron)
CREATE OR REPLACE FUNCTION public.lock_expired_records()
RETURNS void AS $$
BEGIN
  UPDATE public.maintenance_logs
  SET is_locked = TRUE
  WHERE is_locked = FALSE AND lock_at <= NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Badge verificado: se activa cuando un vehículo tiene 3+ registros bloqueados
CREATE OR REPLACE FUNCTION public.update_verified_badge()
RETURNS TRIGGER AS $$
DECLARE
  locked_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO locked_count
  FROM public.maintenance_logs
  WHERE vehicle_id = COALESCE(NEW.vehicle_id, OLD.vehicle_id)
  AND is_locked = TRUE;

  IF locked_count >= 3 THEN
    UPDATE public.vehicles
    SET verified_badge = TRUE, updated_at = NOW()
    WHERE id = COALESCE(NEW.vehicle_id, OLD.vehicle_id)
    AND verified_badge = FALSE;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_update_verified_badge
  AFTER INSERT OR UPDATE OF is_locked ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.update_verified_badge();

-- Programar bloqueo automático cada minuto via pg_cron
-- (ejecutar en Supabase SQL Editor después de activar la extensión pg_cron):
-- SELECT cron.schedule('lock-expired-records', '* * * * *', 'SELECT public.lock_expired_records()');
