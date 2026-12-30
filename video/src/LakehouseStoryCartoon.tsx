import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import storyManifest from "./storyManifest.json";
import bridgeManifest from "./bridgeManifest.json";
import { StoryBackdrop } from "./story/StoryBackdrop";
import { DataFlowBridge } from "./story/DataFlowBridge";
import { Chapter1Order } from "./story/scenes/Chapter1Order";
import { Chapter2Bronze } from "./story/scenes/Chapter2Bronze";
import { Chapter3DbtDuck } from "./story/scenes/Chapter3DbtDuck";
import { Chapter4Dagster } from "./story/scenes/Chapter4Dagster";
import { Chapter5Metabase } from "./story/scenes/Chapter5Metabase";
import { Chapter6HowTo } from "./story/scenes/Chapter6HowTo";

const SCENE_THEMES: Record<
  string,
  { skyTop: string; skyBottom: string; groundColor: string }
> = {
  chapter_1_order: {
    skyTop: "#1D4ED8",
    skyBottom: "#60A5FA",
    groundColor: "#22C55E",
  },
  chapter_2_bronze: {
    skyTop: "#0F172A",
    skyBottom: "#0284C7",
    groundColor: "#0EA5E9",
  },
  chapter_3_dbt_duck: {
    skyTop: "#4C1D95",
    skyBottom: "#8B5CF6",
    groundColor: "#CBD5E1",
  },
  chapter_4_dagster: {
    skyTop: "#1E1B4B",
    skyBottom: "#4338CA",
    groundColor: "#312E81",
  },
  chapter_5_metabase: {
    skyTop: "#064E3B",
    skyBottom: "#10B981",
    groundColor: "#065F46",
  },
  chapter_6_howto: {
    skyTop: "#0F172A",
    skyBottom: "#2563EB",
    groundColor: "#16A34A",
  },
};

const DATA_BRIDGES_VISUAL = [
  {
    stageNumber: 1,
    headline: "Pedido vira Parquet e aparece no RustFS Console",
    accentColor: "#FB923C",
    packetTitle: "EVENTO BRUTO (JSON)",
    packetLines: [
      "{",
      '  "order_id": "ORD-501",',
      '  "product": "Notebook Pro 14",',
      '  "currency": "BRL",',
      '  "total": 7084.00,',
      '  "status": "shipped"',
      "}",
    ],
    transformPill: "dlt ➜ Parquet",
    transformSub: "S3 + Iceberg Snap",
    appTitle: "RustFS Console (Tela Real)",
    appUrl: "http://localhost:9001/rustfs/console/browser",
    appBadge: "lakehouse/warehouse/.../metadata.json",
    screenshotPath: "screens/rustfs.png",
  },
  {
    stageNumber: 2,
    headline: "CDC + Iceberg viram tabela Gold validada no dbt Core",
    accentColor: "#FACC15",
    packetTitle: "DELTA CDC (SNAPSHOT #2)",
    packetLines: [
      "snapshot_id: 4718423586",
      "table: bronze.orders",
      "order_id: ORD-501",
      "status: shipped ➜ completed",
      "fx_rate: 1 USD = 5.68 BRL",
    ],
    transformPill: "DuckDB + dbt",
    transformSub: "Dedup + 46/46 PASS",
    appTitle: "Tabela Gold (gold.fct_orders)",
    appUrl: "duckdb:///data/warehouse/lakehouse_rustfs.duckdb",
    appBadge: "Data Contract Enforced · PASS=46/46",
    sqlPreviewRows: [
      { col1: "ORD-000501 ★", col2: "completed", col3: "$1,247.18", col4: "R$ 7.084,00" },
      { col1: "ORD-000502", col2: "completed", col3: "$549.00", col4: "R$ 3.118,32" },
      { col1: "ORD-000503", col2: "shipped", col3: "$349.00", col4: "R$ 1.982,32" },
      { col1: "ORD-000504", col2: "processing", col3: "$189.00", col4: "R$ 1.073,52" },
    ],
  },
  {
    stageNumber: 3,
    headline: "Assets ficam verdes no Lineage real do Dagster",
    accentColor: "#818CF8",
    packetTitle: "METADADOS DO RUN",
    packetLines: [
      "asset: gold/fct_orders",
      "rows_synced: 550",
      "volume_check: PASS",
      "freshness_sla: 0.006h ✓",
      "cross_engine_parity: 100%",
    ],
    transformPill: "Dagster UI",
    transformSub: "Lineage + Checks",
    appTitle: "Dagster Global Asset Lineage (Tela Real)",
    appUrl: "http://localhost:3000/asset-groups",
    appBadge: "RUN_SUCCESS · 3 Asset Checks PASS",
    screenshotPath: "screens/dagster.png",
  },
  {
    stageNumber: 4,
    headline: "Registro chega no PostgreSQL e atualiza o Metabase ao vivo",
    accentColor: "#34D399",
    packetTitle: "GOLD SERVING (POSTGRES)",
    packetLines: [
      "schema: analytics.gold",
      "fct_orders: 550 linhas",
      "ORD-501 ➜ +R$ 7.084,00",
      "pedidos_validos: 379 ➜ 380",
      "receita: R$ 2.173.670,07",
    ],
    transformPill: "Metabase BI",
    transformSub: "3 Field Filters",
    appTitle: "Metabase Dashboard Executivo (Tela Real)",
    appUrl: "http://localhost:3001/dashboard/2",
    appBadge: "380 pedidos · R$ 2.173.670,07",
    screenshotPath: "screens/metabase.png",
  },
  {
    stageNumber: 5,
    headline: "Push na branch main dispara o CI no GitHub Actions",
    accentColor: "#22D3EE",
    packetTitle: "GIT PUSH ➜ CI/CD",
    packetLines: [
      "branch: main (0ea4e52)",
      "job 1: Ruff + Pytest ✓",
      "job 2: dbt Core CI 46/46 ✓",
      "job 3: Docker Compose ✓",
      "status: ALL GREEN (57s)",
    ],
    transformPill: "GitHub CI",
    transformSub: "3/3 Jobs Green",
    appTitle: "GitHub Actions Workflow (Tela Real)",
    appUrl: "https://github.com/lucasilvap/open-lakehouse-ecommerce",
    appBadge: "CI Passed · 3/3 Jobs Verdes",
    screenshotPath: "screens/github_actions.png",
  },
];

