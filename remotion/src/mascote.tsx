import React from "react";
import { useCurrentFrame } from "remotion";
import { Sprite } from "./pixel";
import { tema } from "./tema";

// "Cofrinho": mascote da conta financas (porquinho em pixel art, 20x17).
const BASE = [
  "..kkk..........kkk..",
  "..kPpk........kpPk..",
  "..kppkkkkkkkkkkppk..",
  ".kpppppppkkppppppppk",
  "kppppppppppppppppppk",
  "kppwEppppppppppwEppk",
  "kppEEppppppppppEEppk",
  "kppppppppppppppppppk",
  "kpRpppkkkkkkkkpppRpk",
  "kppppkNNnNNnNNkppppk",
  "kppppkNNnNNnNNkppppk",
  "kppppkkkkkkkkkkppppk",
  "kpppppppkkkkpppppppk",
  ".kppppppppppppppppk.",
  "..kkppppppppppppkk..",
  "...kppk......kppk...",
  "...kkkk......kkkk...",
];

const troca = (linhas: string[], mudancas: Record<number, string>) => linhas.map((l, i) => mudancas[i] ?? l);

const POSES: Record<string, string[]> = {
  neutro: BASE,
  feliz: troca(BASE, {
    5: "kppkkppppppppppkkppk",
    6: "kpkppkppppppppkppkpk",
    12: "kppppppkppppkppppppk",
    13: ".kppppppkkkkppppppk.",
  }),
  surpreso: troca(BASE, {
    4: "kppEEppppppppppEEppk",
    12: "kppppppppkkppppppppk",
    13: ".kpppppppkkpppppppk.",
  }),
  triste: troca(BASE, {
    5: "kppppppppppppppppppk",
    6: "kppEEppppppppppEEppk",
    12: "kppppppppppppppppppk",
    13: ".kppppppkppkppppppk.",
  }),
};

const PISCA = { 5: "kppppppppppppppppppk", 6: "kppkkppppppppppkkppk" };

const PALETA = {
  k: "#0A0718", p: "#FF8FC0", P: "#E0609A", N: "#FFB3D6", n: "#B8407A",
  E: "#0A0718", w: "#FFFFFF", R: "#FF5A8A",
};

const MOEDA = ["..kkkk..", ".kookok.", "kooookok", "kookooOk", "kooookOk", ".kooOOk.", "..kkkk.."];

export const Mascote: React.FC<{ pose?: string; px?: number }> = ({ pose = "neutro", px = 10 }) => {
  const frame = useCurrentFrame();
  const piscando = pose !== "feliz" && frame % 96 >= 90;
  const linhas = piscando ? troca(POSES[pose] ?? BASE, PISCA) : POSES[pose] ?? BASE;
  const pulo = pose === "surpreso" ? (Math.floor(frame / 4) % 2) * px : (Math.floor(frame / 15) % 2) * px;
  const queda = (frame % 30) / 30;
  return (
    <div style={{ position: "relative", transform: `translateY(${-pulo}px)` }}>
      {pose === "feliz" && (
        <div style={{ position: "absolute", left: 8.5 * px, top: -6 * px + queda * 9 * px, opacity: queda < 0.85 ? 1 : 0 }}>
          <Sprite linhas={MOEDA} paleta={{ k: "#0A0718", o: tema.ouro, O: "#C9971F" }} px={px * 0.8} />
        </div>
      )}
      <Sprite linhas={linhas} paleta={PALETA} px={px} />
    </div>
  );
};
