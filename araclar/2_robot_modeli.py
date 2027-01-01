"""STEP'ten çıkan üçgenleri sadeleştirir, robotu yapılan son haline getirir, araclar/ham/robot-ham.glb yazar.

  uv run --with numpy --with trimesh --with meshoptimizer --with shapely --with mapbox_earcut --with scipy --with networkx \
     python araclar/2_robot_modeli.py <rows.json ve mesh.pkl klasörü>

CAD ekseni: +x robotun önü (taret), +y yan, +z yukarı, mm.  Web ekseni: +z ön, +x yan, +y yukarı, metre.
"""
import json, pickle, sys, os, re, collections
from concurrent.futures import ProcessPoolExecutor
import numpy as np, trimesh, meshoptimizer as mo

D = sys.argv[1]; CIKTI = os.path.join(os.path.dirname(__file__), 'ham', 'robot-ham.glb')
R = json.load(open(D + '/rows.json')); M = pickle.load(open(D + '/mesh.pkl', 'rb'))
CERCEVE_KAYMA = 152.0   # 0803 (2).stp dosyasında çerçeve şasiden bu kadar yana kaymış
MERKEZ = np.array([1.25, -7.25, -117.7])

MAT = {  # taban rengi, metal, pürüz, saydamlık
 'aluminyum': ('#c4c8cd', .85, .38, 1), 'sasi': ('#a9aeb5', .85, .42, 1), 'celik': ('#8b9097', .9, .35, 1),
 'pc': ('#dfeaf2', 0, .08, .26), 'pcdelikli': ('#e6eef5', 0, .15, .42), 'siyah': ('#17171b', .15, .55, 1),
 'lastik': ('#232328', 0, .85, 1), 'turuncu': ('#e8622a', 0, .6, 1), 'kirmizi': ('#c9212b', 0, .5, 1),
 'rulo': ('#8d9096', 0, .7, 1), 'pirinc': ('#c79a4b', .8, .35, 1), 'mavi': ('#2b7fd0', 0, .45, 1),
 'yesil': ('#2f9e5b', 0, .7, 1), 'baski': ('#b98a5a', 0, .7, 1),
}
def renk(h): return [((int(h[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)]
PBR = {k: trimesh.visual.material.PBRMaterial(name=k, baseColorFactor=[int(255*x) for x in renk(c)] + [int(255*a)],
        metallicFactor=m, roughnessFactor=r, alphaMode='BLEND' if a < 1 else 'OPAQUE', doubleSided=a < 1)
       for k, (c, m, r, a) in MAT.items()}

def malzeme(r):
    s, p = r['src'], ' '.join(r['path']); b = r['bb']; e = sorted((b[3]-b[0], b[4]-b[1], b[5]-b[2]))
    if re.match(r'DIN|10-32|BHCS|M6x15', s): return 'celik'
    if 'am-3698_skin' in s: return 'rulo'
    if 'am-3698' in s or 'ip-3479' in s: return 'siyah'
    if '4in Tread' in s: return 'turuncu'
    if '3in Tread' in s: return 'turuncu'
    if 'am-3945' in s: return 'yesil'
    if 'Wheel Interg' in s: return 'siyah'
    if 'am-5038' in s: return 'kirmizi'
    if 'am-5131' in s: return 'mavi'
    if 'am-5796' in s: return 'pcdelikli'
    if re.match(r'P0803046|P0803010061', s): return 'pcdelikli'
    if re.match(r'P0803036|P0803041|P0803042|COMPOUND021|P0803037|SOLID007|SOLID008|P08030024|COMPOUND018|COMPOUND019', s): return 'pc'
    if 'CIM' in s or 'NEO' in p: return 'siyah'
    if '3480' in s or '3480' in p: return 'lastik'
    if re.match(r'am-0?\d*$', s) or 'encoder' in s or 'Toughbox d07' in s: return 'siyah'
    if re.search(r'HTD|3403|5209|WCP|QSML|2\.1', s) or 'WCP' in p or '3403' in p: return 'siyah'
    if 'HORTUM' in s: return 'mavi'
    if re.search(r'Spur|gear|Gear|50T|3816|3772|Bearing|rulman|637_5|61804', s): return 'celik'
    if 'Bushing' in s: return 'pirinc'
    if '0803-001' in p or 'am-392' in s: return 'sasi'
    return 'aluminyum'

I = json.load(open(os.path.dirname(os.path.abspath(D)) + '/intake.json')) if os.path.exists(os.path.dirname(os.path.abspath(D)) + '/intake.json') else None
DONEN = set(I['mov'])
def dugum(i, r):
    p, s, b = r['path'], r['src'], r['bb']; c = [(b[k]+b[k+3])/2 for k in range(3)]
    if any(k in ' '.join(p + [s]) for k in ('GE-26', 'bumper')) or '0803-049' in p: return None
    for g in ('0803-002', '0803-007', '0803-008', '0803-009'):
        if g in p[:2]:
            return ('teker_on' if c[0] > 0 else 'teker_arka') + ('_sol' if c[1] > 0 else '_sag') if any(k in ' '.join(p[2:]+[s]) for k in ('3479','3698','ip-3','Flan','DIN','10-32','BHCS','91780','Bushing','Nylock')) or True else 'sasi'
    if '0803-001' in p: return 'sasi'
    if '0803-015' in p: return 'cerceve'
    if '0803-020' in p:
        if i in DONEN:
            if '3480' in ' '.join(p + [s]) or s.startswith('P08030017'): return 'alim_rulo'
            if re.match(r'am-0?\d*$', s) or s.startswith('P0803010023'): return 'alim_yildiz'
            return 'alim_kol'
        return 'alim_sabit'
    if '0803-021' in p:
        y = 'sag' if c[1] < 0 else 'sol'
        if s.startswith('19232 DSNU') and '_' in s: return 'piston_mil_' + y
        if '3110' in ' '.join(p+[s]): return 'piston_mil_' + y
        if '19232' in ' '.join(p+[s]): return 'piston_govde_' + y
        return 'alim_sabit'
    if '0803-046' in p:
        if '0803-027' in p:
            return 'atici_teker' if ('4in' in ' '.join(p+[s]) or '0803-026' in p or s.startswith(('P0803049', 'am-5209'))) else 'taret'
        if 'am-5038' in s: return 'taret'
        if 'am-5131' in s and c[1] > 0: return 'taret_pinyon'
        return 'tasiyici'
    if len(p) <= 1 and re.match('DIN', s) and c[2] > 0: return 'cerceve'
    return 'sasi'

PIVOT = {'teker_on_sol': (259.9, 272.6, -41.8), 'teker_on_sag': (259.9, -285, -41.8), 'teker_arka_sol': (-257.3, 272.6, -41.8), 'teker_arka_sag': (-257.3, -285, -41.8),
 'alim_kol': (-358.5, 0, 145), 'taret': (175.5, -6.5, 343), 'atici_teker': (175.5, -116.5, 405.5), 'taret_pinyon': (274.5, 92, 334)}
EBEVEYN = {'alim_rulo': 'alim_kol', 'alim_yildiz': 'alim_kol', 'atici_teker': 'taret'}

OZEL = {'P0803046': 6000, 'P0803010061': 6000, 'am-5796': 9000, 'am-392': 4000, 'P0803036': 3500, 'COMPOUND021': 3500, 'ip-3479': 1100, 'TM Housing': 2600, 'SOLID00': 1600}

def taret_dislisi(v):
    """200 dişli taret tablası: STEP'te 1,2 milyon üçgen, burada profilden yeniden üretiliyor."""
    c = (v.min(0)+v.max(0))/2; r = np.hypot(v[:, 0]-c[0], v[:, 1]-c[1]); dis, ic = r.max(), r.min()
    a = np.linspace(0, 2*np.pi, 800, endpoint=False); d = np.where(np.arange(800) % 4 < 2, dis, dis-2.6)
    from trimesh.creation import extrude_polygon
    from shapely.geometry import Polygon
    p = Polygon(np.c_[d*np.cos(a), d*np.sin(a)], [np.c_[ic*np.cos(a[::8]), ic*np.sin(a[::8])]])
    m = extrude_polygon(p, v[:, 2].max()-v[:, 2].min()); m.apply_translation([c[0], c[1], v[:, 2].min()])
    return np.asarray(m.vertices), np.asarray(m.faces)

def sadelestir(a):
    v, f, hedef, aci, zarf = a
    m = trimesh.Trimesh(v, f, process=True)
    if zarf:
        try: m = m.convex_hull
        except Exception: pass
    m.update_faces(m.nondegenerate_faces()); v, f = np.asarray(m.vertices, 'f4'), np.asarray(m.faces, 'i4')
    b = float(np.ptp(v, axis=0).max()); d = np.zeros(f.size, 'u4')
    pay = 0 if hedef > 1e8 else .08 if zarf else float(np.clip(b*.004, .25, .7))   # izin verilen sapma, mm
    if pay:
        n = mo.simplify(d, f.astype('u4').ravel(), v, target_index_count=3*(40 if zarf else 24), target_error=pay/b if not zarf else .05)
        f = d[:n].reshape(-1, 3).astype('i4')
    m = trimesh.Trimesh(v, f, process=False)
    if len(m.faces) == 0: return None
    m = trimesh.graph.smooth_shade(m, angle=np.radians(aci))
    return np.asarray(m.vertices, 'f4'), np.asarray(m.faces, 'i4'), np.asarray(m.vertex_normals, 'f4')

if __name__ == '__main__':
    isler, bilgi = [], []
    neo = [i for i, r in enumerate(R) if '0803-027' in r['path'] and any('4258' in x for x in r['path'])]
    nv = [(M[i][0].astype(float), M[i][1], malzeme(R[i])) for i in neo]; uc = max(v[:, 0].max() for v, _, _ in nv)
    ny = np.mean([[(v[:, k].min()+v[:, k].max())/2 for k in (1, 2)] for v, _, _ in nv[:1]], 0)
    def ekle(d, mat, v, f, src=''):
        dg = np.linalg.norm(np.ptp(v, axis=0))
        if dg < 9 or 'am-3698_core' in src or 'Nylock' in src: return
        h = float(np.clip(dg*5, 60, 1400)); zarf = False
        if (mat in ('celik', 'pirinc') and dg < 75) or '3698_skin' in src: h, zarf = (110 if '3698' in src else 44), True
        for k, t in OZEL.items():
            if src.startswith(k): h = t
        if src.startswith('am-5038'): v, f = taret_dislisi(v); h = 1e9
        isler.append((v.astype('f4'), f, h, 32, zarf)); bilgi.append((d, mat, src, h))
    for i, r in enumerate(R):
        s = r['src']; d = dugum(i, r)
        if d is None or s.startswith('DIN 125') : continue
        if d == 'alim_sabit' and r['bb'][3] < -590: print('havada kalan parça atıldı', s); continue
        v = M[i][0].astype(float).copy(); b = r['bb']
        if d == 'cerceve': v[:, 1] += CERCEVE_KAYMA
        if 'CIM Motor' in s and 'SW005' not in s:   # sürüş ve taret motorları sezonda NEO'ya geçti
            c = [(b[k]+b[k+3])/2 for k in range(3)]
            for w, f, mt in nv:
                q = np.c_[w[:, 0]-uc, w[:, 1]-ny[0], w[:, 2]-ny[1]]
                if b[5]-b[2] > 100: q = np.c_[q[:, 1], q[:, 2], q[:, 0]] + [c[0], c[1], b[5]]
                elif c[1] < 0: q = np.c_[q[:, 1], -q[:, 0], q[:, 2]] + [c[0], b[1], c[2]]
                else: q = np.c_[-q[:, 1], q[:, 0], q[:, 2]] + [c[0], b[4], c[2]]
                ekle(d, mt, q, f, 'NEO')
            continue
        ekle(d, malzeme(r), v, M[i][1], s)
    print('parça', len(isler), flush=True)
    G = collections.defaultdict(list); agir = []
    with ProcessPoolExecutor(7) as ex:
        for o, b in zip(ex.map(sadelestir, isler, chunksize=6), bilgi):
            if o: G[b[:2]].append(o); agir.append((len(o[1]), b[3], b[2]))
    print('en ağır:', sorted(agir, reverse=True)[:16])
    # rulo eksenleri geometriden
    for n in ('alim_rulo', 'alim_yildiz'):
        mil = [r for r in R if r['src'].startswith('P08030017' if n == 'alim_rulo' else 'P0803010023') and '0803-020' in r['path']][0]['bb']
        PIVOT[n] = ((mil[0]+mil[3])/2, 0, (mil[2]+mil[5])/2)
    web = lambda v: np.c_[v[:, 1], v[:, 2], v[:, 0]]
    sc = trimesh.Scene(base_frame='robot'); say = collections.Counter()
    adlar = {d for d, _ in G}
    def piv(n): return np.array(PIVOT.get(n, MERKEZ), float)
    for d in sorted(adlar, key=lambda n: n in EBEVEYN):
        p = piv(d); e = EBEVEYN.get(d); T = np.eye(4); T[:3, 3] = web((p-(piv(e) if e else MERKEZ))[None])[0]/1000
        sc.graph.update(frame_from=e or 'robot', frame_to=d, matrix=T)
        for (dd, mat), L in G.items():
            if dd != d: continue
            n, V, F, N = 0, [], [], []
            for v, f, nn in L: V.append(v); F.append(f+n); N.append(nn); n += len(v)
            m = trimesh.Trimesh(web(np.vstack(V)-p)/1000, np.vstack(F), vertex_normals=web(np.vstack(N)), process=False)
            m.visual = trimesh.visual.TextureVisuals(material=PBR[mat]); say[d] += len(m.faces)
            sc.add_geometry(m, node_name=f'{d}__{mat}', geom_name=f'{d}__{mat}', parent_node_name=d)
    print(dict(say), 'toplam', sum(say.values())); print({k: [round(x, 1) for x in v] for k, v in PIVOT.items()})
    sc.export(CIKTI); print(os.path.getsize(CIKTI)//1000, 'KB')