export const getStoryWithBridgesTotalFrames = (): number => {
  const { scenes, transitionFrames } = storyManifest;
  const { bridges } = bridgeManifest;
  const totalItems = scenes.length + bridges.length;
  const sumScenes = scenes.reduce((acc, s) => acc + s.durationInFrames, 0);
  const sumBridges = bridges.reduce((acc, b) => acc + b.durationInFrames, 0);
  return sumScenes + sumBridges - (totalItems - 1) * transitionFrames;
};

export const LakehouseStoryCartoon: React.FC = () => {
  const { scenes, transitionFrames } = storyManifest;
  const { bridges } = bridgeManifest;
  const totalChapters = scenes.length;

  const renderChapter = (id: string, activeSpeaker: string | null) => {
    switch (id) {
      case "chapter_1_order":
        return <Chapter1Order activeSpeaker={activeSpeaker} />;
      case "chapter_2_bronze":
        return <Chapter2Bronze activeSpeaker={activeSpeaker} />;
      case "chapter_3_dbt_duck":
        return <Chapter3DbtDuck activeSpeaker={activeSpeaker} />;
      case "chapter_4_dagster":
        return <Chapter4Dagster activeSpeaker={activeSpeaker} />;
      case "chapter_5_metabase":
        return <Chapter5Metabase activeSpeaker={activeSpeaker} />;
      case "chapter_6_howto":
        return <Chapter6HowTo activeSpeaker={activeSpeaker} />;
      default:
        return <Chapter1Order activeSpeaker={activeSpeaker} />;
    }
  };

  return (
    <AbsoluteFill>
      <Audio src={staticFile("story_audio/bg_music.wav")} volume={0.12} loop />
      <TransitionSeries>
        {scenes.map((scene, index) => {
          const palette = SCENE_THEMES[scene.id] ?? SCENE_THEMES.chapter_1_order;
          const visualBridge = DATA_BRIDGES_VISUAL[index];
          const audioBridge = bridges[index];

          return (
            <React.Fragment key={scene.id}>
              {/* Capítulo em Desenho Animado */}
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                {scene.lines.map((line) => (
                  <Sequence
                    key={line.audioFile}
                    from={line.startFrame}
                    durationInFrames={line.durationFrames + 6}
                  >
                    <Audio src={staticFile(line.audioFile)} volume={1.0} />
                  </Sequence>
                ))}

                <StoryBackdrop
                  chapterIndex={index}
                  totalChapters={totalChapters}
                  chapter={scene.chapter}
                  title={scene.title}
                  skyTop={palette.skyTop}
                  skyBottom={palette.skyBottom}
                  groundColor={palette.groundColor}
                  lines={scene.lines}
                >
                  {(activeSpeaker) => renderChapter(scene.id, activeSpeaker)}
                </StoryBackdrop>
              </TransitionSeries.Sequence>

              {/* Ponte Narrada "Na Prática" com Tela Real Ampliada (8s–12s) */}
              {visualBridge && audioBridge && (
                <>
                  <TransitionSeries.Transition
                    presentation={slide({ direction: "from-right" })}
                    timing={linearTiming({ durationInFrames: transitionFrames })}
                  />
                  <TransitionSeries.Sequence durationInFrames={audioBridge.durationInFrames}>
                    <DataFlowBridge
                      {...visualBridge}
                      narrationCaption={audioBridge.caption}
                      narrationAudioFile={audioBridge.audioFile}
                      narrationStartFrame={audioBridge.audioStartFrame}
                      narrationDurationFrames={audioBridge.audioDurationFrames}
                    />
                  </TransitionSeries.Sequence>
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({ durationInFrames: transitionFrames })}
                  />
                </>
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
