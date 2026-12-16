import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, contraste, especificidade, gerarCss, modeloCaixa,
  recomendacaoResponsiva, validarConfig, CONFIG_PADRAO, ErroCss } from "../src/css.ts";

test("contraste preto/branco é 21 e mesma cor é 1", () => {
  assert.equal(contraste("#000000", "#ffffff"), 21);
  assert.equal(contraste("#7c3aed", "#7c3aed"), 1);
});

test("configuração padrão passa no AA", () => {
  const r = analisar(CONFIG_PADRAO);
  assert.ok(r.contraste >= 4.5, `contraste ${r.contraste}`);
  assert.match(r.css, /border-radius: 20px/);
  assert.match(r.css, /@media \(max-width: 640px\)/);
});

test("validarConfig limita números e rejeita cor errada", () => {
  const cfg = validarConfig({ padding: 999, raio: -5 });
  assert.equal(cfg.padding, 64);
  assert.equal(cfg.raio, 0);
  assert.throws(() => validarConfig({ corFundo: "roxo" }), ErroCss);
  assert.throws(() => validarConfig(null), ErroCss);
});

test("especificidade conta ids, classes e elementos", () => {
  assert.equal(especificidade("p").pontuacao, "0-0-1");
  assert.equal(especificidade(".cartao p").pontuacao, "0-1-1");
  assert.equal(especificidade("#menu .item a:hover").pontuacao, "1-2-1");
  assert.equal(especificidade("ul.lista > li.ativo::before").pontuacao, "0-2-3");
  assert.throws(() => especificidade("  "), ErroCss);
});

test("modelo de caixa soma os dois lados", () => {
  assert.equal(modeloCaixa(560, 24, 1, 0).larguraTotal, 610);
  assert.throws(() => modeloCaixa(-1, 0, 0, 0), ErroCss);
});

test("responsivo por faixa de largura", () => {
  assert.equal(recomendacaoResponsiva(390).colunas, 1);
  assert.equal(recomendacaoResponsiva(834).colunas, 2);
  assert.equal(recomendacaoResponsiva(1440).colunas, 3);
});

test("gerarCss é determinístico", () => {
  assert.equal(gerarCss(CONFIG_PADRAO), gerarCss(CONFIG_PADRAO));
});
