"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import LoginVideoBackground from "@/components/auth/login-video-background";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error("Credenciales incorrectas. Verificá tu email y contraseña.");
    } else {
      router.push("/home");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="relative isolate min-h-[100dvh] min-h-screen overflow-x-hidden bg-mantto-bg text-mantto-text-primary">
      <LoginVideoBackground />
      <div className="relative z-10 flex min-h-[100dvh] min-h-screen w-full flex-col items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-sm">
          <div className="mb-10 text-center">
            <h1 className="mb-2 text-4xl font-bold tracking-tight text-white drop-shadow-sm">
              Mantto
            </h1>
            <p className="text-sm text-white/65 drop-shadow-sm">
              Historial de mantenimiento para tu auto
            </p>
          </div>

          <div className="glass-card !bg-black/40 border-white/12 p-6 shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
            <h2 className="mb-6 text-xl font-semibold text-mantto-text-primary">
              Iniciar sesión
            </h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm text-mantto-text-secondary">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                  autoComplete="email"
                  className="glass-input"
                />
              </div>
              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm text-mantto-text-secondary">
                  Contraseña
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="glass-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-[14px] bg-mantto-accent py-3 text-base font-medium text-white transition-colors duration-200 hover:bg-mantto-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Ingresando..." : "Ingresar"}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-white/55">
            ¿No tenés cuenta?{" "}
            <Link href="/signup" className="font-medium text-mantto-accent hover:text-mantto-accent-hover">
              Registrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
