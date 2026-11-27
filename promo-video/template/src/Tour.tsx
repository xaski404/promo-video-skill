import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BG, TEXT, ACCENT, ACCENT_SOFT, MUTED, SANS, SERIF } from "./theme";

export type Rect = { x: number; y: number; w: number; h: number };
export type CamKey = { f: number; x: number; y: number; w: number };
export type Highlight = { from: number; to: number; rect: Rect; title: string; body: string; side?: "right" | "left" | "top" | "bottom" };
export type CursorKey = { f: number; x: number; y: number };
export type Overlay = { src: string; rect: Rect; from: number; to?: number };

// Browser window geometry on the 1920x1080 canvas
export const WIN = { x: 120, y: 70, w: 1680, h: 940, bar: 52 };
const VW = WIN.w;
const VH = WIN.h - WIN.bar;

const ease = Easing.bezier(0.65, 0, 0.35, 1);

const camAt = (f: number, keys: CamKey[]) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ease((f - a.f) / Math.max(1, b.f - a.f));
      return { f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t };
    }
  }
  return keys[keys.length - 1];
};

const cursorAt = (f: number, keys: CursorKey[]) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ease((f - a.f) / Math.max(1, b.f - a.f));
      return { f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
  }
  return keys[keys.length - 1];
};

export const Backdrop: React.FC<{ photo?: string; dim?: number }> = ({ photo = "shots/d_home_view.png", dim = 0.82 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Img
        src={staticFile(photo)}
        style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(26px) saturate(1.1)", transform: `scale(${1.15 + frame * 0.0004})`, opacity: 1 - dim }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(124,92,255,0.10), rgba(0,0,0,0) 60%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Callout: React.FC<{ title: string; body: string; x: number; y: number; opacity: number; lift: number }> = ({ title, body, x, y, opacity, lift }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y + lift,
      width: 440,
      padding: "22px 26px",
      borderRadius: 18,
      background: "rgba(18,16,13,0.94)",
      border: `1.5px solid ${ACCENT_SOFT}`,
      boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.03) inset",
      opacity,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
      <div style={{ width: 10, height: 10, borderRadius: 5, background: ACCENT, boxShadow: `0 0 14px ${ACCENT}` }} />
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: TEXT, lineHeight: 1.15 }}>{title}</div>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 21, lineHeight: 1.45, color: MUTED }}>{body}</div>
  </div>
);

const Cursor: React.FC<{ x: number; y: number; press: number; ring: number; opacity: number }> = ({ x, y, press, ring, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, pointerEvents: "none" }}>
    {ring > 0 && ring < 1 && (
      <div
        style={{
          position: "absolute",
          left: -40 * ring,
          top: -40 * ring,
          width: 80 * ring,
          height: 80 * ring,
          borderRadius: "50%",
          border: `3px solid ${ACCENT}`,
          opacity: 1 - ring,
        }}
      />
    )}
    <svg width="40" height="40" viewBox="0 0 24 24" style={{ transform: `scale(${1 - press * 0.18})`, transformOrigin: "4px 3px", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.5))" }}>
      <path d="M4 3 L4 20 L8.6 15.6 L11.6 22 L14.4 20.8 L11.4 14.6 L18 14.6 Z" fill="white" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  </div>
);

