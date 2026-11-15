"""Name unnamed SolParc playgrounds after an adjacent market or public/relevant building
("Parc del Mercat del Cabanyal"); otherwise keep the square/street name already assigned."""
import json, math, re, sys, unicodedata
from collections import Counter
from matplotlib.path import Path
HTML = '/home/claude/solparc.html'
html = open(HTML).read()
m = re.search(r'<script id="osmData" type="application/json">(.*?)</script>', html, re.S)
osm = json.loads(m.group(1).replace('<\\/', '</'))
LAT0, LON0 = 39.47, -0.37; KX = math.cos(math.radians(LAT0)) * 111320; KY = 110574
def XY(lat, lon): return ((lon - LON0) * KX, (LAT0 - lat) * KY)

SHORT = [(r"^Col·legi d'Educació Infantil i Primària\s+", 'CEIP '), (r"^Colegio de Educación Infantil y Primaria\s+", 'CEIP '),
         (r"^Col·legi Públic\s+", 'CEIP '), (r"^Colegio Público\s+", 'CEIP '),
         (r"^Institut d'Educació Secundària\s+", 'IES '), (r"^Instituto de Educación Secundaria\s+", 'IES '),
         (r"^Institut d'Ensenyament Secundari\s+", 'IES '),
         (r"^Centre Privat d'Educació Infantil(, Primària)?( i Secundària)?\s+", 'Col·legi '),
         (r"^Centre Privat d'Educació (Primària|Secundària)( i \w+)?\s+", 'Col·legi '),
         (r"^Centre d'Activitats per a Persones Majors\s+", 'Centre de Majors '),
         (r"\s+Municipal\b", '')]
MASC = set('real mercat mercado mercadet col·legi colegio centre centro poliesportiu polideportivo institut instituto museu museo ajuntament casal convent teatre teatro auditori palau palacio edifici espai complex complejo pavelló pabellón ceip ies cee cipfp conservatori conservatorio hospital consultori consultorio ambulatori estadi estadio alberg arxiu monestir santuari temple jardí club'.split())
FEM = set('escola escuela biblioteca església iglesia parròquia parroquia llar casa junta universitat universidad facultat facultad residència residencia ciutat ciudad piscina sala nau capella ermita basílica catedral estació estación guarderia guardería escoleta acadèmia academia clínica clinica fundació fundación associació asociación seu torre llotja alqueria alquería mesquita mezquita'.split())
def strip_acc(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
def parc_de(name):
    n = name.strip()
    for a, b in SHORT: n = re.sub(a, b, n)
    if re.match(r'^(Parc|Jardí|Jardín)\b', n): return n          # already a park name: no "Parc de Parc ..."
    art = re.match(r"^(El|La|Els|Les|L')\s*(.+)$", n)
    if art:
        a, rest = art.group(1), art.group(2)
        return {'El': 'Parc del ', 'La': 'Parc de la ', 'Els': 'Parc dels ', 'Les': 'Parc de les ', "L'": "Parc de l'"}[a] + rest
    w = n.split()[0].lower().rstrip(',')
    wa = strip_acc(w)
    vowel = bool(re.match(r'^h?[aeiouàèéíòóú]', w)) or w in ('ies',)
    if w in FEM:
        if vowel and not re.match(r'^h?[iu]', wa): return "Parc de l'" + n     # l'escola, l'església (but la universitat)
        return 'Parc de la ' + n
    if w in MASC:
        return ("Parc de l'" if vowel else 'Parc del ') + n
    return ("Parc d'" if vowel else 'Parc de ') + n

PRI = {'marketplace': 0, 'school': 1, 'kindergarten': 1, 'college': 1, 'university': 1, 'library': 1, 'townhall': 1,
       'community_centre': 1, 'social_centre': 1, 'arts_centre': 1, 'theatre': 1, 'museum': 1, 'civic': 1, 'public': 1,
       'government': 1, 'train_station': 1, 'place_of_worship': 2, 'church': 2, 'hospital': 2, 'clinic': 2,
       'sports_centre': 2, 'stadium': 2, 'sports_hall': 2}
EXCL = re.compile(r'\b(Mercadona|Consum|Carrefour|Lidl|Aldi|Dia|McDonald|Burger|Repsol|Cepsa)\b|Elemental$|^(Pista|Frontó|Frontón|Instal·lació|Instalación)\b', re.I)
SQ_NAME = re.compile(r'^(Plaça|Placeta|Plaza|Plazoleta|Plazuela)\b')
lms = []
for e in json.load(open('poi.json')):
    nm, kind, geom = e
    if EXCL.search(nm) or len(nm) > 70: continue
    pri = PRI.get(kind, 2)
    if re.match(r'^(Mercat|Mercado)\b', nm): pri = 0
    if geom and len(geom) >= 3:
        pts = [XY(a, b) for a, b in geom]
        lms.append({'n': nm, 'p': pri, 'pts': pts, 'path': Path(pts),
                    'bb': (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))})
    elif geom:
        x, y = XY(*geom[0]); lms.append({'n': nm, 'p': pri, 'pt': (x, y), 'bb': (x, y, x, y)})
