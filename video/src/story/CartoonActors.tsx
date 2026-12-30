import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const CARTOON_FONT =
  "'Nunito', 'Quicksand', 'SF Pro Rounded', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
export const MONO_FONT = "'JetBrains Mono', 'SF Mono', Menlo, monospace";

export const BiaCharacter: React.FC<{
  isSpeaking?: boolean;
  celebrating?: boolean;
  scale?: number;
}> = ({ isSpeaking = false, celebrating = false, scale = 1 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.14) * 5;
  const blink = frame % 115 < 5;
  const mouthOpen = isSpeaking ? 4 + Math.abs(Math.sin(frame * 0.55)) * 10 : 2;
  const waveAngle = celebrating
    ? -35 + Math.sin(frame * 0.35) * 22
    : isSpeaking
      ? -12 + Math.sin(frame * 0.28) * 14
      : Math.sin(frame * 0.1) * 5;

  return (
    <svg
      width={220 * scale}
      height={260 * scale}
      viewBox="0 0 220 260"
      style={{ overflow: "visible", transform: `translateY(${bob}px)` }}
    >
      {/* Shadow */}
      <ellipse cx="110" cy="246" rx="54" ry="10" fill="rgba(15, 23, 42, 0.28)" />

      {/* Ponytail */}
      <path
        d="M150 65 C185 52, 198 92, 174 116 C162 128, 152 114, 152 96 Z"
        fill="#312E81"
        stroke="#0F172A"
        strokeWidth="4"
      />

      {/* Legs */}
      <rect x="82" y="196" width="18" height="42" rx="9" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
      <rect x="120" y="196" width="18" height="42" rx="9" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
      <ellipse cx="89" cy="240" rx="15" ry="8" fill="#F97316" stroke="#0F172A" strokeWidth="4" />
      <ellipse cx="131" cy="240" rx="15" ry="8" fill="#F97316" stroke="#0F172A" strokeWidth="4" />

      {/* Left Arm */}
      <path
        d="M66 144 C42 156, 36 178, 52 192"
        fill="none"
        stroke="#14B8A6"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M66 144 C42 156, 36 178, 52 192"
        fill="none"
        stroke="#0F172A"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Right Waving Arm */}
      <g transform={`rotate(${waveAngle}, 154, 144)`}>
        <path
          d="M154 144 C178 134, 192 108, 184 90"
          fill="none"
          stroke="#14B8A6"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="184" cy="88" r="11" fill="#FDBA74" stroke="#0F172A" strokeWidth="4" />
      </g>

      {/* Hoodie Body */}
      <path
        d="M68 130 C68 118, 152 118, 152 130 L160 198 C160 206, 60 206, 60 198 Z"
        fill="#14B8A6"
        stroke="#0F172A"
        strokeWidth="4.5"
      />
      {/* Data Spark Emblem on Hoodie */}
      <polygon
        points="110,145 116,159 130,164 116,170 110,184 104,170 90,164 104,159"
        fill="#FEF08A"
        stroke="#0F172A"
        strokeWidth="3"
      />

      {/* Head */}
      <circle cx="110" cy="78" r="46" fill="#FDBA74" stroke="#0F172A" strokeWidth="4.5" />

      {/* Hair Bangs */}
      <path
        d="M64 74 C66 36, 154 32, 156 74 C144 58, 128 54, 110 60 C92 54, 78 58, 64 74 Z"
        fill="#312E81"
        stroke="#0F172A"
        strokeWidth="4"
      />

      {/* Blush Cheeks */}
      <ellipse cx="82" cy="88" rx="8" ry="5" fill="#FB7185" opacity="0.55" />
      <ellipse cx="138" cy="88" rx="8" ry="5" fill="#FB7185" opacity="0.55" />

      {/* Eyes */}
      {blink ? (
        <>
          <path d="M86 78 Q94 84 102 78" stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M118 78 Q126 84 134 78" stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="94" cy="78" r="7" fill="#0F172A" />
          <circle cx="96" cy="75" r="2.5" fill="#FFFFFF" />
          <circle cx="126" cy="78" r="7" fill="#0F172A" />
          <circle cx="128" cy="75" r="2.5" fill="#FFFFFF" />
        </>
      )}

      {/* Animated Talking Mouth */}
      {isSpeaking ? (
        <ellipse
          cx="110"
          cy="100"
          rx="11"
          ry={mouthOpen}
          fill="#991B1B"
          stroke="#0F172A"
          strokeWidth="3.5"
        />
      ) : (
        <path
          d="M98 97 Q110 109 122 97"
          stroke="#0F172A"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

export const OrderCrateCharacter: React.FC<{
  label?: string;
  golden?: boolean;
  scale?: number;
}> = ({ label = "ORD-501", golden = false, scale = 1 }) => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin(frame * 0.2)) * 9;
  const legSwing = Math.sin(frame * 0.28) * 14;
  const fillMain = golden ? "#FBBF24" : "#F59E0B";
  const fillTop = golden ? "#FDE68A" : "#FCD34D";

  return (
    <svg
      width={150 * scale}
      height={165 * scale}
      viewBox="0 0 150 165"
      style={{ overflow: "visible", transform: `translateY(${-bounce}px)` }}
    >
      {golden && (
        <circle cx="75" cy="75" r="68" fill="rgba(251, 191, 36, 0.25)" />
      )}
      {/* Running legs */}
      <line
        x1="56"
        y1="124"
        x2={56 - legSwing}
        y2="152"
        stroke="#0F172A"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        x1="94"
        y1="124"
        x2={94 + legSwing}
        y2="152"
        stroke="#0F172A"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Crate Box */}
      <rect x="24" y="34" width="102" height="92" rx="18" fill={fillMain} stroke="#0F172A" strokeWidth="4.5" />
      <rect x="24" y="34" width="102" height="24" rx="12" fill={fillTop} stroke="#0F172A" strokeWidth="4" />
      {/* Tape strip */}
      <rect x="64" y="34" width="22" height="28" fill={golden ? "#FFFFFF" : "#FFF7ED"} stroke="#0F172A" strokeWidth="3" />
      {/* Cute Eyes & Smile */}
      <circle cx="56" cy="82" r="6.5" fill="#0F172A" />
      <circle cx="58" cy="79.5" r="2.2" fill="#FFFFFF" />
      <circle cx="94" cy="82" r="6.5" fill="#0F172A" />
      <circle cx="96" cy="79.5" r="2.2" fill="#FFFFFF" />
      <path d="M64 96 Q75 107 86 96" stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Tag */}
      <rect x="34" y="106" width="82" height="22" rx="8" fill="#0F172A" />
      <text
        x="75"
        y="121"
        textAnchor="middle"
        fill={golden ? "#FDE047" : "#38BDF8"}
        fontSize="13"
        fontWeight="800"
        fontFamily={MONO_FONT}
      >
        {label}
      </text>
    </svg>
  );
};

