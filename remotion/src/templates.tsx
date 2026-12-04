import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cores, tema } from "./tema";

// Cada template recebe `tela` (campos de remotion/catalogo-templates.md) e `duracao` em frames.
type Props = { tela: any; duracao: number };

const useEntrada = (atraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso, fps, config: { damping: 14, mass: 0.6 } });
};

const Titulo: React.FC<{ children: React.ReactNode; tamanho?: number; cor?: string; atraso?: number }> = ({
  children, tamanho = 84, cor = tema.texto, atraso = 0,
}) => {
  const p = useEntrada(atraso);
  return (
    <div style={{
      fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: tamanho, color: cor, lineHeight: 1.1,
      textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)`,
    }}>{children}</div>
  );
};

const Texto: React.FC<{ children: React.ReactNode; tamanho?: number; atraso?: number }> = ({ children, tamanho = 52, atraso = 0 }) => {
  const p = useEntrada(atraso);
  return (
    <div style={{
      fontFamily: tema.fonteTexto, fontWeight: 600, fontSize: tamanho, color: tema.texto, opacity: p * 0.92,
      textAlign: "center", lineHeight: 1.3, transform: `translateY(${(1 - p) * 30}px)`,
    }}>{children}</div>
  );
};

const formatar = (v: number, casas: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

const casasDecimais = (v: number) => (Number.isInteger(v) ? 0 : Math.min(2, String(v).split(".")[1]?.length ?? 0));

const GanchoTexto: React.FC<Props> = ({ tela }) => {
  const palavras: string[] = String(tela.titulo ?? "").split(" ");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {palavras.map((p, i) => {
        const s = spring({ frame: frame - i * 3, fps, config: { damping: 12 } });
        const destaque = tela.destaque && p.toLowerCase().includes(String(tela.destaque).toLowerCase());
        return (
          <span key={i} style={{
            fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 104, lineHeight: 1.15,
            color: destaque ? tema.amarelo : tema.texto, transform: `scale(${0.6 + s * 0.4})`, opacity: s,
            display: "inline-block",
          }}>{p}</span>
        );
      })}
    </div>
  );
};

const NumeroGrande: React.FC<Props> = ({ tela, duracao }) => {
  const frame = useCurrentFrame();
  const valor = Number(tela.valor ?? 0);
  const atual = interpolate(frame, [0, Math.min(36, duracao * 0.6)], [0, valor], {
    extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  const cor = cores[tela.cor] ?? tema.amarelo;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <Titulo tamanho={190} cor={cor}>
        {tela.prefixo ?? ""}{formatar(atual, casasDecimais(valor))}{tela.sufixo ?? ""}
      </Titulo>
      <Texto tamanho={56} atraso={8}>{tela.rotulo}</Texto>
    </div>
  );
};

const Comparacao: React.FC<Props> = ({ tela }) => {
  const frame = useCurrentFrame();
  const lado = (l: any, chave: "a" | "b", atraso: number) => {
    const vence = tela.vencedor === chave;
    const p = useEntrada(atraso);
    const brilho = vence ? interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    return (
      <div style={{
        flex: 1, background: tema.fundo2, borderRadius: 36, padding: "56px 24px", textAlign: "center",
        border: `6px solid ${vence ? `rgba(34,197,94,${brilho})` : "rgba(248,250,252,0.12)"}`,
        opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${1 + brilho * 0.04})`,
      }}>
        <div style={{ fontFamily: tema.fonteTexto, fontSize: 50, color: tema.texto, opacity: 0.85 }}>{l?.titulo}</div>
        <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 92, marginTop: 24,
          color: vence ? tema.verde : tema.texto }}>{l?.valor}</div>
      </div>
    );
  };
  return (
    <div style={{ display: "flex", gap: 32, width: "100%", alignItems: "center" }}>
      {lado(tela.a, "a", 0)}
      <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 60, color: tema.amarelo }}>×</div>
      {lado(tela.b, "b", 8)}
    </div>
  );
};

