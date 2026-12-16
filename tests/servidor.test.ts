import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health identifica agente e porta", async () => {
  const d = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
  assert.equal(d.ok, true);
  assert.equal(d.agente, "ara109");
  assert.equal(d.porta, 1090);
});

test("página tem sliders e cartão ao vivo", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /CSS/);
  assert.match(html, /id="padding"/);
  assert.match(html, /id="cartao"/);
  assert.match(html, /Código gerado/);
});

test("demo e gerar respondem; erro vira 400", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json() as { ok: boolean };
  assert.equal(demo.ok, true);
  const r = await fetch(`${base}/api/gerar`, { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ padding: 32, raio: 12, corFundo: "#3b0764", corTexto: "#ffffff" }) });
  const d = await r.json() as { ok: boolean; resultado: { css: string; contraste: number } };
  assert.equal(d.ok, true);
  assert.match(d.resultado.css, /padding: 32px/);
  assert.ok(d.resultado.contraste > 4.5);
  const ruim = await fetch(`${base}/api/gerar`, { method: "POST", body: "{ops" });
  assert.equal(ruim.status, 400);
  const esp = await fetch(`${base}/api/especificidade`, { method: "POST",
    headers: { "content-type": "application/json" }, body: JSON.stringify({ seletor: "#a .b" }) });
  const de = await esp.json() as { resultado: { pontuacao: string } };
  assert.equal(de.resultado.pontuacao, "1-1-0");
});
