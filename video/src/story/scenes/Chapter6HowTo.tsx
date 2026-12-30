import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BiaCharacter,
  DagsterConductor,
  DuckChefCharacter,
  MONO_FONT,
  OrderCrateCharacter,
} from "../CartoonActors";

const MAGIC_COMMANDS = [
  {
    step: "PASSO 1",
    cmd: "make up",
    desc: "Sobe os 6 containers (RustFS, Iceberg, Dagster, Postgres e Metabase)",
    color: "#38BDF8",
    delay: 25,
  },
  {
    step: "PASSO 2",
    cmd: "make materialize",
    desc: "Executa lote incremental + CDC, dbt Core (46/46) e atualiza o BI",
    color: "#F59E0B",
    delay: 120,
  },
  {
    step: "PASSO 3",
    cmd: "make time-travel",
    desc: "Audita snapshots históricos no Apache Iceberg e roda os checks",
    color: "#10B981",
    delay: 215,
  },
];

export const Chapter6HowTo: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const trophyPop = spring({ frame: Math.max(0, frame - 320), fps, config: { damping: 11, stiffness: 110 } });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* 3 Magic Command Cards */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 40,
          right: 40,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 26,
        }}
      >
        {MAGIC_COMMANDS.map((item) => {
          const p = spring({
            frame: Math.max(0, frame - item.delay),
            fps,
            config: { damping: 12, stiffness: 100 },
          });
          return (
            <div
              key={item.cmd}
              style={{
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [36, 0])}px)`,
                padding: 26,
                borderRadius: 26,
                backgroundColor: "#FFFDF7",
                border: "5px solid #0F172A",
                boxShadow: "0 12px 0 #0F172A",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <span
                style={{
                  alignSelf: "flex-start",
                  padding: "6px 14px",
                  borderRadius: 999,
                  backgroundColor: item.color,
                  border: "3px solid #0F172A",
                  fontSize: 15,
                  fontWeight: 900,
                  color: "#0F172A",
                }}
              >
                {item.step}
              </span>
              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: 14,
                  backgroundColor: "#0F172A",
                  color: "#FDE047",
                  fontFamily: MONO_FONT,
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                $ {item.cmd}
              </div>
              <span style={{ fontSize: 19, fontWeight: 700, color: "#334155", lineHeight: 1.35 }}>
                {item.desc}
              </span>
            </div>
          );
        })}
      </div>

      {/* GitHub Actions Green CI Trophy Banner */}
      <div
        style={{
          position: "absolute",
          top: 325,
          left: "50%",
          transform: `translateX(-50%) scale(${interpolate(trophyPop, [0, 1], [0.7, 1])})`,
          opacity: trophyPop,
          padding: "14px 30px",
          borderRadius: 999,
          backgroundColor: "#10B981",
          border: "5px solid #0F172A",
          boxShadow: "0 10px 0 #0F172A",
          color: "#FFFFFF",
          fontFamily: MONO_FONT,
          fontSize: 22,
          fontWeight: 900,
          whiteSpace: "nowrap",
        }}
      >
        🏆 GitHub Actions CI VERDE · github.com/lucasilvap/open-lakehouse-ecommerce
      </div>

      {/* Whole Cartoon Cast waving goodbye together */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 42,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "flex-end",
        }}
      >
        <OrderCrateCharacter label="GOLD ★" golden scale={0.98} />
        <DuckChefCharacter scale={1.02} />
        <DagsterConductor scale={1.0} />
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} celebrating scale={1.08} />
      </div>
    </div>
  );
};
