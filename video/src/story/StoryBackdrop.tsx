import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CARTOON_FONT, SpeechBubble } from "./CartoonActors";

export interface DialogueLine {
  speaker: string;
  speakerName: string;
  text: string;
  audioFile: string;
  startFrame: number;
  durationFrames: number;
  durationSec: number;
}

interface StoryBackdropProps {
  chapterIndex: number;
  totalChapters: number;
  chapter: string;
  title: string;
  skyTop: string;
  skyBottom: string;
  groundColor: string;
  lines: DialogueLine[];
  children: (activeSpeaker: string | null) => React.ReactNode;
}

export const StoryBackdrop: React.FC<StoryBackdropProps> = ({
  chapterIndex,
  totalChapters,
  chapter,
  title,
  skyTop,
  skyBottom,
  groundColor,
  lines,
  children,
}) => {
  const frame = useCurrentFrame();

  const activeLine =
    lines.find(
      (line) =>
        frame >= line.startFrame && frame <= line.startFrame + line.durationFrames + 12
    ) ?? lines[lines.length - 1];

  const activeSpeaker =
    lines.find(
      (line) => frame >= line.startFrame && frame <= line.startFrame + line.durationFrames
    )?.speaker ?? null;

  const cloudShift = (frame * 0.6) % 1920;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 74%, ${groundColor} 74%, ${groundColor} 100%)`,
        fontFamily: CARTOON_FONT,
        overflow: "hidden",
      }}
    >
      {/* Drifting Cartoon Clouds */}
      <svg
        width="1920"
        height="460"
        style={{ position: "absolute", top: 40, left: 0, opacity: 0.25 }}
      >
        {[120, 680, 1280, 1780].map((baseX, idx) => {
          const cx = ((baseX + cloudShift * (0.5 + idx * 0.15)) % 2100) - 140;
          const cy = 70 + (idx % 2) * 70;
          return (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              <ellipse cx="70" cy="34" rx="64" ry="24" fill="#FFFFFF" />
              <circle cx="46" cy="22" r="24" fill="#FFFFFF" />
              <circle cx="84" cy="18" r="28" fill="#FFFFFF" />
            </g>
          );
        })}
      </svg>

      {/* Rolling Ground Line */}
      <div
        style={{
          position: "absolute",
          top: "74%",
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: "#0F172A",
        }}
      />

      {/* Storybook Chapter Header */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "12px 24px",
            borderRadius: 999,
            backgroundColor: "#FFFDF7",
            border: "4px solid #0F172A",
            boxShadow: "0 6px 0 #0F172A",
          }}
        >
          <span
            style={{
              padding: "4px 14px",
              borderRadius: 999,
              backgroundColor: "#F59E0B",
              border: "2.5px solid #0F172A",
              fontSize: 16,
              fontWeight: 900,
              color: "#0F172A",
            }}
          >
            {chapter}
          </span>
          <span style={{ fontSize: 24, fontWeight: 900, color: "#0F172A" }}>{title}</span>
        </div>

        {/* Chapter Dots */}
        <div
          style={{
            display: "flex",
            gap: 10,
            padding: "10px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.72)",
            border: "3px solid rgba(255,255,255,0.25)",
          }}
        >
          {Array.from({ length: totalChapters }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i === chapterIndex ? 30 : 12,
                height: 12,
                borderRadius: 999,
                backgroundColor:
                  i === chapterIndex ? "#FBBF24" : i < chapterIndex ? "#34D399" : "#64748B",
              }}
            />
          ))}
        </div>
      </div>

      {/* Animated Cartoon Stage */}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 56,
          right: 56,
          bottom: 180,
          zIndex: 10,
        }}
      >
        {children(activeSpeaker)}
      </div>

      {/* Comic Speech Bubble synced to active speaker */}
      <div
        style={{
          position: "absolute",
          bottom: 30,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "center",
          zIndex: 30,
        }}
      >
        <SpeechBubble
          key={activeLine.audioFile}
          speaker={activeLine.speaker}
          speakerName={activeLine.speakerName}
          text={activeLine.text}
          enterFrame={activeLine.startFrame}
        />
      </div>
    </AbsoluteFill>
  );
};