export const DockerWhale: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const floatY = Math.sin(frame * 0.1) * 8;
  const containers = [
    { x: 108, y: 74, label: "RustFS", color: "#FB923C" },
    { x: 176, y: 74, label: "Iceberg", color: "#38BDF8" },
    { x: 244, y: 74, label: "DuckDB", color: "#FACC15" },
    { x: 142, y: 24, label: "dbt", color: "#FB7185" },
    { x: 210, y: 24, label: "Dagster", color: "#818CF8" },
    { x: 278, y: 24, label: "Metabase", color: "#34D399" },
  ];

  return (
    <svg
      width={460 * scale}
      height={260 * scale}
      viewBox="0 0 460 260"
      style={{ overflow: "visible", transform: `translateY(${floatY}px)` }}
    >
      {/* 6 Stacked Containers */}
      {containers.map((c, idx) => {
        const pop = Math.sin(frame * 0.12 + idx) * 2;
        return (
          <g key={c.label} transform={`translate(0, ${pop})`}>
            <rect
              x={c.x}
              y={c.y}
              width="62"
              height="44"
              rx="8"
              fill={c.color}
              stroke="#0F172A"
              strokeWidth="4"
            />
            <text
              x={c.x + 31}
              y={c.y + 27}
              textAnchor="middle"
              fill="#0F172A"
              fontSize="11.5"
              fontWeight="900"
              fontFamily={MONO_FONT}
            >
              {c.label}
            </text>
          </g>
        );
      })}

      {/* Whale Body */}
      <path
        d="M52 140 C52 118, 96 120, 128 122 L352 122 C398 122, 424 148, 418 182 C412 222, 344 238, 224 238 C134 238, 80 212, 68 176 C44 182, 24 166, 18 144 C32 146, 42 144, 52 140 Z"
        fill="#0EA5E9"
        stroke="#0F172A"
        strokeWidth="5"
      />
      {/* Whale Belly */}
      <path
        d="M116 218 C178 238, 326 238, 396 202 C356 202, 260 202, 116 218 Z"
        fill="#BAE6FD"
      />
      {/* Whale Eye & Smile */}
      <circle cx="368" cy="166" r="8" fill="#0F172A" />
      <circle cx="371" cy="163" r="2.8" fill="#FFFFFF" />
      <path d="M332 194 Q366 210 398 192" stroke="#0F172A" strokeWidth="4.5" fill="none" strokeLinecap="round" />

      {/* Water Spout */}
      <path
        d="M366 122 C366 94, 348 80, 336 86"
        stroke="#7DD3FC"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M366 122 C366 94, 384 80, 396 86"
        stroke="#7DD3FC"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const DltDeliveryVan: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const wheelRot = (frame * 14) % 360;
  const engineBounce = Math.sin(frame * 0.45) * 2.5;

  return (
    <svg
      width={270 * scale}
      height={160 * scale}
      viewBox="0 0 270 160"
      style={{ overflow: "visible", transform: `translateY(${engineBounce}px)` }}
    >
      {/* Exhaust puff */}
      <circle cx={14 - (frame % 24)} cy={118 - (frame % 16) * 0.6} r={9} fill="rgba(226,232,240,0.6)" />
      {/* Cargo Box */}
      <rect x="28" y="34" width="146" height="86" rx="16" fill="#3B82F6" stroke="#0F172A" strokeWidth="4.5" />
      <text
        x="101"
        y="86"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="34"
        fontWeight="900"
        fontFamily={MONO_FONT}
      >
        dlt
      </text>
      {/* Cab */}
      <path
        d="M174 52 L222 52 C236 52, 246 66, 250 86 L250 120 L174 120 Z"
        fill="#60A5FA"
        stroke="#0F172A"
        strokeWidth="4.5"
      />
      <path
        d="M186 64 L218 64 C228 64, 234 74, 236 86 L186 86 Z"
        fill="#E0F2FE"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Wheels */}
      {[76, 212].map((cx) => (
        <g key={cx} transform={`rotate(${wheelRot}, ${cx}, 124)`}>
          <circle cx={cx} cy="124" r="22" fill="#1E293B" stroke="#0F172A" strokeWidth="4.5" />
          <circle cx={cx} cy="124" r="9" fill="#CBD5E1" />
          <line x1={cx - 8} y1="124" x2={cx + 8} y2="124" stroke="#0F172A" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
};

export const DuckChefCharacter: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.18) * 6;
  const wingFlap = Math.sin(frame * 0.35) * 16;

  return (
    <svg
      width={200 * scale}
      height={210 * scale}
      viewBox="0 0 200 210"
      style={{ overflow: "visible", transform: `translateY(${bob}px)` }}
    >
      {/* Chef Hat */}
      <path
        d="M66 56 C52 38, 70 16, 88 26 C96 10, 118 10, 124 26 C144 18, 156 42, 138 56 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="4"
      />
      <rect x="68" y="52" width="68" height="16" rx="5" fill="#F8FAFC" stroke="#0F172A" strokeWidth="4" />

      {/* Duck Body */}
      <ellipse cx="102" cy="146" rx="58" ry="44" fill="#FACC15" stroke="#0F172A" strokeWidth="4.5" />
      {/* Flapping Wing */}
      <g transform={`rotate(${wingFlap}, 82, 142)`}>
        <ellipse cx="76" cy="146" rx="28" ry="18" fill="#EAB308" stroke="#0F172A" strokeWidth="4" />
      </g>

      {/* Duck Head */}
      <circle cx="104" cy="96" r="36" fill="#FACC15" stroke="#0F172A" strokeWidth="4.5" />
      {/* Eye */}
      <circle cx="116" cy="88" r="6.5" fill="#0F172A" />
      <circle cx="118" cy="85.5" r="2.2" fill="#FFFFFF" />
      {/* Orange Beak */}
      <path
        d="M134 94 C158 92, 166 104, 158 112 C148 118, 134 112, 130 108 Z"
        fill="#F97316"
        stroke="#0F172A"
        strokeWidth="4"
      />
      {/* Label */}
      <text
        x="104"
        y="174"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="16"
        fontWeight="900"
        fontFamily={MONO_FONT}
      >
        DuckDB
      </text>
    </svg>
  );
};

export const DagsterConductor: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.14) * 7;
  const batonWave = -24 + Math.sin(frame * 0.25) * 28;

  return (
    <svg
      width={210 * scale}
      height={240 * scale}
      viewBox="0 0 210 240"
      style={{ overflow: "visible", transform: `translateY(${hover}px)` }}
    >
      {/* Antenna */}
      <line x1="105" y1="36" x2="105" y2="14" stroke="#0F172A" strokeWidth="5" />
      <circle cx="105" cy="12" r="9" fill="#38BDF8" stroke="#0F172A" strokeWidth="3.5" />

      {/* Robot Body */}
      <rect x="54" y="114" width="102" height="92" rx="22" fill="#6366F1" stroke="#0F172A" strokeWidth="4.5" />
      {/* Bow tie */}
      <polygon points="88,124 105,134 88,144" fill="#F43F5E" stroke="#0F172A" strokeWidth="3" />
      <polygon points="122,124 105,134 122,144" fill="#F43F5E" stroke="#0F172A" strokeWidth="3" />
      <circle cx="105" cy="134" r="5" fill="#FB7185" stroke="#0F172A" strokeWidth="2.5" />

      {/* Chest Badge */}
      <rect x="68" y="154" width="74" height="32" rx="10" fill="#1E1B4B" stroke="#A5B4FC" strokeWidth="3" />
      <text
        x="105"
        y="175"
        textAnchor="middle"
        fill="#E0E7FF"
        fontSize="14"
        fontWeight="800"
        fontFamily={MONO_FONT}
      >
        DAGSTER
      </text>

      {/* Head */}
      <rect x="58" y="36" width="94" height="74" rx="22" fill="#818CF8" stroke="#0F172A" strokeWidth="4.5" />
      <rect x="70" y="52" width="70" height="38" rx="12" fill="#0F172A" />
      <circle cx="90" cy="70" r="7" fill="#38BDF8" />
      <circle cx="120" cy="70" r="7" fill="#38BDF8" />
      <path d="M92 84 Q105 92 118 84" stroke="#34D399" strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* Waving Baton Arm */}
      <g transform={`rotate(${batonWave}, 156, 138)`}>
        <path d="M156 138 L192 112" stroke="#818CF8" strokeWidth="14" strokeLinecap="round" />
        <line x1="190" y1="112" x2="226" y2="70" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" />
        <circle cx="228" cy="68" r="7" fill="#FEF08A" />
      </g>
    </svg>
  );
};

