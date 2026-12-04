import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Mascote } from "./mascote";
import { Caixa, Chip, Icone, PX, Sprite, TextoDestaque, useEntrada } from "./pixel";
import { cores, tema } from "./tema";

// Cada visual recebe os campos de remotion/catalogo-templates.md e a duração da batida em frames.
type Props = { v: any; duracao: number };

const corDe = (nome?: string, padrao = tema.ouro) => (nome && cores[nome]) || padrao;
const fmt = (v: number, casas: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const casas = (v: number) => (Number.isInteger(v) ? 0 : Math.min(2, String(v).split(".")[1]?.length ?? 0));
const corValor = (valor: string) => (String(valor).trim().startsWith("-") ? tema.vermelho : tema.verde);

// Intervalo para revelar n itens dentro da batida.
const passo = (duracao: number, n: number) => Math.max(4, Math.floor((duracao * 0.6) / Math.max(n, 1)));

const Rotulo: React.FC<{ children: React.ReactNode; tamanho?: number; cor?: string }> = ({ children, tamanho = 40, cor = tema.texto }) => (
  <span style={{ fontFamily: tema.fonteTexto, fontWeight: 700, fontSize: tamanho, color: cor }}>{children}</span>
);

const Grande: React.FC<{ children: React.ReactNode; tamanho?: number; cor?: string }> = ({ children, tamanho = 180, cor = tema.ouro }) => (
  <span style={{ fontFamily: tema.fonteTitulo, fontWeight: 700, fontSize: tamanho, color: cor, lineHeight: 1,
    textShadow: `${PX}px ${PX}px 0 #0A0718` }}>{children}</span>
);

const Numero: React.FC<Props> = ({ v, duracao }) => {
  const frame = useCurrentFrame();
  const alvo = Number(v.valor ?? 0);
  const t = Math.min(1, frame / Math.min(24, duracao * 0.5));
  const atual = alvo * (Math.round(t * 12) / 12);
  const e = useEntrada();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, transform: `scale(${0.6 + e * 0.4})` }}>
      <Grande cor={corDe(v.cor)}>{v.prefixo ?? ""}{fmt(atual, casas(alvo))}{v.sufixo ?? ""}</Grande>
      {v.rotulo && <Chip texto={v.rotulo} cor={tema.painel} corTexto={tema.texto} />}
    </div>
  );
};

const Card: React.FC<Props> = ({ v, duracao }) => {
  const linhas: any[] = v.linhas ?? [];
  const e = useEntrada();
  return (
    <div style={{ width: 760, transform: `translateY(${(1 - e) * 80}px)`, opacity: e }}>
      <Caixa>
        {v.etiqueta && <Chip texto={v.etiqueta} cor={tema.ciano} style={{ marginBottom: 28 }} />}
        {linhas.map((l, i) => <LinhaCard key={i} l={l} atraso={6 + i * passo(duracao, linhas.length)} />)}
      </Caixa>
    </div>
  );
};

const LinhaCard: React.FC<{ l: any; atraso: number }> = ({ l, atraso }) => {
  const e = useEntrada(atraso);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "18px 0",
      borderBottom: `4px dashed ${tema.borda}`, opacity: e, transform: `translateX(${(1 - e) * -40}px)` }}>
      <Rotulo tamanho={42}>{l.rotulo}</Rotulo>
      <Grande tamanho={64} cor={corDe(l.cor, tema.texto)}>{l.valor}</Grande>
    </div>
  );
};

