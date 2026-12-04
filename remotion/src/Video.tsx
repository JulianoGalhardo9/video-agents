import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Mascote } from "./mascote";
import { PX } from "./pixel";
import { LAYOUT, tema } from "./tema";
import { Cabecalho, VISUAIS } from "./templates";
import CenasSobMedida from "./sobmedida/Atual";

export type Batida = {
  inicio: number; duracao: number;
  etiqueta?: string; titulo?: string;
  visual?: { tipo: string; [campo: string]: unknown };
  mascote?: string;
};
export type Palavra = { texto: string; inicio_ms: number; fim_ms: number };
export type VideoProps = {
  batidas: Batida[]; legendas: Palavra[]; audio: string; duracao_frames: number;
  modo?: "templates" | "sob_medida";
};
// O que o Diretor de Arte recebe: falas com início/duração em frames e as palavras com tempo.
export type CenasProps = { batidas: (Batida & { fala?: string })[]; legendas: Palavra[] };

// Junta batidas seguidas com o mesmo conteúdo, para o elemento não "reentrar" a cada frase.
const agrupar = <T,>(batidas: Batida[], chave: (b: Batida) => string, valor: (b: Batida) => T) => {
  const grupos: { inicio: number; duracao: number; valor: T; chave: string }[] = [];
  for (const b of batidas) {
    const k = chave(b);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.chave === k) ultimo.duracao = b.inicio + b.duracao - ultimo.inicio;
    else grupos.push({ inicio: b.inicio, duracao: b.duracao, valor: valor(b), chave: k });
  }
  return grupos;
};

const ESTRELAS = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 937) % 1080, y: (i * 571) % 1920, fase: (i * 13) % 40, tam: i % 3 === 0 ? 2 : 1,
}));

const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${tema.fundo} 0%, ${tema.fundo2} 70%, ${tema.fundo} 100%)` }}>
      {ESTRELAS.map((s, i) => (
        <div key={i} style={{
          position: "absolute", left: s.x, top: (s.y + frame * 0.4 * s.tam) % 1920, width: PX * s.tam, height: PX * s.tam,
          background: (frame + s.fase) % 40 < 30 ? tema.apagado : tema.texto, opacity: 0.5,
        }} />
      ))}
      <AbsoluteFill style={{
        top: 1300, backgroundImage: `linear-gradient(${tema.borda} 4px, transparent 4px), linear-gradient(90deg, ${tema.borda} 4px, transparent 4px)`,
        backgroundSize: "120px 60px", backgroundPosition: `0 ${frame % 60}px`, opacity: 0.35,
      }} />
    </AbsoluteFill>
  );
};

const Area: React.FC<{ topo: number; base: number; alinhar?: string; children: React.ReactNode }> = ({ topo, base, alinhar = "center", children }) => (
  <div style={{
    position: "absolute", top: topo, height: base - topo, left: LAYOUT.margemEsq, right: LAYOUT.margemDir,
    display: "flex", alignItems: alinhar, justifyContent: "center",
  }}>{children}</div>
);

// Legenda curta: até 3 palavras, palavra falada em destaque (fundo ouro).
const Legendas: React.FC<{ palavras: Palavra[] }> = ({ palavras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const grupos: Palavra[][] = [];
  palavras.forEach((p, i) => {
    const ultimo = grupos[grupos.length - 1];
    const pausa = i > 0 && p.inicio_ms - palavras[i - 1].fim_ms > 300;
    const fimFrase = i > 0 && /[.!?]$/.test(palavras[i - 1].texto);
    if (!ultimo || ultimo.length >= 3 || pausa || fimFrase) grupos.push([p]);
    else ultimo.push(p);
  });
  const grupo = grupos.find((g) => ms >= g[0].inicio_ms && ms < g[g.length - 1].fim_ms + 120);
  if (!grupo) return null;
  return (
    <Area topo={LAYOUT.legendaTopo} base={LAYOUT.legendaBase}>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        {grupo.map((p, i) => {
          const falando = ms >= p.inicio_ms && ms < p.fim_ms + 60;
          return (
            <span key={i} style={{
              fontFamily: tema.fonteTexto, fontWeight: 700, fontSize: 50, padding: "4px 12px",
              color: falando ? tema.fundo : tema.texto, background: falando ? tema.ouro : "transparent",
              textShadow: falando ? "none" : "3px 3px 0 #0A0718",
            }}>{p.texto}</span>
          );
        })}
      </div>
    </Area>
  );
};

export const Video: React.FC<VideoProps> = ({ batidas, legendas, audio, modo }) => {
  if (modo === "sob_medida") {
    return (
      <AbsoluteFill style={{ backgroundColor: tema.fundo }}>
        <CenasSobMedida batidas={batidas} legendas={legendas} />
        <Legendas palavras={legendas} />
        {audio ? <Audio src={staticFile(audio)} /> : null}
      </AbsoluteFill>
    );
  }
  const cabecalhos = agrupar(batidas, (b) => `${b.etiqueta ?? ""}|${b.titulo ?? ""}`, (b) => b);
  const visuais = agrupar(batidas, (b) => JSON.stringify(b.visual ?? null), (b) => b.visual);
  const poses = agrupar(batidas, (b) => (b.visual?.tipo === "mascote" ? "oculto" : b.mascote ?? "neutro"), (b) => b);
  return (
    <AbsoluteFill style={{ backgroundColor: tema.fundo }}>
      <Fundo />
      {cabecalhos.map((g, i) => (g.valor.etiqueta || g.valor.titulo) && (
        <Sequence key={`c${i}`} from={g.inicio} durationInFrames={g.duracao} layout="none">
          <Area topo={LAYOUT.tituloTopo} base={LAYOUT.visualTopo - 30} alinhar="flex-start">
            <div style={{ width: "100%" }}><Cabecalho etiqueta={g.valor.etiqueta} titulo={g.valor.titulo} /></div>
          </Area>
        </Sequence>
      ))}
      {visuais.map((g, i) => {
        const Visual = g.valor ? VISUAIS[g.valor.tipo] : null;
        return Visual && (
          <Sequence key={`v${i}`} from={g.inicio} durationInFrames={g.duracao} layout="none">
            <Area topo={LAYOUT.visualTopo} base={LAYOUT.visualBase}><Visual v={g.valor} duracao={g.duracao} /></Area>
          </Sequence>
        );
      })}
      {poses.map((g, i) => g.chave !== "oculto" && (
        <Sequence key={`m${i}`} from={g.inicio} durationInFrames={g.duracao} layout="none">
          <div style={{ position: "absolute", left: LAYOUT.margemEsq, top: LAYOUT.visualBase + 20 }}>
            <Mascote pose={g.chave} px={8} />
          </div>
        </Sequence>
      ))}
      <Legendas palavras={legendas} />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
