import React from "react";
import { Composition } from "remotion";
import manifest from "./audioManifest.json";
import storyManifest from "./storyManifest.json";
import { OpenLakehouseWalkthrough } from "./OpenLakehouseWalkthrough";
import {
  LakehouseStoryCartoon,
  getStoryWithBridgesTotalFrames,
} from "./LakehouseStoryCartoon";

const walkthroughTotalFrames =
  manifest.scenes.reduce((sum, s) => sum + s.durationInFrames, 0) -
  (manifest.scenes.length - 1) * manifest.transitionFrames;

const storyTotalFrames = getStoryWithBridgesTotalFrames();

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LakehouseStoryCartoon"
        component={LakehouseStoryCartoon}
        durationInFrames={storyTotalFrames}
        fps={storyManifest.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="OpenLakehouseWalkthrough"
        component={OpenLakehouseWalkthrough}
        durationInFrames={walkthroughTotalFrames}
        fps={manifest.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
