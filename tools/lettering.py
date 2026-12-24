"""Print a title as inline SVG word shapes, so the font file never has to be published.

Usage:  python3 tools/lettering.py path/to/font.ttf "Title text"
Needs:  pip install fonttools

Join words that must stay on one line with "~", as in "Mrs.~Miller's".

Paste the output inside the title's <span class="lettering"> in index.html, and
update the plain text in the "visually-hidden" span next to it.
"""
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
glyphs, cmap, widths = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
TOP, BOTTOM, PAD = 950, -300, 20  # shared by every word so the baselines line up


def word_svg(word):
    x, paths = PAD, []
    for char in word:
        if char == "~":
            x += 280
            continue
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs, ntos=lambda n: str(round(n)))
        glyphs[name].draw(pen)
        paths.append(f'<path transform="translate({x})" d="{pen.getCommands()}"/>')
        x += widths[name][0]
    return (f'<svg viewBox="0 {-TOP} {x + PAD} {TOP - BOTTOM}">'
            f'<g transform="scale(1 -1)">{"".join(paths)}</g></svg>')


print("\n".join(word_svg(word) for word in sys.argv[2].split()))
