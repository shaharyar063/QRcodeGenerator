import { cn } from "@/lib/utils";

interface ChoiceProps<T extends string | number> {
  legend: string;
  options: { value: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** A row of options where exactly one is chosen. */
export function Choice<T extends string | number>({ legend, options, value, onChange, className }: ChoiceProps<T>) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-1 text-sm font-semibold">{legend}</legend>
      <div className="flex gap-0.5 rounded-lg border bg-background p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-10 min-w-0 flex-1 rounded-md text-xs font-semibold transition-colors sm:text-sm",
              option.value === value ? "bg-foreground text-background" : "enabled:hover:bg-secondary",
              option.disabled && "text-muted-foreground/50",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
