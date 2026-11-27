import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { PageTour } from "./Tour";
import { Devices, Intro, Outro, Questions } from "./Scenes";
import { loadFonts } from "./theme";
import vo from "./vo.json";

loadFonts();

const FPS = 30;
const T = 18; // transition length in frames
const V = vo as Record<string, { dur: number; speechEnd: number; text: string }>;
const len = (k: string) => Math.ceil(V[k].dur * FPS);

// Stretch a scene so every narration clip finishes before the next anchor.
type Plan = { keys: string[]; anchors: number[]; end: number };
const plan = ({ keys, anchors, end }: Plan) => {
  const starts: number[] = [];
  keys.forEach((k, i) => {
    if (i === 0) starts.push(anchors[0]);
    else starts.push(Math.max(starts[i - 1] + (anchors[i] - anchors[i - 1]), starts[i - 1] + len(keys[i - 1]) + 8));
  });
  const last = keys.length - 1;
  const dur = Math.max(starts[last] + (end - anchors[last]), starts[last] + len(keys[last]) + 24);
  const timeMap: [number[], number[]] = [
    [0, ...starts, dur],
    [0, ...anchors, end],
  ];
  return { starts, dur, timeMap, keys };
};

const P = {
  intro: plan({ keys: ["intro"], anchors: [22], end: 130 }),
  questions: plan({ keys: ["questions"], anchors: [8], end: 140 }),
  home: plan({ keys: ["home1", "home2", "home3", "home4", "home5", "home6"], anchors: [95, 255, 380, 446, 630, 755], end: 840 }),
  pakiety: plan({ keys: ["cat1", "cat2", "cat3"], anchors: [30, 170, 286], end: 330 }),
  oferta: plan({ keys: ["prz1", "prz2", "prz3"], anchors: [30, 150, 248], end: 290 }),
  devices: plan({ keys: ["devices"], anchors: [40], end: 285 }),
  outro: plan({ keys: ["outro"], anchors: [20], end: 180 }),
};

export const TOTAL = Object.values(P).reduce((a, p) => a + p.dur, 0) - 6 * T;

const Voice: React.FC<{ p: ReturnType<typeof plan> }> = ({ p }) => (
  <>
    {p.keys.map((k, i) => (
      <Sequence key={k} from={p.starts[i]} layout="none">
        <Audio src={staticFile(`vo/${k}.mp3`)} />
      </Sequence>
    ))}
  </>
);

// Questions appear as they are spoken (by text share of the clip).
const qTexts = ["Ile to kosztuje?", "Jak szybko to zrobicie?", "Jak się z Wami skontaktować?"];
const qTotal = qTexts.join(" ").length;
const qStarts = qTexts.map((_, i) => P.questions.starts[0] + Math.round((qTexts.slice(0, i).join(" ").length / qTotal) * V.questions.speechEnd * FPS) - 4);
const qPill = P.questions.starts[0] + Math.round(V.questions.speechEnd * FPS) + 4;

const Home: React.FC = () => (
  <PageTour
    url="twoja-strona.pl"
    src="shots/d_home_full.png"
    timeMap={P.home.timeMap}
    cam={[
      { f: 0, x: 0, y: 0, w: 1440 },
      { f: 40, x: 0, y: 0, w: 1440 },
      { f: 95, x: 330, y: 110, w: 780 },
      { f: 150, x: 330, y: 110, w: 780 },
      { f: 190, x: 0, y: 0, w: 1440 },
      { f: 205, x: 0, y: 0, w: 1440 },
      { f: 255, x: 120, y: 1030, w: 1200 },
      { f: 330, x: 120, y: 1030, w: 1200 },
      { f: 380, x: 60, y: 1530, w: 1320 },
      { f: 580, x: 60, y: 1530, w: 1320 },
      { f: 630, x: 60, y: 2700, w: 1320 },
      { f: 710, x: 60, y: 2700, w: 1320 },
      { f: 755, x: 60, y: 3420, w: 1320 },
    ]}
    highlights={[
      { from: 100, to: 150, rect: { x: 540, y: 228, w: 360, h: 160 }, title: "Wyróżnienie", body: "Najważniejszy wyróżnik firmy — widać go od pierwszej sekundy.", side: "right" },
      { from: 262, to: 328, rect: { x: 336, y: 1104, w: 768, h: 300 }, title: "Otwarte codziennie", body: "Godziny otwarcia i telefon od razu na górze strony.", side: "right" },
      { from: 386, to: 445, rect: { x: 96, y: 1622, w: 260, h: 454 }, title: "Pełna oferta", body: "Wszystkie usługi w jednym miejscu, z opisem i ceną.", side: "right" },
      { from: 500, to: 575, rect: { x: 388, y: 1566, w: 956, h: 640 }, title: "Działa jak aplikacja", body: "Klikasz kategorię — szczegóły pojawiają się od razu.", side: "left" },
      { from: 636, to: 708, rect: { x: 96, y: 2800, w: 1248, h: 430 }, title: "Opinie klientów", body: "Prawdziwe recenzje widoczne na stronie.", side: "top" },
      { from: 760, to: 835, rect: { x: 200, y: 3595, w: 1040, h: 485 }, title: "Dwa adresy, jeden klik", body: "Adres, telefon i nawigacja jednym kliknięciem.", side: "top" },
    ]}
    cursor={[
      { f: 150, x: 1000, y: 820 },
      { f: 185, x: 640, y: 660 },
      { f: 200, x: 640, y: 660 },
      { f: 440, x: 700, y: 1900 },
      { f: 470, x: 205, y: 2004 },
      { f: 500, x: 205, y: 2004 },
    ]}
    cursorShow={[150, 500]}
    clicks={[190, 474]}
    overlays={[{ src: "shots/detail.png", rect: { x: 0, y: 1540, w: 1440, h: 900 }, from: 478, to: 590 }]}
  />
);

