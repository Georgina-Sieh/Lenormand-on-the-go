#!/usr/bin/env python3
"""Parse meanings.md into card data and run structural checks.
Usage: parse_meanings.py meanings.md out.json
"""
import re, json, sys
path, out = sys.argv[1], sys.argv[2]
lines = open(path, encoding='utf8').read().split('\n')

table = {}
for l in lines:
    if l.startswith('|'):
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if c[0].isdigit():
            table[int(c[0])] = dict(name=c[1], fr=c[2], inset=c[3], kw=c[4], nature=c[5])

cards, cur = {}, None
for l in lines:
    m = re.match(r'^## (\d+)\. (.+?) \((.+)\)\s*$', l)
    if m:
        cur = int(m.group(1))
        cards[cur] = dict(n=cur, name=m.group(2), fr=m.group(3), fields=[], combos=[])
        continue
    if l.startswith('## '):
        cur = None
        continue
    if cur is None:
        continue
    m = re.match(r'^- ([A-Za-z ]+): (.*)$', l)
    if m:
        cards[cur]['fields'].append((m.group(1), m.group(2)))
        continue
    m = re.match(r'^  - (.+?) \+ (.+?): (.*)$', l)
    if m:
        cards[cur]['combos'].append((m.group(1), m.group(2), m.group(3)))

problems, notes = [], []
ORDER = ['Inset','Keywords','Core meaning','Love','Money','Work','Personal','Health','Nature','As a person','In combination']
if sorted(cards) != list(range(1, 37)): problems.append('card sections are not exactly 1..36: %s' % sorted(cards))
if sorted(table) != list(range(1, 37)): problems.append('quick reference table is not exactly 1..36')

names = {c['name']: n for n, c in cards.items()}
data = []
for n in range(1, 37):
    c = cards.get(n)
    if not c: continue
    labels = [f for f, _ in c['fields']]
    core = [f for f in labels if f != 'French note']
    if core != ORDER: problems.append('card %d %s: labels out of order or missing: %s' % (n, c['name'], labels))
    f = dict(c['fields'])
    t = table.get(n, {})
    if t.get('name') != c['name']: problems.append('card %d: table name %r vs section %r' % (n, t.get('name'), c['name']))
    if t.get('fr') != c['fr']: problems.append('card %d: table French %r vs section %r' % (n, t.get('fr'), c['fr']))
    if t.get('inset') != f.get('Inset'): problems.append('card %d: table inset %r vs section %r' % (n, t.get('inset'), f.get('Inset')))
    if not f.get('Nature', '').startswith(t.get('nature', '?')): problems.append('card %d: table nature %r vs section %r' % (n, t.get('nature'), f.get('Nature')))
    # quick-reference keywords should appear in the section keywords (looser match on the first word)
    secw = f.get('Keywords', '').lower()
    for k in [x.strip().lower() for x in t.get('kw', '').split(',')]:
        base = re.sub(r'\s*\(.*\)', '', k)
        if base and base not in secw and base.split()[0] not in secw:
            notes.append('card %d %s: table keyword "%s" is not in the section keyword line' % (n, c['name'], k))
    for lab in ('Love','Money','Work','Personal','Health'):
        if not f.get(lab, '').strip(): problems.append('card %d missing %s text' % (n, lab))
    data.append(dict(n=n, name=c['name'], fr=c['fr'], inset=f.get('Inset'), kw=f.get('Keywords'), core=f.get('Core meaning'),
        love=f.get('Love'), money=f.get('Money'), work=f.get('Work'), personal=f.get('Personal'), health=f.get('Health'),
        nature=f.get('Nature'), person=f.get('As a person'), incombo=f.get('In combination'), frNote=f.get('French note'),
        natureWord=t.get('nature')))

# Insets form a clean 36 card deck
ranks = ['6','7','8','9','10','Jack','Queen','King','Ace']; suits = ['Hearts','Diamonds','Clubs','Spades']
want = {'%s of %s' % (r, s) for r in ranks for s in suits}
have = [d['inset'] for d in data]
if len(set(have)) != 36: problems.append('insets repeat: %s' % sorted({x for x in have if have.count(x) > 1}))
if set(have) != want: problems.append('insets differ from the 36 card piquet set. Missing: %s Extra: %s' % (sorted(want - set(have)), sorted(set(have) - want)))

# Combinations
pairs = {}
for n, c in cards.items():
    for a, b, text in c['combos']:
        for nm in (a, b):
            if nm not in names: problems.append('card %d combo references unknown card %r' % (n, nm))
        if a not in names or b not in names: continue
        ids = (names[a], names[b])
        if n not in ids: problems.append('card %d lists a combo that does not include itself: %s + %s' % (n, a, b))
        key = '-'.join(map(str, sorted(ids)))
        if key in pairs and pairs[key]['text'].rstrip('.').lower() != text.rstrip('.').lower():
            problems.append('combo %s listed twice with different text: %r vs %r' % (key, pairs[key]['text'], text))
        pairs.setdefault(key, dict(a=a, b=b, text=text))
for n, c in cards.items():
    if len(c['combos']) != 2: notes.append('card %d %s has %d combo examples' % (n, c['name'], len(c['combos'])))

json.dump(dict(cards=data, pairs=pairs), open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('cards parsed:', len(data), '| unique pair combos:', len(pairs))
print('French notes on cards:', [d['n'] for d in data if d['frNote']])
print('Nature counts:', {w: sum(1 for d in data if d['natureWord'] == w) for w in ('Positive','Neutral','Negative')})
print('PROBLEMS (%d):' % len(problems)); [print(' -', p) for p in problems]
print('NOTES (%d):' % len(notes)); [print(' -', p) for p in notes]
