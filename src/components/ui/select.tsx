import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
  placeholder?: string;
}

export default function Select({
  label,
  options,
  error,
  placeholder,
  className,
  id,
  ...props
}: SelectProps) {
  const selectId = id || label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div className="w-full">
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-sm text-mantto-text-secondary"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            "glass-input appearance-none pr-10",
            error && "border-mantto-error focus:border-mantto-error focus:ring-mantto-error",
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mantto-text-tertiary"
          aria-hidden
        />
      </div>
      {error && <p className="mt-1 text-xs text-mantto-error">{error}</p>}
    </div>
  );
}
