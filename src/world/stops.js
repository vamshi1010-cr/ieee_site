import { SOCIETIES } from "../data/societies";

/* Every place the 3D world can be. Stops 0–15 are the home page in scroll order;
   the rest belong to single pages. `tone` is the colour of text on top of the page. */
const LIGHT = "light";
const DARK = "dark";

export const STOPS = [
  { key: "globe", bg: "#00527f", blocks: ["#ffffff", "#5db4de"], word: "IEEE", tone: LIGHT },
  { key: "logo", bg: "#f4f8fb", blocks: ["#ffffff", "#ffffff"], word: "CBIT", tone: DARK },
  ...SOCIETIES.map((s) => ({
    key: s.abbr,
    bg: s.color,
    blocks: s.blocks,
    word: s.abbr,
    tone: s.ink === "#ffffff" ? LIGHT : DARK,
  })),
  { key: "field", bg: "#00527f", blocks: ["#2a86b8", "#ffb81c"], word: "TEAM", tone: LIGHT },
  { key: "trophy", bg: "#ffa300", blocks: ["#ffffff", "#0a1c28"], word: "EVENTS", tone: DARK },
  { key: "plane", bg: "#002c47", blocks: ["#ffffff", "#5db4de"], word: "HELLO", tone: LIGHT },
  { key: "lock", bg: "#003a5d", blocks: ["#ffb81c", "#ffffff"], word: "LOGIN", tone: LIGHT },
  { key: "calendar", bg: "#ffa300", blocks: ["#ffffff", "#ba0c2f"], word: "NEW", tone: DARK },
  { key: "camera", bg: "#5b2e91", blocks: ["#ffffff", "#ffb81c"], word: "PHOTOS", tone: LIGHT },
  { key: "404", bg: "#ba0c2f", blocks: ["#ffffff", "#ffb81c"], word: "OOPS", tone: LIGHT },
];

export const HOME_STOPS = SOCIETIES.length + 5;
export const stopOf = (key) => STOPS.findIndex((s) => s.key === key);
export const societyStop = (society) => stopOf(society.abbr);
