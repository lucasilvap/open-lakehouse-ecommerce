import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";

interface SceneChromeProps {
  chapterIndex: number;
  totalChapters: number;
  chapterLabel: string;
  accentColor: string;
  narration: string;
  audioDurationSec: number;
  children: React.ReactNode;
}

function splitIntoCaptions(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= 92) {
      chunks.push(sentence);
    } else {
      const parts = sentence.split(/,\s+/);
      let current = "";
      for (const part of parts) {
        const candidate = current ? `${current}, ${part}` : part;
        if (candidate.length > 92 && current) {
          chunks.push(current);
          current = part;
        } else {
          current = candidate;
        }
      }
      if (current) chunks.push(current);
    }
  }
  return chunks.length > 0 ? chunks : [text];
}

export const SceneChrome: React.FC<SceneChromeProps> = ({
  chapterIndex,
  totalChapters,
  chapterLabel,
  accentColor,
  narration,
  audioDurationSec,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const orbShiftX = interpolate(frame, [0, durationInFrames], [-35, 35]);
  const orbShiftY = interpolate(frame, [0, durationInFrames], [20, -20]);

  const captions = splitIntoCaptions(narration);
  const totalChars = captions.reduce((acc, c) => acc + c.length, 0);
  const currentSec = frame / fps;
  let activeCaption = captions[captions.length - 1];
  let elapsed = 0;
  for (const chunk of captions) {
    const chunkDuration = (chunk.length / Math.max(totalChars, 1)) * audioDurationSec;
    if (currentSec <= elapsed + chunkDuration + 0.15) {
      activeCaption = chunk;
      break;
    }
    elapsed += chunkDuration;
  }

  const captionOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });

  const sceneProgress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgDeep,
        fontFamily: FONTS.sans,
        color: COLORS.textPrimary,
        overflow: "hidden",
      }}
    >
      {/* Atmospheric Luminous Energy Orbs */}
      <div
        style={{
          position: "absolute",
          top: -220 + orbShiftY,
          left: -180 + orbShiftX,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}26 0%, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -260 - orbShiftY,
          right: -180 - orbShiftX,
          width: 820,
          height: 820,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.indigo}22 0%, transparent 70%)`,
          filter: "blur(50px)",
        }}
      />

      {/* Subtle Architectural Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Top Bar */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.72)",
            border: `1px solid ${COLORS.cardBorder}`,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: COLORS.textPrimary,
            }}
          >
            OPEN LAKEHOUSE E-COMMERCE
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.72)",
            border: `1px solid ${accentColor}55`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            0{chapterIndex + 1} / 0{totalChapters}
          </span>
          <span style={{ color: COLORS.textMuted }}>|</span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: COLORS.textPrimary,
            }}
          >
            {chapterLabel}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 56,
          right: 56,
          bottom: 118,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        {children}
      </div>

      {/* Bottom Subtitle Strip + Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          zIndex: 20,
        }}
      >
        <div
          style={{
            alignSelf: "center",
            maxWidth: 1440,
            padding: "12px 26px",
            borderRadius: 14,
            backgroundColor: "rgba(5, 9, 20, 0.88)",
            border: `1px solid ${COLORS.cardBorder}`,
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
            opacity: captionOpacity,
          }}
        >
          <span
            style={{
              fontSize: 22,
              lineHeight: 1.35,
              fontWeight: 500,
              color: "#F1F5F9",
              letterSpacing: "0.01em",
            }}
          >
            {activeCaption}
          </span>
        </div>

        {/* Multi-chapter progress bar */}
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          {Array.from({ length: totalChapters }).map((_, idx) => {
            const fill =
              idx < chapterIndex ? 1 : idx === chapterIndex ? sceneProgress : 0;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 999,
                  backgroundColor: "rgba(148, 163, 184, 0.20)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${fill * 100}%`,
                    height: "100%",
                    borderRadius: 999,
                    backgroundColor: idx <= chapterIndex ? accentColor : "transparent",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
