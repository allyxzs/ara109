// css.ts — núcleo do ARA 109 CSS Essencial.
// Gera CSS de cartão a partir de controles simples, mede contraste
// WCAG, calcula especificidade de seletores e o modelo de caixa.
// Tudo determinístico, sem rede e sem dependências.

export class ErroCss extends Error {}

export interface ConfigCartao {
  padding: number;    // px, 0..64
  raio: number;       // px, 0..48
  corFundo: string;   // #rrggbb
  corTexto: string;   // #rrggbb
  larguraMax: number; // px, 240..960
  sombra: number;     // 0..3
  gap: number;        // px, 0..48
}

export const CONFIG_PADRAO: ConfigCartao = {
  padding: 24, raio: 20, corFundo: "#2a1454", corTexto: "#f5efff",
  larguraMax: 560, sombra: 2, gap: 16,
};

const HEX = /^#[0-9a-fA-F]{6}$/;

function numero(valor: unknown, nome: string, min: number, max: number, padrao: number): number {
  if (valor === undefined || valor === null) return padrao;
  const n = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(n)) throw new ErroCss(`${nome} precisa ser um número`);
  return Math.min(max, Math.max(min, Math.round(n)));
}

function cor(valor: unknown, nome: string, padrao: string): string {
  if (valor === undefined || valor === null) return padrao;
  if (typeof valor !== "string" || !HEX.test(valor)) {
    throw new ErroCss(`${nome} precisa ser uma cor #rrggbb, ex.: #7c3aed`);
  }
  return valor.toLowerCase();
}

/** Valida e limita a configuração vinda da CLI/API (nunca confia no cru). */
export function validarConfig(entrada: unknown): ConfigCartao {
  if (typeof entrada !== "object" || entrada === null) {
    throw new ErroCss("configuração precisa ser um objeto JSON");
  }
  const e = entrada as Record<string, unknown>;
  return {
    padding: numero(e.padding, "padding", 0, 64, CONFIG_PADRAO.padding),
    raio: numero(e.raio, "raio", 0, 48, CONFIG_PADRAO.raio),
    corFundo: cor(e.corFundo, "corFundo", CONFIG_PADRAO.corFundo),
    corTexto: cor(e.corTexto, "corTexto", CONFIG_PADRAO.corTexto),
    larguraMax: numero(e.larguraMax, "larguraMax", 240, 960, CONFIG_PADRAO.larguraMax),
    sombra: numero(e.sombra, "sombra", 0, 3, CONFIG_PADRAO.sombra),
    gap: numero(e.gap, "gap", 0, 48, CONFIG_PADRAO.gap),
  };
}

const SOMBRAS = [
  "none",
  "0 4px 14px rgb(0 0 0 / 0.25)",
  "0 12px 32px rgb(0 0 0 / 0.35)",
  "0 24px 56px rgb(0 0 0 / 0.45)",
];

/** CSS pronto para colar: cartão + grade + ajuste de tela pequena. */
export function gerarCss(cfg: ConfigCartao): string {
  return [
    ".cartao {",
    `  background: ${cfg.corFundo};`,
    `  color: ${cfg.corTexto};`,
    `  padding: ${cfg.padding}px;`,
    `  border-radius: ${cfg.raio}px;`,
    `  max-width: ${cfg.larguraMax}px;`,
    `  box-shadow: ${SOMBRAS[cfg.sombra]};`,
    "}",
    "",
    ".grade-de-cartoes {",
    "  display: grid;",
    "  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));",
    `  gap: ${cfg.gap}px;`,
    "}",
    "",
    "@media (max-width: 640px) {",
    "  .cartao {",
    `    padding: ${Math.max(12, Math.round(cfg.padding * 0.66))}px;`,
    `    border-radius: ${Math.max(8, Math.round(cfg.raio * 0.75))}px;`,
    "  }",
    "}",
    "",
  ].join("\n");
}

function canalLuminancia(v255: number): number {
  const v = v255 / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Luminância relativa WCAG 2.x de uma cor #rrggbb (0..1). */
export function luminancia(hex: string): number {
  if (!HEX.test(hex)) throw new ErroCss(`cor inválida: ${hex}`);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * canalLuminancia(r) + 0.7152 * canalLuminancia(g) + 0.0722 * canalLuminancia(b);
}

/** Razão de contraste WCAG entre duas cores (1..21), 2 casas. */
export function contraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  const [claro, escuro] = la >= lb ? [la, lb] : [lb, la];
  return Math.round(((claro + 0.05) / (escuro + 0.05)) * 100) / 100;
}

export function nivelContraste(razao: number): string {
  if (razao >= 7) return "AAA (excelente)";
  if (razao >= 4.5) return "AA (bom para texto normal)";
  if (razao >= 3) return "AA só para texto grande";
  return "reprovado — escureça o fundo ou clareie o texto";
}

export interface Especificidade {
  seletor: string;
  ids: number;
  classes: number;   // classes, atributos e pseudo-classes
  elementos: number; // elementos e pseudo-elementos
  pontuacao: string; // "ids-classes-elementos"
  explicacao: string;
}

