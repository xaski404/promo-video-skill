import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Callout } from "./Tour";
import { TEXT, ACCENT, ACCENT_SOFT, MUTED, SANS, SERIF } from "./theme";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Ornament: React.FC<{ width: number; o: number }> = ({ width, o }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: o }}>
    <div style={{ width, height: 1.5, background: `linear-gradient(90deg, transparent, ${ACCENT})` }} />
    <div style={{ width: 9, height: 9, transform: "rotate(45deg)", background: ACCENT }} />
    <div style={{ width, height: 1.5, background: `linear-gradient(90deg, ${ACCENT}, transparent)` }} />
  </div>
);

const Fade: React.FC<{ at: number; children: React.ReactNode; y?: number; style?: React.CSSProperties }> = ({ at, children, y = 24, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 200 }, durationInFrames: 22 });
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * y}px)`, ...style }}>{children}</div>;
};

// ---------------------------------------------------------------- Intro
export const Intro: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = "Twoja Firma";
  const out = interpolate(frame, [dur - 20, dur], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000" }}>
        <Img
          src={staticFile("shots/d_home_view.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.4, transform: `scale(${1.12 + frame * 0.0012})`, filter: "blur(18px)" }}
        />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.35), rgba(0,0,0,0.92) 75%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: out }}>
        <Fade at={6}>
          <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 8, color: ACCENT, textTransform: "uppercase", marginBottom: 26 }}>Nagroda / wyróżnienie</div>
        </Fade>
        <div style={{ display: "flex" }}>
          {title.split("").map((ch, i) => {
            const p = spring({ frame: frame - 14 - i * 2.2, fps, config: { damping: 14, stiffness: 120, mass: 0.6 } });
            return (
              <span
                key={i}
                style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: TEXT, display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 60}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <Fade at={40} style={{ marginTop: 18 }}>
          <div style={{ fontFamily: SERIF, fontSize: 30, letterSpacing: 18, color: ACCENT, textTransform: "uppercase" }}>Twój slogan</div>
        </Fade>
        <div style={{ marginTop: 34 }}>
          <Ornament width={interpolate(frame, [48, 80], [0, 220], { ...clamp, easing: Easing.out(Easing.cubic) })} o={interpolate(frame, [48, 60], [0, 1], clamp)} />
        </div>
        <Fade at={62} style={{ marginTop: 30 }}>
          <div style={{ fontFamily: SANS, fontSize: 28, color: TEXT, opacity: 0.85 }}>Usługa · Usługa · Usługa — Miasto</div>
        </Fade>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Questions
export const Questions: React.FC<{ dur: number; starts: number[]; pill: number }> = ({ dur, starts, pill }) => {
  const frame = useCurrentFrame();
  const qs = ["Ile to kosztuje?", "Jak szybko to zrobicie?", "Jak się z Wami skontaktować?"];
  const out = interpolate(frame, [dur - 15, dur], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Backdrop dim={0.9} />
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 200, opacity: out }}>
        {qs.map((q, i) => (
          <Fade key={q} at={starts[i]} y={30}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 76, lineHeight: 1.25, color: i === 2 ? TEXT : `rgba(238,241,248,${interpolate(frame, [starts[2], starts[2] + 20], [1, 0.55], clamp)})` }}>{q}</div>
          </Fade>
        ))}
        <Fade at={pill} style={{ marginTop: 46 }}>
          <div
            style={{
              display: "inline-block",
              padding: "16px 30px",
              borderRadius: 999,
              background: ACCENT,
              color: "#FFFFFF",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 30,
              boxShadow: "0 16px 50px rgba(124,92,255,0.35)",
            }}
          >
            Twoja Firma — wszystko w jednym miejscu
          </div>
        </Fade>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Devices
const Scroller: React.FC<{ src: string; cssW: number; cssH: number; w: number; h: number; from: number; to: number; start: number; end: number }> = ({ src, cssW, cssH, w, h, from, to, start, end }) => {
  const frame = useCurrentFrame();
  const s = w / cssW;
  const y = interpolate(frame, [start, end], [from, Math.min(to, cssH - h / s)], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#0B0B0B" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: -y * s, width: w }} />
    </div>
  );
};

export const Devices: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lap = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 90 } });
  const tab = spring({ frame: frame - 18, fps, config: { damping: 15, stiffness: 90 } });
  const ph = spring({ frame: frame - 32, fps, config: { damping: 12, stiffness: 100 } });
  const calloutIn = interpolate(frame, [70, 88], [0, 1], clamp);
  const out = interpolate(frame, [dur - 17, dur], [1, 0], clamp);

  // laptop
  const LW = 980, LH = 612;
  // tablet portrait 820x1180 css
  const TW = 410, TH = 590;
  // phone 390x844 css
  const PW = 250, PH = 541;

  return (
    <AbsoluteFill>
      <Backdrop dim={0.88} />
      <AbsoluteFill style={{ opacity: out }}>
        <Fade at={0} style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: TEXT }}>Wygodna na każdym ekranie</div>
        </Fade>

        {/* Laptop */}
        <div style={{ position: "absolute", left: 130, top: 195, transform: `translateY(${(1 - lap) * 500}px)`, opacity: Math.min(1, lap * 1.5) }}>
          <div style={{ padding: 16, paddingBottom: 18, background: "#1B1A19", borderRadius: "22px 22px 6px 6px", boxShadow: "0 0 0 2px #2D2B29, 0 40px 90px rgba(0,0,0,0.6)" }}>
            <div style={{ borderRadius: 6, overflow: "hidden" }}>
              <Scroller src="shots/d_home_full.png" cssW={1440} cssH={4609} w={LW} h={LH} from={0} to={2700} start={60} end={270} />
            </div>
          </div>
          <div style={{ width: LW + 32 + 120, marginLeft: -60, height: 22, background: "linear-gradient(#3A3836, #1E1D1C)", borderRadius: "0 0 26px 26px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />
        </div>

        {/* Tablet */}
        <div style={{ position: "absolute", left: 1160, top: 250, transform: `translateX(${(1 - tab) * 700}px) rotate(${(1 - tab) * 6}deg)` }}>
          <div style={{ padding: 18, background: "#141312", borderRadius: 38, boxShadow: "0 0 0 2px #34312E, 0 40px 90px rgba(0,0,0,0.65)" }}>
            <div style={{ borderRadius: 18, overflow: "hidden" }}>
              <Scroller src="shots/t_home_full.png" cssW={820} cssH={6354} w={TW} h={TH} from={0} to={3500} start={70} end={275} />
            </div>
          </div>
        </div>

        {/* Phone */}
        <div style={{ position: "absolute", left: 1500, top: 380, transform: `translateX(${(1 - ph) * 600}px) rotate(${(1 - ph) * 10}deg)` }}>
          <div style={{ padding: 11, background: "#0E0D0C", borderRadius: 48, boxShadow: "0 0 0 2.5px #3A3633, 0 40px 90px rgba(0,0,0,0.75)" }}>
            <div style={{ borderRadius: 38, overflow: "hidden", position: "relative" }}>
              <Scroller src="shots/m_home_full.png" cssW={390} cssH={7025} w={PW} h={PH} from={0} to={4300} start={80} end={275} />
              <div style={{ position: "absolute", top: 9, left: PW / 2 - 40, width: 80, height: 22, borderRadius: 12, background: "#000" }} />
            </div>
          </div>
        </div>

        <Callout title="Komputer, tablet i telefon" body="Układ sam dopasowuje się do ekranu — kontakt zawsze pod ręką." x={170} y={900} opacity={calloutIn} lift={(1 - calloutIn) * 18} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Outro
export const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 4, fps, config: { damping: 200 }, durationInFrames: 30 });
  const fadeEnd = interpolate(frame, [dur - 15, dur], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000" }}>
        <Img src={staticFile("shots/d_oferta_view.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.32, filter: "blur(18px)", transform: `scale(${1.12 + frame * 0.0008})` }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0.4), rgba(0,0,0,0.93) 72%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: fadeEnd }}>
        <div style={{ transform: `scale(${0.9 + 0.1 * logo})`, opacity: logo, textAlign: "center" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 120, color: TEXT }}>Twoja Firma</div>
          <div style={{ fontFamily: SERIF, fontSize: 26, letterSpacing: 16, color: ACCENT, textTransform: "uppercase", marginTop: 6 }}>Twój slogan</div>
        </div>
        <div style={{ marginTop: 34 }}>
          <Ornament width={interpolate(frame, [20, 50], [0, 200], { ...clamp, easing: Easing.out(Easing.cubic) })} o={interpolate(frame, [20, 30], [0, 1], clamp)} />
        </div>
        <Fade at={34} style={{ marginTop: 36 }}>
          <div style={{ display: "flex", gap: 22 }}>
            {[
              ["Telefon", "+48 600 000 000"],
              ["E-mail", "kontakt@example.com"],
            ].map(([k, v], i) => (
              <div
                key={k}
                style={{
                  padding: "18px 30px",
                  borderRadius: 16,
                  background: i === 0 ? ACCENT : "rgba(17,23,39,0.9)",
                  border: `1.5px solid ${i === 0 ? ACCENT : ACCENT_SOFT}`,
                  color: i === 0 ? "#FFFFFF" : TEXT,
                  textAlign: "center",
                }}
              >
                <div style={{ fontFamily: SANS, fontSize: 20, opacity: 0.8 }}>{k}</div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36 }}>{v}</div>
              </div>
            ))}
          </div>
        </Fade>
        <Fade at={52} style={{ marginTop: 34 }}>
          <div style={{ fontFamily: SANS, fontSize: 24, color: MUTED, textAlign: "center", lineHeight: 1.6 }}>
            ul. Łagiewnicka 38/8 · ul. Chorzowska 35 · Świętochłowice
            <br />
            <span style={{ color: ACCENT, fontWeight: 600 }}>twoja-strona.pl</span>
          </div>
        </Fade>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
