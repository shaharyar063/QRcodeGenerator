import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Check, ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  applyStylePreset,
  DEFAULT_QR_SETTINGS,
  detectActivePreset,
  qrDesignPresets,
  qrInkColors,
  type QRSettings,
} from "@/data/qr-design-presets";
import { cn } from "@/lib/utils";
import { QRCodeDisplay } from "./QRCodeDisplay";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const MARGINS = [
  { label: "Narrow", value: 4 },
  { label: "Normal", value: 10 },
  { label: "Wide", value: 24 },
];

const presetPreviews = qrDesignPresets.map((preset) => ({
  preset,
  settings: { ...applyStylePreset(DEFAULT_QR_SETTINGS, preset), margin: 0 },
}));

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const handleText = (input: string) => {
    setDraft(input);
    const hex = input.startsWith("#") ? input : `#${input}`;
    if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toLowerCase());
  };

  return (
    <div className="flex items-center gap-3">
      <span className="flex-1 text-sm font-semibold">{label}</span>
      <input
        type="text"
        aria-label={`${label} color code`}
        className="field w-28 uppercase tabular-nums"
        value={draft}
        maxLength={7}
        spellCheck={false}
        onChange={(e) => handleText(e.target.value)}
        onBlur={() => setDraft(value)}
      />
      <input
        type="color"
        aria-label={`Pick ${label.toLowerCase()} color`}
        className="h-12 w-14 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function LogoPicker({ image, onChange }: { image?: string; onChange: (image?: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Choose an image file: PNG, JPG or SVG.");
    if (file.size > MAX_LOGO_BYTES) return setError("That image is over 2 MB. Choose a smaller one.");
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.onerror = () => setError("We couldn't read that image. Try another one.");
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {image && (
          <img src={image} alt="Your logo" className="h-16 w-16 rounded-lg border bg-background object-contain p-1" />
        )}
        <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="h-5 w-5" aria-hidden />
          {image ? "Change logo" : "Add your logo"}
        </button>
        {image && (
          <button type="button" className="btn text-destructive hover:bg-muted" onClick={() => onChange(undefined)}>
            <Trash2 className="h-5 w-5" aria-hidden />
            Remove
          </button>
        )}
      </div>
      <p className={cn("text-sm", error ? "font-medium text-destructive" : "text-muted-foreground")} role={error ? "alert" : undefined}>
        {error ?? "PNG, JPG or SVG up to 2 MB. It sits in the centre, and a square logo works best."}
      </p>
      <input
        ref={inputRef}
        type="file"
        hidden
        data-testid="input-logo"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        onChange={handleFile}
      />
    </div>
  );
}

interface QRDesignPanelProps {
  settings: QRSettings;
  onChange: (settings: QRSettings) => void;
}

export function QRDesignPanel({ settings, onChange }: QRDesignPanelProps) {
  const activePreset = detectActivePreset(settings);
  const dots = settings.dotsOptions?.color ?? "#000000";
  const corners = settings.cornersSquareOptions?.color ?? "#000000";
  const background = settings.backgroundOptions?.color ?? "#ffffff";
  const margin = settings.margin ?? 10;
  const isDefault = JSON.stringify(settings) === JSON.stringify(DEFAULT_QR_SETTINGS);

  const withDots = (base: QRSettings, color: string): QRSettings => ({
    ...base,
    dotsOptions: { ...base.dotsOptions, color },
  });
  const withCorners = (base: QRSettings, color: string): QRSettings => ({
    ...base,
    cornersSquareOptions: { ...base.cornersSquareOptions, color },
    cornersDotOptions: { ...base.cornersDotOptions, color },
  });
  const withBackground = (base: QRSettings, color: string): QRSettings => ({
    ...base,
    backgroundOptions: { ...base.backgroundOptions, color },
  });

  return (
    <Tabs defaultValue="shape">
      <TabsList className="grid h-auto w-full grid-cols-3 rounded-lg bg-secondary p-1">
        {[
          ["shape", "Shape"],
          ["color", "Color"],
          ["logo", "Logo"],
        ].map(([value, label]) => (
          <TabsTrigger key={value} value={value} className="min-h-11 rounded-md text-sm font-semibold sm:text-base">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="shape" className="mt-4 space-y-5">
        <div className="grid grid-cols-5 gap-2">
          {presetPreviews.map(({ preset, settings: previewSettings }) => {
            const isActive = preset.id === activePreset;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(applyStylePreset(settings, preset))}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-2 rounded-lg border p-2 text-[11px] font-semibold transition-colors sm:text-sm",
                  isActive ? "border-primary ring-1 ring-primary" : "hover:border-input",
                )}
              >
                <QRCodeDisplay data="QR" settings={previewSettings} className="aspect-square w-full max-w-16" />
                {preset.label}
              </button>
            );
          })}
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Space around the code</legend>
          <div className="grid grid-cols-3 gap-2">
            {MARGINS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={margin === option.value}
                onClick={() => onChange({ ...settings, margin: option.value })}
                className={cn(
                  "min-h-11 rounded-lg border text-sm font-semibold transition-colors",
                  margin === option.value ? "border-primary text-accent-foreground ring-1 ring-primary" : "hover:border-input",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      </TabsContent>

      <TabsContent value="color" className="mt-4 space-y-5">
        <div className="grid grid-cols-8 gap-2" role="group" aria-label="Ready-made colors">
          {qrInkColors.map((ink) => {
            const isActive = dots === ink.color && corners === ink.color && background === "#ffffff";
            return (
              <button
                key={ink.color}
                type="button"
                aria-label={ink.label}
                aria-pressed={isActive}
                title={ink.label}
                onClick={() => onChange(withBackground(withCorners(withDots(settings, ink.color), ink.color), "#ffffff"))}
                className="flex aspect-square min-h-9 w-full max-w-11 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: ink.color }}
              >
                {isActive && <Check className="h-5 w-5" aria-hidden />}
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          <ColorField label="Dots" value={dots} onChange={(color) => onChange(withDots(settings, color))} />
          <ColorField label="Corners" value={corners} onChange={(color) => onChange(withCorners(settings, color))} />
          <ColorField label="Background" value={background} onChange={(color) => onChange(withBackground(settings, color))} />
        </div>
      </TabsContent>

      <TabsContent value="logo" className="mt-4">
        <LogoPicker image={settings.image} onChange={(image) => onChange({ ...settings, image })} />
      </TabsContent>

      {!isDefault && (
        <button
          type="button"
          onClick={() => onChange(DEFAULT_QR_SETTINGS)}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-accent-foreground hover:underline"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Reset the design
        </button>
      )}
    </Tabs>
  );
}
