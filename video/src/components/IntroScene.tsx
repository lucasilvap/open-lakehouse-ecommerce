import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";

const STACK_PILLS = [
  { name: "RustFS", role: "S3 Object Storage", color: COLORS.orange },
  { name: "Apache Iceberg", role: "ACID + Time Travel", color: COLORS.cyan },
  { name: "dlt + DuckDB", role: "Ingestão & Compute", color: COLORS.amber },
  { name: "dbt Core", role: "Medallion + Contratos", color: "#FB7185" },
  { name: "Dagster", role: "Lineage & Checks", color: COLORS.indigo },
  { name: "Metabase", role: "BI Interativo", color: COLORS.emerald },
];

const METRICS = [
  { value: "6", label: "Containers Docker" },
  { value: "46 / 46", label: "Testes e Contratos dbt" },
  { value: "100%", label: "Stack Open Source" },
];

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heroScale = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const heroOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 30,
      }}
    >
      <div
        style={{
          opacity: heroOpacity,
          transform: `translateY(${interpolate(heroScale, [0, 1], [24, 0])}px)`,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(34, 211, 238, 0.12)",
          border: `1px solid ${COLORS.cyan}55`,
          fontFamily: FONTS.mono,
          fontSize: 16,
          fontWeight: 600,
          color: COLORS.cyan,
          letterSpacing: "0.08em",
        }}
      >
        DOCKER COMPOSE · MEDALLION LAKEHOUSE · CI/CD
      </div>

      <h1
        style={{
          margin: 0,
          fontSize: 82,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          opacity: heroOpacity,
          transform: `scale(${interpolate(heroScale, [0, 1], [0.94, 1])})`,
          background: "linear-gradient(135deg, #FFFFFF 0%, #BAE6FD 52%, #818CF8 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        Open Lakehouse E-Commerce
      </h1>

      <p
        style={{
          margin: 0,
          maxWidth: 1060,
          fontSize: 28,
          lineHeight: 1.45,
          color: COLORS.textSecondary,
          opacity: interpolate(frame, [10, 28], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        Plataforma moderna de Engenharia de Dados com ingestão incremental CDC, governança
        Apache Iceberg, Data Contracts no dbt Core e dashboards interativos no Metabase.
      </p>

      {/* Stack Pills Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 18,
          width: "100%",
          maxWidth: 1220,
          marginTop: 10,
        }}
      >
        {STACK_PILLS.map((item, idx) => {
          const delay = 18 + idx * 8;
          const p = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 110 },
          });
          return (
            <div
              key={item.name}
              style={{
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                padding: "18px 24px",
                borderRadius: 16,
                backgroundColor: COLORS.cardBg,
                border: `1px solid ${item.color}44`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 12px 28px rgba(0,0,0,0.32)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    boxShadow: `0 0 14px ${item.color}`,
                  }}
                />
                <span style={{ fontSize: 22, fontWeight: 700, color: COLORS.textPrimary }}>
                  {item.name}
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  color: COLORS.textSecondary,
                }}
              >
                {item.role}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom Metric Strip */}
      <div
        style={{
          display: "flex",
          gap: 48,
          marginTop: 14,
          opacity: interpolate(frame, [55, 78], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {METRICS.map((m) => (
          <div key={m.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 34,
                fontWeight: 800,
                color: COLORS.cyan,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {m.value}
            </span>
            <span style={{ fontSize: 16, color: COLORS.textSecondary }}>{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
