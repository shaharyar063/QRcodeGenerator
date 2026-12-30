import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Check, ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  artCasts,
  artInks,
  artPapers,
  artStyles,
  DEFAULT_ART_SETTINGS,
  type ArtSettings,
  type ArtStyleId,
} from "@/data/qr-art-styles";
import {
  applyStylePreset,
  DEFAULT_QR_SETTINGS,
  detectActivePreset,
  qrDesignPresets,
  qrInkColors,
  type QRSettings,
} from "@/data/qr-design-presets";
import { cn } from "@/lib/utils";
import { Choice } from "./Choice";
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

const tileClass = (isActive: boolean) =>
  cn(
    "flex min-w-0 flex-col items-center gap-1 rounded-lg border px-0.5 pt-1.5 pb-1 text-[11px] font-semibold sm:text-xs transition-colors",
    isActive ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary" : "hover:border-input",
  );

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const handleText = (input: string) => {
    setDraft(input);
    const hex = input.startsWith("#") ? input : `#${input}`;
    if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toLowerCase());
  };

  return (
    <div className="flex items-center gap-2">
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
        className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

interface Swatch {
  label: string;
  colors: string[];
}

function Swatches({
  legend,
  swatches,
  selected,
  onSelect,
}: {
  legend: string;
  swatches: Swatch[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
        {swatches.map(({ label, colors }, index) => {
          const step = 100 / colors.length;
          const stops = colors.map((color, i) => `${color} ${i * step}% ${(i + 1) * step}%`).join(", ");
          const isLight = parseInt(colors[0].slice(1, 3), 16) > 200;
          return (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-pressed={index === selected}
              title={label}
              onClick={() => onSelect(index)}
              className={cn(
                "flex aspect-square w-full max-w-11 items-center justify-center rounded-full",
                isLight ? "border border-input text-foreground" : "text-white",
              )}
              style={{ background: colors.length > 1 ? `conic-gradient(${stops})` : colors[0] }}
            >
              {index === selected && <Check className="h-5 w-5" strokeWidth={3} aria-hidden />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Slider({
  label,
  ends,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  ends: [string, string];
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="mt-0.5 flex items-center gap-3 text-xs font-medium text-muted-foreground">
        {ends[0]}
        <input
          type="range"
          aria-label={label}
          className="h-10 min-w-0 flex-1 accent-primary"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {ends[1]}
      </span>
    </label>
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
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {image && (
          <img src={image} alt="Your logo" className="h-11 w-11 rounded-lg border bg-background object-contain p-0.5" />
        )}
        <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="h-5 w-5" aria-hidden />
          {image ? "Change logo" : "Add your logo"}
        </button>
        {image && (
          <button type="button" className="btn px-3 text-destructive hover:bg-muted" onClick={() => onChange(undefined)}>
            <Trash2 className="h-5 w-5" aria-hidden />
            Remove
          </button>
        )}
      </div>
      <p className={cn("text-sm", error ? "font-medium text-destructive" : "text-muted-foreground")} role={error ? "alert" : undefined}>
        {error ?? "PNG, JPG or SVG, up to 2 MB. Square logos look best."}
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

/** The settings that only the chosen hand-drawn style has. */
function ArtOptions({
  art,
  settings,
  textNote,
  onChange,
}: {
  art: ArtStyleId;
  settings: ArtSettings;
  textNote: string;
  onChange: (changes: Partial<ArtSettings>) => void;
}) {
  if (art === "write") {
    return (
      <div className="space-y-2">
        <div>
          <label htmlFor="art-text" className="mb-1 block text-sm font-semibold">
            Your message
          </label>
          <textarea
            id="art-text"
            className="field resize-none"
            rows={2}
            maxLength={150}
            value={settings.text}
            aria-describedby="art-text-note"
            onChange={(e) => onChange({ text: e.target.value })}
          />
          <p id="art-text-note" className="mt-1 text-xs text-muted-foreground">
            {textNote}
          </p>
        </div>
        <Slider label="Pen" ends={["Thin", "Thick"]} min={42} max={62} value={settings.pen} onChange={(pen) => onChange({ pen })} />
      </div>
    );
  }
  if (art === "splat") {
    return (
      <Choice
        legend="Characters"
        options={artCasts.map(({ id, label }) => ({ value: id, label }))}
        value={settings.cast}
        onChange={(cast) => onChange({ cast })}
      />
    );
  }
  if (art === "trace") {
    return <p className="text-sm text-muted-foreground">Draw over the marked squares above until it says “It scans!”</p>;
  }
  return (
    <Slider label="Detail" ends={["Big", "Tiny"]} min={2} max={8} value={settings.density} onChange={(density) => onChange({ density })} />
  );
}

export type StyleTab = "style" | "color" | "logo";

interface StylePanelProps {
  tab: StyleTab;
  onTabChange: (tab: StyleTab) => void;
  settings: QRSettings;
  onSettingsChange: (settings: QRSettings) => void;
  /** The hand-drawn style in use, or null for a regular code. */
  art: ArtStyleId | null;
  onArtChange: (art: ArtStyleId | null) => void;
  artSettings: ArtSettings;
  onArtSettingsChange: (settings: ArtSettings) => void;
  artTextNote: string;
}

export function StylePanel({
  tab,
  onTabChange,
  settings,
  onSettingsChange,
  art,
  onArtChange,
  artSettings,
  onArtSettingsChange,
  artTextNote,
}: StylePanelProps) {
  const activePreset = art ? null : detectActivePreset(settings);
  const dots = settings.dotsOptions?.color ?? "#000000";
  const corners = settings.cornersSquareOptions?.color ?? "#000000";
  const background = settings.backgroundOptions?.color ?? "#ffffff";
  const isDefault =
    !art &&
    JSON.stringify(settings) === JSON.stringify(DEFAULT_QR_SETTINGS) &&
    JSON.stringify(artSettings) === JSON.stringify(DEFAULT_ART_SETTINGS);

  const paint = (colors: { dots?: string; corners?: string; background?: string }) =>
    onSettingsChange({
      ...settings,
      dotsOptions: { ...settings.dotsOptions, color: colors.dots ?? dots },
      cornersSquareOptions: { ...settings.cornersSquareOptions, color: colors.corners ?? corners },
      cornersDotOptions: {
        ...settings.cornersDotOptions,
        color: colors.corners ?? settings.cornersDotOptions?.color ?? corners,
      },
      backgroundOptions: { ...settings.backgroundOptions, color: colors.background ?? background },
    });
  const changeArt = (changes: Partial<ArtSettings>) => onArtSettingsChange({ ...artSettings, ...changes });

  const artOptionsRef = useRef<HTMLDivElement>(null);
  const pickArt = (next: ArtStyleId) => {
    onArtChange(next);
    // Bring this style's own settings into view. For tracing, the drawing area matters instead.
    if (next !== "trace") {
      setTimeout(() => artOptionsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
    }
  };

  const reset = () => {
    onSettingsChange(DEFAULT_QR_SETTINGS);
    onArtSettingsChange(DEFAULT_ART_SETTINGS);
    onArtChange(null);
  };

  return (
    <Tabs value={tab} onValueChange={(value) => onTabChange(value as StyleTab)}>
      <TabsList className="grid h-auto w-full grid-cols-3 rounded-lg bg-secondary p-0.5">
        {[
          ["style", "Style"],
          ["color", "Color"],
          ["logo", "Logo"],
        ].map(([value, label]) => (
          <TabsTrigger key={value} value={value} className="min-h-10 rounded-md text-sm font-semibold">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="style" className="mt-3 space-y-3">
        <div role="group" aria-label="Style" className="grid grid-cols-4 gap-1 min-[350px]:grid-cols-6 sm:gap-2">
          {presetPreviews.map(({ preset, settings: previewSettings }) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={preset.id === activePreset}
              onClick={() => {
                onArtChange(null);
                onSettingsChange(applyStylePreset(settings, preset));
              }}
              className={tileClass(preset.id === activePreset)}
            >
              <QRCodeDisplay data="QR" settings={previewSettings} className="h-10 w-10 sm:h-14 sm:w-14" />
              {preset.label}
            </button>
          ))}
          {artStyles.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={style.id === art}
              onClick={() => pickArt(style.id)}
              className={tileClass(style.id === art)}
            >
              <img src={style.image} alt="" width={56} height={56} className="h-10 w-10 rounded-sm sm:h-14 sm:w-14" />
              {style.label}
            </button>
          ))}
        </div>
        {art ? (
          <div ref={artOptionsRef} className="scroll-mb-3">
            <ArtOptions art={art} settings={artSettings} textNote={artTextNote} onChange={changeArt} />
          </div>
        ) : (
          <Choice<number>
            legend="Space around the code"
            options={MARGINS}
            value={settings.margin ?? 10}
            onChange={(margin) => onSettingsChange({ ...settings, margin })}
          />
        )}
      </TabsContent>

      <TabsContent value="color" className="mt-3 space-y-3">
        {art ? (
          <>
            <Swatches legend="Ink" swatches={artInks} selected={artSettings.ink} onSelect={(ink) => changeArt({ ink })} />
            <Swatches
              legend="Paper"
              swatches={artPapers.map(({ label, color }) => ({ label, colors: [color] }))}
              selected={artSettings.paper}
              onSelect={(paper) => changeArt({ paper })}
            />
          </>
        ) : (
          <>
            <Swatches
              legend="Ready-made"
              swatches={qrInkColors.map(({ label, color }) => ({ label, colors: [color] }))}
              selected={qrInkColors.findIndex(
                ({ color }) => dots === color && corners === color && background === "#ffffff",
              )}
              onSelect={(index) => {
                const { color } = qrInkColors[index];
                paint({ dots: color, corners: color, background: "#ffffff" });
              }}
            />
            <div className="space-y-1.5">
              <ColorField label="Dots" value={dots} onChange={(color) => paint({ dots: color })} />
              <ColorField label="Corners" value={corners} onChange={(color) => paint({ corners: color })} />
              <ColorField label="Background" value={background} onChange={(color) => paint({ background: color })} />
            </div>
          </>
        )}
      </TabsContent>

      <TabsContent value="logo" className="mt-3">
        {art ? (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Hand-drawn styles have no room for a logo.</p>
            <button type="button" className="btn btn-outline" onClick={() => onArtChange(null)}>
              Switch to a regular style
            </button>
          </div>
        ) : (
          <LogoPicker image={settings.image} onChange={(image) => onSettingsChange({ ...settings, image })} />
        )}
      </TabsContent>

      {!isDefault && (
        <button
          type="button"
          onClick={reset}
          className="mt-1 -mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-foreground hover:underline"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Reset the design
        </button>
      )}
    </Tabs>
  );
}
