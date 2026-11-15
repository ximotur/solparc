"""Aplica els perfils d'ombra calculats amb LiDAR (resultat del navegador) a src/parks.json."""
import json, sys, shutil, numpy as np
res_file = sys.argv[1]; write = len(sys.argv) > 2 and sys.argv[2] == 'write'
d = json.load(open(res_file)); R = json.loads(json.loads(d[0]['text'].split('\n\n(captured')[0]))
print('meta', R['meta'])
new = {p['id']: p for p in R['parks']}
src = '/home/claude/src/parks.json'; P = json.load(open(src))
VAL = {c: i / 10 for i, c in enumerate('0123456789X')}
def summer(s):  # mitjana maig-setembre, hores centrals
    v = [VAL[c] for m in (4, 5, 6, 7, 8) for c in s[m * 35 + 12: m * 35 + 28] if c != '-']
    return sum(v) / len(v) if v else 0
def allmean(s):
    v = [VAL[c] for c in s if c != '-']; return sum(v) / len(v)
miss, bad, upd, diffs = [], [], 0, []
for p in P['parks']:
    n = new.get(p['id'])
    if not n: miss.append(p['id']); continue
    if n.get('err') or not n.get('s') or len(n['s']) != 420: bad.append((p['id'], n.get('err'))); continue
    old = p['s']
    if [c == '-' for c in old] != [c == '-' for c in n['s']]: bad.append((p['id'], 'night-mismatch')); continue
    diffs.append((p['id'], p['n'], summer(old), summer(n['s']), allmean(old), allmean(n['s']), n['d'], n['n']))
    if write: p['s'] = n['s']
    upd += 1
print('parks', len(P['parks']), 'updated', upd, 'missing in new', len(miss), miss[:8], 'bad', bad[:8])
a = np.array([(x[2], x[3], x[4], x[5]) for x in diffs])
print('summer midday shade  old mean %.3f  new mean %.3f  corr %.2f' % (a[:, 0].mean(), a[:, 1].mean(), np.corrcoef(a[:, 0], a[:, 1])[0, 1]))
print('all-slots shade      old mean %.3f  new mean %.3f  corr %.2f' % (a[:, 2].mean(), a[:, 3].mean(), np.corrcoef(a[:, 2], a[:, 3])[0, 1]))
cat = lambda s: 'molta' if s >= .45 else 'parcial' if s >= .18 else 'poca'
import collections
print('categories old', collections.Counter(cat(x) for x in a[:, 0]), 'new', collections.Counter(cat(x) for x in a[:, 1]))
print('transitions', collections.Counter((cat(x[2]), cat(x[3])) for x in diffs))
dd = sorted(diffs, key=lambda x: x[3] - x[2])
print('--- biggest drops'); [print('%-22s %-40s %.2f -> %.2f  d=%s n=%d' % (x[0], x[1][:40], x[2], x[3], x[6], x[7])) for x in dd[:8]]
print('--- biggest rises'); [print('%-22s %-40s %.2f -> %.2f  d=%s n=%d' % (x[0], x[1][:40], x[2], x[3], x[6], x[7])) for x in dd[-8:]]
tb = [x[6] for x in diffs]
print('OSM buildings stamped %d of %d; trees stamped %d of %d' % (sum(t[1] for t in tb), sum(t[0] for t in tb), sum(t[3] for t in tb), sum(t[2] for t in tb)))
if write:
    shutil.copy(src, '/home/claude/work/lidar/parks.before-lidar.json')
    json.dump(P, open(src, 'w'), ensure_ascii=False, separators=(',', ':')); print('WRITTEN')
