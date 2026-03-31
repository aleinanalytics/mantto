import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/ui/sign-out-button";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, created_at")
    .eq("id", user!.id)
    .single();

  return (
    <div className="px-4 pt-14 pb-6">
      <h1 className="text-2xl font-bold text-mantto-text-primary mb-6">Perfil</h1>

      <div className="glass-card p-6 mb-4">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-mantto-accent/20 flex items-center justify-center text-2xl font-bold text-mantto-accent">
            {profile?.full_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="font-semibold text-mantto-text-primary text-lg">
              {profile?.full_name || "Usuario"}
            </p>
            <p className="text-sm text-mantto-text-secondary">{profile?.email}</p>
          </div>
        </div>
        <div className="border-t border-mantto-border pt-4">
          <p className="text-xs text-mantto-text-tertiary">
            Miembro desde{" "}
            {profile?.created_at
              ? new Date(profile.created_at).toLocaleDateString("es-AR", {
                  month: "long",
                  year: "numeric",
                })
              : "—"}
          </p>
        </div>
      </div>

      <SignOutButton />
    </div>
  );
}
