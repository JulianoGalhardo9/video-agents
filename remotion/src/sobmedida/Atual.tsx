import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CenasProps } from "../Video";
import { Icone, Sprite } from "../pixel";
import { tema } from "../tema";

// ---------- utilidades ----------
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.inOut(Easing.cubic);
const pr = (f: number, a: number, b: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sin = (f: number, per: number, ph = 0) => Math.sin((f / per) * Math.PI * 2 + ph);
const at = (x: number, y: number, tf = "", extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) ${tf}`, ...extra,
});
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const SOMBRA = "#0A0718";
const TR = 10;

const T: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children, size = 80, color = tema.texto, style,
}) => {
  const n = Math.max(3, Math.round(size / 14));
  return (
    <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 700, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap",
      textShadow: `${n}px ${n}px 0 ${SOMBRA}, -${n / 2}px 0 0 ${SOMBRA}, 0 -${n / 2}px 0 ${SOMBRA}`, ...style }}>{children}</div>
  );
};

const Chipe: React.FC<{ texto: string; cor?: string; size?: number; style?: React.CSSProperties }> = ({ texto, cor = tema.rosa, size = 38, style }) => (
  <div style={{ display: "inline-block", background: cor, color: tema.fundo, padding: "12px 22px", fontFamily: tema.fonteEtiqueta, fontWeight: 700,
    fontSize: size, letterSpacing: 2, boxShadow: `6px 6px 0 ${SOMBRA}`, whiteSpace: "nowrap", ...style }}>{texto}</div>
);

const Moeda: React.FC<{ x: number; y: number; s?: number; rot?: number; spin?: number; o?: number }> = ({ x, y, s = 1, rot = 0, spin = 0, o = 1 }) => (
  <div style={at(x, y, `scale(${s}) rotate(${rot}deg) scaleX(${spin ? Math.max(0.12, Math.abs(Math.cos(spin))) : 1})`, { opacity: o })}>
    <Icone nome="moeda" px={7} />
  </div>
);

const Nota: React.FC<{ w?: number; h?: number; style?: React.CSSProperties }> = ({ w = 240, h = 120, style }) => (
  <div style={{ width: w, height: h, background: tema.verde, border: "8px solid #22A35E", boxSizing: "border-box", boxShadow: `6px 6px 0 ${SOMBRA}`,
    display: "flex", alignItems: "center", justifyContent: "center", position: "relative", ...style }}>
    <div style={{ position: "absolute", left: 10, top: 8, width: 12, height: 12, background: "#22A35E" }} />
    <div style={{ position: "absolute", right: 10, bottom: 8, width: 12, height: 12, background: "#22A35E" }} />
    <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 700, fontSize: h * 0.55, color: "#177A45" }}>$</div>
  </div>
);

// ---------- fundo / mundo ----------
const estrelas = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  return { x: r(1) * 1080, y: r(2) * 1920, s: 4 + Math.floor(r(3) * 3) * 2, camada: 0.3 + r(4) * 1.2, fase: r(5) * 6 };
});

const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const glow = interpolateColors(f,
    [0, 400, 440, 580, 620, 690, 730, 860, 900, 1040, 1120, 1160, 1300, 1340],
    ["#6A58C0", "#6A58C0", "#FF5A5F", "#FF5A5F", "#6A58C0", "#6A58C0", "#FFC83D", "#FFC83D", "#3DDC84", "#3DDC84", "#FFC83D", "#FFC83D", "#4CC9F0", "#FFC83D"]);
  const off = (f * 0.04) % 1;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${tema.fundo} 0%, ${tema.fundo2} 70%, ${tema.fundo} 100%)` }}>
      <div style={{ position: "absolute", left: -300, top: 160, width: 1680, height: 1300, opacity: 0.28 + 0.05 * sin(f, 90),
        background: `radial-gradient(ellipse at center, ${glow} 0%, transparent 62%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }} shapeRendering="crispEdges">
        {estrelas.map((e, i) => (
          <rect key={i} x={e.x} y={(e.y + f * 0.35 * e.camada) % 1920} width={e.s} height={e.s} fill={tema.texto}
            opacity={0.25 + 0.45 * (0.5 + 0.5 * Math.sin(f / 14 + e.fase))} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={"v" + i} x1={540} y1={1250} x2={540 + (i - 6) * 300} y2={1920} stroke={tema.borda} strokeWidth={4} opacity={0.6} />
        ))}
        {Array.from({ length: 9 }, (_, k) => {
          const t = ((k + off) % 9) / 9;
          return <line key={"h" + k} x1={0} x2={1080} y1={1250 + Math.pow(t, 1.8) * 670} y2={1250 + Math.pow(t, 1.8) * 670}
            stroke={tema.borda} strokeWidth={4} opacity={0.2 + t * 0.5} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- cofrinho ----------
const BASE = [
  "..kkk..........kkk..", "..kPpk........kpPk..", "..kppkkkkkkkkkkppk..", ".kpppppppkkppppppppk", "kppppppppppppppppppk",
  "kppwEppppppppppwEppk", "kppEEppppppppppEEppk", "kppppppppppppppppppk", "kpRpppkkkkkkkkpppRpk", "kppppkNNnNNnNNkppppk",
  "kppppkNNnNNnNNkppppk", "kppppkkkkkkkkkkppppk", "kpppppppkkkkpppppppk", ".kppppppppppppppppk.", "..kkppppppppppppkk..",
  "...kppk......kppk...", "...kkkk......kkkk...",
];
const troca = (l: string[], m: Record<number, string>) => l.map((x, i) => m[i] ?? x);
const FECHADO = { 5: "kppppppppppppppppppk", 6: "kppkkppppppppppkkppk" };
const POSES: Record<string, string[]> = {
  neutro: BASE,
  dorme: troca(BASE, FECHADO),
  feliz: troca(BASE, { 5: "kppkkppppppppppkkppk", 6: "kpkppkppppppppkppkpk", 12: "kppppppkppppkppppppk", 13: ".kppppppkkkkppppppk." }),
  surpreso: troca(BASE, { 4: "kppEEppppppppppEEppk", 12: "kppppppppkkppppppppk", 13: ".kpppppppkkpppppppk." }),
  triste: troca(BASE, { 5: "kppppppppppppppppppk", 6: "kppEEppppppppppEEppk", 12: "kppppppppppppppppppk", 13: ".kppppppkppkppppppk." }),
};
const PALETA = { k: "#0A0718", p: "#FF8FC0", P: "#E0609A", N: "#FFB3D6", n: "#B8407A", E: "#0A0718", w: "#FFFFFF", R: "#FF5A8A" };

// x, y (canto sup. esq.), escala, pose, giro por batida
const CANTO = { x: 70, y: 1085, s: 0.8 };
const MASC: { x: number; y: number; s: number; pose: string; rot?: number }[] = [
  { x: 345, y: 640, s: 1.6, pose: "dorme" },
  { ...CANTO, pose: "surpreso" },
  { ...CANTO, pose: "feliz" },
  { ...CANTO, pose: "neutro" },
  { ...CANTO, pose: "surpreso" },
  { x: 345, y: 560, s: 1.6, pose: "neutro", rot: -9 },
  { ...CANTO, pose: "surpreso" },
  { ...CANTO, pose: "triste" },
  { ...CANTO, pose: "triste" },
  { ...CANTO, pose: "neutro" },
  { ...CANTO, pose: "feliz" },
  { ...CANTO, pose: "neutro" },
  { ...CANTO, pose: "feliz" },
  { ...CANTO, pose: "feliz" },
  { ...CANTO, pose: "neutro" },
  { ...CANTO, pose: "surpreso" },
  { ...CANTO, pose: "neutro" },
  { ...CANTO, pose: "neutro" },
  { x: 345, y: 620, s: 1.6, pose: "feliz", rot: 0 },
];

const Cofrinho: React.FC<{ batidas: CenasProps["batidas"] }> = ({ batidas }) => {
  const f = useCurrentFrame();
  let i = 0;
  batidas.forEach((b, k) => { if (f >= b.inicio) i = k; });
  const k = MASC[Math.min(i, MASC.length - 1)];
  const p = MASC[Math.max(0, Math.min(i, MASC.length - 1) - 1)];
  const t = i === 0 ? 1 : pr(f - batidas[i].inicio, 0, 18, inOut);
  const x = lerp(p.x, k.x, t), y = lerp(p.y, k.y, t), s = lerp(p.s, k.s, t);
  const arco = Math.sin(t * Math.PI) * -60;
  const respira = sin(f, 48);
  const pulo = k.pose === "feliz" ? Math.abs(sin(f, 30)) * -22 : k.pose === "surpreso" ? Math.abs(sin(f, 22)) * -12 : 0;
  const rotBase = lerp(p.rot ?? 0, k.rot ?? 0, t);
  const rot = i === 18 ? sin(f, 26) * 9 : rotBase + sin(f, 70) * 2 + (k.pose === "dorme" ? sin(f, 60) * 1.2 : 0);
  const loc = f - batidas[i].inicio;
  const pop = 1 + 0.12 * Math.exp(-loc / 6) * Math.cos(loc / 2);
  const piscar = k.pose !== "feliz" && k.pose !== "dorme" && f % 96 >= 90;
  const linhas = piscar ? troca(POSES[k.pose], FECHADO) : POSES[k.pose];
  return (
    <div style={{ position: "absolute", left: x, top: y + arco + pulo, width: 200, height: 170, transformOrigin: "0 0", transform: `scale(${s * pop})` }}>
      <div style={{ transformOrigin: "50% 100%", transform: `rotate(${rot}deg) scale(${1 + respira * 0.02}, ${1 - respira * 0.03})` }}>
        <Sprite linhas={linhas} paleta={PALETA} px={10} />
      </div>
    </div>
  );
};

// ---------- moldura de cada cena ----------
const Cena: React.FC<{ d: number; children: (f: number) => React.ReactNode }> = ({ d, children }) => {
  const f = useCurrentFrame();
  const ent = pr(f, 0, 12), sai = pr(f, d, d + TR, Easing.in(Easing.cubic));
  const sc = lerp(0.9, 1, ent) * (1 + 0.04 * (f / d)) * (1 + 0.2 * sai);
  return (
    <AbsoluteFill style={{ opacity: ent * (1 - sai), transformOrigin: "540px 760px", transform: `scale(${sc}) translate(${sin(f, 120) * 6}px, ${f * -0.12}px)` }}>
      {children(f)}
    </AbsoluteFill>
  );
};

// ---------- peças compostas ----------
const Pilha: React.FC<{ f: number; cx: number; base: number; linhas: number; topo: number; comer?: number }> = ({ f, cx, base, linhas, topo, comer = 0 }) => {
  const itens: React.ReactNode[] = [];
  let n = 0;
  for (let r = 0; r < linhas; r++) {
    const cnt = topo + (linhas - 1 - r);
    for (let c = 0; c < cnt; c++) {
      const x = cx + (c - (cnt - 1) / 2) * 86;
      const y = base - r * 56 + sin(f, 70, n) * 3;
      const e = spring({ frame: f - n * 1.5, fps: 30, config: { damping: 12, mass: 0.5 } });
      const alt = comer ? pr(comer, n, n + 1) : 0;
      itens.push(<Moeda key={n} x={x} y={y - (1 - e) * 500} s={e * (1 - alt)} o={e} />);
      n++;
    }
  }
  return <>{itens}</>;
};

const Cofre: React.FC<{ s?: number; porta: number; disco: number; label?: boolean; x: number; y: number }> = ({ s = 1, porta, disco, label = true, x, y }) => (
  <div style={at(x, y, `scale(${s})`, { width: 520, height: 600 })}>
    <div style={{ position: "absolute", left: 40, top: 570, width: 90, height: 40, background: "#2A2060", boxShadow: `6px 6px 0 ${SOMBRA}` }} />
    <div style={{ position: "absolute", left: 390, top: 570, width: 90, height: 40, background: "#2A2060", boxShadow: `6px 6px 0 ${SOMBRA}` }} />
    <div style={{ position: "absolute", inset: 0, background: "#4A3F90", border: "14px solid #6A58C0", boxSizing: "border-box", boxShadow: `10px 10px 0 ${SOMBRA}` }}>
      <div style={{ position: "absolute", inset: 20, background: SOMBRA }} />
    </div>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `perspective(1600px) rotateY(${porta}deg)`, background: "#7A6FD0",
      border: "14px solid #5A4DB0", boxSizing: "border-box", boxShadow: `inset 0 0 0 10px #8E83E0` }}>
      {label && <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}><Chipe texto="POUPANÇA" cor={tema.ciano} size={44} /></div>}
      <div style={{ position: "absolute", left: 260 - 80, top: 330 - 80, width: 160, height: 160, borderRadius: "50%", background: tema.ouro, border: "12px solid #C9971F",
        boxSizing: "border-box", transform: `rotate(${disco}deg)` }}>
        <div style={{ position: "absolute", left: 62, top: 8, width: 12, height: 56, background: "#C9971F" }} />
        <div style={{ position: "absolute", left: 8, top: 62, width: 56, height: 12, background: "#C9971F" }} />
      </div>
    </div>
  </div>
);

