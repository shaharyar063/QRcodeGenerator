import type { Options } from "qr-code-styling";
import { DEFAULT_QR_SETTINGS, type QRSettings } from "@/data/qr-design-presets";

/** Most bytes a QR code holds at each error correction level. */
const CAPACITY = { H: 1273, Q: 1663, M: 2331, L: 2953 } as const;
type Level = keyof typeof CAPACITY;

function utf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** The QR library keeps only the low byte of each character, so hand it UTF-8 bytes. */
function toByteString(text: string): string {
  return Array.from(utf8(text), (byte) => String.fromCharCode(byte)).join("");
}

export function isTooLong(data: string): boolean {
  return utf8(data).length > CAPACITY.L;
}

/** A logo hides part of the code, so it gets the strongest correction that still fits. */
function pickLevel(data: string, hasLogo: boolean): Level {
  const size = utf8(data).length;
  const levels: Level[] = hasLogo ? ["H", "Q", "M", "L"] : ["Q", "M", "L"];
  return levels.find((level) => size <= CAPACITY[level]) ?? "L";
}

export function buildQrOptions(data: string, settings: QRSettings, size: number): Partial<Options> {
  const margin = settings.margin ?? DEFAULT_QR_SETTINGS.margin ?? 10;
  return {
    ...settings,
    data: toByteString(data),
    width: size,
    height: size,
    margin: scaleQrMargin(margin, size),
    qrOptions: { errorCorrectionLevel: pickLevel(data, Boolean(settings.image)) },
  } as Partial<Options>;
}

/** Margin is chosen for a 300px code; keep it in proportion at other sizes. */
export function scaleQrMargin(margin: number, size: number): number {
  return Math.round(margin * (size / 300));
}

function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return 0;
  const value = parseInt(match[1], 16);
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Scanners need a dark code on a clearly lighter background. */
export function getContrastWarning(settings: QRSettings): string | null {
  const background = luminance(settings.backgroundOptions?.color ?? "#ffffff");
  const inks = [settings.dotsOptions?.color, settings.cornersSquareOptions?.color].map((color) =>
    luminance(color ?? "#000000"),
  );
  if (inks.some((ink) => ink >= background)) {
    return "The code is lighter than its background. Many phones can't scan that.";
  }
  if (inks.some((ink) => (background + 0.05) / (ink + 0.05) < 3.5)) {
    return "These colors are too similar to scan well. Use a darker code or a lighter background.";
  }
  return null;
}
