import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// Valores de contas/financas/identidade.md
const { fontFamily: titulo } = loadMontserrat("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: texto } = loadInter("normal", { weights: ["600"], subsets: ["latin"] });

export const tema = {
  fundo: "#0B1426",
  fundo2: "#111D35",
  texto: "#F8FAFC",
  verde: "#22C55E",
  vermelho: "#EF4444",
  amarelo: "#FACC15",
  fonteTitulo: titulo,
  fonteTexto: texto,
};

export const cores: Record<string, string> = {
  verde: tema.verde,
  vermelho: tema.vermelho,
  amarelo: tema.amarelo,
};

// Área das cenas (acima das legendas) e faixa das legendas, em px.
export const AREA_CENA = { topo: 180, base: 1020, esquerda: 90, direita: 160 };
export const AREA_LEGENDA = { topo: 1120, base: 1450 };
