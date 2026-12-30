import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";

export interface HighlightItem {
  label: string;
  value: string;
  detail: string;
}

interface ScreenShowcaseSceneProps {
  title: string;
  subtitle: string;
  urlLabel: string;
  imagePath: string;
  accentColor: string;
  highlights: HighlightItem[];
  footerCode?: string;
}

export const ScreenShowcaseScene: React.FC<ScreenShowcaseSceneProps> = ({
  title,
  subtitle,
  urlLabel,
  imagePath,
  accentColor,
  highlights,
  footerCode,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const frameSpring = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.055], {
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          opacity: interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em" }}>
            {title}
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 20, color: COLORS.textSecondary }}>{subtitle}</p>
        </div>
        {footerCode && (
          <div
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.90)",
              border: `1px solid ${accentColor}55`,
              fontFamily: FONTS.mono,
              fontSize: 16,
              fontWeight: 600,
              color: accentColor,
            }}
          >
            {footerCode}
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.52fr 0.72fr",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        {/* Left: Real Live Application Screenshot inside clean browser chrome */}
        <div
          style={{
            opacity: frameSpring,
            transform: `translateY(${interpolate(frameSpring, [0, 1], [24, 0])}px)`,
            borderRadius: 18,
            backgroundColor: "#0F172A",
            border: `1px solid ${accentColor}55`,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: 620,
          }}
        >
          <div
            style={{
              padding: "11px 18px",
              backgroundColor: "#0B1120",
              borderBottom: `1px solid ${COLORS.cardBorder}`,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", gap: 7 }}>
              <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#EF4444" }} />
              <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
              <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#10B981" }} />
            </div>
            <div
              style={{
                flex: 1,
                padding: "5px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(30, 41, 59, 0.85)",
                fontFamily: FONTS.mono,
                fontSize: 14,
                color: "#CBD5E1",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {urlLabel}
            </div>
          </div>

          <div
            style={{
              position: "relative",
              flex: 1,
              overflow: "hidden",
              backgroundColor: "#0B1120",
            }}
          >
            <Img
              src={staticFile(imagePath)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top left",
                transform: `scale(${zoom})`,
                transformOrigin: "center top",
              }}
            />
          </div>
        </div>

        {/* Right: Staggered Metric & Feature Callouts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, justifyContent: "center" }}>
          {highlights.map((item, idx) => {
            const delay = 18 + idx * 18;
            const p = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 14, stiffness: 105 },
            });
            return (
              <div
                key={item.label}
                style={{
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [28, 0])}px)`,
                  padding: "20px 22px",
                  borderRadius: 16,
                  backgroundColor: COLORS.cardBg,
                  border: `1px solid ${COLORS.cardBorder}`,
                  borderLeft: `4px solid ${accentColor}`,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: accentColor,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: 27,
                    fontWeight: 800,
                    color: COLORS.textPrimary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {item.value}
                </span>
                <span style={{ fontSize: 16, lineHeight: 1.35, color: COLORS.textSecondary }}>
                  {item.detail}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
