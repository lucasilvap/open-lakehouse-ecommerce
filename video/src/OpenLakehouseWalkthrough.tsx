import React from "react";
import { Audio, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import manifest from "./audioManifest.json";
import { COLORS } from "./theme";
import { SceneChrome } from "./components/SceneChrome";
import { IntroScene } from "./components/IntroScene";
import { ArchitectureScene } from "./components/ArchitectureScene";
import { DbtQualityScene } from "./components/DbtQualityScene";
import { ScreenShowcaseScene } from "./components/ScreenShowcaseScene";

const SCENE_ACCENTS: Record<string, string> = {
  intro: COLORS.cyan,
  architecture: COLORS.indigo,
  rustfs_iceberg: COLORS.orange,
  dbt_quality: "#FB7185",
  dagster: COLORS.indigo,
  metabase: COLORS.emerald,
  cicd_outro: COLORS.emerald,
};

const CHAPTER_LABELS: Record<string, string> = {
  intro: "VISÃO GERAL",
  architecture: "ARQUITETURA MEDALLION",
  rustfs_iceberg: "RUSTFS + ICEBERG TIME TRAVEL",
  dbt_quality: "DBT CORE + DATA CONTRACTS",
  dagster: "DAGSTER LINEAGE & CHECKS",
  metabase: "METABASE BI INTERATIVO",
  cicd_outro: "GITHUB ACTIONS CI/CD",
};

export const OpenLakehouseWalkthrough: React.FC = () => {
  const { scenes, transitionFrames } = manifest;
  const totalChapters = scenes.length;

  const renderSceneBody = (id: string) => {
    switch (id) {
      case "intro":
        return <IntroScene />;
      case "architecture":
        return <ArchitectureScene />;
      case "rustfs_iceberg":
        return (
          <ScreenShowcaseScene
            title="RustFS S3 + Apache Iceberg Time Travel"
            subtitle="Armazenamento em Rust (Apache 2.0) com snapshots ACID e evolução de schema"
            urlLabel="http://localhost:9001/rustfs/console/browser/?bucket=lakehouse"
            imagePath="screens/rustfs.png"
            accentColor={COLORS.orange}
            footerCode="$ make time-travel"
            highlights={[
              {
                label: "Bronze Append + CDC",
                value: "500 -> 560 linhas",
                detail: "+50 novos pedidos e 10 updates CDC preservados em bronze.orders",
              },
              {
                label: "Gold Time Travel",
                value: "1,98M -> 2,17M BRL",
                detail: "Comparação histórica direta entre snapshots de gold.fct_orders",
              },
              {
                label: "Schema Evolution",
                value: "union_by_name()",
                detail: "Novas colunas evoluem com segurança mantendo snapshots antigos",
              },
            ]}
          />
        );
      case "dbt_quality":
        return <DbtQualityScene />;
      case "dagster":
        return (
          <ScreenShowcaseScene
            title="Dagster Global Lineage & Asset Checks"
            subtitle="Orquestração orientada a assets com observabilidade integrada"
            urlLabel="http://localhost:3000/asset-groups"
            imagePath="screens/dagster.png"
            accentColor={COLORS.indigo}
            footerCode="$ make checks"
            highlights={[
              {
                label: "Volume Bronze",
                value: "PASS (500 -> 560)",
                detail: "Check de monotonicidade garante zero regressão no Iceberg",
              },
              {
                label: "Freshness SLA",
                value: "PASS (0.006h <= 24h)",
                detail: "Monitora o timestamp UTC mais recente na camada Gold",
              },
              {
                label: "Paridade Multi-Engine",
                value: "100% Exata",
                detail: "550 pedidos e 3.071.736,66 BRL idênticos em DuckDB, Iceberg e Postgres",
              },
            ]}
          />
        );
      case "metabase":
        return (
          <ScreenShowcaseScene
            title="Dashboard Executivo Interativo no Metabase"
            subtitle="Camada Gold Serving no PostgreSQL sem contenção de locks"
            urlLabel="http://localhost:3001/dashboard/2-open-lakehouse-e-commerce-executivo"
            imagePath="screens/metabase.png"
            accentColor={COLORS.emerald}
            footerCode="analytics.gold.* (Star Schema)"
            highlights={[
              {
                label: "Pedidos Válidos",
                value: "380 pedidos",
                detail: "Receita líquida de 2.173.670,07 BRL e margem bruta de 164.547 USD",
              },
              {
                label: "Filtros Dinâmicos",
                value: "3 Field Filters",
                detail: "Período, Status do Pedido e Segmento de Cliente em tempo real",
              },
              {
                label: "5 Visualizações",
                value: "KPIs + Séries + LTV",
                detail: "Receita diária, métodos de pagamento, LTV e margem por produto",
              },
            ]}
          />
        );
      case "cicd_outro":
        return (
          <ScreenShowcaseScene
            title="CI/CD no GitHub Actions + Pronto para Clonar"
            subtitle="Qualidade contínua validada a cada push e pull request na branch main"
            urlLabel="https://github.com/lucasilvap/open-lakehouse-ecommerce/actions"
            imagePath="screens/github_actions.png"
            accentColor={COLORS.emerald}
            footerCode="$ make up && make materialize"
            highlights={[
              {
                label: "Lint & Unit Tests",
                value: "Ruff + Pytest (49s)",
                detail: "Padronização Python 3.11 e testes de ingestão e orquestração",
              },
              {
                label: "dbt Core CI",
                value: "46/46 PASS (47s)",
                detail: "Backfill + incremental CDC + contratos + mocks sem S3 externo",
              },
              {
                label: "Repositório Público",
                value: "MIT · Open Source",
                detail: "github.com/lucasilvap/open-lakehouse-ecommerce",
              },
            ]}
          />
        );
      default:
        return <IntroScene />;
    }
  };

  return (
    <TransitionSeries>
      {scenes.map((scene, index) => (
        <React.Fragment key={scene.id}>
          <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
            <Audio src={staticFile(scene.audioFile)} />
            <SceneChrome
              chapterIndex={index}
              totalChapters={totalChapters}
              chapterLabel={CHAPTER_LABELS[scene.id] ?? scene.title}
              accentColor={SCENE_ACCENTS[scene.id] ?? COLORS.cyan}
              narration={scene.narration}
              audioDurationSec={scene.audioDurationSec}
            >
              {renderSceneBody(scene.id)}
            </SceneChrome>
          </TransitionSeries.Sequence>

          {index < scenes.length - 1 && (
            <TransitionSeries.Transition
              presentation={
                index % 2 === 0
                  ? fade()
                  : slide({ direction: "from-right" })
              }
              timing={linearTiming({ durationInFrames: transitionFrames })}
            />
          )}
        </React.Fragment>
      ))}
    </TransitionSeries>
  );
};
