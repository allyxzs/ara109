import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo determinística com valores conferidos", () => {
  const a = executarDemo();
  assert.deepEqual(a, executarDemo());
  assert.equal(a.licoes.length, 6);
  assert.equal(a.totalMinutos, 160);
  assert.equal(a.especificidades[2].pontuacao, "1-2-1");
  assert.match(relatorioDemo(a), /Contraste:/);
});

test("grafico determinístico com total da trilha", () => {
  const g = gerarGrafico();
  assert.equal(g, gerarGrafico());
  assert.match(g, /160 minutos/);
  assert.match(g, /<svg/);
});