def edge_dist(lm, x, y):
    if 'pt' in lm: return math.hypot(lm['pt'][0]-x, lm['pt'][1]-y) - 15      # a point stands for a building ~15 m across
    if lm['path'].contains_point((x, y)): return 0
    best = 1e9; pts = lm['pts']
    for a, b in zip(pts, pts[1:] + pts[:1]):
        dx, dy = b[0]-a[0], b[1]-a[1]; L = dx*dx+dy*dy
        t = max(0, min(1, ((x-a[0])*dx+(y-a[1])*dy)/L)) if L else 0
        best = min(best, math.hypot(a[0]+t*dx-x, a[1]+t*dy-y))
    return best
LIMIT = 35   # metres between the edge of the playground and the building
changed = Counter(); examples = []
for p in osm['parks']:
    if not p.get('u'): continue
    x, y = XY(p['la'], p['lo'])
    r = math.sqrt(p.get('a') or 150) / math.sqrt(math.pi)
    best = None
    for lm in lms:
        bb = lm['bb']
        if x < bb[0]-r-LIMIT-20 or x > bb[2]+r+LIMIT+20 or y < bb[1]-r-LIMIT-20 or y > bb[3]+r+LIMIT+20: continue
        d = edge_dist(lm, x, y) - r
        if d <= LIMIT:
            if lm['p'] == 2 and SQ_NAME.match(p['n']): continue   # a square beats churches, clinics and sports halls
            key = (lm['p'], max(d, 0))
            if best is None or key < best[0]: best = (key, lm)
    if best:
        old = re.sub(r' \(\d+\)$', '', p['n'])
        p['n'] = parc_de(best[1]['n'])[:80]; p['lm'] = 1
        changed[best[0][0]] += 1; examples.append((old, p['n']))
    else:
        p.pop('lm', None)
for p in osm['parks']:
    if p.get('u'): p['n'] = re.sub(r' \(\d+\)$', '', p['n'])
cnt = Counter(p['n'] for p in osm['parks']); seen = Counter()
for p in sorted(osm['parks'], key=lambda r: -r.get('a', 0)):
    if cnt[p['n']] > 1:
        seen[p['n']] += 1
        if seen[p['n']] > 1: p['n'] = p['n'][:74] + ' (%d)' % seen[p['n']]
data = json.dumps(osm, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
open(HTML, 'w').write(html[:m.start(1)] + data + html[m.end(1):])
print('renamed after landmarks:', sum(changed.values()), dict(changed), 'of', sum(1 for p in osm['parks'] if p.get('u')))
for o, n in examples[:25]: print(' ', o, '→', n)
cab = [p for p in osm['parks'] if 'Cabanyal' in p['n'] or 'Just Vilar' in p['n']]
print('Cabanyal/Just Vilar:', [(p['n'], p['la'], p['lo']) for p in cab])