const Pakiety: React.FC = () => (
  <PageTour
    url="twoja-strona.pl/oferta"
    src="shots/d_pakiety_full.png"
    backdrop="shots/d_pakiety_view.png"
    timeMap={P.pakiety.timeMap}
    cam={[
      { f: 0, x: 0, y: 0, w: 1440 },
      { f: 120, x: 0, y: 0, w: 1440 },
      { f: 170, x: 60, y: 800, w: 1320 },
      { f: 245, x: 60, y: 800, w: 1320 },
      { f: 290, x: 60, y: 2140, w: 1320 },
    ]}
    highlights={[
      { from: 38, to: 118, rect: { x: 330, y: 150, w: 780, h: 250 }, title: "Pakiety z dowozem", body: "Pakiety na każdą okazję — zamówienie jednym telefonem.", side: "right" },
      { from: 176, to: 244, rect: { x: 140, y: 842, w: 570, h: 625 }, title: "Pakiety i ceny", body: "Jasne ceny i liczba porcji — bez dopytywania.", side: "right" },
      { from: 292, to: 345, rect: { x: 140, y: 2200, w: 1160, h: 575 }, title: "Najpopularniejszy pakiet", body: "Krótki opis najczęściej wybieranej usługi.", side: "top" },
    ]}
  />
);

const Kontakt: React.FC = () => (
  <PageTour
    url="twoja-strona.pl/kontakt"
    src="shots/d_oferta_full.png"
    backdrop="shots/d_oferta_view.png"
    timeMap={P.oferta.timeMap}
    cam={[
      { f: 0, x: 0, y: 0, w: 1440 },
      { f: 110, x: 0, y: 0, w: 1440 },
      { f: 150, x: 60, y: 520, w: 1320 },
      { f: 212, x: 60, y: 520, w: 1320 },
      { f: 250, x: 60, y: 2380, w: 1320 },
    ]}
    highlights={[
      { from: 36, to: 108, rect: { x: 330, y: 140, w: 780, h: 260 }, title: "Kontakt", body: "Formularz, telefon i mapa dojazdu w jednym miejscu.", side: "right" },
      { from: 156, to: 210, rect: { x: 205, y: 660, w: 1030, h: 195 }, title: "Dla kogo", body: "Dla klientów indywidualnych i firm.", side: "bottom" },
      { from: 254, to: 305, rect: { x: 205, y: 2410, w: 1030, h: 300 }, title: "3 kroki do współpracy", body: "Telefon, krótka rozmowa i gotowe.", side: "bottom" },
    ]}
  />
);

const Scene: React.FC<{ p: ReturnType<typeof plan>; children: React.ReactNode }> = ({ p, children }) => (
  <AbsoluteFill>
    {children}
    <Voice p={p} />
  </AbsoluteFill>
);

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={P.intro.dur}>
        <Scene p={P.intro}><Intro dur={P.intro.dur} /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.questions.dur}>
        <Scene p={P.questions}><Questions dur={P.questions.dur} starts={qStarts} pill={qPill} /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.home.dur}>
        <Scene p={P.home}><Home /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.pakiety.dur}>
        <Scene p={P.pakiety}><Pakiety /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.oferta.dur}>
        <Scene p={P.oferta}><Kontakt /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.devices.dur}>
        <Scene p={P.devices}><Devices dur={P.devices.dur} /></Scene>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={P.outro.dur}>
        <Scene p={P.outro}><Outro dur={P.outro.dur} /></Scene>
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