/**
 * Especificidade simplificada (sem :not/:is/:has aninhados): conta
 * #id, .classe/[atributo]/:pseudo-classe e elemento/::pseudo-elemento.
 */
export function especificidade(seletorBruto: string): Especificidade {
  const seletor = seletorBruto.trim();
  if (!seletor) throw new ErroCss("informe um seletor, ex.: #menu .item a:hover");
  if (seletor.length > 200) throw new ErroCss("seletor longo demais (máx. 200 caracteres)");
  const ids = (seletor.match(/#[\w-]+/g) ?? []).length;
  const pseudoElementos = (seletor.match(/::[\w-]+/g) ?? []).length;
  const semPseudoElementos = seletor.replace(/::[\w-]+/g, " ");
  const classes =
    (semPseudoElementos.match(/\.[\w-]+/g) ?? []).length +
    (semPseudoElementos.match(/\[[^\]]*\]/g) ?? []).length +
    (semPseudoElementos.match(/:[\w-]+/g) ?? []).length;
  const resto = semPseudoElementos
    .replace(/#[\w-]+/g, " ")
    .replace(/\.[\w-]+/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/:[\w-]+(\([^)]*\))?/g, " ")
    .replace(/[>+~*]/g, " ");
  const elementos =
    resto.split(/\s+/).filter((t) => /^[a-zA-Z][\w-]*$/.test(t)).length + pseudoElementos;
  const explicacao =
    `${ids} id(s) valem mais que ${classes} classe(s), que valem mais que ` +
    `${elementos} elemento(s). Em empate, a regra escrita por último vence.`;
  return { seletor, ids, classes, elementos, pontuacao: `${ids}-${classes}-${elementos}`, explicacao };
}

export interface ModeloCaixa {
  conteudo: number; padding: number; borda: number; margem: number;
  larguraTotal: number; dica: string;
}

/** Modelo de caixa (content-box): quanto a caixa ocupa de verdade. */
export function modeloCaixa(conteudo: number, padding: number, borda: number, margem: number): ModeloCaixa {
  for (const [nome, v] of [["conteúdo", conteudo], ["padding", padding], ["borda", borda], ["margem", margem]] as const) {
    if (!Number.isFinite(v) || v < 0) throw new ErroCss(`${nome} precisa ser número >= 0`);
  }
  const larguraTotal = conteudo + 2 * (padding + borda + margem);
  return {
    conteudo, padding, borda, margem, larguraTotal,
    dica: "Com box-sizing: border-box, padding e borda entram na largura declarada — quase todo layout moderno começa assim.",
  };
}

/** O que fazer em cada faixa de largura de tela. */
export function recomendacaoResponsiva(larguraTela: number): { faixa: string; colunas: number; conselho: string } {
  if (!Number.isFinite(larguraTela) || larguraTela <= 0) throw new ErroCss("largura da tela precisa ser positiva");
  if (larguraTela < 640) return { faixa: "celular", colunas: 1, conselho: "Uma coluna, padding menor, toque com alvo de pelo menos 44px." };
  if (larguraTela < 1024) return { faixa: "tablet", colunas: 2, conselho: "Duas colunas na grade e navegação em pílulas roláveis." };
  return { faixa: "desktop", colunas: 3, conselho: "Três ou mais colunas, largura máxima no conteúdo para a linha não cansar." };
}

export interface Licao { titulo: string; minutos: number; nivel: string; resumo: string }

export const LICOES: Licao[] = [
  { titulo: "Seletores e cores", minutos: 20, nivel: "começo", resumo: "Elemento, classe e id; cor em hex, rgb e hsl." },
  { titulo: "Modelo de caixa", minutos: 25, nivel: "começo", resumo: "Conteúdo, padding, borda e margem sem mistério." },
  { titulo: "Flexbox em linha", minutos: 30, nivel: "base", resumo: "Alinhar, espaçar e distribuir numa direção." },
  { titulo: "Grade com grid", minutos: 35, nivel: "base", resumo: "Colunas que se adaptam com auto-fit e minmax." },
  { titulo: "Responsivo de verdade", minutos: 30, nivel: "base", resumo: "Media queries por faixa, não por aparelho." },
  { titulo: "Contraste e foco", minutos: 20, nivel: "capricho", resumo: "Texto legível e foco visível para teclado." },
];

/** Resultado completo de uma configuração (CLI, API e UI usam o mesmo). */
export function analisar(cfg: ConfigCartao) {
  const razao = contraste(cfg.corTexto, cfg.corFundo);
  return {
    config: cfg,
    css: gerarCss(cfg),
    contraste: razao,
    nivelContraste: nivelContraste(razao),
    caixa: modeloCaixa(cfg.larguraMax, cfg.padding, 1, 0),
    avisos: [
      ...(cfg.padding < 12 ? ["Padding pequeno: o texto pode encostar na borda do cartão."] : []),
      ...(razao < 4.5 ? ["Contraste abaixo de 4.5:1 para texto normal (WCAG AA)."] : []),
      ...(cfg.raio > 32 ? ["Raio bem redondo: combina com cartão de destaque, não com tabela."] : []),
    ],
  };
}
