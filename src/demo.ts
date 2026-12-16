// demo.ts — demonstração determinística e offline do ARA 109.
import { analisar, especificidade, LICOES, recomendacaoResponsiva, CONFIG_PADRAO } from "./css.ts";

export const DATA_REFERENCIA = "2026-12-16";

export function executarDemo() {
  const analise = analisar(CONFIG_PADRAO);
  return {
    agente: "ara109",
    nome: "CSS Essencial",
    dataReferencia: DATA_REFERENCIA,
    simulacaoLocal: true,
    config: analise.config,
    css: analise.css,
    contraste: analise.contraste,
    nivelContraste: analise.nivelContraste,
    caixa: analise.caixa,
    especificidades: ["p", ".cartao p", "#menu .item a:hover", "ul.lista > li.ativo::before"].map(especificidade),
    responsivo: [390, 834, 1440].map((l) => ({ largura: l, ...recomendacaoResponsiva(l) })),
    licoes: LICOES,
    totalMinutos: LICOES.reduce((s, l) => s + l.minutos, 0),
  };
}

export function relatorioDemo(d = executarDemo()): string {
  const linhas = [
    `ARA 109 · CSS Essencial — demo offline (referência ${d.dataReferencia})`,
    `Cartão: padding ${d.config.padding}px · raio ${d.config.raio}px · fundo ${d.config.corFundo} · texto ${d.config.corTexto}`,
    `Contraste: ${d.contraste}:1 — ${d.nivelContraste}`,
    `Modelo de caixa: conteúdo ${d.caixa.conteudo}px + padding/borda = ${d.caixa.larguraTotal}px ocupados`,
    "",
    "CSS gerado:",
    d.css.trimEnd(),
    "",
    "Especificidade (ids-classes-elementos):",
    ...d.especificidades.map((e) => `  ${e.seletor.padEnd(28)} ${e.pontuacao}`),
    "",
    "Responsivo:",
    ...d.responsivo.map((r) => `  ${String(r.largura).padStart(4)}px ${r.faixa.padEnd(8)} ${r.colunas} coluna(s) — ${r.conselho}`),
    "",
    `Trilha: ${d.licoes.length} lições, ${d.totalMinutos} minutos no total.`,
    ...d.licoes.map((l, i) => `  ${i + 1}. ${l.titulo} (${l.minutos} min, ${l.nivel}) — ${l.resumo}`),
  ];
  return linhas.join("\n") + "\n";
}
