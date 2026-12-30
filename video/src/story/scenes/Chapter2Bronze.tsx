import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BiaCharacter,
  DltDeliveryVan,
  MONO_FONT,
  OrderCrateCharacter,
} from "../CartoonActors";

export const Chapter2Bronze: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vanX = interpolate(frame, [0, 110], [-280, 120], { extrapolateRight: "clamp" });
  const vaultPop = spring({ frame: Math.max(0, frame - 65), fps, config: { damping: 14, stiffness: 90 } });
  const cdcPop = spring({ frame: Math.max(0, frame - 375), fps, config: { damping: 12, stiffness: 105 } });
  const icebergPop = spring({ frame: Math.max(0, frame - 675), fps, config: { damping: 13, stiffness: 80 } });
  const flashOpacity = interpolate(frame, [745, 751, 766], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clockSpin = frame * 3;
  const coinSpin = Math.cos(frame * 0.16);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Cartoon Road */}
      <div
        style={{
          position: "absolute",
          left: -60,
          right: -60,
          bottom: 42,
          height: 70,
          backgroundColor: "#334155",
          borderTop: "5px solid #0F172A",
          borderBottom: "5px solid #0F172A",
        }}
      >
        <div
          style={{
            marginTop: 28,
            height: 8,
            backgroundImage:
              "repeating-linear-gradient(90deg, #FACC15 0 44px, transparent 44px 88px)",
          }}
        />
      </div>

      {/* dlt Delivery Van driving in with creative tooltip badge */}
      <div style={{ position: "absolute", left: vanX, bottom: 72 }}>
        <div
          style={{
            position: "absolute",
            top: -124,
            left: -10,
            padding: "10px 16px",
            borderRadius: 16,
            backgroundColor: "#FFFDF7",
            border: "3.5px solid #0F172A",
            boxShadow: "0 6px 0 #0F172A",
            width: 280,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 900, color: "#2563EB" }}>
            🚚 dlt = Data Load Tool
          </div>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#334155", marginTop: 2 }}>
            Entregador Python que embala em Parquet compacto!
          </div>
        </div>

        {/* Spinning FX Coin */}
        <div
          style={{
            position: "absolute",
            top: -54,
            left: 268,
            transform: `scaleX(${Math.max(0.25, Math.abs(coinSpin))})`,
            width: 68,
            height: 68,
            borderRadius: "50%",
            backgroundColor: "#FACC15",
            border: "4px solid #0F172A",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO_FONT,
            fontWeight: 900,
            fontSize: 14,
            color: "#0F172A",
          }}
        >
          <span>USD</span>
          <span>BRL</span>
        </div>
        <DltDeliveryVan scale={1.12} />
      </div>

      {/* Order Crate jumping into RustFS Vault */}
      <div
        style={{
          position: "absolute",
          left: interpolate(frame, [95, 160], [360, 520], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          bottom:
            108 +
            Math.sin(
              interpolate(frame, [95, 160], [0, Math.PI], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            ) *
              120,
          opacity: interpolate(frame, [90, 100, 155, 168], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <OrderCrateCharacter label="Parquet" scale={0.78} />
      </div>

      {/* Flying CDC Sticky Note ("Bilhetinho da Mudança") */}
      <div
        style={{
          position: "absolute",
          left: 525,
          top: 22,
          opacity: cdcPop,
          transform: `scale(${interpolate(cdcPop, [0, 1], [0.5, 1])}) rotate(-3deg)`,
          width: 345,
          padding: "14px 18px",
          borderRadius: 18,
          backgroundColor: "#FEF08A",
          border: "4px solid #0F172A",
          boxShadow: "0 8px 0 #0F172A",
        }}
      >
        <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 900, color: "#9A3412" }}>
          📝 BILHETINHO CDC (só o delta!)
        </div>
        <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>
          ORD-501: enviado ➜ entregue ✓
        </div>
      </div>

      {/* RustFS Orange Vault */}
      <div
        style={{
          position: "absolute",
          left: 530,
          bottom: 72,
          opacity: vaultPop,
          transform: `scale(${interpolate(vaultPop, [0, 1], [0.85, 1])})`,
          width: 330,
          height: 335,
          borderRadius: 32,
          backgroundColor: "#F97316",
          border: "5px solid #0F172A",
          boxShadow: "0 14px 0 #0F172A",
          padding: 22,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "#0F172A",
            color: "#FDBA74",
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          RustFS S3
        </div>

        {/* Vault Dial */}
        <svg width="132" height="132" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="56" fill="#FFEDD5" stroke="#0F172A" strokeWidth="5" />
          <circle cx="70" cy="70" r="24" fill="#EA580C" stroke="#0F172A" strokeWidth="4" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="70"
              y1="70"
              x2={70 + Math.cos(((deg + frame * 2) * Math.PI) / 180) * 44}
              y2={70 + Math.sin(((deg + frame * 2) * Math.PI) / 180) * 44}
              stroke="#0F172A"
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
        </svg>

        <div
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 14,
            backgroundColor: "#FFF7ED",
            border: "3px solid #0F172A",
            fontFamily: MONO_FONT,
            fontSize: 14,
            fontWeight: 800,
            color: "#0F172A",
            textAlign: "center",
          }}
        >
          s3://lakehouse/bronze/*.parquet
        </div>
      </div>

      {/* Sparkling Apache Iceberg with Polaroid Snapshots & Time Travel Machine */}
      <div
        style={{
          position: "absolute",
          right: 250,
          bottom: 70,
          opacity: icebergPop,
          transform: `translateY(${interpolate(icebergPop, [0, 1], [80, 0])}px)`,
          width: 520,
          height: 500,
        }}
      >
        {/* Camera Flash Glow */}
        {flashOpacity > 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 40,
              backgroundColor: "#FFFFFF",
              opacity: flashOpacity,
              zIndex: 20,
            }}
          />
        )}

        <svg width="520" height="500" viewBox="0 0 520 500">
          {/* Iceberg Crystal Peaks */}
          <polygon
            points="250,48 415,275 85,275"
            fill="#E0F2FE"
            stroke="#0F172A"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points="250,48 330,275 180,275"
            fill="#BAE6FD"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polygon
            points="85,275 415,275 370,455 130,455"
            fill="#0284C7"
            stroke="#0F172A"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <text
            x="250"
            y="240"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="24"
            fontWeight="900"
            fontFamily={MONO_FONT}
          >
            APACHE ICEBERG
          </text>

          {/* Polaroid Camera Badge */}
          <g transform="translate(26, 48)">
            <rect x="0" y="10" width="116" height="72" rx="14" fill="#FFFDF7" stroke="#0F172A" strokeWidth="4" />
            <rect x="18" y="0" width="34" height="14" rx="5" fill="#F43F5E" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="58" cy="46" r="21" fill="#38BDF8" stroke="#0F172A" strokeWidth="4" />
            <circle cx="58" cy="46" r="9" fill="#0F172A" />
            <circle cx="94" cy="26" r="7" fill="#FDE047" stroke="#0F172A" strokeWidth="2.5" />
          </g>

          {/* Polaroid Snapshot #1 & #2 */}
          <rect x="108" y="294" width="284" height="58" rx="14" fill="#FFFDF7" stroke="#0F172A" strokeWidth="4" />
          <text x="250" y="320" textAnchor="middle" fill="#0F172A" fontSize="16" fontWeight="900" fontFamily={MONO_FONT}>
            📸 Snapshot #1 (Foto 10:00)
          </text>
          <text x="250" y="341" textAnchor="middle" fill="#475569" fontSize="14" fontWeight="800" fontFamily={MONO_FONT}>
            500 pedidos · intacto no tempo
          </text>

          <rect x="108" y="366" width="284" height="62" rx="14" fill="#FEF08A" stroke="#0F172A" strokeWidth="4" />
          <text x="250" y="393" textAnchor="middle" fill="#0F172A" fontSize="16" fontWeight="900" fontFamily={MONO_FONT}>
            📸 Snapshot #2 (Foto 10:30)
          </text>
          <text x="250" y="415" textAnchor="middle" fill="#9A3412" fontSize="14" fontWeight="900" fontFamily={MONO_FONT}>
            560 linhas (+50 novos + 10 CDC)
          </text>

          {/* Time Travel Machine Clock */}
          <g transform="translate(384, 34)">
            <circle cx="50" cy="50" r="44" fill="#FDE047" stroke="#0F172A" strokeWidth="5" />
            <circle cx="50" cy="50" r="33" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <line
              x1="50"
              y1="50"
              x2={50 + Math.cos((-clockSpin * Math.PI) / 180) * 22}
              y2={50 + Math.sin((-clockSpin * Math.PI) / 180) * 22}
              stroke="#DC2626"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <line x1="50" y1="50" x2="50" y2="30" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="-6" y="96" width="112" height="28" rx="10" fill="#0F172A" />
            <text x="50" y="115" textAnchor="middle" fill="#FDE047" fontSize="13" fontWeight="900" fontFamily={MONO_FONT}>
              TIME TRAVEL
            </text>
          </g>
        </svg>
      </div>

      {/* Bia explaining */}
      <div style={{ position: "absolute", right: 20, bottom: 54 }}>
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} scale={1.1} />
      </div>
    </div>
  );
};
