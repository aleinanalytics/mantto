import { cn } from "@/lib/utils/cn";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  onClick?: () => void;
}

const paddingMap = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export default function GlassCard({
  children,
  className,
  hover = false,
  padding = "md",
  onClick,
}: GlassCardProps) {
  return (
    <div
      className={cn(
        hover ? "glass-card-hover" : "glass-card",
        paddingMap[padding],
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
