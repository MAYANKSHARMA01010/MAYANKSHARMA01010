"""Render an animated terminal hologram from a portrait you have permission to use."""

import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageOps


def render(source: Path, destination: Path) -> None:
    size = (360, 360)
    portrait = ImageOps.fit(Image.open(source).convert("RGB"), size)
    portrait = ImageEnhance.Color(portrait).enhance(0.88)
    grid = Image.new("RGBA", size)
    draw = ImageDraw.Draw(grid)
    for y in range(0, size[1], 5):
        draw.line((0, y, size[0], y), fill=(19, 15, 12, 56))
    base = Image.alpha_composite(portrait.convert("RGBA"), grid)
    frames = []
    for index in range(32):
        overlay = Image.new("RGBA", size)
        draw = ImageDraw.Draw(overlay)
        phase = (1 - math.cos(2 * math.pi * index / 32)) / 2
        y = round(15 + phase * 330)
        for dy in range(-12, 13):
            draw.line((13, y + dy, 346, y + dy), fill=(246, 202, 148, max(0, 44 - abs(dy) * 3)))
        for x, dx in ((13, 1), (346, -1)):
            for corner, direction in ((13, 1), (346, -1)):
                draw.line([(x, corner + direction * 18), (x, corner), (x + dx * 18, corner)], fill=(226, 174, 115, 150), width=2)
        frames.append(Image.alpha_composite(base, overlay).convert("RGB").quantize(colors=128))
    frames[0].save(destination, save_all=True, append_images=frames[1:], duration=120, loop=2, optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("portrait", type=Path)
    parser.add_argument("--output", type=Path, default=Path("assets/hologram.gif"))
    options = parser.parse_args()
    render(options.portrait, options.output)
