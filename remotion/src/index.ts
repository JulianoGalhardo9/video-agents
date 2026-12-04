import React from "react";
import { Composition, registerRoot } from "remotion";
import { Video, VideoProps } from "./Video";

const exemplo: VideoProps = {
  audio: "",
  duracao_frames: 150,
  legendas: [],
  cenas: [
    { template: "gancho_texto", tela: { titulo: "Sua poupança está perdendo dinheiro", destaque: "perdendo" }, inicio: 0, duracao: 75 },
    { template: "numero_grande", tela: { valor: 4.5, sufixo: "%", rotulo: "inflação em 12 meses", cor: "vermelho" }, inicio: 75, duracao: 75 },
  ],
};

const Root: React.FC = () =>
  React.createElement(Composition<any, VideoProps>, {
    id: "Video",
    component: Video,
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 150,
    defaultProps: exemplo,
    calculateMetadata: ({ props }) => ({ durationInFrames: props.duracao_frames }),
  });

registerRoot(Root);
