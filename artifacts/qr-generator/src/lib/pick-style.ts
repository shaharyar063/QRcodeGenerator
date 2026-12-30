import type { ArtStyleId } from "@/data/qr-art-styles";

const EVENT = "pick-qr-style";

/** Open the generator with a hand-drawn style selected, from anywhere on the page. */
export function pickArtStyle(style: ArtStyleId): void {
  window.dispatchEvent(new CustomEvent<ArtStyleId>(EVENT, { detail: style }));
}

export function onPickArtStyle(handler: (style: ArtStyleId) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<ArtStyleId>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
