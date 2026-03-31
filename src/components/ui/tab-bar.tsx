"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Car, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const tabs = [
  { href: "/home", icon: Home, label: "Inicio" },
  { href: "/vehicles", icon: Car, label: "Mis autos" },
  { href: "/history", icon: Clock, label: "Historial" },
  { href: "/profile", icon: User, label: "Perfil" },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-mantto-border"
      style={{
        background: "rgba(17,17,17,0.85)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        paddingBottom: "max(env(safe-area-inset-bottom), 0px)",
      }}
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 min-w-[60px] transition-colors duration-150",
                active ? "text-mantto-accent" : "text-mantto-text-tertiary"
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
