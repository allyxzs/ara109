// main.ts — CLI do ARA 109 CSS Essencial.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, especificidade, validarConfig, ErroCss } from "./css.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

const AJUDA = `ARA 109 · CSS Essencial ${VERSAO}
Estilos, layout e responsividade para iniciantes — local e privado.

Uso:
  ./bin/ara109 demo                       demonstração offline
  ./bin/ara109 demo --json                a mesma demo em JSON
  ./bin/ara109 gerar exemplo/cartao.json  CSS + contraste da configuração
  ./bin/ara109 especificidade "#menu .item a:hover"
  ./bin/ara109 grafico [arquivo.svg]      gráfico das lições (SVG)
  ./bin/ara109 serve [--porta ${PORTA_PADRAO}]        interface em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara109 --version                  versão
  ./bin/ara109 help                       esta ajuda
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined: case "help": case "--help": case "-h":
        console.log(AJUDA); return 0;
      case "--version": case "-v": case "version":
        console.log(`ara109 ${VERSAO}`); return 0;
      case "demo": {
        const demo = executarDemo();
        if (args.includes("--json")) console.log(JSON.stringify({ ok: true, demo }, null, 2));
        else process.stdout.write(relatorioDemo(demo));
        return 0;
      }
      case "gerar": {
        if (!args[0]) throw new ErroCss("uso: gerar <arquivo.json>");
        let dados: unknown;
        try { dados = JSON.parse(readFileSync(args[0], "utf8")); }
        catch { throw new ErroCss(`não li JSON válido em ${args[0]}`); }
        const r = analisar(validarConfig(dados));
        console.log(r.css.trimEnd());
        console.log(`\nContraste ${r.contraste}:1 — ${r.nivelContraste}`);
        for (const a of r.avisos) console.log(`Aviso: ${a}`);
        return 0;
      }
      case "especificidade": {
        if (!args[0]) throw new ErroCss('uso: especificidade "<seletor>"');
        const e = especificidade(args.join(" "));
        console.log(`${e.seletor} → ${e.pontuacao} (ids-classes-elementos)`);
        console.log(e.explicacao);
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        if (args[0]) { writeFileSync(args[0], svg); console.log(`gráfico em ${args[0]}`); }
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) throw new ErroCss(`porta inválida: ${args[i + 1]}`);
        servir(porta); return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA); return 1;
    }
  } catch (e) {
    if (e instanceof ErroCss) { console.error(`erro: ${e.message}`); return 1; }
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
