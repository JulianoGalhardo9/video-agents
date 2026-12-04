import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PX, tema } from "./tema";
export { PX };

// Sprite em pixel art: cada string é uma linha, cada caractere uma cor da paleta ("." = vazio).
export const Sprite: React.FC<{ linhas: string[]; paleta: Record<string, string>; px?: number; style?: React.CSSProperties }> = ({
  linhas, paleta, px = PX, style,
}) => {
  const largura = Math.max(...linhas.map((l) => l.length));
  const rects: React.ReactNode[] = [];
  linhas.forEach((linha, y) =>
    [...linha].forEach((c, x) => {
      if (c !== "." && paleta[c]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={paleta[c]} />);
    }),
  );
  return (
    <svg width={largura * px} height={linhas.length * px} viewBox={`0 0 ${largura} ${linhas.length}`}
      shapeRendering="crispEdges" style={style}>
      {rects}
    </svg>
  );
};

// Entrada com mola suave. `passos` > 0 quantiza (efeito retrô "em degraus"; deixou a imagem travada no MVP).
export const useEntrada = (atraso = 0, passos = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - atraso, fps, config: { damping: 13, mass: 0.5 } });
  return passos > 0 ? Math.min(1, Math.round(s * passos) / passos) : s;
};

// Caixa com borda em degrau (cantos pixelados) e sombra dura.
export const Caixa: React.FC<{
  children: React.ReactNode; cor?: string; borda?: string; sombra?: string; style?: React.CSSProperties;
}> = ({ children, cor = tema.painel, borda = tema.borda, sombra = "#0A0718", style }) => (
  <div style={{
    background: cor, padding: 36, position: "relative",
    boxShadow: `0 -${PX}px 0 0 ${borda}, 0 ${PX}px 0 0 ${borda}, -${PX}px 0 0 0 ${borda}, ${PX}px 0 0 0 ${borda}, ${PX * 2}px ${PX * 2}px 0 ${PX}px ${sombra}`,
    ...style,
  }}>{children}</div>
);

export const Chip: React.FC<{ texto: string; cor?: string; corTexto?: string; style?: React.CSSProperties }> = ({
  texto, cor = tema.rosa, corTexto = tema.fundo, style,
}) => (
  <span style={{
    display: "inline-block", background: cor, color: corTexto, padding: "10px 18px",
    fontFamily: tema.fonteEtiqueta, fontWeight: 700, fontSize: 30, letterSpacing: 1, textTransform: "uppercase",
    boxShadow: `${PX / 2}px ${PX / 2}px 0 #0A0718`, ...style,
  }}>{texto}</span>
);

// Texto com trechos entre *asteriscos* destacados na cor de acento.
export const TextoDestaque: React.FC<{ texto: string; cor: string; corDestaque: string; style?: React.CSSProperties }> = ({
  texto, cor, corDestaque, style,
}) => (
  <span style={style}>
    {texto.split(/(\*[^*]+\*)/g).map((t, i) =>
      t.startsWith("*") ? <span key={i} style={{ color: corDestaque }}>{t.slice(1, -1)}</span> : <span key={i} style={{ color: cor }}>{t}</span>,
    )}
  </span>
);

// Ícones 12x12 em pixel art.
const P = { k: "#0A0718", o: tema.ouro, O: "#C9971F", g: tema.verde, G: "#22A35E", r: tema.vermelho, c: tema.ciano, w: tema.texto, p: tema.rosa, s: tema.apagado, b: tema.borda };
export const ICONES: Record<string, string[]> = {
  moeda: ["...kkkkkk...", "..koooooOk..", ".kooookoooOk", "koooookkooOk", "koookoooooOk", "kooookkkooOk", "koooooookoOk", "koookkkkooOk", "kooooookooOk", ".kooooooooOk", "..kOOOOOOk..", "...kkkkkk..."],
  cofre: ["............", "..kkkkkkkkk.", ".kpppppppppk", "kpppkppppppk", "kppppppkkppk", "kpppppppkppk", "kpppppppkppk", "kpppppppppk.", ".kppppppppk.", "..kpk..kpk..", "..kkk..kkk..", "............"],
  cartao: ["............", "kkkkkkkkkkkk", "kcccccccccck", "kkkkkkkkkkkk", "kccccccccccc", "kcoocccccccc", "kcoocccccccc", "kccccccswwsc", "kccccccccccc", "kkkkkkkkkkkk", "............", "............"],
  casa: [".....kk.....", "....kook....", "...kooook...", "..koooooook.", ".koooooooook", "kkkkkkkkkkkk", ".kwwwwwwwwk.", ".kwkkwwkkwk.", ".kwkkwwkkwk.", ".kwwwwkkwwk.", ".kwwwwkkwwk.", ".kkkkkkkkkk."],
  grafico: ["k...........", "k.........g.", "k........gg.", "k.......g.g.", "k...g..g....", "k..g.gg.....", "k.g.........", "kg..........", "k...........", "k.oo.cc.gg..", "k.oo.cc.gg..", "kkkkkkkkkkkk"],
  alerta: [".....kk.....", "....kook....", "....kook....", "...kookkk...", "...kokkok...", "..kookkook..", "..kookkook..", ".kooookoook.", ".kooookoook.", "kooooooooook", "kooooookoook", "kkkkkkkkkkkk"],
  relogio: ["...kkkkkk...", "..kwwwwwwk..", ".kwwwwkwwwk.", "kwwwwwkwwwwk", "kwwwwwkwwwwk", "kwwwwwkkkkwk", "kwwwwwwwwwwk", "kwwwwwwwwwwk", ".kwwwwwwwwk.", "..kwwwwwwk..", "...kkkkkk...", "............"],
  calendario: ["..k......k..", "kkkkkkkkkkkk", "krrrrrrrrrrk", "kkkkkkkkkkkk", "kwwwwwwwwwwk", "kwkwkwkwkwwk", "kwwwwwwwwwwk", "kwkwkwkwkwwk", "kwwwwwwwwwwk", "kwkwkwkwwwwk", "kwwwwwwwwwwk", "kkkkkkkkkkkk"],
  documento: ["kkkkkkkk....", "kwwwwwwkk...", "kwwwwwwkwk..", "kwkkkkwkkkk.", "kwwwwwwwwwk.", "kwkkkkkkkwk.", "kwwwwwwwwwk.", "kwkkkkkkkwk.", "kwwwwwwwwwk.", "kwkkkkwwrrk.", "kwwwwwwwrrk.", "kkkkkkkkkkk."],
  foguete: [".....kk.....", "....kwwk....", "...kwccwk...", "...kwccwk...", "...kwwwwk...", "...kwwwwk...", "..kkwwwwkk..", ".krkwwwwkrk.", ".krkkkkkkrk.", "....kook....", "....kook....", ".....kk....."],
  lupa: ["..kkkk......", ".kcccck.....", "kccwcck.....", "kcwccck.....", "kcccccck....", ".kccccck....", "..kkkkkkk...", "......kkk...", ".......kkk..", "........kkk.", ".........kk.", "............"],
  cadeado: ["...kkkkk....", "..kssssk....", "..ks..sk....", "..ks..sk....", ".kkkkkkkkk..", ".kooooooook.", ".koookkoook.", ".koookkoook.", ".kooooooook.", ".kooooooook.", ".kkkkkkkkkk.", "............"],
};

export const Icone: React.FC<{ nome: string; px?: number }> = ({ nome, px = 12 }) => (
  <Sprite linhas={ICONES[nome] ?? ICONES.moeda} paleta={P} px={px} />
);
