import React from "react";
import { Composition, registerRoot } from "remotion";
import { TOTAL, Video } from "./Video";

const Root: React.FC = () =>
  React.createElement(Composition, {
    id: "Promo",
    component: Video,
    durationInFrames: TOTAL,
    fps: 30,
    width: 1920,
    height: 1080,
  });

registerRoot(Root);
