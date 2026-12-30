import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BiaCharacter, MONO_FONT, OrderCrateCharacter } from "../CartoonActors";

export const Chapter5Metabase: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vipActive = frame > 210;
  const vipTransition = spring({
    frame: Math.max(0, frame - 210),
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  const barsAll = [
    { label: "Cartão", h: 210, color: "#3B82F6" },
    { label: "PIX", h: 155, color: "#10B981" },
    { label: "Débito", h: 120, color: "#F59E0B" },
    { label: "Boleto", h: 95, color: "#8B5CF6" },
  ];
  const barsVip = [
    { label: "Cartão", h: 165, color: "#3B82F6" },
    { label: "PIX", h: 195, color: "#10B981" },
    { label: "Débito", h: 90, color: "#F59E0B" },
    { label: "Boleto", h: 72, color: "#8B5CF6" },
  ];

  const kpiOrders = Math.round(interpolate(vipTransition, [0, 1], [380, 90]));
  const kpiRevenue = interpolate(vipTransition, [0, 1], [2.17, 0.54]);
  const lineDraw = interpolate(frame, [20, 160], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Left: PostgreSQL Serving Slide */}
      <div
        style={{
          position: "absolute",
          left: 20,
          bottom: 70,
          width: 260,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <OrderCrateCharacter label="GOLD ★" golden scale={0.95} />
        <div
          style={{
            width: "100%",
            padding: "16px 18px",
            borderRadius: 22,
            backgroundColor: "#2563EB",
            border: "5px solid #0F172A",
            boxShadow: "0 10px 0 #0F172A",
            textAlign: "center",
            color: "#FFFFFF",
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 900 }}>PostgreSQL</div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 15, color: "#BFDBFE", marginTop: 4 }}>
            analytics.gold.*
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#FEF08A", marginTop: 6 }}>
            Zero Lock Contention!
          </div>
        </div>
      </div>

      {/* Center: Cartoon Illustrated Metabase Stage Board (Zero Screenshots!) */}
      <div
        style={{
          position: "absolute",
          left: 320,
          right: 280,
          top: 10,
          bottom: 62,
          borderRadius: 32,
          backgroundColor: "#FFFDF7",
          border: "6px solid #0F172A",
          boxShadow: "0 16px 0 #0F172A",
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Top Filter Pills Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 28, fontWeight: 900, color: "#0F172A" }}>
            📊 Palco Metabase (BI Interativo)
          </span>
          <div style={{ display: "flex", gap: 12, position: "relative" }}>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: "#E0F2FE",
                border: "3px solid #0F172A",
                fontSize: 16,
                fontWeight: 800,
                color: "#0F172A",
              }}
            >
              📅 Período: 90 dias
            </div>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: "#DCFCE7",
                border: "3px solid #0F172A",
                fontSize: 16,
                fontWeight: 800,
                color: "#0F172A",
              }}
            >
              ✅ Status: Válidos
            </div>
            <div
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                backgroundColor: vipActive ? "#F59E0B" : "#F1F5F9",
                border: "3.5px solid #0F172A",
                transform: vipActive ? "scale(1.08)" : "scale(1)",
                fontSize: 16,
                fontWeight: 900,
                color: "#0F172A",
              }}
            >
              ⭐ Segmento: {vipActive ? "VIP ATIVO!" : "Todos"}
            </div>
          </div>
        </div>

        {/* Animated KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
          <div
            style={{
              padding: "16px 20px",
              borderRadius: 20,
              backgroundColor: "#FEF3C7",
              border: "4px solid #0F172A",
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: "#92400E" }}>RECEITA LÍQUIDA</div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 34, fontWeight: 900, color: "#0F172A" }}>
              R$ {kpiRevenue.toFixed(2)}M
            </div>
          </div>
          <div
            style={{
              padding: "16px 20px",
              borderRadius: 20,
              backgroundColor: "#DBEAFE",
              border: "4px solid #0F172A",
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: "#1E40AF" }}>PEDIDOS VÁLIDOS</div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 34, fontWeight: 900, color: "#0F172A" }}>
              {kpiOrders}
            </div>
          </div>
          <div
            style={{
              padding: "16px 20px",
              borderRadius: 20,
              backgroundColor: "#D1FAE5",
              border: "4px solid #0F172A",
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: "#065F46" }}>TICKET MÉDIO</div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 34, fontWeight: 900, color: "#0F172A" }}>
              US$ {vipActive ? "1.057" : "1.007"}
            </div>
          </div>
        </div>

        {/* Bottom Animated Cartoon Charts (Bars + Line) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, flex: 1 }}>
          {/* Dancing Bar Chart */}
          <div
            style={{
              padding: "18px 22px",
              borderRadius: 20,
              backgroundColor: "#F8FAFC",
              border: "4px solid #0F172A",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, color: "#0F172A" }}>
              Receita por Pagamento
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                height: 220,
                paddingTop: 10,
              }}
            >
              {barsAll.map((b, idx) => {
                const targetH = interpolate(vipTransition, [0, 1], [b.h, barsVip[idx].h]);
                const grow = spring({
                  frame: Math.max(0, frame - (16 + idx * 10)),
                  fps,
                  config: { damping: 12, stiffness: 100 },
                });
                return (
                  <div
                    key={b.label}
                    style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
                  >
                    <div
                      style={{
                        width: 68,
                        height: targetH * grow,
                        borderRadius: "14px 14px 6px 6px",
                        backgroundColor: b.color,
                        border: "4px solid #0F172A",
                      }}
                    />
                    <span style={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Animated Self-Drawing Revenue Line Chart */}
          <div
            style={{
              padding: "18px 22px",
              borderRadius: 20,
              backgroundColor: "#F8FAFC",
              border: "4px solid #0F172A",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, color: "#0F172A" }}>
              Evolução Diária de Receita (BRL)
            </div>
            <svg width="100%" height="220" viewBox="0 0 460 220">
              <line x1="20" y1="190" x2="440" y2="190" stroke="#CBD5E1" strokeWidth="3" />
              <line x1="20" y1="130" x2="440" y2="130" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="6 6" />
              <line x1="20" y1="70" x2="440" y2="70" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="6 6" />
              <path
                d="M24 168 L95 140 L165 152 L235 96 L305 112 L375 62 L436 38"
                fill="none"
                stroke="#10B981"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="620"
                strokeDashoffset={620 * (1 - lineDraw)}
              />
              {lineDraw > 0.95 && (
                <circle cx="436" cy="38" r="11" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Bia cheering on right */}
      <div style={{ position: "absolute", right: 20, bottom: 52 }}>
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} celebrating={vipActive} scale={1.12} />
      </div>
    </div>
  );
};