export const SpeechBubble: React.FC<{
  speaker: string;
  speakerName: string;
  text: string;
  enterFrame: number;
}> = ({ speaker, speakerName, text, enterFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const isBia = speaker === "bia";
  const badgeColor = isBia ? "#14B8A6" : "#3B82F6";

  return (
    <div
      style={{
        opacity: interpolate(pop, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(pop, [0, 1], [18, 0])}px) scale(${interpolate(pop, [0, 1], [0.96, 1])})`,
        maxWidth: 1480,
        width: "100%",
        padding: "20px 30px",
        borderRadius: 24,
        backgroundColor: "#FFFDF7",
        border: "4px solid #0F172A",
        boxShadow: "0 10px 0 #0F172A, 0 20px 36px rgba(0, 0, 0, 0.35)",
        display: "flex",
        alignItems: "center",
        gap: 22,
      }}
    >
      <div
        style={{
          flexShrink: 0,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: badgeColor,
          border: "3px solid #0F172A",
          color: "#FFFFFF",
          fontFamily: CARTOON_FONT,
          fontSize: 18,
          fontWeight: 900,
          whiteSpace: "nowrap",
        }}
      >
        {speakerName}
      </div>
      <span
        style={{
          fontFamily: CARTOON_FONT,
          fontSize: 27,
          lineHeight: 1.32,
          fontWeight: 800,
          color: "#0F172A",
        }}
      >
        “{text}”
      </span>
    </div>
  );
};