const Barras: React.FC<Props> = ({ v, duracao }) => {
  const frame = useCurrentFrame();
  const itens: any[] = (v.itens ?? []).slice(0, 4);
  const max = Math.max(...itens.map((i) => Number(i.valor)), 1);
  const BLOCOS = 16;
  return (
    <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 44 }}>
      {itens.map((it, i) => {
        const inicio = 4 + i * passo(duracao, itens.length);
        const p = interpolate(frame, [inicio, inicio + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const cheios = Math.round((Number(it.valor) / max) * BLOCOS * p);
        const cor = corDe(it.cor, [tema.ouro, tema.ciano, tema.rosa, tema.verde][i % 4]);
        return (
          <div key={i} style={{ opacity: p > 0 ? 1 : 0 }}>
            <Rotulo tamanho={38}>{it.rotulo}</Rotulo>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
              <div style={{ display: "flex", gap: 6 }}>
                {Array.from({ length: BLOCOS }).map((_, b) => (
                  <div key={b} style={{ width: 30, height: 56, background: b < cheios ? cor : tema.painel }} />
                ))}
              </div>
              <Grande tamanho={54} cor={tema.texto}>{v.prefixo ?? ""}{fmt(Number(it.valor) * p, casas(Number(it.valor)))}{v.unidade ?? ""}</Grande>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Comparacao: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const venc = frame > 18 ? v.vencedor : null;
  const lado = (l: any, k: "a" | "b", atraso: number) => <LadoComparacao l={l} vence={venc === k} atraso={atraso} />;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
      {lado(v.a, "a", 0)}
      <Grande tamanho={70} cor={tema.rosa}>VS</Grande>
      {lado(v.b, "b", 6)}
    </div>
  );
};

const LadoComparacao: React.FC<{ l: any; vence: boolean; atraso: number }> = ({ l, vence, atraso }) => {
  const e = useEntrada(atraso);
  return (
    <div style={{ opacity: e, transform: `translateY(${(1 - e) * 60}px) scale(${vence ? 1.06 : 1})` }}>
      <Caixa borda={vence ? tema.verde : tema.borda} style={{ width: 330, textAlign: "center", padding: "40px 20px" }}>
        <Rotulo tamanho={38}>{l?.titulo}</Rotulo>
        <div style={{ marginTop: 20 }}><Grande tamanho={76} cor={vence ? tema.verde : tema.texto}>{l?.valor}</Grande></div>
        {vence && <Chip texto="vence" cor={tema.verde} style={{ marginTop: 20 }} />}
      </Caixa>
    </div>
  );
};

const AppBanco: React.FC<Props> = ({ v, duracao }) => {
  const itens: any[] = (v.itens ?? []).slice(0, 4);
  const e = useEntrada();
  return (
    <div style={{ width: 560, background: "#0A0718", padding: 18, transform: `translateY(${(1 - e) * 120}px)`, opacity: e,
      boxShadow: `0 0 0 ${PX}px ${tema.borda}, ${PX * 2}px ${PX * 2}px 0 ${PX}px #05030D` }}>
      <div style={{ background: tema.fundo2, padding: 32, minHeight: 560 }}>
        <Rotulo tamanho={30} cor={tema.apagado}>{v.titulo ?? "MEU BANCO"}</Rotulo>
        <div style={{ marginTop: 8 }}><Rotulo tamanho={28} cor={tema.apagado}>saldo</Rotulo></div>
        <Grande tamanho={80} cor={tema.texto}>{v.saldo}</Grande>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
          {itens.map((it, i) => <ItemExtrato key={i} it={it} atraso={8 + i * passo(duracao, itens.length)} />)}
        </div>
      </div>
    </div>
  );
};

const ItemExtrato: React.FC<{ it: any; atraso: number }> = ({ it, atraso }) => {
  const e = useEntrada(atraso);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", background: tema.painel, padding: "18px 22px",
      opacity: e, transform: `translateX(${(1 - e) * 60}px)` }}>
      <Rotulo tamanho={32}>{it.descricao}</Rotulo>
      <Rotulo tamanho={32} cor={corValor(it.valor)}>{it.valor}</Rotulo>
    </div>
  );
};

const Chat: React.FC<Props> = ({ v, duracao }) => {
  const frame = useCurrentFrame();
  const msgs: any[] = (v.mensagens ?? []).slice(0, 4);
  const intervalo = passo(duracao, msgs.length);
  return (
    <div style={{ width: 780, display: "flex", flexDirection: "column", gap: 26 }}>
      {msgs.map((m, i) => {
        const inicio = 2 + i * intervalo;
        if (frame < inicio) return null;
        const eu = m.de === "voce";
        const letras = Math.floor((frame - inicio) * 2.5);
        return (
          <div key={i} style={{ alignSelf: eu ? "flex-end" : "flex-start", maxWidth: 620 }}>
            {m.nome && <Rotulo tamanho={26} cor={tema.apagado}>{m.nome}</Rotulo>}
            <div style={{ background: eu ? tema.ciano : tema.painel, color: eu ? tema.fundo : tema.texto, padding: "22px 28px",
              fontFamily: tema.fonteTexto, fontWeight: 700, fontSize: 38, lineHeight: 1.3, boxShadow: `${PX}px ${PX}px 0 #0A0718` }}>
              {String(m.texto).slice(0, letras)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Lista: React.FC<Props> = ({ v, duracao }) => {
  const itens: string[] = (v.itens ?? []).slice(0, 4);
  return (
    <div style={{ width: 800, display: "flex", flexDirection: "column", gap: 30 }}>
      {itens.map((t, i) => <ItemLista key={i} n={i + 1} texto={t} marca={v.marca ?? "numero"} atraso={2 + i * passo(duracao, itens.length)} />)}
    </div>
  );
};

const ItemLista: React.FC<{ n: number; texto: string; marca: string; atraso: number }> = ({ n, texto, marca, atraso }) => {
  const e = useEntrada(atraso);
  const [simbolo, cor] = marca === "check" ? ["✓", tema.verde] : marca === "x" ? ["✗", tema.vermelho] : [String(n), tema.ouro];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: e, transform: `translateX(${(1 - e) * -60}px)` }}>
      <div style={{ width: 84, height: 84, flexShrink: 0, background: cor, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: `${PX / 2}px ${PX / 2}px 0 #0A0718` }}>
        <Grande tamanho={52} cor={tema.fundo}>{simbolo}</Grande>
      </div>
      <Rotulo tamanho={44}>{texto}</Rotulo>
    </div>
  );
};

const Icones: React.FC<Props> = ({ v, duracao }) => {
  const lista: string[] = (v.icones ?? ["moeda"]).slice(0, 6);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 48, maxWidth: 820 }}>
      {lista.map((nome, i) => <IconeAnimado key={i} nome={nome} destaque={v.destaque === i} atraso={i * passo(duracao, lista.length)} grande={lista.length === 1} />)}
    </div>
  );
};

const IconeAnimado: React.FC<{ nome: string; destaque: boolean; atraso: number; grande: boolean }> = ({ nome, destaque, atraso, grande }) => {
  const frame = useCurrentFrame();
  const e = useEntrada(atraso);
  const pulo = destaque ? (Math.floor(frame / 8) % 2) * PX : 0;
  return (
    <div style={{ opacity: e, transform: `scale(${e}) translateY(${-pulo}px)`, padding: 16,
      outline: destaque ? `${PX}px solid ${tema.ouro}` : "none" }}>
      <Icone nome={nome} px={grande ? 26 : 16} />
    </div>
  );
};

const Linha: React.FC<Props> = ({ v, duracao }) => {
  const frame = useCurrentFrame();
  const pontos: any[] = v.pontos ?? [];
  const ys = pontos.map((p) => Number(p.y));
  const min = Math.min(...ys), max = Math.max(...ys);
  const COLS = 40, LINS = 24;
  const progresso = interpolate(frame, [2, Math.min(36, duracao * 0.7)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subiu = ys[ys.length - 1] >= ys[0];
  const cor = corDe(v.cor, subiu ? tema.verde : tema.vermelho);
  const celulas: React.ReactNode[] = [];
  const limite = Math.floor(progresso * COLS);
  for (let c = 0; c <= limite; c++) {
    const pos = (c / COLS) * (pontos.length - 1);
    const i = Math.min(Math.floor(pos), pontos.length - 2);
    const y = ys[i] + (ys[i + 1] - ys[i]) * (pos - i);
    const lin = LINS - 1 - Math.round(((y - min) / (max - min || 1)) * (LINS - 1));
    celulas.push(<rect key={c} x={c} y={lin} width={1} height={1} fill={cor} />);
    for (let l = lin + 1; l < LINS; l++) celulas.push(<rect key={`${c}-${l}`} x={c} y={l} width={1} height={1} fill={cor} opacity={0.15} />);
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <svg width={COLS * 20} height={LINS * 20} viewBox={`0 0 ${COLS + 1} ${LINS}`} shapeRendering="crispEdges">{celulas}</svg>
      <div style={{ width: COLS * 20, display: "flex", justifyContent: "space-between" }}>
        {pontos.map((p, i) => <Rotulo key={i} tamanho={30} cor={tema.apagado}>{p.x}</Rotulo>)}
      </div>
      {progresso >= 1 && <Grande tamanho={72} cor={cor}>{fmt(ys[ys.length - 1], casas(ys[ys.length - 1]))}{v.unidade ?? ""}</Grande>}
    </div>
  );
};

const Medidor: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const alvo = Math.max(0, Math.min(100, Number(v.valor ?? 50)));
  const atual = interpolate(frame, [4, 26], [0, alvo], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const faixas: string[] = v.faixas ?? ["baixo", "médio", "alto"];
  const coresFaixa = [tema.verde, tema.ouro, tema.vermelho];
  return (
    <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 24 }}>
      {v.rotulo && <Rotulo tamanho={42}>{v.rotulo}</Rotulo>}
      <div style={{ position: "relative", display: "flex", gap: 6, height: 70 }}>
        {faixas.map((_, i) => <div key={i} style={{ flex: 1, background: coresFaixa[i % 3] }} />)}
        <div style={{ position: "absolute", left: `calc(${atual}% - 16px)`, top: -40 }}>
          <Sprite linhas={["kkkk", "kwwk", ".kk."]} paleta={{ k: "#0A0718", w: tema.texto }} px={8} />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {faixas.map((f, i) => <Rotulo key={i} tamanho={32} cor={coresFaixa[i % 3]}>{f}</Rotulo>)}
      </div>
    </div>
  );
};

const Calculadora: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const conta = String(v.conta ?? "");
  const letras = Math.floor(frame * 1.8);
  const mostraResultado = letras > conta.length + 4;
  const e = useEntrada();
  return (
    <div style={{ opacity: e, transform: `scale(${0.8 + e * 0.2})` }}>
      <Caixa style={{ width: 720 }}>
        <div style={{ background: "#0B1F14", padding: "26px 30px", textAlign: "right", boxShadow: `inset ${PX}px ${PX}px 0 #05100A` }}>
          <Rotulo tamanho={40} cor={tema.verde}>{conta.slice(0, letras)}{frame % 16 < 8 && !mostraResultado ? "█" : ""}</Rotulo>
          <div style={{ minHeight: 110, marginTop: 10 }}>
            {mostraResultado && <Grande tamanho={96} cor={tema.verde}>= {v.resultado}</Grande>}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 24 }}>
          {"789÷456×123−0,=+".split("").map((t, i) => (
            <div key={i} style={{ background: tema.fundo2, padding: "16px 0", textAlign: "center" }}><Rotulo tamanho={36} cor={tema.apagado}>{t}</Rotulo></div>
          ))}
        </div>
      </Caixa>
    </div>
  );
};

