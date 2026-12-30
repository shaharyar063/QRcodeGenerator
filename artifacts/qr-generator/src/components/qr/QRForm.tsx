import { useState } from "react";
import { Eye, EyeOff, LocateFixed } from "lucide-react";
import {
  qrTypeFormConfig,
  type QRField,
  type QRFormData,
  type QRFormProblem,
} from "@/data/qr-form-config";
import { cn } from "@/lib/utils";

interface QRFormProps {
  type: string;
  data: QRFormData;
  onChange: (data: QRFormData) => void;
  /** Shown under its field, once the visitor has tried to download. */
  problem: QRFormProblem | null;
}

export function fieldId(key: string): string {
  return `qr-field-${key}`;
}

function FieldControl({
  field,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  field: QRField;
  value: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const shared = {
    id: fieldId(field.key),
    value,
    placeholder: field.placeholder,
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
  };

  if (field.type === "textarea") {
    return (
      <textarea {...shared} rows={4} className="field resize-y" onChange={(e) => onChange(e.target.value)} />
    );
  }

  if (field.type === "select") {
    return (
      <select
        {...shared}
        value={value || field.options?.[0].value}
        className="field"
        onChange={(e) => onChange(e.target.value)}
      >
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "password") {
    const Icon = showPassword ? EyeOff : Eye;
    return (
      <div className="relative">
        <input
          {...shared}
          type={showPassword ? "text" : "password"}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="field pr-13"
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
        >
          <Icon className="h-5 w-5" aria-hidden />
        </button>
      </div>
    );
  }

  const isLink = field.type === "url";
  return (
    <input
      {...shared}
      // type="url" would make the browser reject "example.com"; we add https:// ourselves.
      type={isLink ? "text" : (field.type ?? "text")}
      inputMode={isLink ? "url" : undefined}
      autoCapitalize={isLink || field.type === "email" ? "none" : undefined}
      spellCheck={isLink ? false : undefined}
      autoComplete="off"
      className="field"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function UseMyLocation({ onLocate }: { onLocate: (latitude: string, longitude: string) => void }) {
  const [status, setStatus] = useState<"idle" | "finding" | "failed">("idle");

  if (!("geolocation" in navigator)) return null;

  const locate = () => {
    setStatus("finding");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus("idle");
        onLocate(coords.latitude.toFixed(6), coords.longitude.toFixed(6));
      },
      () => setStatus("failed"),
      { timeout: 10000 },
    );
  };

  return (
    <div>
      <button type="button" className="btn btn-outline w-full sm:w-auto" onClick={locate} disabled={status === "finding"}>
        <LocateFixed className="h-5 w-5" aria-hidden />
        {status === "finding" ? "Finding you…" : "Use my current location"}
      </button>
      {status === "failed" && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          We couldn't get your location. Allow location access, or type the coordinates.
        </p>
      )}
    </div>
  );
}

export function QRForm({ type, data, onChange, problem }: QRFormProps) {
  const config = qrTypeFormConfig[type];
  if (!config) return null;

  const update = (changes: QRFormData) => onChange({ ...data, ...changes });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {config.fields.map((field) => {
          if (field.hiddenWhen?.(data)) return null;
          const id = fieldId(field.key);

          if (field.type === "checkbox") {
            return (
              <label key={field.key} htmlFor={id} className="col-span-2 flex min-h-11 items-center gap-3 text-base">
                <input
                  id={id}
                  type="checkbox"
                  className="h-5 w-5 accent-primary"
                  checked={Boolean(data[field.key])}
                  onChange={(e) => update({ [field.key]: e.target.checked })}
                />
                {field.label}
              </label>
            );
          }

          const error = problem?.field === field.key ? problem.message : null;
          const note = error ?? field.hint;
          const noteId = note ? `${id}-note` : undefined;
          const stackOnPhones = field.type === "datetime-local";

          return (
            <div
              key={field.key}
              className={cn(
                "min-w-0",
                field.half ? (stackOnPhones ? "col-span-2 sm:col-span-1" : "col-span-1") : "col-span-2",
              )}
            >
              <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
                {field.label}
                {!field.required && !["password", "select"].includes(field.type ?? "") && (
                  <span className="font-normal text-muted-foreground"> (optional)</span>
                )}
              </label>
              <FieldControl
                field={field}
                value={String(data[field.key] ?? "")}
                invalid={Boolean(error)}
                describedBy={noteId}
                onChange={(value) => update({ [field.key]: value })}
              />
              {note && (
                <p
                  id={noteId}
                  role={error ? "alert" : undefined}
                  className={cn("mt-1.5 text-sm", error ? "font-medium text-destructive" : "text-muted-foreground")}
                >
                  {note}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {type === "location" && (
        <UseMyLocation onLocate={(latitude, longitude) => update({ latitude, longitude })} />
      )}
    </div>
  );
}
