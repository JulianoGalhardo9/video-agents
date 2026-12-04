import { loadFont as loadPixelify } from "@remotion/google-fonts/PixelifySans";
import { loadFont as loadSilkscreen } from "@remotion/google-fonts/Silkscreen";
import { loadFont as loadSpaceMono } from "@remotion/google-fonts/SpaceMono";

// Valores de contas/financas/identidade.md (estilo pixel art retrô)
const { fontFamily: titulo } = loadPixelify("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });
const { fontFamily: etiqueta } = loadSilkscreen("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });
const { fontFamily: texto } = loadSpaceMono("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });

export const tema = {
  fundo: "#120E24",
  fundo2: "#1C1638",
  painel: "#251D47",
  borda: "#3A2F6B",
  texto: "#F4F1FF",
  apagado: "#8F86B8",
  ouro: "#FFC83D",
  verde: "#3DDC84",
  vermelho: "#FF5A5F",
  ciano: "#4CC9F0",
  rosa: "#FF6FB5",
  fonteTitulo: titulo,
  fonteEtiqueta: etiqueta,
  fonteTexto: texto,
};

export const cores: Record<string, string> = {
  ouro: tema.ouro,
  amarelo: tema.ouro,
  verde: tema.verde,
  vermelho: tema.vermelho,
  ciano: tema.ciano,
  rosa: tema.rosa,
  branco: tema.texto,
};

// Faixas da tela (px). Direita mais larga por causa dos botões das plataformas.
export const LAYOUT = {
  margemEsq: 80,
  margemDir: 150,
  tituloTopo: 190,
  visualTopo: 560,
  visualBase: 1200,
  legendaTopo: 1400,
  legendaBase: 1520,
};

// Pixel: tudo é desenhado em blocos deste tamanho.
export const PX = 8;
