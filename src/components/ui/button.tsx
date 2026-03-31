import { cn } from "@/lib/utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

const variantStyles = {
  primary:
    "bg-mantto-accent text-white hover:bg-mantto-accent-hover active:scale-[0.97]",
  secondary:
    "bg-mantto-glass border border-mantto-border text-mantto-text-primary hover:bg-mantto-glass-hover active:scale-[0.97]",
  ghost:
    "bg-transparent text-mantto-accent hover:bg-mantto-accent/10 active:scale-[0.97]",
  destructive:
    "bg-mantto-locked text-mantto-error border border-mantto-error/20 hover:bg-mantto-error/25 active:scale-[0.97]",
};

const sizeStyles = {
  sm: "px-3 py-1.5 text-sm rounded-[10px]",
  md: "px-4 py-2.5 text-sm rounded-[12px]",
  lg: "px-6 py-3 text-base rounded-[14px]",
};

export default function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "font-medium transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed",
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
