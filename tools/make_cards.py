#!/usr/bin/env python3
"""Write placeholder card art to lenormand-reader/cards/.

One SVG per card, named by card number (1.svg to 36.svg), plus back.svg for the card back.
Existing files are left alone so your own art is never overwritten. Pass --force to redo them all.

To use your own art: export each card as an SVG, name it by its number (Rider is 1.svg, Cross is 36.svg)
and drop it into the cards folder, replacing the placeholder. The app picks it up with no code changes.
"""
import json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'cards'
out.mkdir(exist_ok=True)
force = '--force' in sys.argv

html = (root / 'index.html').read_text(encoding='utf8')
cards = json.loads(re.search(r'const DATA=(\[.*?\]);\n', html).group(1))

SUIT = {'Hearts': ('♥', '#B8476A'), 'Diamonds': ('♦', '#B8476A'), 'Clubs': ('♣', '#2E3170'), 'Spades': ('♠', '#2E3170')}
RANK = {'Jack': 'J', 'Queen': 'Q', 'King': 'K', 'Ace': 'A'}
GOLD, INK, PAPER1, PAPER2 = '#C9A45A', '#2E3170', '#FFF9EC', '#F2E4C4'

def x(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

SWIRL = 'M0 0c14 0 22 8 22 18s-8 14-14 10-2-12 6-10'  # one corner curl, drawn from the corner inward

def corners(color, w=250, h=350, inset=20):
    tf = [f'translate({inset} {inset})', f'translate({w-inset} {inset}) scale(-1 1)',
          f'translate({inset} {h-inset}) scale(1 -1)', f'translate({w-inset} {h-inset}) scale(-1 -1)']
    return ''.join(f'<path transform="{t}" d="{SWIRL}" fill="none" stroke="{color}" stroke-width="2" stroke-linecap="round"/>' for t in tf)

def sparkle(cx, cy, r, fill):
    k = r * 0.22
    return (f'<path d="M{cx} {cy-r}C{cx+k} {cy-k} {cx+k} {cy-k} {cx+r} {cy}C{cx+k} {cy+k} {cx+k} {cy+k} {cx} {cy+r}'
            f'C{cx-k} {cy+k} {cx-k} {cy+k} {cx-r} {cy}C{cx-k} {cy-k} {cx-k} {cy-k} {cx} {cy-r}Z" fill="{fill}"/>')

def face(c):
    m = re.match(r'^(\w+) of (\w+)$', c['inset'])
    rank, (glyph, scol) = (RANK.get(m.group(1), m.group(1)), SUIT.get(m.group(2), ('', INK))) if m else ('', ('', INK))
    name = c['name']
    fs = 30 if len(name) <= 8 else 25 if len(name) <= 11 else 21
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350">
<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{PAPER1}"/><stop offset="1" stop-color="{PAPER2}"/></linearGradient>
<radialGradient id="g" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="#E9E3FA"/><stop offset="1" stop-color="#E9E3FA" stop-opacity="0"/></radialGradient></defs>
<rect x="2" y="2" width="246" height="346" rx="18" fill="url(#p)" stroke="{GOLD}" stroke-width="3"/>
<rect x="12" y="12" width="226" height="326" rx="12" fill="none" stroke="{INK}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>
{corners(GOLD)}
<text x="30" y="62" font-family="Georgia,serif" font-size="22" font-weight="700" fill="{scol}">{x(rank)}</text>
<text x="30" y="84" font-family="Georgia,serif" font-size="22" fill="{scol}">{glyph}</text>
<circle cx="125" cy="160" r="70" fill="url(#g)"/>
<circle cx="125" cy="160" r="54" fill="none" stroke="{GOLD}" stroke-width="2"/>
<circle cx="125" cy="160" r="46" fill="none" stroke="{INK}" stroke-opacity=".25" stroke-width="1"/>
<text x="125" y="176" text-anchor="middle" font-family="Georgia,serif" font-size="46" font-style="italic" fill="{INK}">{c["n"]}</text>
{sparkle(64, 112, 9, GOLD)}{sparkle(190, 214, 7, GOLD)}{sparkle(196, 104, 5, INK)}
<path d="M28 262h194l-12 18 12 18H28l12-18z" fill="{INK}"/>
<text x="125" y="288" text-anchor="middle" font-family="Georgia,serif" font-size="{fs}" font-style="italic" fill="{PAPER1}">{x(name)}</text>
<text x="125" y="322" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="{INK}" fill-opacity=".7">{x(c["fr"])}</text>
</svg>
'''

def back():
    stars = ''.join(sparkle(cx, cy, r, GOLD if i % 2 else '#C9CCF2')
                    for i, (cx, cy, r) in enumerate([(60, 70, 6), (190, 80, 5), (70, 270, 5), (184, 280, 7), (125, 48, 4), (125, 304, 4), (40, 175, 4), (210, 175, 4)]))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350">
<defs><radialGradient id="b" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#4A4FA8"/><stop offset="1" stop-color="#23265A"/></radialGradient></defs>
<rect x="2" y="2" width="246" height="346" rx="18" fill="url(#b)" stroke="{GOLD}" stroke-width="3"/>
<rect x="12" y="12" width="226" height="326" rx="12" fill="none" stroke="{GOLD}" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>
{corners(GOLD)}
<circle cx="125" cy="175" r="58" fill="none" stroke="{GOLD}" stroke-width="2"/>
<circle cx="125" cy="175" r="48" fill="none" stroke="#C9CCF2" stroke-opacity=".5" stroke-width="1"/>
<path d="M140 140a38 38 0 1 0 0 70a30 30 0 1 1 0-70z" fill="{GOLD}"/>
{stars}
</svg>
'''

made = 0
for c in cards:
    p = out / f'{c["n"]}.svg'
    if force or not p.exists():
        p.write_text(face(c), encoding='utf8'); made += 1
p = out / 'back.svg'
if force or not p.exists():
    p.write_text(back(), encoding='utf8'); made += 1
print('placeholder cards written:', made, '(existing files kept)' if not force else '')
