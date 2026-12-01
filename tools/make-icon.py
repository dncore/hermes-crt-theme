#!/usr/bin/env python3
"""Generate the Hermes CRT theme icon (PNG) at several sizes.

Draws a phosphor-green CRT screen with scanlines and a ``>_`` prompt, then
downsamples a 4x supersampled canvas so the small sizes stay crisp.

    python3 tools/make-icon.py

Outputs icon-32.png, icon-64.png and icon-128.png next to the userscript.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

BASE = 512  # supersampled canvas
SCALE = 4
OUT = Path(__file__).resolve().parent.parent


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(round(lerp(a, b, t)) for a, b in zip(c1, c2))


def rounded_mask(size: int, radius: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def radial(size: int, inner: tuple[int, int, int], outer: tuple[int, int, int], power: float = 1.6):
    """Radial gradient as an RGB image, brighter in the middle."""
    grad = Image.radial_gradient("L").resize((size, size), Image.BICUBIC)  # 0 centre -> 255 edge
    px = grad.load()
    out = Image.new("RGB", (size, size))
    op = out.load()
    for y in range(size):
        for x in range(size):
            t = (px[x, y] / 255.0) ** power
            op[x, y] = mix(inner, outer, t)
    return out


def build() -> Image.Image:
    img = Image.new("RGBA", (BASE, BASE), (0, 0, 0, 0))

    # ── bezel ─────────────────────────────────────────────────────────
    bezel = Image.new("RGBA", (BASE, BASE), (0, 0, 0, 0))
    d = ImageDraw.Draw(bezel)
    d.rounded_rectangle((4, 4, BASE - 5, BASE - 5), radius=108, fill=(24, 34, 26, 255))
    d.rounded_rectangle((4, 4, BASE - 5, BASE - 5), radius=108, outline=(66, 96, 74, 255), width=7)
    d.rounded_rectangle((16, 16, BASE - 17, BASE - 17), radius=96, outline=(6, 12, 8, 255), width=10)
    img.alpha_composite(bezel)

    # ── screen ────────────────────────────────────────────────────────
    inset = 54
    sw = BASE - inset * 2
    screen = radial(sw, (20, 150, 66), (2, 13, 6), power=1.30).convert("RGBA")
    screen.putalpha(255)

    # vignette: darken towards the screen edge
    vig = Image.radial_gradient("L").resize((sw, sw), Image.BICUBIC)
    vig = vig.point(lambda v: int(max(0, (v - 96)) * 0.85))
    shade = Image.new("RGBA", (sw, sw), (0, 0, 0, 0))
    shade.putalpha(vig)
    screen.alpha_composite(shade)

    # scanlines
    lines = Image.new("RGBA", (sw, sw), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lines)
    for y in range(0, sw, 8):
        ld.rectangle((0, y, sw, y + 3), fill=(0, 0, 0, 96))
    screen.alpha_composite(lines)

    # glass reflection: soft highlight in the upper-left corner
    sheen = Image.new("RGBA", (sw, sw), (0, 0, 0, 0))
    ImageDraw.Draw(sheen).ellipse(
        (sw * -0.05, sw * -0.16, sw * 0.72, sw * 0.34), fill=(255, 255, 255, 30)
    )
    screen.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(sw * 0.075)))

    # ── prompt ">_" ───────────────────────────────────────────────────
    prompt = Image.new("RGBA", (sw, sw), (0, 0, 0, 0))
    pd = ImageDraw.Draw(prompt)
    ink = (219, 255, 231, 255)
    w = round(sw * 0.082)
    pd.line(
        [(sw * 0.240, sw * 0.325), (sw * 0.410, sw * 0.50), (sw * 0.240, sw * 0.675)],
        fill=ink,
        width=w,
        joint="curve",
    )
    pd.rounded_rectangle(
        (sw * 0.520, sw * 0.558, sw * 0.762, sw * 0.644),
        radius=round(w * 0.40),
        fill=ink,
    )
    # phosphor bloom behind the prompt
    prompt_glow = prompt.filter(ImageFilter.GaussianBlur(sw * 0.024))
    screen.alpha_composite(prompt_glow)
    screen.alpha_composite(prompt_glow)
    screen.alpha_composite(prompt)

    # glass edge
    edge = Image.new("RGBA", (sw, sw), (0, 0, 0, 0))
    ImageDraw.Draw(edge).rounded_rectangle(
        (3, 3, sw - 4, sw - 4), radius=56, outline=(150, 255, 186, 96), width=3
    )
    screen.alpha_composite(edge)

    mask = rounded_mask(sw, 58)
    img.paste(screen, (inset, inset), mask)
    return img


def main() -> None:
    icon = build()
    for size in (128, 64, 32):
        icon.resize((size, size), Image.LANCZOS).save(OUT / f"icon-{size}.png", optimize=True)
        print(f"wrote icon-{size}.png")


if __name__ == "__main__":
    main()
