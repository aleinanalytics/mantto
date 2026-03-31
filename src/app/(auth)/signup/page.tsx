"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {
      toast.error(error.message);
    } else {
      setDone(true);
    }
    setLoading(false);
  }

  if (done) {
    return (
      <div className="min-h-screen bg-mantto-bg flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="glass-card p-8">
            <div className="text-5xl mb-4">✉️</div>
            <h2 className="text-xl font-semibold text-mantto-text-primary mb-2">
              Revisá tu email
            </h2>
            <p className="text-mantto-text-secondary text-sm">
              Te enviamos un link de confirmación a <strong className="text-mantto-text-primary">{email}</strong>.
              Hacé clic en el link para activar tu cuenta.
            </p>
          </div>
          <Link href="/login" className="block mt-6 text-mantto-accent text-sm font-medium">
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mantto-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-mantto-text-primary mb-2">Mantto</h1>
          <p className="text-mantto-text-secondary text-sm">
            Historial de mantenimiento para tu auto
          </p>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-xl font-semibold text-mantto-text-primary mb-6">
            Crear cuenta
          </h2>
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm text-mantto-text-secondary mb-1.5">
                Nombre completo
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Juan Pérez"
                required
                className="glass-input"
              />
            </div>
            <div>
              <label className="block text-sm text-mantto-text-secondary mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
                className="glass-input"
              />
            </div>
            <div>
              <label className="block text-sm text-mantto-text-secondary mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                className="glass-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-mantto-accent text-white rounded-[14px] py-3 font-medium text-base
                         disabled:opacity-60 disabled:cursor-not-allowed
                         hover:bg-mantto-accent-hover transition-colors duration-200 mt-2"
            >
              {loading ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>
        </div>

        <p className="text-center text-mantto-text-secondary text-sm mt-6">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-mantto-accent font-medium">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
