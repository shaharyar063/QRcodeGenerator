import { useEffect, useMemo, useRef, useState } from "react";
import { CircleCheck, Download, RefreshCw, TriangleAlert } from "lucide-react";
import { useArtEngine } from "@/hooks/useArtEngine";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useQRCode } from "@/hooks/useQRCode";
import { artStyles, DEFAULT_ART_SETTINGS, type ArtSettings, type ArtStyleId } from "@/data/qr-art-styles";
import { DEFAULT_QR_SETTINGS, type QRSettings } from "@/data/qr-design-presets";
import { qrTypeFormConfig, type QRFormData } from "@/data/qr-form-config";
import { qrTypes } from "@/data/qr-types";
import { onPickArtStyle } from "@/lib/pick-style";
import { buildQrOptions, getContrastWarning, isTooLong, scaleQrMargin } from "@/lib/qr-render";
import { formatQRData } from "@/lib/qr-utils";
import { SITE_ORIGIN } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Choice } from "./Choice";
import { fieldId, QRForm } from "./QRForm";
import { StylePanel, type StyleTab } from "./StylePanel";
import { TypeSelector } from "./TypeSelector";

type Format = "png" | "svg" | "jpeg";

const FORMATS: { value: Format; label: string }[] = [
  { value: "png", label: "PNG" },
  { value: "svg", label: "SVG" },
  { value: "jpeg", label: "JPEG" },
];
const SIZES = [512, 1024, 2000];

const isTooLongForArt = (message: string) => message.startsWith("That link is too long");

/** The engine only knows links, but it is also handed contacts, WiFi and more. */
function describeArtStatus(message: string): string {
  if (isTooLongForArt(message)) return "Too long for a hand-drawn style.";
  if (message.startsWith("Scans well")) return "Scans well";
  if (message.startsWith("Hard to scan")) return "Hard to scan. Try a new version.";
  // How many stray marks were needed is of no use to a visitor.
  return message.startsWith("Scan check passed") ? "Scan check passed" : message;
}

interface QRGeneratorProps {
  /** Lock to this type, with the type buttons opening each type's own page. */
  type?: string;
}

