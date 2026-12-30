import { useCallback, useEffect, useRef, useState } from "react";
import type { ArtSettings, ArtStyleId } from "@/data/qr-art-styles";

/*
 * Runs the hand-drawn QR engine (public/doodle-qr, used unmodified) as a canvas.
 * Its own panel is hidden, and our controls work it through that panel's inputs.
 */

const BASE = "/doodle-qr/";
const ENGINE_SAMPLE_LINK = "https://example.com";

const CANVAS_ONLY = `
  #bar, #side { display: none !important; }
  #box { display: block !important; border: 0; border-radius: 0; }
  #stage { padding: 0 !important; background: none; }
  #frame { max-width: none; border-radius: 0; }
`;

let loading: Promise<void> | null = null;
function loadEngine(): Promise<void> {
  if (customElements.get("doodle-qr")) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${BASE}doodle-qr.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("The hand-drawn style engine did not load"));
    };
    document.head.append(script);
  });
  return loading;
}

export interface DrawTool {
  id: string;
  label: string;
  pressed: boolean;
  disabled: boolean;
}

export interface ArtState {
  phase: "loading" | "drawing" | "ready" | "failed";
  message: string;
  tone: "neutral" | "good" | "bad";
  canSave: boolean;
  /** How many letters suit the current link. */
  textNote: string;
  drawTools: DrawTool[];
}

const INITIAL: ArtState = {
  phase: "loading",
  message: "",
  tone: "neutral",
  canSave: false,
  textNote: "",
  drawTools: [],
};

interface ArtEngineOptions {
  /** null keeps the engine off, so it is only downloaded when someone picks one of its styles. */
  style: ArtStyleId | null;
  content: string;
  settings: ArtSettings;
}

export function useArtEngine({ style, content, settings }: ArtEngineOptions) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const [state, setState] = useState<ArtState>(INITIAL);
  const [attempt, setAttempt] = useState(0);
  const active = style !== null;
  // The engine refuses its own sample address, so send the same page written differently.
  const link = content === ENGINE_SAMPLE_LINK ? `${content}/` : content;
  const latestLink = useRef(link);
  latestLink.current = link;

  useEffect(() => {
    if (!active) return;
    let element: HTMLElement | null = null;
    let observer: MutationObserver | null = null;
    let cancelled = false;
    setState(INITIAL);

    loadEngine().then(
      () => {
        if (cancelled || !hostRef.current) return;
        element = document.createElement("doodle-qr");
        element.setAttribute("base", BASE);
        element.setAttribute("link", latestLink.current);
        hostRef.current.replaceChildren(element);
        const shadow = element.shadowRoot!;
        const css = document.createElement("style");
        css.textContent = CANVAS_ONLY;
        shadow.append(css);

        const get = (id: string) => shadow.getElementById(id)!;
        const read = (records: MutationRecord[] = []) => {
          const chip = get("chip");
          // Every finished drawing rewrites the status line, even when the words stay the same.
          const finished = records.some((record) => chip.contains(record.target));
          setState((previous) => ({
            phase: finished ? "ready" : previous.phase === "loading" ? "drawing" : previous.phase,
            message: chip.textContent?.trim() ?? "",
            tone: chip.classList.contains("good") ? "good" : chip.classList.contains("bad") ? "bad" : "neutral",
            canSave: !(get("save") as HTMLButtonElement).disabled,
            textNote: get("textnote").textContent ?? "",
            drawTools: Array.from(get("drawtools").querySelectorAll<HTMLButtonElement>("[data-d]"), (button) => ({
              id: button.dataset.d!,
              label: button.textContent!.trim(),
              pressed: button.getAttribute("aria-pressed") === "true",
              disabled: button.disabled,
            })),
          }));
        };
        observer = new MutationObserver(read);
        for (const id of ["chip", "save", "drawtools", "textnote"]) {
          observer.observe(get(id), { childList: true, subtree: true, characterData: true, attributes: true });
        }
        read();
        // A refusal can come before we start listening, and no further news would follow it.
        if (get("chip").classList.contains("bad")) setState((previous) => ({ ...previous, phase: "ready" }));
        setRoot(shadow);
      },
      () => !cancelled && setState({ ...INITIAL, phase: "failed" }),
    );

    return () => {
      cancelled = true;
      observer?.disconnect();
      element?.remove();
      setRoot(null);
    };
  }, [active, attempt]);

  /** Until the engine reports back, the picture on screen is out of date and must not be saved. */
  const markDrawing = useCallback(() => {
    setState((previous) => ({ ...previous, phase: "drawing" }));
  }, []);

  const press = useCallback((container: string, value: string | number) => {
    root?.querySelector<HTMLButtonElement>(`#${container} [data-v="${value}"]`)?.click();
  }, [root]);

  const type = useCallback((id: string, value: string | number) => {
    const input = root?.getElementById(id) as HTMLInputElement | null | undefined;
    if (!input || input.value === String(value)) return false;
    input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, [root]);

  useEffect(() => {
    const host = root?.host;
    if (!host || host.getAttribute("link") === link) return;
    markDrawing();
    host.setAttribute("link", link);
  }, [root, link, markDrawing]);

  useEffect(() => {
    const current = root?.querySelector<HTMLButtonElement>('#styles [aria-pressed="true"]')?.dataset.v;
    if (!root || !style || current === style) return;
    markDrawing();
    press("styles", style);
  }, [root, style, press, markDrawing]);

  useEffect(() => {
    if (type("text", settings.text) && style === "write") markDrawing();
  }, [settings.text, style, type, markDrawing]);
  useEffect(() => {
    if (type("pen", settings.pen)) markDrawing();
  }, [settings.pen, type, markDrawing]);
  useEffect(() => {
    if (type("density", settings.density)) markDrawing();
  }, [settings.density, type, markDrawing]);
  useEffect(() => press("inks", settings.ink), [settings.ink, press]);
  useEffect(() => press("papers", settings.paper), [settings.paper, press]);
  useEffect(() => {
    const current = root?.querySelector<HTMLButtonElement>('#casts [aria-pressed="true"]')?.dataset.v;
    if (!root || current === settings.cast) return;
    markDrawing();
    press("casts", settings.cast);
  }, [root, settings.cast, press, markDrawing]);

  const redraw = useCallback(() => {
    markDrawing();
    root?.getElementById("again")?.click();
  }, [root, markDrawing]);

  const pressDrawTool = useCallback((id: string) => {
    root?.querySelector<HTMLButtonElement>(`#drawtools [data-d="${id}"]`)?.click();
  }, [root]);

  const download = useCallback((size: number) => {
    root?.host.setAttribute("size", String(size));
    root?.getElementById("save")?.click();
  }, [root]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { hostRef, state, redraw, pressDrawTool, download, retry };
}
