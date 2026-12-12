#!/usr/bin/env python3
"""Build index.html from src/shell.html, src/app.js and the card data.

Run from anywhere:  python3 lenormand-reader/tools/build.py
Edit meanings.md, data/lenormand-nuance.json or anything in src/, run this, and index.html is rebuilt.
"""
import json, re, subprocess, sys, tempfile, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
tmp = pathlib.Path(tempfile.mkdtemp()) / 'cards.json'
res = subprocess.run([sys.executable, str(root / 'tools' / 'parse_meanings.py'), str(root / 'meanings.md'), str(tmp)],
                     capture_output=True, text=True)
print(res.stdout)
if res.returncode != 0:
    sys.exit(res.stderr)
d = json.load(open(tmp, encoding='utf8'))

# Nuance layer: core archetype, noun and modifier phrases, and one lens line per kind of question.
nuance_src = json.load(open(root / 'data' / 'lenormand-nuance.json', encoding='utf8'))
LENS_KEYS = [('general', 'g'), ('love_and_feelings', 'l'), ('thoughts_and_psychology', 't'), ('career_and_money', 'c'), ('social_and_group', 's')]
SAME_CARD = {'Stars': 'Star', 'Lily': 'Lilies'}
by_id = {c['n']: c for c in d['cards']}
NU = {}
for c in nuance_src:
    n = c['id']
    assert n in by_id, 'nuance card %s has no matching card in meanings.md' % n
    nm = SAME_CARD.get(c['name'], c['name'])
    assert nm == by_id[n]['name'], 'nuance card %s is named %s but meanings.md says %s' % (n, c['name'], by_id[n]['name'])
    assert set(c['lenses']) == {k for k, _ in LENS_KEYS}, 'nuance card %s lenses' % n
    NU[n] = dict(a=c['core_archetype'], n=c['grammar_role']['as_noun'], m=c['grammar_role']['as_modifier'],
                 L={short: c['lenses'][k] for k, short in LENS_KEYS})
assert sorted(NU) == list(range(1, 37)), 'nuance file must cover cards 1 to 36'

# The meanings file lists three pairs under both cards with slightly different wording. Merge them.
OVERRIDE = {'4-17': 'A move or renovation, or moving homes.',
            '8-24': 'Love ends, or heartbreak.',
            '10-25': 'A broken contract or engagement.'}
pairs = {}
for k, v in d['pairs'].items():
    t = OVERRIDE.get(k, v['text']).strip()
    t = t[0].upper() + t[1:]
    if not t.endswith('.'):
        t += '.'
    pairs[k] = dict(t=t, a=v['a'], b=v['b'])

SPEED = {1:1,2:1,3:3,4:3,5:4,6:2,7:3,8:3,9:2,10:1,11:2,12:1,13:2,14:2,15:4,16:2,17:2,18:2,19:4,20:2,21:4,22:2,23:3,24:2,25:3,26:3,27:1,28:2,29:2,30:3,31:2,32:2,33:1,34:2,35:3,36:4}
STRONG = {"2": [9, 16, 24, 31, 33], "-2": [7, 8, 21, 23]}

dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
block = """/*GEN-START*/
/* ---------- card knowledge base ----------
   Generated from meanings.md by tools/build.py. Edit meanings.md and rerun the build, not this block. */
const DATA=""" + dump(d['cards']) + """;
const PAIRS=""" + dump(pairs) + """;
/* App-only extras that are not part of meanings.md: timing estimate (1 days to 4 long), strong or weak weighting,
    */
const SPEED=""" + dump(SPEED) + """;
const STRONG=""" + dump(STRONG) + """;
const NUANCE=""" + dump(NU) + """;
const CARDS={};
DATA.forEach(d=>{const v=d.natureWord==='Positive'?1:d.natureWord==='Negative'?-1:0;
 CARDS[d.n]={n:d.n,name:d.name,fr:d.fr,inset:d.inset,kw:d.kw,nature:d.nature,natureWord:d.natureWord,person:d.person,incombo:d.incombo,frNote:d.frNote||'',
  v:STRONG[2].includes(d.n)?2:STRONG[-2].includes(d.n)?-2:v,t:SPEED[d.n],arch:NUANCE[d.n].a,asNoun:NUANCE[d.n].n,asMod:NUANCE[d.n].m,
  lens:{general:NUANCE[d.n].L.g,love:NUANCE[d.n].L.l,thoughts:NUANCE[d.n].L.t,career:NUANCE[d.n].L.c,social:NUANCE[d.n].L.s},
  c:{love:d.love,money:d.money,work:d.work,personal:d.personal,health:d.health,general:d.core}}});
/*GEN-END*/
"""

shell = (root / 'src' / 'shell.html').read_text(encoding='utf8')
app = (root / 'src' / 'app.js').read_text(encoding='utf8')
assert '/*GEN*/' in app and '/*APP*/' in shell
html = shell.replace('/*APP*/', app.replace('/*GEN*/', block.strip()))
(root / 'index.html').write_text(html, encoding='utf8')
print('index.html built:', len(d['cards']), 'cards,', len(pairs), 'written combinations,', len(html), 'bytes')
