import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";

interface LayerColumn {
  badge: string;
  title: string;
  color: string;
  items: { name: string; detail: string }[];
}

const LAYERS: LayerColumn[] = [
  {
    badge: "CAMADA 01 · BRONZE",
    title: "Ingestão & Storage S3",
    color: COLORS.orange,
    items: [
      { name: "dlt (Python)", detail: "E-commerce CDC + API Frankfurter FX" },
      { name: "RustFS (S3 Apache 2.0)", detail: "Parquets brutos + Web Console :9001" },
      { name: "Iceberg REST Catalog", detail: "Snapshots ACID em bronze.* (:8181)" },
    ],
  },
  {
    badge: "CAMADA 02 · SILVER & GOLD",
    title: "Transformação & Contratos",
    color: COLORS.cyan,
    items: [
      { name: "DuckDB Engine", detail: "Leitura S3 vetorizada em alta velocidade" },
      { name: "dbt Core (Medallion)", detail: "stg_* -> int_* -> dim_* / fct_*" },
      { name: "Data Contracts + Tests", detail: "34 Data Tests + 2 Unit Tests (Mocks)" },
    ],
  },
  {
    badge: "CAMADA 03 · SERVING & BI",
    title: "Consumo & Decisão",
    color: COLORS.emerald,
    items: [
      { name: "Apache Iceberg Gold", detail: "Tabelas gold.* com schema evolution" },
      { name: "PostgreSQL Serving", detail: "Schema analytics.gold sem lock (:5432)" },
      { name: "Metabase BI", detail: "Dashboard executivo + Field Filters (:3001)" },
    ],
  },
];

export const ArchitectureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const pulsePos = (frame * 3.2) % 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div style={{ opacity: headerOpacity, textAlign: "center" }}>
        <h2 style={{ margin: 0, fontSize: 52, fontWeight: 800, letterSpacing: "-0.02em" }}>
          Arquitetura Medallion 100% Containerizada
        </h2>
        <p style={{ margin: "10px 0 0", fontSize: 23, color: COLORS.textSecondary }}>
          Todos os serviços isolados na rede Docker{" "}
          <span style={{ fontFamily: FONTS.mono, color: COLORS.cyan }}>lakehouse-net</span> com
          volumes persistentes e healthchecks
        </p>
      </div>

      {/* Orchestration Banner spanning across */}
      <div
        style={{
          padding: "16px 28px",
          borderRadius: 16,
          background:
            "linear-gradient(90deg, rgba(99,102,241,0.18) 0%, rgba(34,211,238,0.14) 100%)",
          border: `1px solid ${COLORS.indigo}66`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: interpolate(frame, [10, 30], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              backgroundColor: COLORS.indigo,
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            ORQUESTRAÇÃO
          </span>
          <span style={{ fontSize: 22, fontWeight: 700 }}>
            Dagster Webserver (:3000) + Dagster Daemon
          </span>
        </div>
        <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: "#C7D2FE" }}>
          Global Asset Lineage · Schedules UTC · 3 Asset Checks Automáticos
        </span>
      </div>

      {/* 3 Medallion Columns with animated connectors */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 56px 1fr 56px 1fr",
          alignItems: "center",
          gap: 4,
        }}
      >
        {LAYERS.map((layer, idx) => {
          const delay = 24 + idx * 24;
          const p = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 95 },
          });

          return (
            <React.Fragment key={layer.badge}>
              <div
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px)`,
                  padding: 26,
                  borderRadius: 20,
                  backgroundColor: COLORS.cardBg,
                  border: `1px solid ${layer.color}55`,
                  boxShadow: `0 18px 42px rgba(0, 0, 0, 0.36)`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  height: 410,
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 13,
                      fontWeight: 700,
                      color: layer.color,
                      letterSpacing: "0.08em",
                    }}
                  >
                    {layer.badge}
                  </span>
                  <h3 style={{ margin: "6px 0 0", fontSize: 28, fontWeight: 800 }}>
                    {layer.title}
                  </h3>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {layer.items.map((item) => (
                    <div
                      key={item.name}
                      style={{
                        padding: "14px 16px",
                        borderRadius: 12,
                        backgroundColor: "rgba(30, 41, 59, 0.72)",
                        border: `1px solid ${COLORS.cardBorder}`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 19,
                          fontWeight: 700,
                          color: COLORS.textPrimary,
                        }}
                      >
                        {item.name}
                      </span>
                      <span style={{ fontSize: 15, color: COLORS.textSecondary }}>
                        {item.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {idx < LAYERS.length - 1 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: interpolate(frame, [delay + 18, delay + 34], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }),
                  }}
                >
                  <svg width="52" height="32" viewBox="0 0 52 32">
                    <line
                      x1="4"
                      y1="16"
                      x2="40"
                      y2="16"
                      stroke="rgba(148,163,184,0.35)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={6 + (pulsePos / 100) * 32}
                      cy="16"
                      r="4.5"
                      fill={COLORS.cyan}
                    />
                    <polyline
                      points="34,9 44,16 34,23"
                      fill="none"
                      stroke={COLORS.cyan}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
