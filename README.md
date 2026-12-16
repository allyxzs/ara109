![ARA 109 CSS Essencial em ação](assets/demo.gif)

# ARA 109 · CSS Essencial

<img src="assets/logo.svg" width="96" alt="Logo do ARA 109">

**Estilos, layout e responsividade para iniciantes — mexendo, vendo e copiando o código.**

Parte da família ARA de agentes locais e privados. O 109 roda só na sua
máquina (`127.0.0.1:1090`), sem CDN, sem telemetria e sem dependências:
TypeScript com o type stripping nativo do Node 22+.

![Interface do ARA 109](assets/print.png)

## O que ele faz

- **Cartão ao vivo**: sliders de padding, raio e cor do fundo mudam um
  cartão de verdade na página, e o CSS gerado aparece ao lado, pronto
  para colar no seu projeto (inclui grade de cartões e media query
  para tela pequena).
- **Contraste WCAG**: razão calculada entre texto e fundo, com nível
  AAA/AA e aviso quando fica abaixo de 4.5:1.
- **Especificidade**: digite um seletor (`#menu .item a:hover`) e veja
  a pontuação ids-classes-elementos com explicação em português.
- **Modelo de caixa**: quanto conteúdo + padding + borda + margem
  ocupam de verdade, e a dica do `box-sizing: border-box`.
- **Responsivo por faixa**: celular, tablet e desktop com número de
  colunas e conselho prático para cada largura.
- **Trilha de 6 lições** (160 min): seletores, modelo de caixa,
  flexbox, grid, responsivo e contraste/foco.

## Exemplo conferido (demo offline)

Saída real de `./bin/ara109 demo` (dados fixos, referência 2026-12-16):

```text
ARA 109 · CSS Essencial — demo offline (referência 2026-12-16)
Cartão: padding 24px · raio 20px · fundo #2a1454 · texto #f5efff
Contraste: 14.08:1 — AAA (excelente)
Modelo de caixa: conteúdo 560px + padding/borda = 610px ocupados

CSS gerado:
.cartao {
  background: #2a1454;
  color: #f5efff;
  padding: 24px;
  border-radius: 20px;
  max-width: 560px;
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.35);
}

.grade-de-cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

@media (max-width: 640px) {
  .cartao {
    padding: 16px;
    border-radius: 15px;
  }
}

Especificidade (ids-classes-elementos):
  p                            0-0-1
  .cartao p                    0-1-1
  #menu .item a:hover          1-2-1
  ul.lista > li.ativo::before  0-2-3
```

![Minutos por lição](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (type stripping nativo). Nada para instalar.

```sh
./bin/ara109 demo                                # demonstração offline
./bin/ara109 gerar exemplo/cartao.json           # CSS + contraste da configuração
./bin/ara109 especificidade "#menu .item a:hover"
./bin/ara109 grafico assets/grafico.svg          # regenera o gráfico
./bin/ara109 serve                               # http://127.0.0.1:1090/
make check                                       # testes + gráfico byte a byte
```

A configuração do `gerar` é um JSON simples (`padding`, `raio`,
`corFundo`, `corTexto`, `larguraMax`, `sombra`, `gap`) — veja
[`exemplo/cartao.json`](exemplo/cartao.json).

## API local

| Rota | O que faz |
| --- | --- |
| `GET /api/health` | `{"ok":true,"agente":"ara109","porta":1090,...}` |
| `GET /api/demo` | demo determinística completa em JSON |
| `POST /api/gerar` | corpo = configuração; devolve CSS, contraste e avisos |
| `POST /api/especificidade` | corpo `{"seletor":"..."}`; devolve a pontuação |

## Testes

```sh
node --test tests/*.test.ts   # 12 testes: núcleo, demo/gráfico e servidor
```

## Privacidade

Tudo local: o servidor escuta só em `127.0.0.1:1090`, nenhuma fonte,
imagem ou script vem da rede, e nenhum dado sai da máquina.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
