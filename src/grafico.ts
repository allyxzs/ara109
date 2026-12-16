// grafico.ts — SVG determinístico gerado pelo próprio código:
// minutos por lição da trilha de CSS.
import { LICOES } from "./css.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function gerarGrafico(): string {
  const largura = 880, altura = 460, base = 390, topo = 80;
  const max = Math.max(...LICOES.map((l) => l.minutos));
  const passo = (largura - 120) / LICOES.length;
  const barras = LICOES.map((l, i) => {
    const h = Math.round(((base - topo) * l.minutos) / max);
    const x = Math.round(70 + i * passo);
    const y = base - h;
    const cor = i % 2 === 0 ? "#a855f7" : "#ec4899";
    return [
      `<rect x="${x}" y="${y}" width="72" height="${h}" rx="12" fill="${cor}"/>`,
      `<text x="${x + 36}" y="${y - 10}" text-anchor="middle" font-size="20" font-weight="bold" fill="#f5efff">${l.minutos}</text>`,
      `<text x="${x + 36}" y="${base + 24}" text-anchor="middle" font-size="12" fill="#c4b5fd">${esc(l.titulo.split(" ")[0])}</text>`,
    ].join("\n");
  }).join("\n");
  const total = LICOES.reduce((s, l) => s + l.minutos, 0);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`,
    `<rect width="${largura}" height="${altura}" rx="24" fill="#170b33"/>`,
    `<text x="48" y="48" font-family="sans-serif" font-size="26" font-weight="bold" fill="#f5efff">CSS Essencial — minutos por lição</text>`,
    `<text x="48" y="74" font-family="sans-serif" font-size="15" fill="#c4b5fd">${LICOES.length} lições · ${total} minutos · trilha para iniciantes</text>`,
    `<line x1="56" y1="${base}" x2="${largura - 40}" y2="${base}" stroke="#7c3aed" stroke-width="2"/>`,
    barras,
    "</svg>",
    "",
  ].join("\n");
}
