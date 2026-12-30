import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CARTOON_FONT, MONO_FONT } from "./CartoonActors";

export interface DataFlowBridgeProps {
  stageNumber: number;
  headline: string;
  accentColor: string;
  packetTitle: string;
  packetLines: string[];
  transformPill: string;
  transformSub: string;
  appTitle: string;
  appUrl: string;
  appBadge: string;
  screenshotPath?: string;
  sqlPreviewRows?: { col1: string; col2: string; col3: string; col4: string }[];
  narrationCaption: string;
  narrationAudioFile: string;
  narrationStartFrame: number;
  narrationDurationFrames: number;
}

export const DataFlowBridge: React.FC<DataFlowBridgeProps> = ({
  stageNumber,
  headline,
  accentColor,
  packetTitle,
  packetLines,
  transformPill,
  transformSub,
  appTitle,
  appUrl,
  appBadge,
  screenshotPath,
  sqlPreviewRows,
  narrationCaption,
  narrationAudioFile,
  narrationStartFrame,
  narrationDurationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const rightIn = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 14, stiffness: 95 },
  });
  const badgePop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 11, stiffness: 120 },
  });
  const captionIn = spring({
    frame: Math.max(0, frame - narrationStartFrame),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  // Gentle, calm continuous particle stream and ultra-subtle zoom for comfortable viewing
  const particleCycle = (frame * 0.018) % 1;
  const imgZoom = interpolate(frame, [20, durationInFrames], [1.0, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 55% 42%, #111C38 0%, #050914 78%)",
        fontFamily: CARTOON_FONT,
        color: "#F8FAFC",
        overflow: "hidden",
      }}
    >
      {/* Subtle entry portal chime */}
      <Audio src={staticFile("story_audio/sfx_portal.wav")} volume={0.22} />

      {/* Synced voiceover explaining what is happening on the real screen */}
      <Sequence from={narrationStartFrame} durationInFrames={narrationDurationFrames + 8}>
        <Audio src={staticFile(narrationAudioFile)} volume={1.0} />
      </Sequence>

      {/* Subtle horizontal data lines */}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.2 }}>
        {[150, 310, 480, 650, 820, 960].map((y, idx) => {
          const dashOffset = -(frame * (6 + idx * 1.5));
          return (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="1920"
              y2={y}
              stroke={idx % 2 === 0 ? accentColor : "#38BDF8"}
              strokeWidth={idx % 3 === 0 ? 2.5 : 1.5}
              strokeDasharray="60 160"
              strokeDashoffset={dashOffset}
            />
          );
        })}
      </svg>

      {/* Top Ribbon */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "9px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.90)",
            border: `3px solid ${accentColor}`,
            boxShadow: `0 0 22px ${accentColor}44`,
          }}
        >
          <span
            style={{
              padding: "4px 12px",
              borderRadius: 999,
              backgroundColor: accentColor,
              color: "#0F172A",
              fontFamily: MONO_FONT,
              fontSize: 15,
              fontWeight: 900,
            }}
          >
            NA PRÁTICA · 0{stageNumber}
          </span>
          <span style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>{headline}</span>
        </div>

        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 15,
            fontWeight: 800,
            color: "#CBD5E1",
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.80)",
            border: "2px solid rgba(148,163,184,0.28)",
          }}
        >
          RASTREIO AO VIVO: ORD-501
        </div>
      </div>

      {/* Main Stage: Expanded Right App Preview for crystal-clear readability */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 52,
          right: 52,
          bottom: 118,
          display: "grid",
          gridTemplateColumns: "0.62fr 0.28fr 1.56fr",
          gap: 16,
          alignItems: "center",
        }}
      >
        {/* Left: Compact Structured Data Packet */}
        <div
          style={{
            opacity: leftIn,
            transform: `translateX(${interpolate(leftIn, [0, 1], [-45, 0])}px)`,
            padding: 20,
            borderRadius: 22,
            backgroundColor: "#0B1120",
            border: `3.5px solid ${accentColor}`,
            boxShadow: `0 16px 38px rgba(0,0,0,0.55), 0 0 24px ${accentColor}2A`,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span
              style={{
                fontFamily: MONO_FONT,
                fontSize: 15,
                fontWeight: 900,
                color: accentColor,
              }}
            >
              {packetTitle}
            </span>
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                backgroundColor: accentColor,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
          </div>

          <div
            style={{
              padding: "14px 16px",
              borderRadius: 14,
              backgroundColor: "#030712",
              border: "2px solid rgba(148,163,184,0.22)",
              fontFamily: MONO_FONT,
              fontSize: 15.5,
              lineHeight: 1.52,
              color: "#E2E8F0",
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            {packetLines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </div>

        {/* Center: Glowing Data Pipe */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 16,
              backgroundColor: accentColor,
              border: "3.5px solid #0F172A",
              boxShadow: `0 0 22px ${accentColor}55`,
              textAlign: "center",
              color: "#0F172A",
              width: "100%",
            }}
          >
            <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 900 }}>
              {transformPill}
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{transformSub}</div>
          </div>

          <svg width="175" height="46" viewBox="0 0 175 46">
            <line
              x1="8"
              y1="23"
              x2="152"
              y2="23"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {[0, 0.33, 0.66].map((offset) => {
              const p = (particleCycle + offset) % 1;
              return (
                <circle
                  key={offset}
                  cx={12 + p * 136}
                  cy="23"
                  r="7.5"
                  fill={accentColor}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              );
            })}
            <polyline
              points="142,11 160,23 142,35"
              fill="none"
              stroke={accentColor}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Right: Large, Crisp Real Application Window */}
        <div
          style={{
            opacity: rightIn,
            transform: `translateX(${interpolate(rightIn, [0, 1], [45, 0])}px) scale(${interpolate(rightIn, [0, 1], [0.96, 1])})`,
            borderRadius: 22,
            backgroundColor: "#0F172A",
            border: `4px solid ${accentColor}`,
            boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 32px ${accentColor}2E`,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: 760,
          }}
        >
          <div
            style={{
              padding: "11px 18px",
              backgroundColor: "#060B18",
              borderBottom: "2px solid rgba(148,163,184,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", gap: 6 }}>
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#EF4444" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#10B981" }} />
              </div>
              <span style={{ fontSize: 17, fontWeight: 900, color: "#FFFFFF" }}>{appTitle}</span>
            </div>
            <div
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                backgroundColor: "rgba(30,41,59,0.9)",
                fontFamily: MONO_FONT,
                fontSize: 13,
                color: "#94A3B8",
              }}
            >
              {appUrl}
            </div>
          </div>

          <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: "#0B1120" }}>
            {screenshotPath ? (
              <Img
                src={staticFile(screenshotPath)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "center",
                  backgroundColor: "#0B1120",
                  transform: `scale(${imgZoom})`,
                  transformOrigin: "center center",
                }}
              />
            ) : (
              <div
                style={{
                  padding: 34,
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                  height: "100%",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 19,
                    color: "#38BDF8",
                    padding: "16px 20px",
                    borderRadius: 14,
                    backgroundColor: "#030712",
                    border: "2px solid rgba(56,189,248,0.35)",
                  }}
                >
                  SELECT order_id, order_status, net_revenue_usd, net_revenue_brl FROM gold.fct_orders;
                </div>
                <div
                  style={{
                    borderRadius: 16,
                    overflow: "hidden",
                    border: "2px solid rgba(148,163,184,0.3)",
                    fontFamily: MONO_FONT,
                    fontSize: 19,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.15fr 1fr 1fr 1.15fr",
                      padding: "14px 18px",
                      backgroundColor: "#1E293B",
                      fontWeight: 900,
                      color: accentColor,
                    }}
                  >
                    <span>order_id</span>
                    <span>status</span>
                    <span>net_usd</span>
                    <span>net_brl</span>
                  </div>
                  {(sqlPreviewRows ?? []).map((row, idx) => (
                    <div
                      key={row.col1}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1.15fr 1fr 1fr 1.15fr",
                        padding: "16px 18px",
                        backgroundColor:
                          idx === 0 ? "rgba(16, 185, 129, 0.22)" : "rgba(15, 23, 42, 0.85)",
                        borderTop: "1px solid rgba(148,163,184,0.2)",
                        fontWeight: idx === 0 ? 900 : 600,
                        color: idx === 0 ? "#A7F3D0" : "#CBD5E1",
                      }}
                    >
                      <span>{row.col1}</span>
                      <span>{row.col2}</span>
                      <span>{row.col3}</span>
                      <span>{row.col4}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Floating Live Verified Badge */}
            <div
              style={{
                position: "absolute",
                bottom: 18,
                right: 18,
                opacity: badgePop,
                transform: `scale(${interpolate(badgePop, [0, 1], [0.75, 1])})`,
                padding: "11px 20px",
                borderRadius: 14,
                backgroundColor: "rgba(5, 9, 20, 0.94)",
                border: `3px solid ${accentColor}`,
                boxShadow: `0 12px 26px rgba(0,0,0,0.65), 0 0 18px ${accentColor}55`,
                fontFamily: MONO_FONT,
                fontSize: 17,
                fontWeight: 900,
                color: accentColor,
              }}
            >
              ✓ {appBadge}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Narrated Caption Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "center",
          opacity: captionIn,
          transform: `translateY(${interpolate(captionIn, [0, 1], [14, 0])}px)`,
        }}
      >
        <div
          style={{
            maxWidth: 1520,
            padding: "14px 28px",
            borderRadius: 18,
            backgroundColor: "#FFFDF7",
            border: "4px solid #0F172A",
            boxShadow: "0 8px 0 #0F172A",
            fontSize: 24,
            fontWeight: 900,
            color: "#0F172A",
            textAlign: "center",
          }}
        >
          “{narrationCaption}”
        </div>
      </div>
    </AbsoluteFill>
  );
};
