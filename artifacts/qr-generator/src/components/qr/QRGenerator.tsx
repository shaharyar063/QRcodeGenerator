import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Download, TriangleAlert } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useQRCode } from "@/hooks/useQRCode";
import { DEFAULT_QR_SETTINGS, type QRSettings } from "@/data/qr-design-presets";
import { qrTypeFormConfig, type QRFormData } from "@/data/qr-form-config";
import { qrTypes } from "@/data/qr-types";
import { buildQrOptions, getContrastWarning, isTooLong, scaleQrMargin } from "@/lib/qr-render";
import { formatQRData } from "@/lib/qr-utils";
import { SITE_ORIGIN } from "@/lib/site";
import { cn } from "@/lib/utils";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { QRDesignPanel } from "./QRDesignPanel";
import { fieldId, QRForm } from "./QRForm";
import { TypeSelector } from "./TypeSelector";

type Format = "png" | "svg" | "jpeg";

const FORMATS: { value: Format; label: string }[] = [
  { value: "png", label: "PNG" },
  { value: "svg", label: "SVG" },
  { value: "jpeg", label: "JPEG" },
];
const SIZES = [512, 1024, 2000];

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t p-4 first:border-t-0 sm:p-6">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Choice<T extends string | number>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-lg border bg-background p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-10 rounded-md text-sm font-semibold transition-colors",
              option.value === value ? "bg-foreground text-background" : "hover:bg-secondary",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Tracks whether an element is on screen, for the mobile download bar. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, onScreen };
}

interface QRGeneratorProps {
  /** Lock to this type, with the type buttons opening each type's own page. */
  type?: string;
}

export function QRGenerator({ type }: QRGeneratorProps) {
  const [savedType, setSavedType] = useLocalStorage("qr-last-type", "url");
  const [savedSettings, setSettings] = useLocalStorage<QRSettings>("qr-settings", DEFAULT_QR_SETTINGS);
  const [formByType, setFormByType] = useState<Record<string, QRFormData>>({});
  const [triedDownload, setTriedDownload] = useState(false);
  const [format, setFormat] = useState<Format>("png");
  const [size, setSize] = useState(1024);

  const settings = useMemo(() => ({ ...DEFAULT_QR_SETTINGS, ...savedSettings }), [savedSettings]);
  const activeType = type ?? (qrTypes.some((item) => item.id === savedType) ? savedType : "url");
  const formData = formByType[activeType] ?? {};

  useEffect(() => setTriedDownload(false), [activeType]);

  const problem = qrTypeFormConfig[activeType].check(formData);
  const content = problem ? "" : formatQRData(activeType, formData);
  const tooLong = isTooLong(content);
  const isReady = !problem && !tooLong;
  const contrastWarning = getContrastWarning(settings);

  // Redraw shortly after typing stops, so typing stays smooth on slower phones.
  const shown = isReady ? content : SITE_ORIGIN;
  const [preview, setPreview] = useState(shown);
  useEffect(() => {
    const timer = setTimeout(() => setPreview(shown), 120);
    return () => clearTimeout(timer);
  }, [shown]);

  const { ref: canvasRef, download } = useQRCode(
    useMemo(() => buildQrOptions(preview, settings, 640), [preview, settings]),
  );

  const { ref: studioRef, onScreen: studioOnScreen } = useOnScreen<HTMLDivElement>();
  const { ref: previewRef, onScreen: previewOnScreen } = useOnScreen<HTMLDivElement>();
  const showBar = studioOnScreen && !previewOnScreen;

  const handleDownload = () => {
    setTriedDownload(true);
    if (problem) {
      const input = document.getElementById(fieldId(problem.field));
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }
    if (tooLong) return;
    const exportSize = format === "svg" ? 1024 : size;
    download(
      format,
      exportSize,
      { ...buildQrOptions(content, settings, exportSize), margin: scaleQrMargin(settings.margin ?? 10, exportSize) },
      `${activeType}-qr-code`,
    );
  };

  return (
    <div ref={studioRef} className="overflow-clip rounded-2xl border bg-card text-left shadow-[0_12px_40px_-12px_hsl(224_85%_20%/0.18)]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <Step title="Choose a type">
            <TypeSelector activeType={activeType} onSelect={type ? undefined : setSavedType} />
          </Step>
          <Step title="Add your details">
            <QRForm
              key={activeType}
              type={activeType}
              data={formData}
              onChange={(next) => setFormByType((all) => ({ ...all, [activeType]: next }))}
              problem={triedDownload ? problem : null}
            />
          </Step>
          <Step title="Style your code">
            <QRDesignPanel settings={settings} onChange={setSettings} />
          </Step>
        </div>

        <div className="border-t bg-muted p-4 sm:p-6 lg:border-t-0 lg:border-l">
          <div className="mx-auto max-w-sm space-y-4 lg:sticky lg:top-24">
            <div ref={previewRef}>
              <div
                className="relative overflow-hidden rounded-xl border bg-white"
                role="img"
                aria-label={isReady ? "Your QR code" : "Sample QR code"}
              >
                <div
                  ref={canvasRef}
                  data-testid="qr-preview"
                  className={cn("qr-canvas aspect-square w-full transition-opacity", !isReady && "opacity-15")}
                />
                {!isReady && (
                  <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-lg font-bold">
                    {tooLong ? "That's too much for one QR code. Shorten your text." : "Add your details and your QR code appears here"}
                  </p>
                )}
              </div>
            </div>

            {contrastWarning && (
              <p role="status" className="flex gap-2 rounded-lg bg-[#fff3d6] p-3 text-sm font-medium text-[#5c3b00]">
                <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
                {contrastWarning}
              </p>
            )}

            <Choice<Format> legend="File type" options={FORMATS} value={format} onChange={setFormat} />
            {format === "svg" ? (
              <p className="text-sm text-muted-foreground">SVG stays sharp at any size. Best for printing.</p>
            ) : (
              <Choice<number>
                legend="Size in pixels"
                options={SIZES.map((value) => ({ value, label: String(value) }))}
                value={size}
                onChange={setSize}
              />
            )}

            <button type="button" className="btn btn-primary w-full" onClick={handleDownload} data-testid="button-download">
              <Download className="h-5 w-5" aria-hidden />
              Download {format.toUpperCase()}
            </button>
          </div>
        </div>
      </div>

      {/* Phones: keep the code and the download button in reach while editing. */}
      <div
        inert={!showBar}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_hsl(224_85%_20%/0.25)] transition-transform lg:hidden",
          showBar ? "translate-y-0" : "invisible translate-y-full",
        )}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            aria-label="Show the full preview"
            onClick={() => previewRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })}
            className="shrink-0 rounded-md border"
          >
            <QRCodeDisplay
              data={preview}
              settings={settings}
              renderSize={192}
              className={cn("h-12 w-12 rounded-md", !isReady && "opacity-25")}
            />
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={handleDownload}>
            <Download className="h-5 w-5" aria-hidden />
            Download {format.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