const Alerta: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const pisca = Math.floor(frame / 6) % 2 === 0;
  const e = useEntrada();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, transform: `scale(${e})` }}>
      <div style={{ opacity: pisca ? 1 : 0.6 }}><Icone nome="alerta" px={22} /></div>
      {v.texto && (
        <Caixa borda={tema.vermelho} style={{ maxWidth: 780, textAlign: "center" }}>
          <Rotulo tamanho={46}>{v.texto}</Rotulo>
        </Caixa>
      )}
    </div>
  );
};

const MascoteFala: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const letras = Math.floor(frame * 2.2);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      {v.fala && (
        <Caixa cor={tema.texto} borda={tema.texto} style={{ maxWidth: 760 }}>
          <Rotulo tamanho={46} cor={tema.fundo}>{String(v.fala).slice(0, letras)}</Rotulo>
        </Caixa>
      )}
      <Mascote pose={v.pose ?? "feliz"} px={18} />
    </div>
  );
};

const CTA: React.FC<Props> = ({ v }) => {
  const frame = useCurrentFrame();
  const textos: Record<string, string> = { seguir: "SEGUE AÍ", salvar: "SALVA ESSE", link_bio: "LINK NA BIO", comentar: `COMENTA "${v.palavra ?? "EU"}"` };
  const e = useEntrada(4);
  const pulso = Math.floor(frame / 10) % 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
      {v.texto && <Rotulo tamanho={46}>{v.texto}</Rotulo>}
      <div style={{ transform: `scale(${e * (1 + pulso * 0.04)})` }}>
        <Caixa cor={tema.ouro} borda="#0A0718" style={{ padding: "30px 60px" }}>
          <Grande tamanho={72} cor={tema.fundo}>{textos[v.acao] ?? textos.seguir}</Grande>
        </Caixa>
      </div>
    </div>
  );
};

export const VISUAIS: Record<string, React.FC<Props>> = {
  numero: Numero,
  card: Card,
  barras: Barras,
  comparacao: Comparacao,
  app_banco: AppBanco,
  chat: Chat,
  lista: Lista,
  icones: Icones,
  linha: Linha,
  medidor: Medidor,
  calculadora: Calculadora,
  alerta: Alerta,
  mascote: MascoteFala,
  cta: CTA,
};

export const Cabecalho: React.FC<{ etiqueta?: string; titulo?: string }> = ({ etiqueta, titulo }) => {
  const e = useEntrada();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22, opacity: e,
      transform: `translateY(${(1 - e) * -30}px)` }}>
      {etiqueta && <Chip texto={etiqueta} />}
      {titulo && (
        <TextoDestaque texto={titulo} cor={tema.texto} corDestaque={tema.ouro}
          style={{ fontFamily: tema.fonteTitulo, fontWeight: 700, fontSize: 82, lineHeight: 1.05, textShadow: `${PX / 2}px ${PX / 2}px 0 #0A0718` }} />
      )}
    </div>
  );
};
