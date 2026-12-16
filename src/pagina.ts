// pagina.ts — UI do ARA 109: escuro roxo, vidro, neon rosa/roxo.
// Cartões de layout como herói; sliders de padding/raio/cor mudam
// um cartão ao vivo e o código gerado vem da API local.
import type { executarDemo } from "./demo.ts";

export function paginaHtml(demo: ReturnType<typeof executarDemo>): string {
  const licoes = demo.licoes.map((l, i) =>
    `<article class="mini"><span class="num">${i + 1}</span><h3>${l.titulo}</h3>` +
    `<p>${l.resumo}</p><span class="pilula">${l.minutos} min · ${l.nivel}</span></article>`).join("");
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 109 · CSS Essencial</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#f5efff;min-height:100vh;
background:radial-gradient(900px 500px at 85% -10%,#7c3aed66,transparent),radial-gradient(700px 420px at -10% 30%,#ec489944,transparent),#120826}
header{max-width:1180px;margin:0 auto;padding:34px 22px 6px}
h1{margin:0;font-size:clamp(34px,5vw,56px);letter-spacing:-1px}
h1 .neon{background:linear-gradient(90deg,#e879f9,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:#c4b5fd;max-width:640px;line-height:1.55}
nav{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}
nav a{color:#ede9fe;text-decoration:none;padding:8px 16px;border-radius:999px;
background:#ffffff14;border:1px solid #ffffff2b;backdrop-filter:blur(8px)}
nav a:hover{border-color:#e879f9}
main{max-width:1180px;margin:0 auto;padding:10px 22px 44px;display:grid;gap:18px}
.heroi{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:820px){.heroi{grid-template-columns:1fr}.palco{grid-template-columns:1fr!important}}
.layout{border-radius:22px;padding:18px;background:#ffffff10;border:1px solid #ffffff24;backdrop-filter:blur(12px)}
.layout h3{margin:0 0 10px;font-size:15px;color:#e9d5ff}
.blocos{display:flex;gap:8px}.blocos i{display:block;height:44px;flex:1;border-radius:12px;background:linear-gradient(135deg,#a855f7,#ec4899)}
.blocos.grade{display:grid;grid-template-columns:1fr 1fr}.blocos.grade i{height:30px}
.blocos.resp i:nth-child(2){flex:.45;opacity:.55}.blocos.resp i:nth-child(3){display:none}
.layout p{color:#c4b5fd;font-size:13px;line-height:1.5;margin:10px 0 0}
.palco{display:grid;grid-template-columns:1.05fr .95fr;gap:18px}
.painel{border-radius:26px;padding:24px;background:#ffffff0d;border:1px solid #ffffff22;backdrop-filter:blur(14px)}
.numeros{display:flex;gap:26px;flex-wrap:wrap;margin-bottom:8px}
.numeros div b{display:block;font-size:44px;line-height:1;color:#f0abfc}
.numeros div span{font-size:12px;color:#c4b5fd;text-transform:uppercase;letter-spacing:1px}
label{display:block;margin:16px 0 6px;color:#e9d5ff;font-size:14px}
input[type=range]{width:100%;accent-color:#e879f9}
#cartao{transition:all .15s ease;margin-top:18px}
#cartao h2{margin:0 0 8px}#cartao p{margin:0;line-height:1.6;opacity:.92}
pre{background:#0b0518;border:1px solid #7c3aed55;border-radius:18px;padding:18px;overflow:auto;
font-size:13px;line-height:1.6;color:#f5d0fe;min-height:300px;margin:0}
.pilula{display:inline-block;padding:4px 12px;border-radius:999px;background:#a855f733;color:#e9d5ff;font-size:12px}
#nivel{margin-top:12px;color:#f0abfc;font-weight:600}
.grade-licoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.mini{border-radius:22px;padding:18px;background:#ffffff0d;border:1px solid #ffffff20}
.mini .num{font-size:34px;font-weight:800;color:#e879f9}
.mini h3{margin:6px 0}.mini p{color:#c4b5fd;font-size:14px;line-height:1.5}
footer{color:#a78bfa;font-size:13px;text-align:center;padding:0 20px 30px}
</style></head><body>
<header>
<span class="pilula">ARA 109 · Fundamentos &amp; Aprendizado · 127.0.0.1:1090</span>
<h1>CSS <span class="neon">Essencial</span></h1>
<p class="sub">Estilos, layout e responsividade para iniciantes. Mexa nos controles,
veja o cartão mudar ao vivo e copie o código gerado — tudo nesta máquina, sem CDN.</p>
<nav><a href="#palco">Cartão ao vivo</a><a href="#layouts">Layouts</a><a href="#trilha">Trilha</a><a href="/api/demo">API demo</a></nav>
</header>
<main>
<section class="heroi" id="layouts">
<div class="layout"><h3>Flexbox — uma direção</h3><div class="blocos"><i></i><i></i><i></i></div>
<p>Alinhar e espaçar itens numa linha ou coluna, sem float nem gambiarra.</p></div>
<div class="layout"><h3>Grid — duas direções</h3><div class="blocos grade"><i></i><i></i><i></i><i></i></div>
<p>Colunas que se adaptam sozinhas com auto-fit e minmax.</p></div>
<div class="layout"><h3>Responsivo — por faixa</h3><div class="blocos resp"><i></i><i></i><i></i></div>
<p>Media queries por largura da tela, não pelo nome do aparelho.</p></div>
</section>
<section class="palco" id="palco">
<div class="painel">
<div class="numeros">
<div><b id="n-padding">${demo.config.padding}</b><span>padding px</span></div>
<div><b id="n-raio">${demo.config.raio}</b><span>raio px</span></div>
<div><b id="n-contraste">${demo.contraste}</b><span>contraste :1</span></div>
</div>
<label for="padding">Padding — respiro interno</label>
<input id="padding" type="range" min="0" max="64" value="${demo.config.padding}">
<label for="raio">Raio — cantos arredondados</label>
<input id="raio" type="range" min="0" max="48" value="${demo.config.raio}">
<label for="cor">Cor do fundo — matiz</label>
<input id="cor" type="range" min="0" max="360" value="262">
<div id="cartao"><h2>Meu primeiro cartão</h2>
<p>Este cartão usa exatamente o CSS gerado ao lado. Se o contraste cair,
o aviso aparece — texto bonito também precisa ser legível.</p></div>
<p id="nivel"></p>
</div>
<div class="painel"><h2 style="margin-top:0">Código gerado</h2><pre id="codigo">${demo.css}</pre></div>
</section>
<section id="trilha"><h2>Trilha de lições (${demo.totalMinutos} min)</h2>
<div class="grade-licoes">${licoes}</div></section>
</main>
<footer>Local e privado: servidor só em 127.0.0.1:1090, zero dependências, nada sai da máquina.</footer>
<script>
const $=id=>document.getElementById(id);
function hslHex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),
f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');}
let timer;
async function atualizar(){
 const cfg={padding:+$('padding').value,raio:+$('raio').value,
  corFundo:hslHex(+$('cor').value,62,22),corTexto:'#f5efff',larguraMax:560,sombra:2,gap:16};
 $('n-padding').textContent=cfg.padding;$('n-raio').textContent=cfg.raio;
 const c=$('cartao');c.style.background=cfg.corFundo;c.style.color=cfg.corTexto;
 c.style.padding=cfg.padding+'px';c.style.borderRadius=cfg.raio+'px';
 c.style.boxShadow='0 12px 32px rgb(0 0 0 / .35)';
 clearTimeout(timer);
 timer=setTimeout(async()=>{
  const r=await fetch('/api/gerar',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify(cfg)});
  const d=await r.json();
  if(d.ok){$('codigo').textContent=d.resultado.css;
   $('n-contraste').textContent=d.resultado.contraste;
   $('nivel').textContent='Contraste '+d.resultado.contraste+':1 — '+d.resultado.nivelContraste;}
 },120);
}
['padding','raio','cor'].forEach(id=>$(id).addEventListener('input',atualizar));
atualizar();
</script></body></html>
`;
}
