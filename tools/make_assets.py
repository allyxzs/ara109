#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 109 com PIL.
Reflete a UI real: escuro roxo, vidro, neon rosa/roxo, cartões de
layout e sliders mudando um cartão."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTE_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONTE_M = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def f(tam, bold=False, mono=False):
    return ImageFont.truetype(FONTE_M if mono else (FONTE_B if bold else FONTE), tam)

def fundo(d, w, h):
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=(int(24 + 30 * t), int(8 + 6 * t), int(52 + 26 * t)))
    d.ellipse([w - 420, -260, w + 180, 340], fill=(88, 28, 160))
    d.ellipse([-220, h - 320, 320, h + 220], fill=(120, 20, 90))

def vidro(d, caixa, raio=24):
    d.rounded_rectangle(caixa, radius=raio, fill=(46, 24, 92), outline=(150, 100, 230), width=2)

def pilula(d, x, y, texto):
    larg = 18 + int(d.textlength(texto, font=f(17)))
    d.rounded_rectangle([x, y, x + larg, y + 36], radius=18, fill=(70, 36, 130), outline=(200, 130, 250))
    d.text((x + 14, y + 7), texto, font=f(17), fill=(245, 233, 255))
    return x + larg + 10

def slider(d, x, y, larg, frac, rotulo):
    d.text((x, y - 28), rotulo, font=f(18), fill=(233, 213, 255))
    d.rounded_rectangle([x, y, x + larg, y + 10], radius=5, fill=(80, 50, 140))
    d.rounded_rectangle([x, y, x + int(larg * frac), y + 10], radius=5, fill=(232, 121, 249))
    cx = x + int(larg * frac)
    d.ellipse([cx - 13, y - 8, cx + 13, y + 18], fill=(240, 171, 252), outline=(255, 255, 255), width=2)

def print_png():
    w, h = 1280, 800
    img = Image.new("RGB", (w, h)); d = ImageDraw.Draw(img)
    fundo(d, w, h)
    x = pilula(d, 56, 44, "ARA 109 · 127.0.0.1:1090")
    pilula(d, x, 44, "Fundamentos & Aprendizado")
    d.text((56, 104), "CSS Essencial", font=f(64, True), fill=(245, 239, 255))
    d.text((58, 182), "Estilos, layout e responsividade para iniciantes.", font=f(24), fill=(196, 181, 253))
    # cartões de layout (herói)
    for i, (tit, sub) in enumerate([("Flexbox", "uma direção"), ("Grid", "duas direções"), ("Responsivo", "por faixa")]):
        cx = 56 + i * 396
        vidro(d, [cx, 238, cx + 372, 404])
        d.text((cx + 24, 258), tit, font=f(24, True), fill=(233, 213, 255))
        d.text((cx + 24, 292), sub, font=f(18), fill=(196, 181, 253))
        for j in range(3):
            bx = cx + 24 + j * 112
            d.rounded_rectangle([bx, 330, bx + 96, 380], radius=14,
                                fill=(168, 85, 247) if j % 2 == 0 else (236, 72, 153))
    # painel de sliders + cartão ao vivo
    vidro(d, [56, 432, 700, 744], 28)
    for i, (num, rot) in enumerate([("24", "PADDING PX"), ("20", "RAIO PX"), ("14.08", "CONTRASTE")]):
        d.text((92 + i * 200, 458), num, font=f(52, True), fill=(240, 171, 252))
        d.text((94 + i * 200, 520), rot, font=f(15), fill=(196, 181, 253))
    slider(d, 92, 588, 560, 0.38, "Padding")
    slider(d, 92, 656, 560, 0.42, "Raio")
    slider(d, 92, 724, 560, 0.73, "Cor do fundo")
    # código gerado
    vidro(d, [724, 432, 1224, 744], 28)
    d.text((756, 456), "Código gerado", font=f(26, True), fill=(245, 239, 255))
    codigo = [".cartao {", "  background: #2a1454;", "  color: #f5efff;",
              "  padding: 24px;", "  border-radius: 20px;", "  max-width: 560px;", "}", "",
              "@media (max-width: 640px) {", "  .cartao { padding: 16px; }", "}"]
    for i, linha in enumerate(codigo):
        d.text((756, 504 + i * 21), linha, font=f(17, mono=True), fill=(245, 208, 254))
    img.save(ASSETS / "print.png")

def demo_gif():
    w, h = 880, 540
    quadros = []
    for i in range(16):
        img = Image.new("RGB", (w, h)); d = ImageDraw.Draw(img)
        fundo(d, w, h)
        frac = i / 15
        d.text((44, 34), "CSS Essencial — cartão ao vivo", font=f(32, True), fill=(245, 239, 255))
        padding = int(8 + frac * 40); raio = int(4 + frac * 36)
        slider(d, 44, 128, 420, frac, f"Padding {padding}px")
        slider(d, 44, 196, 420, frac, f"Raio {raio}px")
        cor = (int(42 + frac * 90), 20, int(84 + frac * 90))
        d.rounded_rectangle([44, 250, 464, 470], radius=raio, fill=cor, outline=(232, 121, 249), width=3)
        d.text((44 + padding, 250 + padding), "Meu primeiro cartão", font=f(26, True), fill=(245, 239, 255))
        d.text((44 + padding, 292 + padding), "O código muda junto.", font=f(19), fill=(233, 213, 255))
        vidro(d, [500, 110, 836, 470], 24)
        linhas = [".cartao {", f"  padding: {padding}px;", f"  border-radius: {raio}px;",
                  "  background: #2a1454;", "  color: #f5efff;", "}"]
        for j, linha in enumerate(linhas):
            d.text((528, 146 + j * 34), linha, font=f(20, mono=True), fill=(245, 208, 254))
        quadros.append(img)
    quadros += [quadros[-1]] * 4
    quadros[0].save(ASSETS / "demo.gif", save_all=True, append_images=quadros[1:],
                    duration=140, loop=0)

if __name__ == "__main__":
    ASSETS.mkdir(exist_ok=True)
    print_png(); demo_gif()
    print("assets gerados: print.png, demo.gif")
