import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BiaCharacter, DagsterConductor, MONO_FONT } from "../CartoonActors";

const PIPELINE_NODES = [
  { label: "Bronze (dlt)", color: "#FB923C", x: 110, y: 120 },
  { label: "Iceberg", color: "#38BDF8", x: 390, y: 80 },
  { label: "dbt Silver/Gold", color: "#FB7185", x: 670, y: 120 },
  { label: "Serving Gold", color: "#34D399", x: 960, y: 80 },
];

const GUARDIAN_DRONES = [
  {
    name: "Guardião Volume",
    badge: "500 -> 560 ✓",
    detail: "Sem queda em bronze.orders",
    color: "#FB923C",
    delay: 195,
  },
  {
    name: "Guardião Freshness",
    badge: "0.006h <= 24h ✓",
    detail: "Dados frescos no SLA UTC",
    color: "#38BDF8",
    delay: 235,
  },
  {
    name: "Guardião Paridade",
    badge: "100% Exata ✓",
    detail: "DuckDB = Iceberg = Postgres",
    color: "#10B981",
    delay: 275,
  },
];

export const Chapter4Dagster: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const noteProgress = (frame * 0.015) % 1;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Lineage Family Tree Title Badge */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: -8,
          padding: "8px 20px",
          borderRadius: 999,
          backgroundColor: "#FEF08A",
          border: "4px solid #0F172A",
          fontFamily: MONO_FONT,
          fontSize: 17,
          fontWeight: 900,
          color: "#0F172A",
        }}
      >
        🌳 LINEAGE = Árvore Genealógica dos Dados
      </div>

      {/* Glowing Animated Lineage Arc */}
      <svg
        width="1260"
        height="240"
        style={{ position: "absolute", left: 120, top: 20, overflow: "visible" }}
      >
        <path
          d="M170 130 Q300 50, 450 90 T730 130 T1020 90"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="10"
          strokeDasharray="16 14"
          strokeLinecap="round"
        />
        {/* Animated traveling spark */}
        <circle
          cx={170 + noteProgress * 850}
          cy={110 - Math.sin(noteProgress * Math.PI * 2) * 28}
          r="14"
          fill="#FDE047"
          stroke="#0F172A"
          strokeWidth="4"
        />

        {PIPELINE_NODES.map((node, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 20),
            fps,
            config: { damping: 12, stiffness: 110 },
          });
          return (
            <g
              key={node.label}
              transform={`translate(${node.x}, ${node.y}) scale(${interpolate(pop, [0, 1], [0.5, 1])})`}
              opacity={pop}
            >
              <rect
                x="0"
                y="0"
                width="210"
                height="62"
                rx="18"
                fill={node.color}
                stroke="#0F172A"
                strokeWidth="4.5"
              />
              <text
                x="105"
                y="38"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="19"
                fontWeight="900"
                fontFamily={MONO_FONT}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Dagster Conductor Robot on Left */}
      <div style={{ position: "absolute", left: 60, bottom: 52 }}>
        <DagsterConductor scale={1.35} />
      </div>

      {/* Three Flying Guardian Drones */}
      <div
        style={{
          position: "absolute",
          left: 390,
          right: 290,
          bottom: 92,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
        }}
      >
        {GUARDIAN_DRONES.map((drone, idx) => {
          const p = spring({
            frame: Math.max(0, frame - drone.delay),
            fps,
            config: { damping: 12, stiffness: 100 },
          });
          const hover = Math.sin(frame * 0.16 + idx * 1.8) * 10;
          return (
            <div
              key={drone.name}
              style={{
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [50, 0]) + hover}px)`,
                padding: 22,
                borderRadius: 26,
                backgroundColor: "#FFFDF7",
                border: "5px solid #0F172A",
                boxShadow: "0 12px 0 #0F172A",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 10,
              }}
            >
              {/* Spinning Drone Propellers */}
              <div style={{ display: "flex", gap: 48, marginBottom: -4 }}>
                <div
                  style={{
                    width: 44,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "#0F172A",
                    transform: `scaleX(${Math.abs(Math.sin(frame * 0.9 + idx))})`,
                  }}
                />
                <div
                  style={{
                    width: 44,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "#0F172A",
                    transform: `scaleX(${Math.abs(Math.cos(frame * 0.9 + idx))})`,
                  }}
                />
              </div>

              <div
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  backgroundColor: drone.color,
                  border: "3px solid #0F172A",
                  fontSize: 16,
                  fontWeight: 900,
                  color: "#0F172A",
                }}
              >
                {drone.name}
              </div>

              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#059669",
                }}
              >
                {drone.badge}
              </div>

              <div style={{ fontSize: 17, fontWeight: 700, color: "#334155" }}>
                {drone.detail}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bia on right */}
      <div style={{ position: "absolute", right: 20, bottom: 52 }}>
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} celebrating={frame > 290} scale={1.12} />
      </div>
    </div>
  );
};