const Barras: React.FC<{ f: number; t: number; modo: "moedas" | "barra"; tremer?: number }> = ({ f, t, modo, tremer = 0 }) => {
  const defs = [{ x: 350, n: 6, cor: tema.ciano, nome: "POUPANÇA", val: 600 }, { x: 740, n: 11, cor: tema.verde, nome: "TESOURO", val: 1100 }];
  return (
    <>
      {defs.map((d, k) => {
        const H = (d.n * 40 + 44);
        const v = d.val; // o valor exibido nunca treme: número errado na tela confunde (finanças)
        const g = modo === "barra" ? spring({ frame: f - 4 - k * 5, fps: 30, config: { damping: 14, mass: 0.7 } }) : 1;
        const h = H * g;
        return (
          <React.Fragment key={k}>
            {modo === "moedas" && Array.from({ length: d.n }, (_, i) => {
              const e = spring({ frame: f - 4 - i * 3 - k * 2, fps: 30, config: { damping: 11, mass: 0.5 } });
              return <Moeda key={i} x={d.x} y={1190 - 42 - i * 40 - (1 - e) * 600} s={e * 1.02} o={e} />;
            })}
            {modo === "barra" && (
              <div style={{ position: "absolute", left: d.x - 100, top: 1190 - h, width: 200, height: h, background: d.cor, border: `10px solid ${k ? "#22A35E" : "#2A8FB5"}`,
                boxSizing: "border-box", boxShadow: `8px 8px 0 ${SOMBRA}`, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 20, top: -200 + ((f * 3) % 400), width: 20, height: 140, background: "rgba(255,255,255,0.22)" }} />
              </div>
            )}
            <div style={at(d.x, 1190 - (modo === "barra" ? h : H) - 70 + sin(f, 50, k) * 6, `scale(${modo === "barra" ? Math.min(1, g * 1.3) : pr(f, 30, 45)})`)}>
              <T size={d.val === 1100 ? 76 : 70} color={d.cor}>R${fmt(v)}</T>
            </div>
            <div style={at(d.x, 1250)}><Chipe texto={d.nome} cor={d.cor} size={34} /></div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 200, top: 1190, width: 740, height: 10, background: tema.apagado }} />
    </>
  );
};

const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ", "1 ANO"];
const Pagina: React.FC<{ txt: string; last?: boolean }> = ({ txt, last }) => (
  <div style={{ position: "absolute", inset: 0, background: tema.texto, border: "10px solid #C9C2E8", boxSizing: "border-box", boxShadow: `8px 8px 0 ${SOMBRA}` }}>
    <div style={{ height: 80, background: tema.vermelho, borderBottom: "10px solid #C8383D" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: tema.fonteTitulo, fontWeight: 700,
      fontSize: last ? 120 : 130, color: last ? "#C9971F" : tema.fundo }}>{txt}</div>
  </div>
);
const Calendario: React.FC<{ f: number; x: number; y: number; ini: number; fim: number }> = ({ f, x, y, ini, fim }) => {
  const q = pr(f, ini, fim, Easing.inOut(Easing.quad)) * 12;
  const idx = Math.min(12, Math.floor(q) + 1), ph = Math.min(1, (q % 1) / 0.55);
  const velho = Math.min(12, idx - 1);
  const rotVelho = q >= 12 ? -100 : -100 * Easing.in(Easing.quad)(ph);
  return (
    <div style={at(x, y, "", { width: 380, height: 330 })}>
      <Pagina txt={MESES[idx]} last={idx === 12} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0", transform: `perspective(900px) rotateX(${rotVelho}deg)`, opacity: q >= 12 ? 0 : 1 }}>
        <Pagina txt={MESES[velho]} last={velho === 12} />
      </div>
      <div style={{ position: "absolute", left: 90, top: -26, width: 18, height: 50, background: tema.fundo }} />
      <div style={{ position: "absolute", right: 90, top: -26, width: 18, height: 50, background: tema.fundo }} />
    </div>
  );
};

const mandibula = (() => {
  const W = 26, r: string[] = [];
  for (let i = 0; i < 8; i++) { const ins = Math.max(0, 3 - i); r.push(".".repeat(ins) + "k" + "r".repeat(W - 2 - 2 * ins) + "k" + ".".repeat(ins)); }
  r.push("k" + "w".repeat(W - 2) + "k");
  r.push(Array.from({ length: W }, (_, x) => (x % 4 === 1 || x % 4 === 2 ? "w" : "k")).join("").replace(/k/g, (m, o) => (o === 0 || o === W - 1 ? "k" : ".")));
  return r;
})();

// ---------- cenas ----------
const Cenas: React.FC<CenasProps> = ({ batidas }) => {
  const total = batidas[batidas.length - 1].inicio + batidas[batidas.length - 1].duracao;
  const f0 = useCurrentFrame();
  const cam = 1 + 0.06 * (f0 / total);
  const B = batidas;

  const cenas: ((f: number, d: number) => React.ReactNode)[] = [
    // 0: cofrinho dormindo na pilha
    (f) => (
      <>
        <Pilha f={f} cx={505} base={1150} linhas={5} topo={3} />
        {[0, 1, 2].map((k) => {
          const t = ((f + k * 22) % 66) / 66;
          return <div key={k} style={at(720 + t * 90 + sin(f, 30, k) * 10, 700 - t * 260, `scale(${0.6 + t * 0.9})`, { opacity: Math.sin(t * Math.PI) })}>
            <T size={90} color={tema.ciano}>Z</T></div>;
        })}
      </>
    ),
    // 1: relógio
    (f, d) => {
      const g = spring({ frame: f, fps: 30, config: { damping: 11, mass: 0.7 } });
      const min = pr(f, 6, d - 4, Easing.inOut(Easing.quad)) * 360;
      return (
        <div style={at(505, 720, `scale(${g})`)}>
          <div style={{ width: 520, height: 520, background: tema.painel, border: `16px solid ${tema.texto}`, boxSizing: "border-box", borderRadius: "50%",
            boxShadow: `12px 12px 0 ${SOMBRA}`, position: "relative" }}>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: 244 - 8, top: 244 - 8, width: 16, height: 16, transform: `rotate(${i * 30}deg) translateY(-206px)`,
                background: i % 3 === 0 ? tema.ouro : tema.apagado }} />
            ))}
            <div style={{ position: "absolute", left: 244 - 10, top: 244 - 170, width: 20, height: 170, background: tema.texto, transformOrigin: "50% 100%",
              transform: `rotate(${min / 12}deg)` }} />
            <div style={{ position: "absolute", left: 244 - 7, top: 244 - 210, width: 14, height: 210, background: tema.ouro, transformOrigin: "50% 100%",
              transform: `rotate(${min}deg)` }} />
            <div style={{ position: "absolute", left: 244 - 20, top: 244 - 20, width: 40, height: 40, background: tema.vermelho }} />
          </div>
          <div style={at(260, 640, `scale(${pr(f, 18, 32)})`)}><Chipe texto="1 MINUTO" cor={tema.ouro} size={56} /></div>
        </div>
      );
    },
    // 2: dez mil
    (f) => {
      const cont = pr(f, 8, 50, Easing.out(Easing.cubic)) * 10000;
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const e = spring({ frame: f - i * 4, fps: 30, config: { damping: 12, mass: 0.6 } });
            return <div key={i} style={at(505 + (i % 2 ? 22 : -22) + sin(f, 80, i) * 6, 1110 - i * 46 - (1 - e) * 900, `rotate(${(i % 3 - 1) * 4}deg)`, { opacity: e })}>
              <Nota w={380} h={150} /></div>;
          })}
          <div style={at(505, 420, `scale(${0.8 + 0.2 * pr(f, 4, 16)})`)}><T size={150} color={tema.ouro}>R${fmt(cont)}</T></div>
          <div style={at(505, 540, `scale(${pr(f, 40, 55)})`)}><Chipe texto="10 MIL REAIS" cor={tema.ouro} size={46} /></div>
        </>
      );
    },
    // 3: cofre recebe as notas
    (f) => {
      const porta = -105 + 105 * pr(f, 36, 50, Easing.bezier(0.3, 1.4, 0.5, 1));
      const disco = pr(f, 50, 68) * 540;
      return (
        <>
          <Cofre x={505} y={760} porta={porta} disco={disco} label={true} />
          {Array.from({ length: 6 }, (_, i) => {
            const t = pr(f, 2 + i * 5, 26 + i * 4, Easing.in(Easing.quad));
            const x = lerp(900, 505, t), y = lerp(1180, 760, t) - Math.sin(t * Math.PI) * 280;
            return <div key={i} style={at(x, y, `scale(${lerp(0.9, 0.35, t)}) rotate(${t * 360 * (i % 2 ? 1 : -1)}deg)`, { opacity: 1 - pr(f, 26 + i * 4 - 2, 26 + i * 4) })}>
              <Nota w={300} h={130} /></div>;
          })}
        </>
      );
    },
    // 4: calendário vira, +600 sai do cofre
    (f) => {
      const e = spring({ frame: f - 40, fps: 30, config: { damping: 9, mass: 0.6 } });
      return (
        <>
          <Calendario f={f} x={505} y={430} ini={4} fim={46} />
          <Cofre x={505} y={1010} s={0.55} porta={0} disco={f * 6} label={false} />
          {Array.from({ length: 7 }, (_, j) => {
            const t = Math.max(0, f - 44 - j);
            const vx = (j - 3) * 3.2, vy = -17 - (j % 3) * 3;
            return t > 0 ? <Moeda key={j} x={505 + vx * t} y={880 + vy * t + 0.9 * t * t / 2} s={0.8} spin={t * 0.5} o={1 - pr(t, 24, 34)} /> : null;
          })}
          <div style={at(505, 760 - 20 * e, `scale(${e})`, { opacity: Math.min(1, e) })}><T size={140} color={tema.verde}>+R$600</T></div>
        </>
      );
    },
    // 5: dúvida
    (f) => (
      <>
        {[0, 1].map((k) => (
          <div key={k} style={at(700 + k * 150 + sin(f, 40, k) * 8, 560 - k * 150 + sin(f, 36, k * 2) * 14, `rotate(${12 + sin(f, 50, k) * 10}deg) scale(${(k ? 1 : 1.6) * (1 + 0.06 * sin(f, 24, k))})`)}>
            <T size={140} color={tema.ouro}>?</T></div>
        ))}
        <div style={at(505, 960 + sin(f, 60) * 6)}><T size={96} color={tema.verde}>+R$600</T></div>
        <Pilha f={f} cx={505} base={1130} linhas={2} topo={2} />
      </>
    ),
    // 6: preço sobe
    (f) => {
      const degraus = [0, 1, 2, 3, 4];
      const idx = (f - 6) / 12;
      const pos = Math.max(0, Math.min(4, idx));
      const k = Math.floor(pos), fr = pos - k;
      const salto = Math.sin(Math.min(1, fr * 1.4) * Math.PI) * 70 * (pos < 4 ? 1 : 0);
      const stepX = (i: number) => 230 + i * 130, stepY = (i: number) => 1160 - i * 100;
      const x = lerp(stepX(k), stepX(Math.min(4, k + 1)), inOut(Math.min(1, fr * 1.4)));
      const y = lerp(stepY(k), stepY(Math.min(4, k + 1)), inOut(Math.min(1, fr * 1.4))) - 150 - salto;
      return (
        <>
          {degraus.map((i) => (
            <div key={i} style={{ position: "absolute", left: stepX(i) - 65, top: stepY(i), width: 130, height: 1200 - stepY(i) + 40,
              background: i % 2 ? "#4A3F90" : "#5A4DB0", boxShadow: `inset 0 12px 0 #8E83E0, 6px 6px 0 ${SOMBRA}`, transform: `translateY(${(1 - pr(f, i * 3, i * 3 + 14)) * 400}px)` }} />
          ))}
          <div style={at(x, y)}>
            <div style={{ width: 250, height: 190, background: tema.texto, border: "10px solid #C9C2E8", boxSizing: "border-box", boxShadow: `8px 8px 0 ${SOMBRA}`, position: "relative", display: "flex",
              alignItems: "flex-end", justifyContent: "center", paddingBottom: 18 }}>
              <div style={{ position: "absolute", left: -6, top: -40, width: 22, height: 22, background: tema.fundo, borderRadius: "50%" }} />
              <div style={{ position: "absolute", left: 50, top: -60, width: 150, height: 70 }}>
                <div style={{ width: 150, height: 66, background: "#E0A24A", borderRadius: "70px 70px 14px 14px", border: "8px solid #A8641E", boxSizing: "border-box" }} />
              </div>
              <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 700, fontSize: 76, color: tema.vermelho }}>R${5 + k}</div>
            </div>
          </div>
          <div style={at(790, 480 - sin(f, 24) * 18, `scale(${1 + 0.05 * sin(f, 24)})`)}>
            <svg width={220} height={260} viewBox="0 0 11 13" shapeRendering="crispEdges">
              <path d="M5 0h1v1h1v1h1v1h1v1h1v1h-3v7h-3v-7h-3v-1h1v-1h1v-1h1v-1h1z" fill={tema.vermelho} stroke={SOMBRA} strokeWidth={0.4} />
            </svg>
          </div>
        </>
      );
    },
    // 7: inflação morde
    (f) => {
      const per = 22;
      const ciclo = (f - 8) / per;
      const bite = ciclo < 0 ? 0 : Math.min(3, Math.floor(ciclo + 0.5));
      const abre = f < 8 ? 230 : 230 * Math.abs(Math.cos((Math.min(ciclo, 3.2)) * Math.PI)) * (ciclo > 3.2 ? 1 : 1);
      const gap = ciclo > 3.2 ? 230 * pr(f - 8 - 3.2 * per, 0, 14) + 30 : abre + 10;
      const sai = pr(f, 8 + 3.2 * per + 6, 8 + 3.2 * per + 20, Easing.in(Easing.cubic));
      const itens = 12, comidos = [0, 6, 9, 9][bite];
      const nodes: React.ReactNode[] = [];
      let n = 0;
      [5, 4, 3].forEach((cnt, r) => {
        for (let c = 0; c < cnt; c++) {
          const idx = n++;
          const ordem = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11][idx];
          const gone = ordem < comidos ? 1 : 0;
          const e = spring({ frame: f - idx, fps: 30, config: { damping: 12, mass: 0.5 } });
          nodes.push(<Moeda key={idx} x={505 + (c - (cnt - 1) / 2) * 86} y={900 - r * 56 + sin(f, 60, idx) * 3} s={e * (1 - gone)} o={e} />);
        }
      });
      void itens;
      return (
        <>
          {nodes}
          <div style={at(505, 760 - gap / 2 - 34, `translateY(${-sai * 900}px)`)}>
            <Sprite linhas={mandibula} paleta={{ k: SOMBRA, r: tema.vermelho, w: tema.texto }} px={16} />
          </div>
          <div style={at(505, 760 + gap / 2 + 34, `translateY(${sai * 900}px) scaleY(-1)`)}>
            <Sprite linhas={mandibula} paleta={{ k: SOMBRA, r: tema.vermelho, w: tema.texto }} px={16} />
          </div>
          <div style={at(505, 360 - sai * 200, `scale(${pr(f, 4, 18)})`)}><Chipe texto="INFLAÇÃO" cor={tema.vermelho} size={56} /></div>
        </>
      );
    },
    // 8: linha quase reta
    (f, d) => {
      const draw = pr(f, 0, d - 10, Easing.inOut(Easing.quad));
      const pts: [number, number][] = [[140, 1060], [300, 1050], [460, 1040], [620, 1032], [780, 1022], [900, 1018]];
      const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
      const px = lerp(140, 880, draw);
      const py = lerp(1060, 1018, draw);
      return (
        <>
          <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }} shapeRendering="crispEdges">
            {[600, 750, 900].map((y) => <line key={y} x1={120} x2={920} y1={y} y2={y} stroke={tema.borda} strokeWidth={4} strokeDasharray="14 14" />)}
            <line x1={120} x2={120} y1={500} y2={1120} stroke={tema.apagado} strokeWidth={10} />
            <line x1={120} x2={930} y1={1120} y2={1120} stroke={tema.apagado} strokeWidth={10} />
            <path d={path} fill="none" stroke={tema.ciano} strokeWidth={14} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          </svg>
          <div style={at(px, py - 70 + sin(f, 40) * 5, `rotate(${70 + sin(f, 50) * 6}deg)`)}>
            <div style={{ position: "relative" }}>
              <Icone nome="moeda" px={12} />
              <div style={{ position: "absolute", left: 30, top: 54, width: 28, height: 8, background: SOMBRA }} />
              <div style={{ position: "absolute", left: 82, top: 54, width: 28, height: 8, background: SOMBRA }} />
            </div>
          </div>
          {[0, 1].map((k) => {
            const t = ((f + k * 30) % 60) / 60;
            return <div key={k} style={at(px + 70 + t * 40, 900 - t * 140, `scale(${0.5 + t})`, { opacity: Math.sin(t * Math.PI) })}><T size={80} color={tema.apagado}>z</T></div>;
          })}
        </>
      );
    },
    // 9: bifurcação
    (f, d) => {
      const dir = pr(f, 10, 40);
      const zoom = 1 + 0.12 * pr(f, 0, d);
      return (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1000px", transform: `scale(${zoom})` }}>
          <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }} strokeLinejoin="miter">
            <path d="M505 1230 V920 L260 560" fill="none" stroke="#3A2F6B" strokeWidth={170} />
            <path d="M505 920 L760 560" fill="none" stroke="#C9971F" strokeWidth={170} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dir} />
            <path d="M505 920 L760 560" fill="none" stroke={tema.ouro} strokeWidth={170} opacity={0.2 * dir + 0.15 * sin(f, 30) * dir} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dir} />
            <path d="M505 1230 V920" fill="none" stroke={tema.texto} strokeWidth={10} strokeDasharray="40 40" strokeDashoffset={-f * 4} />
            <path d="M505 920 L760 560" fill="none" stroke={tema.texto} strokeWidth={10} strokeDasharray="40 40" strokeDashoffset={-f * 4} opacity={dir} />
            <path d="M505 920 L260 560" fill="none" stroke="#6A58C0" strokeWidth={10} strokeDasharray="40 40" strokeDashoffset={-f * 4} />
          </svg>
          <div style={at(505, 540 + sin(f, 36) * 6, `scale(${pr(f, 14, 30, Easing.bezier(0.3, 1.5, 0.5, 1))})`)}>
            <Chipe texto="OUTRO CAMINHO" cor={tema.ouro} size={44} style={{ boxShadow: `0 0 ${30 + 20 * sin(f, 24)}px ${tema.ouro}, 6px 6px 0 ${SOMBRA}` }} />
          </div>
          <div style={at(505, 640 + sin(f, 36) * 6, "", { width: 14, height: 80, background: tema.texto })} />
        </div>
      );
    },
    // 10: cartão
    (f) => {
      const g = spring({ frame: f, fps: 30, config: { damping: 11, mass: 0.8 } });
      const brilho = ((f * 8) % 900) - 200;
      return (
        <div style={at(505, 760 + sin(f, 50) * 12, `perspective(1400px) rotateY(${(1 - g) * 100 + sin(f, 80) * 8}deg) rotateZ(${-6 + sin(f, 90) * 2}deg) scale(${0.8 + 0.2 * g})`)}>
          <div style={{ width: 780, height: 480, background: "linear-gradient(135deg, #FFC83D 0%, #FFD97A 50%, #E0A82A 100%)", border: "14px solid #C9971F", boxSizing: "border-box",
            boxShadow: `14px 14px 0 ${SOMBRA}`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 50, top: 50 }}><Icone nome="casa" px={9} /></div>
            <div style={{ position: "absolute", left: 50, top: 190 }}><T size={100} color={tema.fundo} style={{ textShadow: "none" }}>TESOURO</T></div>
            <div style={{ position: "absolute", left: 50, top: 290 }}><T size={100} color="#7A4E00" style={{ textShadow: "none" }}>SELIC</T></div>
            <div style={{ position: "absolute", left: brilho, top: -50, width: 90, height: 600, background: "rgba(255,255,255,0.45)", transform: "rotate(20deg)" }} />
          </div>
        </div>
      );
    },
    // 11: empresta ao governo
    (f) => {
      const ida = pr(f, 4, 26, Easing.inOut(Easing.quad));
      const pulsa = 1 + 0.08 * Math.exp(-(f - 26) / 6) * (f > 26 ? 1 : 0) * Math.cos((f - 26));
      return (
        <>
          <div style={at(250, 700 + sin(f, 50) * 6, "scale(1.4)")}>
            <div style={{ width: 220, height: 150, background: "#A8641E", border: "10px solid #7A4510", boxSizing: "border-box", boxShadow: `8px 8px 0 ${SOMBRA}`, position: "relative" }}>
              <div style={{ position: "absolute", right: -10, top: 36, width: 56, height: 52, background: tema.ouro, border: "8px solid #C9971F", boxSizing: "border-box" }} />
            </div>
            <div style={at(110, 150)}><Chipe texto="VOCÊ" cor={tema.rosa} size={32} /></div>
          </div>
          <div style={at(740, 700 + sin(f, 60, 1) * 6, `scale(${pulsa * 1.3})`)}>
            <Sprite linhas={[
              "..........kk..........", ".........kwwk.........", ".......kkwwwwkk.......", "......kwwwwwwwwk......", ".....kwwwwkkwwwwk.....", "....kwwwwwwwwwwwwk....",
              "..kkkkkkkkkkkkkkkkkkkk", "..kssssssssssssssssssk", "..kkkkkkkkkkkkkkkkkkkk", "...kwkkwkkwkkwkkwkkwk.", "...kwkkwkkwkkwkkwkkwk.", "...kwkkwkkwkkwkkwkkwk.",
              "...kwkkwkkwkkwkkwkkwk.", "...kwkkwkkwkkwkkwkkwk.", "..kkkkkkkkkkkkkkkkkkkk", ".kwwwwwwwwwwwwwwwwwwwwk", ".kkkkkkkkkkkkkkkkkkkkkk",
            ].map((l) => l.replace(/kwk/g, "kwk"))} paleta={{ k: SOMBRA, w: tema.texto, s: tema.ouro }} px={12} />
            <div style={at(132, 270)}><Chipe texto="GOVERNO" cor={tema.ciano} size={32} /></div>
          </div>
          {f < 28 && <Moeda x={lerp(340, 700, ida)} y={lerp(700, 700, ida) - Math.sin(ida * Math.PI) * 220} s={1} spin={f * 0.5} o={1 - pr(f, 22, 28)} />}
          {Array.from({ length: 4 }, (_, i) => {
            const s0 = 30 + i * 5, t = pr(f, s0, s0 + 22, Easing.inOut(Easing.quad));
            return t > 0 ? <Moeda key={i} x={lerp(700, 340, t)} y={700 - Math.sin(t * Math.PI) * (200 + i * 40)} s={1 + 0.1 * i * 0} spin={f * 0.4 + i} /> : null;
          })}
          <div style={at(505, 1040, `scale(${pr(f, 40, 56)})`)}><T size={90} color={tema.verde}>VOLTA MAIS</T></div>
        </>
      );
    },
    // 12: 1.100 em moedas
    (f) => {
      const v = pr(f, 8, 50, Easing.out(Easing.cubic)) * 1100;
      return (
        <>
          <Barras f={f} t={0} modo="moedas" />
          <div style={at(505, 430, `scale(${1 + 0.04 * sin(f, 20)})`)}><T size={150} color={tema.verde}>R${fmt(v)}</T></div>
        </>
      );
    },
    // 13: barras
    (f) => (
      <>
        <Barras f={f} t={1} modo="barra" />
        <div style={at(505, 330, `scale(${pr(f, 30, 48, Easing.bezier(0.3, 1.5, 0.5, 1))})`)}><T size={100} color={tema.ouro}>BEM MAIS</T></div>
        <div style={at(540, 600 + sin(f, 30) * 10, `rotate(${-90 + 0}deg)`, { opacity: pr(f, 40, 56) })}>
          <svg width={110} height={90} viewBox="0 0 11 9" shapeRendering="crispEdges"><path d="M5 0h1v1h1v1h1v1h1v1h-3v4h-3v-4h-3v-1h1v-1h1v-1h1z" fill={tema.verde} stroke={SOMBRA} strokeWidth={0.3} transform="rotate(90 5.5 4.5)" /></svg>
        </div>
      </>
    ),
    // 14: mesmo dinheiro, mesmo prazo
    (f) => {
      const eq = spring({ frame: f - 30, fps: 30, config: { damping: 9, mass: 0.6 } });
      return (
        <>
          {[{ x: 370, cor: tema.ciano, nome: "POUPANÇA" }, { x: 760, cor: tema.verde, nome: "TESOURO" }].map((c, k) => (
            <React.Fragment key={k}>
              {[0, 1, 2, 3].map((i) => {
                const e = spring({ frame: f - i * 3 - k * 2, fps: 30, config: { damping: 12, mass: 0.6 } });
                return <div key={i} style={at(c.x, 560 - i * 36 - (1 - e) * 600 + sin(f, 70, i + k) * 4, "", { opacity: e })}><Nota w={290} h={110} /></div>;
              })}
              <div style={at(c.x, 330, `scale(${pr(f, 10, 24)})`)}><T size={72} color={c.cor}>10 MIL</T></div>
              <div style={at(c.x + 0, 900 + sin(f, 60, k) * 6, `scale(${pr(f, 8 + k * 3, 24 + k * 3)})`)}>
                <div style={{ position: "relative", width: 240, height: 240 }}>
                  <div style={{ transform: "scale(1)", position: "absolute", left: 0, top: 0 }}><Icone nome="calendario" px={20} /></div>
                </div>
              </div>
              <div style={at(c.x, 1100)}><Chipe texto={`1 ANO`} cor={tema.ouro} size={40} /></div>
              <div style={at(c.x, 1255)}><Chipe texto={c.nome} cor={c.cor} size={32} /></div>
            </React.Fragment>
          ))}
          <div style={at(505, 700, `scale(${eq * (1 + 0.06 * sin(f, 20))})`)}><T size={200} color={tema.ouro}>=</T></div>
        </>
      );
    },
    // 15: valores mudam
    (f) => (
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sin(f, 3) * 5}px, ${sin(f, 4, 1) * 4}px)` }}>
        <Barras f={f + 40} t={1} modo="barra" tremer={1} />
        <div style={at(505, 330, `scale(${(0.9 + 0.1 * Math.abs(sin(f, 14))) * pr(f, 0, 10)})`)}><Icone nome="alerta" px={18} /></div>
      </div>
    ),
    // 16: placa de aviso pendurada
    (f) => {
      const queda = spring({ frame: f, fps: 30, config: { damping: 10, mass: 1 } });
      const ang = 14 * Math.exp(-f / 38) * Math.cos(f / 5) + 1.8 * sin(f, 90);
      return (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "505px 0", transform: `translateY(${-(1 - queda) * 1000}px) rotate(${ang}deg)` }}>
          <div style={{ position: "absolute", left: 260, top: 0, width: 14, height: 400, background: tema.apagado }} />
          <div style={{ position: "absolute", left: 736, top: 0, width: 14, height: 400, background: tema.apagado }} />
          <div style={{ position: "absolute", left: 505 - 400, top: 400, width: 800, height: 700, background: tema.painel, border: `16px solid ${tema.ouro}`, boxSizing: "border-box",
            boxShadow: `14px 14px 0 ${SOMBRA}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <div style={{ transform: `scale(${1 + 0.06 * sin(f, 24)})` }}><Icone nome="alerta" px={16} /></div>
            <T size={64} color={tema.texto}>NÃO É</T>
            <T size={64} color={tema.ouro}>RECOMENDAÇÃO</T>
            <T size={64} color={tema.texto}>DE INVESTIMENTO</T>
          </div>
        </div>
      );
    },
    // 17: lupa e check
    (f) => {
      const t = pr(f, 4, 38, Easing.inOut(Easing.quad));
      const lx = 505 + 150 * Math.sin(t * 9) * (1 - pr(f, 36, 50));
      const ly = lerp(520, 800, t) + pr(f, 38, 58) * 200;
      const check = pr(f, 36, 50);
      return (
        <>
          <div style={at(505, 760 + sin(f, 60) * 6, "", { width: 560, height: 700, background: tema.texto, border: "12px solid #C9C2E8", boxSizing: "border-box", boxShadow: `12px 12px 0 ${SOMBRA}` })}>
            {[0, 1, 2, 3, 4].map((i) => {
              const yy = 520 + i * 70;
              const lit = ly > yy ? 1 : 0;
              return <div key={i} style={{ position: "absolute", left: 50, top: 70 + i * 70, width: i % 2 ? 340 : 440, height: 26, background: lit ? tema.verde : "#C9C2E8" }} />;
            })}
          </div>
          <svg width={300} height={300} viewBox="0 0 30 30" style={{ position: "absolute", left: 505 - 40, top: 900 }} shapeRendering="crispEdges">
            <path d="M4 16 L12 24 L27 6" fill="none" stroke={SOMBRA} strokeWidth={7} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} transform="translate(0.5 0.5)" />
            <path d="M4 16 L12 24 L27 6" fill="none" stroke={tema.verde} strokeWidth={5} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
          </svg>
          <div style={{ position: "absolute", left: lx - 115, top: ly - 105, transform: `rotate(${sin(f, 20) * 4}deg)` }}><Icone nome="lupa" px={30} /></div>
        </>
      );
    },
    // 18: seguir
    (f) => {
      const press = f % 40 > 30 ? 0.94 : 1;
      const ring = (f % 40) / 40;
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => {
            const t = ((f + i * 16) % 96) / 96;
            return <div key={i} style={at(150 + i * 150 + sin(f, 40, i) * 20, 1000 - t * 700, `scale(${0.8 + 0.4 * (i % 2)})`, { opacity: Math.sin(t * Math.PI) })}>
              {i % 2 ? <Icone nome="moeda" px={6} /> : <T size={60} color={tema.rosa}>+</T>}</div>;
          })}
          <div style={at(505, 1130, `scale(${press * (1 + 0.03 * sin(f, 20))})`)}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", inset: -ring * 60, border: `8px solid ${tema.ouro}`, opacity: 1 - ring }} />
              <Chipe texto="SEGUIR" cor={tema.ouro} size={84} style={{ padding: "26px 70px" }} />
            </div>
          </div>
        </>
      );
    },
  ];

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 760px", transform: `scale(${cam}) translate(${sin(f0, 300) * 10}px, ${sin(f0, 220, 1) * 8}px)` }}>
        <Fundo />
        {B.map((b, i) => (
          <Sequence key={i} from={b.inicio} durationInFrames={b.duracao + TR} layout="none">
            <Cena d={b.duracao}>{(f) => cenas[i](f, b.duracao)}</Cena>
          </Sequence>
        ))}
        <Cofrinho batidas={B} />
      </div>
    </AbsoluteFill>
  );
};

export default Cenas;
