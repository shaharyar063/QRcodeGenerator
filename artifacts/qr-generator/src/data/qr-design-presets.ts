export type QRSettings = {
  dotsOptions?: { color?: string; type?: string };
  backgroundOptions?: { color?: string };
  cornersSquareOptions?: { type?: string; color?: string };
  cornersDotOptions?: { type?: string; color?: string };
  imageOptions?: { margin?: number; imageSize?: number };
  qrOptions?: { errorCorrectionLevel?: string };
  width?: number;
  height?: number;
  margin?: number;
  image?: string;
};

export const DEFAULT_QR_SETTINGS: QRSettings = {
  dotsOptions: { color: "#000000", type: "rounded" },
  backgroundOptions: { color: "#ffffff" },
  cornersSquareOptions: { type: "extra-rounded", color: "#000000" },
  cornersDotOptions: { type: "dot", color: "#000000" },
  imageOptions: { margin: 10, imageSize: 0.4 },
  qrOptions: { errorCorrectionLevel: "Q" },
  width: 280,
  height: 280,
  margin: 10,
};

export interface QRDesignPreset {
  id: string;
  label: string;
  settings: QRSettings;
}

/** Dot and corner shapes: Classic, Rounded, Classy, Smooth, Circles */
export const qrDesignPresets: QRDesignPreset[] = [
  {
    id: "classic",
    label: "Classic",
    settings: {
      dotsOptions: { type: "square" },
      cornersSquareOptions: { type: "square" },
      cornersDotOptions: { type: "square" },
    },
  },
  {
    id: "rounded",
    label: "Rounded",
    settings: {
      dotsOptions: { type: "rounded" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" },
    },
  },
  {
    id: "classy",
    label: "Classy",
    settings: {
      dotsOptions: { type: "classy-rounded" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" },
    },
  },
  {
    id: "smooth",
    label: "Smooth",
    settings: {
      dotsOptions: { type: "extra-rounded" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" },
    },
  },
  {
    id: "circles",
    label: "Circles",
    settings: {
      dotsOptions: { type: "dots" },
      cornersSquareOptions: { type: "dot" },
      cornersDotOptions: { type: "dot" },
    },
  },
];

export function applyStylePreset(current: QRSettings, preset: QRDesignPreset): QRSettings {
  const fg = current.dotsOptions?.color ?? "#000000";
  const sq = current.cornersSquareOptions?.color ?? fg;
  const dot = current.cornersDotOptions?.color ?? fg;

  return {
    ...current,
    dotsOptions: {
      ...current.dotsOptions,
      ...preset.settings.dotsOptions,
      color: current.dotsOptions?.color ?? fg,
    },
    cornersSquareOptions: {
      ...current.cornersSquareOptions,
      ...preset.settings.cornersSquareOptions,
      color: current.cornersSquareOptions?.color ?? sq,
    },
    cornersDotOptions: {
      ...current.cornersDotOptions,
      ...preset.settings.cornersDotOptions,
      color: current.cornersDotOptions?.color ?? dot,
    },
  };
}

export function detectActivePreset(settings: QRSettings): string {
  const match = qrDesignPresets.find((preset) => {
    const applied = applyStylePreset(
      {
        ...DEFAULT_QR_SETTINGS,
        dotsOptions: { color: "#000", type: "square" },
        cornersSquareOptions: { color: "#000", type: "square" },
        cornersDotOptions: { color: "#000", type: "square" },
      },
      preset,
    );
    return (
      settings.dotsOptions?.type === applied.dotsOptions?.type &&
      settings.cornersSquareOptions?.type === applied.cornersSquareOptions?.type &&
      settings.cornersDotOptions?.type === applied.cornersDotOptions?.type
    );
  });
  return match?.id ?? "custom";
}

/** Ready-made colors that all scan well on a white background. */
export const qrInkColors = [
  { label: "Black", color: "#000000" },
  { label: "Navy", color: "#0b1f4d" },
  { label: "Blue", color: "#0b4fd6" },
  { label: "Teal", color: "#0b6163" },
  { label: "Green", color: "#17693a" },
  { label: "Purple", color: "#5b2a9d" },
  { label: "Red", color: "#b3152c" },
  { label: "Brown", color: "#6b3a1c" },
] as const;
