import React from "react";
import { Composition, registerRoot } from "remotion";
import { Batida, Video, VideoProps } from "./Video";

// Exemplo com todos os visuais (abre no Remotion Studio: `npm run studio`).
const B = 60;
const exemploBatidas: Omit<Batida, "inicio" | "duracao">[] = [
  { etiqueta: "pegadinha do banco", titulo: "A poupança *ganha* da inflação", visual: { tipo: "numero", valor: 6.17, sufixo: "%", rotulo: "poupança ao ano", cor: "verde" } },
  { etiqueta: "pegadinha do banco", titulo: "A poupança *ganha* da inflação", visual: { tipo: "comparacao", a: { titulo: "Poupança", valor: "6,2%" }, b: { titulo: "CDB", valor: "11,3%" }, vencedor: "b" }, mascote: "surpreso" },
  { etiqueta: "seu extrato", titulo: "R$ 10 mil *em 1 ano*", visual: { tipo: "app_banco", saldo: "R$ 10.617", itens: [{ descricao: "Rendimento", valor: "+R$ 617" }, { descricao: "Inflação", valor: "-R$ 463" }] } },
  { titulo: "Faz a conta *comigo*", visual: { tipo: "calculadora", conta: "10.000 × 11,26%", resultado: "R$ 1.126" }, mascote: "feliz" },
  { etiqueta: "rendimento", titulo: "Quem rende *mais*?", visual: { tipo: "barras", itens: [{ rotulo: "Poupança", valor: 6.2 }, { rotulo: "Tesouro Selic", valor: 11.2 }, { rotulo: "CDB 100% CDI", valor: 11.3 }], unidade: "%" } },
  { titulo: "O que perguntam *sempre*", visual: { tipo: "chat", mensagens: [{ de: "outro", nome: "amigo", texto: "Poupança é seguro, né?" }, { de: "voce", texto: "É. Mas rende pouco." }] } },
  { etiqueta: "checklist", titulo: "Antes de *investir*", visual: { tipo: "lista", itens: ["Reserva de emergência", "Prazo do dinheiro", "Imposto de renda"], marca: "check" } },
  { titulo: "Selic nos *últimos meses*", visual: { tipo: "linha", pontos: [{ x: "jan", y: 12.25 }, { x: "mar", y: 13.25 }, { x: "jun", y: 14 }, { x: "nov", y: 13.75 }], unidade: "%" } },
  { etiqueta: "risco", titulo: "Quanto *arrisca*?", visual: { tipo: "medidor", rotulo: "Tesouro Selic", valor: 12 } },
  { titulo: "Tudo isso *importa*", visual: { tipo: "icones", icones: ["moeda", "cofre", "cartao", "casa", "documento", "relogio"], destaque: 1 } },
  { etiqueta: "atenção", titulo: "Resgatou *cedo*?", visual: { tipo: "alerta", texto: "Antes de 6 meses, IR de 22,5%" }, mascote: "triste" },
  { visual: { tipo: "mascote", fala: "Não é recomendação de investimento, tá?", pose: "neutro" } },
  { visual: { tipo: "cta", acao: "salvar", texto: "Pra não esquecer:" }, mascote: "feliz" },
];
const exemplo: VideoProps = {
  audio: "",
  legendas: [],
  duracao_frames: exemploBatidas.length * B,
  batidas: exemploBatidas.map((b, i) => ({ ...b, inicio: i * B, duracao: B })),
};

const Root: React.FC = () =>
  React.createElement(Composition<any, VideoProps>, {
    id: "Video",
    component: Video,
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: exemplo.duracao_frames,
    defaultProps: exemplo,
    calculateMetadata: ({ props }) => ({ durationInFrames: props.duracao_frames }),
  });

registerRoot(Root);
