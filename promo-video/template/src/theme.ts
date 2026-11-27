import { continueRender, delayRender, staticFile } from "remotion";

export const ACCENT = "#7C5CFF";
export const ACCENT_SOFT = "rgba(124,92,255,0.35)";
export const TEXT = "#EEF1F8";
export const MUTED = "#8B94AB";
export const BG = "#090D18";

// Headline font: swap for any font you have a license for (put woff2 in public/fonts and add to FONTS).
export const SERIF = "Inter, system-ui, sans-serif";
export const SANS = "Inter, system-ui, sans-serif";

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT =
  "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF";

// Inter — SIL Open Font License 1.1 (https://rsms.me/inter)
const FONTS: [string, string, string, string][] = [
  ["Inter", "e4af272ccee01ff0-s.p.woff2", "100 900", LATIN],
  ["Inter", "8e9860b6e62d6359-s.woff2", "100 900", LATIN_EXT],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  Promise.all(
    FONTS.map(([family, file, weight, unicodeRange]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, { weight, unicodeRange });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
      return face.load();
    })
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
