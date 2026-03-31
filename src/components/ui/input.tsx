import { cn } from "@/lib/utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export default function Input({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id || label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm text-mantto-text-secondary"
      >
        {label}
      </label>
      <input
        id={inputId}
        className={cn(
          "glass-input",
          error && "border-mantto-error focus:border-mantto-error focus:ring-mantto-error",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-mantto-error">{error}</p>}
      {helperText && !error && (
        <p className="mt-1 text-xs text-mantto-text-tertiary">{helperText}</p>
      )}
    </div>
  );
}
