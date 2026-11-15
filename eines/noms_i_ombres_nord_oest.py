"""Update SolParc embedded park data: add shade profiles for new parks and name unnamed parks
after the square they are in, or else the nearest street."""
import json, math, re, sys
from collections import Counter, defaultdict
from matplotlib.path import Path
HTML = '/home/claude/solparc.html'
html = open(HTML).read()
m = re.search(r'<script id="osmData" type="application/json">(.*?)</script>', html, re.S)
osm = json.loads(m.group(1).replace('<\\/', '</'))
nw = {p['id']: p for p in json.load(open('parks_nw.json'))['parks']}
prof_added = 0
for p in osm['parks']:
    q = nw.get(p['id'])
    if q and not p.get('s'):
        p['s'] = q['s']; p['a'] = q['a'] or p.get('a', 0); prof_added += 1

LAT0, LON0 = 39.47, -0.37; KX = math.cos(math.radians(LAT0)) * 111320; KY = 110574
def XY(lat, lon): return ((lon - LON0) * KX, (LAT0 - lat) * KY)
def dec(s):
    i = 0; la = lo = 0; out = []
    while i < len(s):
        for k in (0, 1):
            sh = r = 0
            while True:
                b = ord(s[i]) - 63; i += 1; r |= (b & 0x1f) << sh; sh += 5
                if b < 0x20: break
            v = ~(r >> 1) if r & 1 else r >> 1
            if k == 0: la += v
            else: lo += v
        out.append(XY(la / 1e5, lo / 1e5))
    return out
SQ_RE = re.compile(r'^(Plaça|Placeta|Plaza|Plazoleta|Plazuela)\b', re.I)
def area(pts): return abs(sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts))))/2

# 1) square polygons: place=square (any name), pedestrian areas named like a square, closed street rings named like a square
polys = []
for name, kind, rings in json.load(open('squares.json')):
    if kind != 'square' and not SQ_RE.match(name): continue
    for r in rings:
        pts = [XY(a, b) for a, b in r]
        if len(pts) >= 4: polys.append((name, Path(pts), area(pts), pts))
car = json.load(open('/home/claude/carrers.json'))['streets']
names = car['names']
ways = []
for c, n, s in car['ways']:
    pts = dec(s); ways.append((c, n, pts))
    if n >= 0 and SQ_RE.match(names[n]) and len(pts) >= 4 and math.hypot(pts[0][0]-pts[-1][0], pts[0][1]-pts[-1][1]) < 3:
        polys.append((names[n], Path(pts), area(pts), pts))
# segment grid for nearest-street queries
CELL = 50; grid = defaultdict(list)
for c, n, pts in ways:
    if n < 0: continue
    for a, b in zip(pts, pts[1:]):
        for gx in range(int(min(a[0], b[0])//CELL), int(max(a[0], b[0])//CELL)+1):
            for gy in range(int(min(a[1], b[1])//CELL), int(max(a[1], b[1])//CELL)+1):
                grid[(gx, gy)].append((a, b, n))
def seg_d(x, y, a, b):
    dx, dy = b[0]-a[0], b[1]-a[1]; L = dx*dx+dy*dy
    t = max(0, min(1, ((x-a[0])*dx+(y-a[1])*dy)/L)) if L else 0
    return math.hypot(a[0]+t*dx-x, a[1]+t*dy-y), math.atan2(a[1]+t*dy-y, a[0]+t*dx-x)
def near(x, y, R):
    """yield (dist, angle, name_idx) for named segments within R metres"""
    r = int(R//CELL)+1; gx, gy = int(x//CELL), int(y//CELL); seen = set()
    for i in range(gx-r, gx+r+1):
        for j in range(gy-r, gy+r+1):
            for a, b, n in grid.get((i, j), ()):
                k = (a, b)
                if k in seen: continue
                seen.add(k)
                d, ang = seg_d(x, y, a, b)
                if d <= R: yield d, ang, n
def name_for(lat, lon):
    x, y = XY(lat, lon)
    # a) inside (or right at the edge of) a square polygon -> smallest one
    hits = [(ar, nm) for nm, path, ar, pts in polys if path.contains_point((x, y)) or (ar < 60000 and path.contains_point((x, y), radius=24) )]
    hits = [h for h in hits if h[0] < 250000]
    if hits: return min(hits)[1], 'plaça'
    # b) surrounded by street segments that carry a square's name (square mapped by its perimeter streets)
    by = defaultdict(list)
    for d, ang, n in near(x, y, 160):
        if SQ_RE.match(names[n]): by[n].append((d, ang))
    best = None
    for n, lst in by.items():
        quad = {int(((ang + math.pi) / (math.pi/2))) % 4 for d, ang in lst}
        dmin = min(d for d, a in lst)
        if len(quad) >= 3 or dmin <= 30:
            if best is None or dmin < best[0]: best = (dmin, n)
    if best: return names[best[1]], 'plaça'
    # c) nearest street
    for R in (150, 600):
        cand = sorted(near(x, y, R))
        if cand: return names[cand[0][2]], 'carrer'
    return None, None
stats = Counter()
for p in osm['parks']:
    if not p.get('u'): continue          # official OSM name: keep
    nm, kind = name_for(p['la'], p['lo'])
    if nm: p['n'] = nm[:80]; stats[kind] += 1
    else: stats['sense'] += 1
# zone fallbacks and duplicate numbering
Z = re.compile(r'^Zona de jocs (Nord|Sud|Sud-oest|Nord-oest) \d+')
for p in osm['parks']:
    if p.get('u'): p['n'] = re.sub(r' \(\d+\)$', '', p['n'])
cnt = Counter(p['n'] for p in osm['parks']); seen = Counter()
for p in sorted(osm['parks'], key=lambda r: -r.get('a', 0)):
    if cnt[p['n']] > 1:
        seen[p['n']] += 1
        if seen[p['n']] > 1: p['n'] = p['n'][:74] + ' (%d)' % seen[p['n']]
data = json.dumps(osm, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
html = html[:m.start(1)] + data + html[m.end(1):]
open(HTML, 'w').write(html)
print('profiles added', prof_added, '| names', dict(stats), '| official kept', sum(1 for p in osm['parks'] if not p.get('u')),
      '| without shade', sum(1 for p in osm['parks'] if not p.get('s')), '| zone names left', sum(1 for p in osm['parks'] if Z.match(p['n'])))
import random; random.seed(7)
print([p['n'] for p in random.sample(osm['parks'], 14)])
