import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";

const DBT_LAYERS = [
  {
    layer: "Staging (Views UTC)",
    models: "stg_customers · stg_products · stg_orders · stg_order_items · stg_fx_rates",
    note: "Deduplicação via qualify row_number() e única camada com source()",
    color: COLORS.amber,
  },
  {
    layer: "Intermediate (Enriquecimento)",
    models: "int_order_items_enriched",
    note: "Conversão multi-moeda (BRL/USD/EUR) + cálculo de margem bruta + Unit Test",
    color: COLORS.cyan,
  },
  {
    layer: "Marts / Gold (Star Schema)",
    models: "dim_customers · dim_products · fct_orders · fct_daily_revenue",
    note: "Carga incremental delete+insert com Data Contracts (enforced: true)",
    color: COLORS.emerald,
  },
];

const TERMINAL_LINES = [
  { text: "$ dbt build --project-dir transform", color: "#E2E8F0" },
  { text: "Found 10 models, 34 data tests, 5 sources, 2 groups, 2 unit tests", color: "#94A3B8" },
  { text: "PASS unit_test int_order_items_enriched::fx_conversion [0.23s]", color: "#34D399" },
  { text: "OK   incremental model gold.fct_orders (delete+insert) [0.14s]", color: "#38BDF8" },
  { text: "PASS contract enforced on dim_customers, dim_products, fct_orders", color: "#34D399" },
  { text: "PASS unit_test fct_daily_revenue::aggregation [0.11s]", color: "#34D399" },
  { text: "PASS singular assert_positive_net_revenue_on_completed_orders", color: "#34D399" },
  { text: "Done. PASS=46 WARN=0 ERROR=0 SKIP=0 TOTAL=46 in 2.08s", color: "#10B981", bold: true },
];

export const DbtQualityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 48, fontWeight: 800, letterSpacing: "-0.02em" }}>
          Modelagem dbt Core, Contratos e Testes
        </h2>
        <p style={{ margin: "8px 0 0", fontSize: 22, color: COLORS.textSecondary }}>
          Qualidade garantida antes de qualquer dado chegar à camada Gold Serving
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.02fr 0.98fr", gap: 28 }}>
        {/* Left: Medallion + Star Schema cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {DBT_LAYERS.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (12 + idx * 24)),
              fps,
              config: { damping: 14, stiffness: 100 },
            });
            return (
              <div
                key={item.layer}
                style={{
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-28, 0])}px)`,
                  padding: "22px 24px",
                  borderRadius: 18,
                  backgroundColor: COLORS.cardBg,
                  borderLeft: `5px solid ${item.color}`,
                  borderTop: `1px solid ${COLORS.cardBorder}`,
                  borderRight: `1px solid ${COLORS.cardBorder}`,
                  borderBottom: `1px solid ${COLORS.cardBorder}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: item.color,
                  }}
                >
                  {item.layer}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 17,
                    fontWeight: 600,
                    color: COLORS.textPrimary,
                  }}
                >
                  {item.models}
                </span>
                <span style={{ fontSize: 17, color: COLORS.textSecondary }}>{item.note}</span>
              </div>
            );
          })}
        </div>

        {/* Right: Animated Terminal */}
        <div
          style={{
            borderRadius: 20,
            backgroundColor: "#030712",
            border: `1px solid ${COLORS.cardBorder}`,
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "14px 20px",
              backgroundColor: "rgba(30, 41, 59, 0.65)",
              borderBottom: `1px solid ${COLORS.cardBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#F59E0B" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#10B981" }} />
            </div>
            <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: COLORS.textSecondary }}>
              dbt-duckdb · target=dev
            </span>
          </div>

          <div
            style={{
              padding: "24px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              fontFamily: FONTS.mono,
              fontSize: 16.5,
              lineHeight: 1.45,
            }}
          >
            {TERMINAL_LINES.map((line, idx) => {
              const start = 20 + idx * 24;
              const lineOpacity = interpolate(frame, [start, start + 14], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={idx}
                  style={{
                    opacity: lineOpacity,
                    color: line.color,
                    fontWeight: line.bold ? 800 : 500,
                    padding: line.bold ? "10px 14px" : 0,
                    borderRadius: line.bold ? 10 : 0,
                    backgroundColor: line.bold ? "rgba(16, 185, 129, 0.14)" : "transparent",
                    border: line.bold ? "1px solid rgba(16, 185, 129, 0.45)" : "none",
                  }}
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