export function QRGenerator({ type }: QRGeneratorProps) {
  const [savedType, setSavedType] = useLocalStorage("qr-last-type", "url");
  const [savedSettings, setSettings] = useLocalStorage<QRSettings>("qr-settings", DEFAULT_QR_SETTINGS);
  const [savedArt, setArt] = useLocalStorage<ArtStyleId | null>("qr-art-style", null);
  const [savedArtSettings, setArtSettings] = useLocalStorage<ArtSettings>("qr-art-settings", DEFAULT_ART_SETTINGS);
  const [formByType, setFormByType] = useState<Record<string, QRFormData>>({});
  const [triedDownload, setTriedDownload] = useState(false);
  const [tab, setTab] = useState<StyleTab>("style");
  const [chosenFormat, setFormat] = useState<Format>("png");
  const [size, setSize] = useState(1024);
  const studioRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const settings = useMemo(() => ({ ...DEFAULT_QR_SETTINGS, ...savedSettings }), [savedSettings]);
  const artSettings = useMemo(() => ({ ...DEFAULT_ART_SETTINGS, ...savedArtSettings }), [savedArtSettings]);
  const art = artStyles.some((style) => style.id === savedArt) ? savedArt : null;
  const activeType = type ?? (qrTypes.some((item) => item.id === savedType) ? savedType : "url");
  const formData = formByType[activeType] ?? {};
  const format = art ? "png" : chosenFormat;

  useEffect(() => setTriedDownload(false), [activeType]);

  const problem = qrTypeFormConfig[activeType].check(formData);
  const content = problem ? "" : formatQRData(activeType, formData);
  const tooLong = isTooLong(content);
  const isReady = !problem && !tooLong;
  const contrastWarning = art ? null : getContrastWarning(settings);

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
  const engine = useArtEngine({ style: art, content: preview, settings: artSettings });
  const artBusy = engine.state.phase === "loading" || engine.state.phase === "drawing";
  const artSavable = engine.state.phase === "ready" && engine.state.canSave && preview === shown;

  const pickArt = useRef(setArt);
  pickArt.current = setArt;
  useEffect(
    () =>
      onPickArtStyle((style) => {
        pickArt.current(style);
        setTab("style");
        studioRef.current?.scrollIntoView({ behavior: "smooth" });
      }),
    [],
  );

  const changeArt = (next: ArtStyleId | null) => {
    setArt(next);
    if (next === "trace") {
      setTimeout(() => previewRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
    }
  };

  const focusProblem = () => {
    setTriedDownload(true);
    if (!problem) return;
    // The field may only appear once "More options" opens for it.
    requestAnimationFrame(() => {
      const input = document.getElementById(fieldId(problem.field));
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
    });
  };

  const handleDownload = () => {
    if (problem) return focusProblem();
    if (tooLong) return;
    if (art) return engine.download(size);
    const exportSize = format === "svg" ? 1024 : size;
    download(
      format,
      exportSize,
      { ...buildQrOptions(content, settings, exportSize), margin: scaleQrMargin(settings.margin ?? 10, exportSize) },
      `${activeType}-qr-code`,
    );
  };

  // Tracing needs room for a finger, so the code takes the full width.
  const isTracing = art === "trace";

  return (
    <div
      ref={studioRef}
      className="overflow-clip rounded-2xl border bg-card text-left shadow-[0_12px_40px_-12px_hsl(224_85%_20%/0.18)]"
    >
      <TypeSelector activeType={activeType} onSelect={type ? undefined : setSavedType} />

      <div className="grid border-t lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr]">
        <section aria-label="Details" className="min-w-0 p-3 sm:p-5">
          <QRForm
            key={activeType}
            type={activeType}
            data={formData}
            onChange={(next) => setFormByType((all) => ({ ...all, [activeType]: next }))}
            problem={triedDownload ? problem : null}
          />
        </section>

        <section
          aria-label="Preview and download"
          className="min-w-0 border-t bg-muted p-3 sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-t-0 lg:border-l"
        >
          <div
            className={cn(
              "grid gap-3 lg:sticky lg:top-20 lg:grid-cols-1",
              isTracing ? "mx-auto max-w-md" : "grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:grid-cols-[14rem_minmax(0,1fr)]",
            )}
          >
            <div
              ref={previewRef}
              className={cn(
                "relative w-full self-start overflow-hidden rounded-xl border bg-white",
                !isTracing && "lg:mx-auto lg:max-w-60",
              )}
            >
              <div
                ref={canvasRef}
                data-testid="qr-preview"
                role="img"
                aria-label={isReady ? "Your QR code" : "Sample QR code"}
                className={cn("qr-canvas aspect-square w-full", art && "hidden", tooLong && "opacity-10")}
              />
              <div
                ref={engine.hostRef}
                data-testid="art-preview"
                className={cn(
                  "aspect-square w-full transition-opacity",
                  !art && "hidden",
                  (artBusy || tooLong) && !isTracing && "opacity-40",
                )}
              />
              {tooLong ? (
                <p className="absolute inset-0 flex items-center justify-center p-3 text-center text-sm font-bold sm:text-base">
                  That's too much for one QR code. Shorten your text.
                </p>
              ) : !isReady && isTracing ? (
                <button
                  type="button"
                  onClick={focusProblem}
                  className="absolute inset-0 flex items-center justify-center bg-white/85 p-6 text-center text-base font-bold"
                >
                  Add your details first, then draw here
                </button>
              ) : (
                !isReady && (
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">
                    Sample
                  </span>
                )
              )}
            </div>

            {isTracing && engine.state.drawTools.length > 0 && (
              <div role="group" aria-label="Drawing tools" className="grid grid-cols-3 gap-1.5 lg:order-1">
                {engine.state.drawTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    aria-pressed={tool.pressed}
                    disabled={tool.disabled || !isReady}
                    onClick={() => engine.pressDrawTool(tool.id)}
                    className={cn(
                      "min-h-11 rounded-lg border bg-background px-1 text-sm font-semibold disabled:text-muted-foreground/50",
                      tool.pressed && "border-primary bg-accent text-accent-foreground ring-1 ring-primary",
                    )}
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            )}

            <div className={cn("flex min-w-0 flex-col justify-between gap-2 lg:order-3", isTracing && "order-3")}>
              <Choice<Format>
                legend="File type"
                options={FORMATS.map((item) => ({ ...item, disabled: Boolean(art) && item.value !== "png" }))}
                value={format}
                onChange={setFormat}
              />
              {format === "svg" ? (
                <p className="flex-1 text-sm text-muted-foreground">Sharp at any size. Best for print.</p>
              ) : (
                <Choice<number>
                  legend="Size (pixels)"
                  options={SIZES.map((value) => ({ value, label: String(value) }))}
                  value={size}
                  onChange={setSize}
                />
              )}
              <button
                type="button"
                className="btn btn-primary w-full px-2 disabled:opacity-50"
                disabled={Boolean(art) && isReady && !artSavable}
                onClick={handleDownload}
                data-testid="button-download"
              >
                <Download className="h-5 w-5" aria-hidden />
                Download
              </button>
            </div>

            {contrastWarning && (
              <p
                role="status"
                className="col-span-full flex gap-2 rounded-lg bg-[#fff3d6] p-2.5 text-sm font-medium text-[#5c3b00] lg:order-2"
              >
                <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
                {contrastWarning}
              </p>
            )}

            {art && (
              <div className={cn("col-span-full flex min-h-11 items-center gap-2 lg:order-2", isTracing && "order-2")}>
                <p
                  role="status"
                  data-testid="art-status"
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-1.5 text-sm font-medium",
                    !artBusy && engine.state.tone === "good" && "text-[#14663a]",
                    !artBusy && engine.state.tone === "bad" && "text-destructive",
                  )}
                >
                  {engine.state.phase === "failed" ? (
                    "This style didn't load. Check your connection."
                  ) : artBusy ? (
                    "Drawing…"
                  ) : (
                    <>
                      {engine.state.tone === "good" && <CircleCheck className="h-4 w-4 shrink-0" aria-hidden />}
                      {describeArtStatus(engine.state.message)}
                    </>
                  )}
                </p>
                {!artBusy && isTooLongForArt(engine.state.message) ? (
                  <button type="button" className="btn btn-outline shrink-0 px-3 text-sm" onClick={() => setArt(null)}>
                    Use a regular style
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline shrink-0 px-3 text-sm"
                    onClick={engine.state.phase === "failed" ? engine.retry : engine.redraw}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden />
                    {engine.state.phase === "failed" ? "Try again" : isTracing ? "New pattern" : "New version"}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <section aria-label="Design" className="min-w-0 border-t p-3 sm:p-5 lg:col-start-1 lg:row-start-2">
          <StylePanel
            tab={tab}
            onTabChange={setTab}
            settings={settings}
            onSettingsChange={setSettings}
            art={art}
            onArtChange={changeArt}
            artSettings={artSettings}
            onArtSettingsChange={setArtSettings}
            artTextNote={engine.state.textNote}
          />
        </section>
      </div>
    </div>
  );
}
