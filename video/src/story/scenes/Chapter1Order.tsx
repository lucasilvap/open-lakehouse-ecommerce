import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BiaCharacter,
  CARTOON_FONT,
  DockerWhale,
  MONO_FONT,
  OrderCrateCharacter,
} from "../CartoonActors";

export const Chapter1Order: React.FC<{ activeSpeaker: string | null }> = ({ activeSpeaker }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cratePop = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 12, stiffness: 100 } });
  const whaleEnter = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 14, stiffness: 70 } });
  const biaEnter = spring({ frame: Math.max(0, frame - 135), fps, config: { damping: 12, stiffness: 95 } });
  const clickPulse = Math.sin(frame * 0.25) > 0 ? 1.08 : 1;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Cute Cartoon Laptop Storefront on Left */}
      <div
        style={{
          position: "absolute",
          left: 30,
          bottom: 70,
          width: 390,
          padding: 24,
          borderRadius: 28,
          backgroundColor: "#FFFDF7",
          border: "5px solid #0F172A",
          boxShadow: "0 12px 0 #0F172A",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>Loja Open E-Commerce</span>
          <span style={{ fontSize: 24 }}>🛒</span>
        </div>
        <div
          style={{
            padding: "16px 18px",
            borderRadius: 16,
            backgroundColor: "#EFF6FF",
            border: "3px solid #0F172A",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 900, color: "#0F172A" }}>Notebook Pro 14</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}>Pagamento: PIX · BRL</div>
          </div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 18, fontWeight: 900, color: "#059669" }}>
            R$ 7.084
          </div>
        </div>
        <div
          style={{
            alignSelf: "center",
            transform: `scale(${clickPulse})`,
            padding: "12px 34px",
            borderRadius: 999,
            backgroundColor: "#10B981",
            border: "4px solid #0F172A",
            boxShadow: "0 5px 0 #0F172A",
            color: "#FFFFFF",
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          COMPRAR AGORA!
        </div>
      </div>

      {/* Smiling Order Crate popping out */}
      <div
        style={{
          position: "absolute",
          left: interpolate(cratePop, [0, 1], [350, 480]),
          bottom: 72,
          opacity: cratePop,
          transform: `scale(${interpolate(cratePop, [0, 1], [0.5, 1.15])})`,
        }}
      >
        <OrderCrateCharacter label="ORD-501" />
      </div>

      {/* Docker Whale Sailing In with 6 Containers */}
      <div
        style={{
          position: "absolute",
          right: interpolate(whaleEnter, [0, 1], [-520, 290]),
          bottom: 92,
          opacity: whaleEnter,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -64,
            left: 110,
            padding: "10px 22px",
            borderRadius: 16,
            backgroundColor: "#0F172A",
            border: "4px solid #38BDF8",
            color: "#38BDF8",
            fontFamily: MONO_FONT,
            fontSize: 24,
            fontWeight: 800,
            boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
          }}
        >
          $ make up
        </div>
        <DockerWhale scale={1.08} />
      </div>

      {/* Bia Guide Character waving on the right */}
      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 50,
          opacity: biaEnter,
          transform: `translateY(${interpolate(biaEnter, [0, 1], [60, 0])}px)`,
        }}
      >
        <BiaCharacter isSpeaking={activeSpeaker === "bia"} scale={1.15} />
      </div>

      {/* Title Tag floating top center */}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          fontFamily: CARTOON_FONT,
          fontSize: 34,
          fontWeight: 900,
          color: "#FFFFFF",
          textShadow: "0 4px 0 #0F172A",
        }}
      >
        A Jornada de um Pedido no Open Lakehouse
      </div>
    </div>
  );
};
