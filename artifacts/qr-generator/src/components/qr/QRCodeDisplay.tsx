import { useMemo } from "react";
import { useQRCode } from "@/hooks/useQRCode";
import { buildQrOptions } from "@/lib/qr-render";
import { cn } from "@/lib/utils";
import type { QRSettings } from "@/data/qr-design-presets";

interface QRCodeDisplayProps {
  data: string;
  settings: QRSettings;
  /** Pixels to draw; the box itself is sized with className. */
  renderSize?: number;
  className?: string;
}

/** A small, decorative QR code, e.g. for style buttons and the mobile bar. */
export function QRCodeDisplay({ data, settings, renderSize = 160, className }: QRCodeDisplayProps) {
  const options = useMemo(() => buildQrOptions(data, settings, renderSize), [data, settings, renderSize]);
  const { ref } = useQRCode(options);

  return <div ref={ref} aria-hidden className={cn("qr-canvas overflow-hidden", className)} />;
}