export const BrowserFrame: React.FC<{ url: string; children: React.ReactNode; enter?: number }> = ({ url, children, enter = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: WIN.x,
      top: WIN.y,
      width: WIN.w,
      height: WIN.h,
      borderRadius: 20,
      overflow: "hidden",
      background: "#111",
      boxShadow: "0 40px 120px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)",
      transform: `translateY(${(1 - enter) * 80}px) scale(${0.96 + 0.04 * enter})`,
      opacity: enter,
    }}
  >
    <div style={{ height: WIN.bar, background: "#1A1816", display: "flex", alignItems: "center", padding: "0 22px", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
      ))}
      <div
        style={{
          marginLeft: 24,
          flex: 1,
          maxWidth: 720,
          height: 32,
          borderRadius: 10,
          background: "#0E0D0C",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 10,
          fontFamily: SANS,
          fontSize: 17,
          color: MUTED,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2.4">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        {url}
      </div>
    </div>
    <div style={{ position: "relative", width: VW, height: VH, overflow: "hidden", background: "#0B0B0B" }}>{children}</div>
  </div>
);

export const PageTour: React.FC<{
  url: string;
  src: string;
  cam: CamKey[];
  highlights?: Highlight[];
  cursor?: CursorKey[];
  clicks?: number[];
  cursorShow?: [number, number];
  overlays?: Overlay[];
  backdrop?: string;
  timeMap?: [number[], number[]];
}> = ({ url, src, cam, highlights = [], cursor, clicks = [], cursorShow, overlays = [], backdrop, timeMap }) => {
  const realFrame = useCurrentFrame();
  const frame = timeMap ? interpolate(realFrame, timeMap[0], timeMap[1], { extrapolateRight: "extend" }) : realFrame;
  const { fps } = useVideoConfig();
  const c = camAt(frame, cam);
  const s = VW / c.w;
  const toScreen = (px: number, py: number) => ({ x: (px - c.x) * s, y: (py - c.y) * s });

  const enter = spring({ frame: realFrame, fps, config: { damping: 200 }, durationInFrames: 24 });

  // active highlight
  const active = highlights.find((h) => frame >= h.from - 12 && frame <= h.to + 12);
  let hl: React.ReactNode = null;
  let callout: React.ReactNode = null;
  if (active) {
    const inP = interpolate(frame, [active.from - 12, active.from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const outP = interpolate(frame, [active.to - 6, active.to + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const o = Math.min(inP, outP);
    const pad = 14;
    const p = toScreen(active.rect.x, active.rect.y);
    const r = { x: p.x - pad, y: p.y - pad, w: active.rect.w * s + pad * 2, h: active.rect.h * s + pad * 2 };
    const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
    hl = (
      <div
        style={{
          position: "absolute",
          left: r.x,
          top: r.y,
          width: r.w,
          height: r.h,
          borderRadius: 18,
          boxShadow: `0 0 0 4000px rgba(0,0,0,${0.62 * o})`,
          border: `3px solid rgba(124,92,255,${o})`,
          outline: `${6 + pulse * 4}px solid rgba(124,92,255,${0.18 * o})`,
          transform: `scale(${0.97 + 0.03 * inP})`,
        }}
      />
    );
    // callout position on full canvas
    const side = active.side ?? "right";
    const cw = 440;
    const ch = 170;
    const gx = WIN.x;
    const gy = WIN.y + WIN.bar;
    let cx = gx + r.x + r.w + 28;
    let cy = gy + r.y + r.h / 2 - ch / 2;
    if (side === "left") cx = gx + r.x - cw - 28;
    if (side === "bottom") {
      cx = gx + r.x + r.w / 2 - cw / 2;
      cy = gy + r.y + r.h + 24;
    }
    if (side === "top") {
      cx = gx + r.x + r.w / 2 - cw / 2;
      cy = gy + r.y - ch - 24;
    }
    cx = Math.max(40, Math.min(1920 - cw - 40, cx));
    cy = Math.max(90, Math.min(1080 - ch - 40, cy));
    callout = <Callout title={active.title} body={active.body} x={cx} y={cy} opacity={o} lift={(1 - inP) * 18} />;
  }

  let cur: React.ReactNode = null;
  if (cursor && cursorShow) {
    const pos = cursorAt(frame, cursor);
    const sp = toScreen(pos.x, pos.y);
    const op = interpolate(frame, [cursorShow[0], cursorShow[0] + 10, cursorShow[1] - 10, cursorShow[1]], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    let press = 0;
    let ring = 0;
    for (const cf of clicks) {
      if (frame >= cf - 4 && frame <= cf + 6) press = Math.max(press, 1 - Math.abs(frame - cf) / 6);
      if (frame >= cf && frame <= cf + 18) ring = (frame - cf) / 18;
    }
    cur = <Cursor x={sp.x} y={sp.y} press={press} ring={ring} opacity={op} />;
  }

  return (
    <AbsoluteFill>
      <Backdrop photo={backdrop} />
      <BrowserFrame url={url} enter={enter}>
        <div style={{ position: "absolute", left: -c.x * s, top: -c.y * s, width: 1440 * s }}>
          <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
          {overlays.map((ov) => {
            const o = interpolate(frame, [ov.from, ov.from + 10, ov.to ?? 1e6, (ov.to ?? 1e6) + 10], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <Img
                key={ov.src}
                src={staticFile(ov.src)}
                style={{ position: "absolute", left: ov.rect.x * s, top: ov.rect.y * s, width: ov.rect.w * s, height: ov.rect.h * s, opacity: o }}
              />
            );
          })}
        </div>
        {hl}
        {cur}
      </BrowserFrame>
      {callout}
    </AbsoluteFill>
  );
};
