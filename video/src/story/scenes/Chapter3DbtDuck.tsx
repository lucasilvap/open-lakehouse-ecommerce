import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BiaCharacter,
  DuckChefCharacter,
  MONO_FONT,
  OrderCrateCharacter,
} from "../CartoonActors";

export const Chapter3DbtDuck: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const conveyorOffset = (frame * 4) % 60;
  const stampPop = spring({ frame: Math.max(0, frame - 295), fps, config: { damping: 10, stiffness: 120 } });
  const goldPop = spring({ frame: Math.max(0, frame - 600), fps, config: { damping: 12, stiffness: 95 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Animated Factory Conveyor Belt */}
      <div
        style={{
          position: "absolute",
          left: 20,
          right: 260,
          bottom: 70,
          height: 54,
          borderRadius: 27,
          backgroundColor: "#475569",
          border: "5px solid #0F172A",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "200%",
            height: 16,
            transform: `translateX(${conveyorOffset - 60}px)`,
            backgroundImage:
              "repeating-linear-gradient(90deg, #94A3B8 0 24px, transparent 24px 60px)",
          }}
        />
      </div>

      {/* Station 1: Raw Duplicate Crates + Staging Shower */}
      <div
        style={{
          position: "absolute",
          left: 50,
          bottom: 124,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 16,
            backgroundColor: "#38BDF8",
            border: "4px solid #0F172A",
            fontFamily: MONO_FONT,
            fontSize: 18,
            fontWeight: 900,
            color: "#0F172A",
          }}
        >
          1. STAGING (DEDUP)
        </div>
        {/* Animated water droplets */}
        <div style={{ display: "flex", gap: 14, fontSize: 28, transform: `translateY(${(frame % 16) * 1.5}px)` }}>
          <span>💧</span>
          <span>✨</span>
          <span>💧</span>
        </div>
        <OrderCrateCharacter label="stg_orders" scale={0.95} />
      </div>

      {/* Station 2: DuckDB Chef + dbt Core Workshop */}
      <div
        style={{
          position: "absolute",
          left: 440,
          bottom: 124,
          width: 440,
          padding: 24,
          borderRadius: 30,
          backgroundColor: "#FFF7ED",
          border: "5px solid #0F172A",
          boxShadow: "0 14px 0 #0F172A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "#FB7185",
            border: "3.5px solid #0F172A",
            fontFamily: MONO_FONT,
            fontSize: 19,
            fontWeight: 900,
            color: "#FFFFFF",
          }}
        >
          2. OFICINA dbt CORE + DuckDB
        </div>

        <DuckChefCharacter scale={1.05} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            width: "100%",
          }}
        >
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              backgroundColor: "#FEF3C7",
              border: "3px solid #0F172A",
              fontFamily: MONO_FONT,
              fontSize: 14,
              fontWeight: 800,
              color: "#0F172A",
              textAlign: "center",
            }}
          >
            FX USD ↔ BRL
          </div>
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              backgroundColor: "#DBEAFE",
              border: "3px solid #0F172A",
              fontFamily: MONO_FONT,
              fontSize: 14,
              fontWeight: 800,
              color: "#0F172A",
              textAlign: "center",
            }}
          >
            delete+insert
          </div>
        </div>
      </div>

      {/* Station 3: Data Contracts Seal + Gold Stars */}
      <div
        style={{
          position: "absolute",
          left: 960,
          bottom: 124,
          width: 470,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        {/* Giant Bouncing 46/46 PASS Seal ("Porteiro Data Contract") */}
        <div
          style={{
            opacity: stampPop,
            transform: `scale(${interpolate(stampPop, [0, 1], [1.6, 1])}) rotate(-4deg)`,
            padding: "14px 24px",
            borderRadius: 20,
            backgroundColor: "#10B981",
            border: "5px solid #0F172A",
            boxShadow: "0 10px 0 #0F172A",
            color: "#FFFFFF",
            fontFamily: MONO_FONT,
            fontSize: 21,
            fontWeight: 900,
            textAlign: "center",
          }}
        >
          🛡️ PORTEIRO DATA CONTRACTS · 46/46 PASS!
        </div>

        {/* Sparkling Golden Star Schema Output */}
        <div
          style={{
            opacity: goldPop,
            transform: `scale(${interpolate(goldPop, [0, 1], [0.6, 1])})`,
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "20px 24px",
            borderRadius: 26,
            backgroundColor: "#FEF08A",
            border: "5px solid #0F172A",
            boxShadow: "0 12px 0 #0F172A",
          }}
        >
          <OrderCrateCharacter label="GOLD ★" golden scale={0.95} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              fontFamily: MONO_FONT,
              fontSize: 16,
              fontWeight: 900,
              color: "#0F172A",
            }}
          >
            <span style={{ color: "#B45309", fontSize: 14 }}>STAR SCHEMA (GOLD)</span>
            <span>⭐ fct_orders (centro)</span>
            <span>⭐ fct_daily_revenue</span>
            <span>🔹 dim_customers</span>
            <span>🔹 dim_products</span>
          </div>
        </div>
      </div>

      {/* Bia celebrating on the right */}
      <div style={{ position: "absolute", right: 20, bottom: 54 }}>
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} celebrating={frame > 220} scale={1.1} />
      </div>
    </div>
  );
};
