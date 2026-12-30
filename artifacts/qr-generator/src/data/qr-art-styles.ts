export type ArtStyleId = "write" | "trace" | "splat" | "critters" | "icons" | "scribble";

export interface ArtStyle {
  id: ArtStyleId;
  label: string;
  image: string;
  /** Shown on the home page. */
  about: string;
}

/** Hand-drawn styles, made by the engine in public/doodle-qr. Ids match the engine's own. */
export const artStyles: ArtStyle[] = [
  { id: "write", label: "Written", image: "/doodle-qr/img/write.webp", about: "Your message is the code" },
  { id: "splat", label: "Paint", image: "/doodle-qr/img/splat.webp", about: "Paint splashes with cats, ghosts or frogs" },
  { id: "critters", label: "Critters", image: "/doodle-qr/img/critters.webp", about: "Built from tiny creatures" },
  { id: "icons", label: "Icons", image: "/doodle-qr/img/icons.webp", about: "Built from little pictures" },
  { id: "scribble", label: "Scribble", image: "/doodle-qr/img/scribble.webp", about: "Quick zigzag pen lines" },
  { id: "trace", label: "Trace", image: "/doodle-qr/img/trace.webp", about: "Draw the code with your finger" },
];

export const artInks = [
  { label: "Black", colors: ["#0c0c10"] },
  { label: "Red, blue and green", colors: ["#b51a33", "#1c49ae", "#12733f"] },
  { label: "Plum, teal and orange", colors: ["#8a1f8f", "#1b5a86", "#b0341a"] },
  { label: "Blue", colors: ["#1d3fae"] },
  { label: "Red", colors: ["#a5123c"] },
  { label: "Green", colors: ["#0d5c46"] },
  { label: "Purple", colors: ["#6a1f9c"] },
  { label: "Brown", colors: ["#7a3410"] },
];

export const artPapers = [
  { label: "White", color: "#ffffff" },
  { label: "Cream", color: "#fff4d4" },
  { label: "Pink", color: "#ffe3ea" },
  { label: "Sky", color: "#dff3ff" },
  { label: "Mint", color: "#e2f8e4" },
  { label: "Sand", color: "#f1e6d6" },
];

export const artCasts = [
  { id: "cats", label: "Cats" },
  { id: "ghosts", label: "Ghosts" },
  { id: "frogs", label: "Frogs" },
  { id: "none", label: "None" },
];

export interface ArtSettings {
  text: string;
  ink: number;
  paper: number;
  pen: number;
  density: number;
  cast: string;
}

export const DEFAULT_ART_SETTINGS: ArtSettings = {
  text: "Hi! come and see my epic website",
  ink: 0,
  paper: 0,
  pen: 50,
  density: 3,
  cast: "cats",
};
