import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AREA_CENA, AREA_LEGENDA, tema } from "./tema";
import { TEMPLATES } from "./templates";

export type Cena = { template: string; tela: Record<string, unknown>; inicio: number; duracao: number };
export type Palavra = { texto: string; inicio_ms: number; fim_ms: number };
export type VideoProps = { cenas: Cena[]; legendas: Palavra[]; audio: string; duracao_frames: number };

const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 90) * 20;
  const y = 30 + Math.cos(frame / 110) * 15;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${tema.fundo2} 0%, ${tema.fundo} 60%)` }}>
      <AbsoluteFill style={{
        backgroundImage: "linear-gradient(rgba(248,250,252,0.04) 2px, transparent 2px), linear-gradient(90deg, rgba(248,250,252,0.04) 2px, transparent 2px)",
        backgroundSize: "90px 90px", backgroundPosition: `0 ${frame * 0.6}px`,
      }} />
    </AbsoluteFill>
  );
};

const CenaAnimada: React.FC<{ cena: Cena }> = ({ cena }) => {
  const frame = useCurrentFrame();
  const Template = TEMPLATES[cena.template];
  const saida = interpolate(frame, [cena.duracao - 6, cena.duracao], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", top: AREA_CENA.topo, bottom: 1920 - AREA_CENA.base, left: AREA_CENA.esquerda, right: AREA_CENA.direita,
      display: "flex", alignItems: "center", justifyContent: "center", opacity: saida,
    }}>
      {Template ? <Template tela={cena.tela} duracao={cena.duracao} /> : null}
    </div>
  );
};

// Legenda palavra a palavra, em grupos de até 3 palavras; a palavra falada fica amarela.
const Legendas: React.FC<{ palavras: Palavra[] }> = ({ palavras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const grupos: Palavra[][] = [];
  palavras.forEach((p, i) => {
    const ultimo = grupos[grupos.length - 1];
    const pausa = i > 0 && p.inicio_ms - palavras[i - 1].fim_ms > 350;
    if (!ultimo || ultimo.length >= 3 || pausa) grupos.push([p]);
    else ultimo.push(p);
  });
  const grupo = grupos.find((g) => ms >= g[0].inicio_ms && ms < g[g.length - 1].fim_ms + 150);
  if (!grupo) return null;
  return (
    <div style={{
      position: "absolute", top: AREA_LEGENDA.topo, bottom: 1920 - AREA_LEGENDA.base, left: AREA_CENA.esquerda, right: AREA_CENA.direita,
      display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", alignContent: "center",
    }}>
      {grupo.map((p, i) => {
        const falando = ms >= p.inicio_ms && ms < p.fim_ms + 80;
        return (
          <span key={i} style={{
            fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 70, textTransform: "uppercase",
            color: falando ? tema.amarelo : tema.texto, WebkitTextStroke: `10px ${tema.fundo}`, paintOrder: "stroke",
            transform: `scale(${falando ? 1.08 : 1})`, display: "inline-block", margin: "0 12px",
          }}>{p.texto}</span>
        );
      })}
    </div>
  );
};

export const Video: React.FC<VideoProps> = ({ cenas, legendas, audio }) => (
  <AbsoluteFill style={{ backgroundColor: tema.fundo }}>
    <Fundo />
    {cenas.map((c, i) => (
      <Sequence key={i} from={c.inicio} durationInFrames={c.duracao}>
        <CenaAnimada cena={c} />
      </Sequence>
    ))}
    <Legendas palavras={legendas} />
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);
