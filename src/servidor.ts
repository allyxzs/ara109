// servidor.ts — HTTP local do ARA 109, só em 127.0.0.1:1090.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisar, especificidade, validarConfig, ErroCss } from "./css.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 1090;
export const VERSAO = "1.0.0";
const LIMITE = 64 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo), "cache-control": "no-store" });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    total += (p as Buffer).length;
    if (total > LIMITE) throw new ErroCss("corpo grande demais");
    partes.push(p as Buffer);
  }
  try {
    const dados: unknown = JSON.parse(Buffer.concat(partes).toString("utf8") || "{}");
    if (typeof dados !== "object" || dados === null) throw new Error("não-objeto");
    return dados as Record<string, unknown>;
  } catch {
    throw new ErroCss("corpo não é JSON válido");
  }
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const caminho = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return json(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml(demo);
        res.writeHead(200, { "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html), "cache-control": "no-store" });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        return json(res, 200, { ok: true, agente: "ara109", nome: "CSS Essencial", versao: VERSAO, porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo") return json(res, 200, { ok: true, demo });
      if (caminho === "/api/gerar") {
        if (req.method !== "POST") return json(res, 405, { ok: false, erro: "use POST /api/gerar" });
        const corpo = await lerJson(req);
        return json(res, 200, { ok: true, resultado: analisar(validarConfig(corpo.config ?? corpo)) });
      }
      if (caminho === "/api/especificidade") {
        if (req.method !== "POST") return json(res, 405, { ok: false, erro: "use POST /api/especificidade" });
        const corpo = await lerJson(req);
        return json(res, 200, { ok: true, resultado: especificidade(String(corpo.seletor ?? "")) });
      }
      return json(res, 404, { ok: false, erro: `rota não encontrada: ${caminho}` });
    } catch (e) {
      if (e instanceof ErroCss) return json(res, 400, { ok: false, erro: e.message });
      return json(res, 500, { ok: false, erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const s = criarServidor();
  s.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 109 · CSS Essencial em http://127.0.0.1:${porta}/`);
    console.log("Sliders de padding, raio e cor com código ao vivo. Ctrl+C para fechar.");
  });
  return s;
}