const GraficoBarras: React.FC<Props> = ({ tela }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const itens: { rotulo: string; valor: number }[] = (tela.itens ?? []).slice(0, 5);
  const max = Math.max(...itens.map((i) => Number(i.valor)), 1);
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 40 }}>
      <Titulo tamanho={68}>{tela.titulo}</Titulo>
      {itens.map((it, i) => {
        const p = spring({ frame: frame - 6 - i * 6, fps, config: { damping: 16 } });
        const v = Number(it.valor);
        return (
          <div key={i}>
            <div style={{ fontFamily: tema.fonteTexto, fontSize: 44, color: tema.texto, marginBottom: 10, opacity: p }}>
              {it.rotulo}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ height: 64, borderRadius: 16, width: `${(v / max) * 72 * p}%`,
                background: i === 0 ? tema.verde : tema.amarelo }} />
              <div style={{ fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 52, color: tema.texto, opacity: p }}>
                {formatar(v * p, casasDecimais(v))}{tela.unidade ?? ""}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const GraficoLinha: React.FC<Props> = ({ tela, duracao }) => {
  const frame = useCurrentFrame();
  const pontos: { x: string | number; y: number }[] = tela.pontos ?? [];
  const L = 800, A = 520;
  const ys = pontos.map((p) => Number(p.y));
  const min = Math.min(...ys), max = Math.max(...ys);
  const coords = pontos.map((p, i) => [
    (i / Math.max(pontos.length - 1, 1)) * L,
    A - ((Number(p.y) - min) / (max - min || 1)) * (A - 40) - 20,
  ]);
  const d = coords.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const progresso = interpolate(frame, [6, Math.min(50, duracao * 0.7)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subiu = ys[ys.length - 1] >= ys[0];
  const ultimo = coords[coords.length - 1] ?? [0, 0];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <Titulo tamanho={68}>{tela.titulo}</Titulo>
      <svg width={L + 40} height={A + 80} viewBox={`-20 -20 ${L + 40} ${A + 80}`}>
        <path d={d} fill="none" stroke={subiu ? tema.verde : tema.vermelho} strokeWidth={12}
          strokeLinecap="round" strokeLinejoin="round" pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - progresso} />
        {progresso > 0.98 && (
          <text x={ultimo[0]} y={ultimo[1] - 30} textAnchor="end" fill={tema.texto}
            style={{ fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 52 }}>
            {formatar(ys[ys.length - 1], casasDecimais(ys[ys.length - 1]))}{tela.unidade ?? ""}
          </text>
        )}
        {pontos.map((p, i) => (
          <text key={i} x={coords[i][0]} y={A + 50} textAnchor="middle" fill={tema.texto} opacity={0.7}
            style={{ fontFamily: tema.fonteTexto, fontSize: 34 }}>{p.x}</text>
        ))}
      </svg>
    </div>
  );
};

const ListaPassos: React.FC<Props> = ({ tela, duracao }) => {
  const passos: string[] = (tela.passos ?? []).slice(0, 4);
  const intervalo = Math.max(8, Math.floor((duracao * 0.8) / Math.max(passos.length, 1)));
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 36 }}>
      <Titulo tamanho={72}>{tela.titulo}</Titulo>
      {passos.map((p, i) => <Passo key={i} n={i + 1} texto={p} atraso={6 + i * intervalo} />)}
    </div>
  );
};

const Passo: React.FC<{ n: number; texto: string; atraso: number }> = ({ n, texto, atraso }) => {
  const p = useEntrada(atraso);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: p, transform: `translateX(${(1 - p) * -80}px)` }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, background: tema.amarelo, color: tema.fundo, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 52 }}>{n}</div>
      <div style={{ fontFamily: tema.fonteTexto, fontWeight: 600, fontSize: 50, color: tema.texto, lineHeight: 1.25 }}>{texto}</div>
    </div>
  );
};

// Ícones em traço simples (viewBox 24x24)
const ICONES: Record<string, string> = {
  moeda: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v10m3-8.5c-.7-.9-1.8-1.5-3-1.5-1.7 0-3 1-3 2.3S10.3 11.5 12 12s3 1.2 3 2.5-1.3 2.5-3 2.5c-1.2 0-2.3-.6-3-1.5",
  cofre: "M4 5h16v14H4zM4 15h16M12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 4v2M7 19v2m10-2v2",
  grafico: "M3 3v18h18M7 15l4-4 3 3 6-7",
  alerta: "M12 3 2 20h20L12 3zm0 6v5m0 3v.5",
  cartao: "M3 6h18v12H3zM3 10h18M7 15h4",
  casa: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  relogio: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3",
  calendario: "M4 6h16v14H4zM4 10h16M8 3v5m8-5v5",
};

const IconeFrase: React.FC<Props> = ({ tela }) => {
  const frame = useCurrentFrame();
  const p = useEntrada();
  const desenho = interpolate(frame, [0, 24], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 56 }}>
      <svg width={300} height={300} viewBox="0 0 24 24" style={{ transform: `scale(${0.7 + p * 0.3})` }}>
        <path d={ICONES[tela.icone] ?? ICONES.moeda} fill="none" stroke={tema.amarelo} strokeWidth={1.4}
          strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenho} />
      </svg>
      <Titulo tamanho={80} atraso={6}>{tela.frase}</Titulo>
    </div>
  );
};

const Alerta: React.FC<Props> = ({ tela }) => {
  const frame = useCurrentFrame();
  const pulso = 1 + Math.sin(frame / 5) * 0.04;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, width: "100%",
      border: `6px solid ${tema.vermelho}`, borderRadius: 40, padding: "60px 40px", background: "rgba(239,68,68,0.08)" }}>
      <div style={{ fontSize: 120, transform: `scale(${pulso})`, color: tema.vermelho, fontFamily: tema.fonteTitulo, fontWeight: 800 }}>!</div>
      <Titulo tamanho={76} cor={tema.vermelho}>{tela.titulo}</Titulo>
      <Texto atraso={8}>{tela.texto}</Texto>
    </div>
  );
};

const CTA: React.FC<Props> = ({ tela }) => {
  const frame = useCurrentFrame();
  const rotulos: Record<string, string> = { seguir: "SIGA", salvar: "SALVE", link_bio: "LINK NA BIO" };
  const p = useEntrada(10);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
      <Titulo tamanho={80}>{tela.texto}</Titulo>
      <div style={{ background: tema.amarelo, color: tema.fundo, borderRadius: 60, padding: "28px 70px",
        fontFamily: tema.fonteTitulo, fontWeight: 800, fontSize: 64, opacity: p,
        transform: `scale(${p * (1 + Math.sin(frame / 6) * 0.03)})` }}>
        {rotulos[tela.acao] ?? "SIGA"}
      </div>
    </div>
  );
};

export const TEMPLATES: Record<string, React.FC<Props>> = {
  gancho_texto: GanchoTexto,
  numero_grande: NumeroGrande,
  comparacao: Comparacao,
  grafico_barras: GraficoBarras,
  grafico_linha: GraficoLinha,
  lista_passos: ListaPassos,
  icone_frase: IconeFrase,
  alerta: Alerta,
  cta: CTA,
};
