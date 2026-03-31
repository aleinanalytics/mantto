import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface BadgeProps {
  variant: "verified" | "new" | "locked" | "info";
  children: React.ReactNode;
  className?: string;
}

export default function Badge({ variant, children, className }: BadgeProps) {
  const styles = {
    verified:
      "bg-mantto-success/15 text-mantto-success gap-1",
    new: "bg-mantto-accent/15 text-mantto-accent",
    locked: "bg-mantto-locked text-mantto-error gap-1",
    info: "bg-mantto-glass text-mantto-text-secondary",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {variant === "verified" && <Check size={12} strokeWidth={2.5} />}
      {variant === "locked" && <Lock size={12} />}
      {children}
    </span>
  );
}
