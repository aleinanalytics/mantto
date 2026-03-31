"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleSignOut}
      className="w-full flex items-center gap-3 glass-card p-4 text-mantto-error
                 hover:bg-mantto-locked transition-colors duration-200 rounded-glass"
    >
      <LogOut size={18} />
      <span className="font-medium text-sm">Cerrar sesión</span>
    </button>
  );
}
