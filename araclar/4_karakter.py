"""GOAT öğrencisi: konsept F kaskı (Araclar/maskot/kask) + burada kurulan tulum, bot ve eldiven.

  blender -b ../../Araclar/maskot/kask/goat-8092-kask.blend -P araclar/4_karakter.py

Kask dosyasını değiştirmez, yalnızca okur. Eklemler boş nesnedir; web tarafında döndürülür.
"""
import bpy, math, os
from mathutils import Vector, Matrix, noise
Z0 = 1.50
CIKTI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ham', 'karakter-ham.glb')
dg = bpy.context.evaluated_depsgraph_get()

class Parca:
    def __init__(s): s.v, s.f, s.m = [], [], []
    def ekle(s, v, f, mat):
        n = len(s.v); s.v += [Vector(p) for p in v]; s.f += [[i+n for i in q] for q in f]; s.m += [mat]*len(f)
P = {}
def p(ad): return P.setdefault(ad, Parca())

# --- eklemler (dünya konumu) ---------------------------------------------------
E = {'kok': (None, (0, .02, .86)), 'govde': ('kok', (0, .02, 1.00)), 'bas': ('govde', (0, .035, Z0-.06))}
for y, s in (('L', 1), ('R', -1)):
    E.update({'kol_'+y: ('govde', (s*.205, .02, Z0-.155)), 'onkol_'+y: ('kol_'+y, (s*.205, .02, Z0-.425)), 'el_'+y: ('onkol_'+y, (s*.205, .02, Z0-.665)),
              'isaret_'+y: ('el_'+y, (s*.205, -.012, Z0-.757)), 'parmak_'+y: ('el_'+y, (s*.205, .02, Z0-.757)),
              'bacak_'+y: ('kok', (s*.09, .02, .84)), 'baldir_'+y: ('bacak_'+y, (s*.09, .02, .47)), 'ayak_'+y: ('baldir_'+y, (s*.09, .03, .11))})
kaskEk = ['Kol_Uzuv_1', 'Kol_Eklem_1', 'Kol_Eklem_2', 'Kol_Bilek', 'Kol_Parmak_Alt', 'Kol_Parmak_Ust']
for n, e in zip(kaskEk, ['bas', 'Kol_Uzuv_1', 'Kol_Eklem_1', 'Kol_Eklem_2', 'Kol_Bilek', 'Kol_Bilek']):
    E[n] = (e, tuple(bpy.data.objects[n].matrix_world.translation + Vector((0, 0, Z0))))

# --- kask, yaka ve omuzlar ------------------------------------------------------
def daralt(q):   # büstün kesik kol ağzını gövdeye doğru toplar
    k = min(1, max(0, (-.10-q.z)/.13)); a = abs(q.x)
    if a > .165: q.x = math.copysign(.165+(a-.165)*(1-.88*k), q.x)
    q.y = .02+(q.y-.02)*(1-.10*k)
    return q
for o in bpy.data.objects:
    kl = o.users_collection[0].name
    if o.type != 'MESH' or kl not in ('Kask', 'Yaka_Omuz'): continue
    e = o.evaluated_get(dg); me = e.to_mesh(); mw = o.matrix_world
    v = [mw @ x.co for x in me.vertices]
    if kl == 'Yaka_Omuz': d = 'govde'; v = [daralt(q) for q in v]
    else:
        d, a = 'bas', o
        while a:
            if a.name in kaskEk: d = a.name; break
            a = a.parent
    v = [q + Vector((0, 0, Z0)) for q in v]
    ms = [m.name for m in o.data.materials] or ['Koyu_Parca']
    for mi, mn in enumerate(ms):
        f = [list(g.vertices) for g in me.polygons if min(g.material_index, len(ms)-1) == mi]
        if f: p(d).ekle(v, f, mn)
    e.to_mesh_clear()

# --- kesitlerden kurulan kumaş parçaları ---------------------------------------
class Boru:
    """kesitler: (z, x merkez, y merkez, yarı x, yarı y). Açı 0 öne (-Y), +90 dereceye doğru +X."""
    def __init__(s, kes, us=2.4, kiris=0, tohum=0): s.k, s.us, s.kr, s.t = kes, us, kiris, tohum
    def kesit(s, t):
        k = s.k; x = t*(len(k)-1); i = min(int(x), len(k)-2); u = x-i
        g = lambda j: k[max(0, min(len(k)-1, j))]
        return [.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3) if n else b+(c-b)*u for n, (a, b, c, d) in enumerate(zip(g(i-1), g(i), g(i+1), g(i+2)))]
    def __call__(s, a, t, off=0):
        z, cx, cy, rx, ry = s.kesit(t); ca, sa = math.cos(a), math.sin(a)
        r = (abs(sa)**s.us+abs(ca)**s.us)**(-1/s.us)
        if s.kr: off += s.kr*(noise.noise(Vector((sa*1.6+s.t, ca*1.6, z*26+sa*2.2)))+.5*noise.noise(Vector((sa*3+s.t, ca*3, z*48))))
        return Vector((cx+(rx+off)*r*sa, cy-(ry+off)*r*ca, z))
    def yuzey(s, d, mat, na=30, nt=24):
        v = [s(2*math.pi*i/na, j/nt) for j in range(nt+1) for i in range(na)]
        f = [[j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i] for j in range(nt) for i in range(na)]
        f = [q[::-1] for q in f] if s.k[0][0] < s.k[-1][0] else f
        for j in (0, nt):
            v.append(sum((v[j*na+i] for i in range(na)), Vector())/na); c = len(v)-1
            f += [[j*na+i, j*na+(i+1) % na, c][::1 if j else -1] for i in range(na)]
        p(d).ekle(v, f, mat)
    def yama(s, d, mat, a, t0, t1, w, off=.004, na=3, nt=14):
        """yüzeye yapışan parça: a ve w, t'nin fonksiyonu ya da sayı (radyan)"""
        A = a if callable(a) else (lambda t: a); W = w if callable(w) else (lambda t: w)
        v, f = [], []; n = na+3
        for j in range(nt+1):
            t = t0+(t1-t0)*j/nt; u = [-1]+[-1+2*i/na for i in range(na+1)]+[1]
            uc = j in (0, nt)
            for i, x in enumerate(u): v.append(s(A(t)+x*W(t), t, -.002 if i in (0, n-1) or uc else off))
        for j in range(nt):
            for i in range(n-1): f.append([j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i])
        p(d).ekle(v, f, mat)

D = math.pi/180; KU, KM, KR, KP = 'Kumas_Koyu', 'Kumas_Mor', 'Krem', 'Koyu_Parca'
gov = Boru([(Z0-.10, 0, .02, .14, .105), (Z0-.165, 0, .02, .187, .143), (Z0-.215, 0, .02, .194, .149), (Z0-.31, 0, .02, .182, .137), (Z0-.42, 0, .02, .158, .115), (Z0-.51, 0, .02, .152, .108), (Z0-.56, 0, .02, .135, .095)], kiris=.004)
gov.yuzey('govde', KU, 40, 22)
for s in (1, -1): gov.yama('govde', KR, lambda t, s=s: s*(62-44*math.sin(min(1, (t-.2)/.8)*1.5))*D, .30, 1.0, .022, .003)
gov.yama('govde', KP, 0, .3, 1.0, .022, .0025)
kemer = Boru([(.995, 0, .02, .158, .114), (.950, 0, .02, .158, .114)], us=2.4); kemer.yuzey('kok', KP, 40, 2)
kemer.yama('kok', KR, 0, .1, .9, .16, .006, nt=4)
kal = Boru([(1.062, 0, .02, .07, .05), (1.045, 0, .02, .118, .084), (1.0, 0, .02, .15, .107), (.93, 0, .02, .162, .118), (.86, 0, .02, .172, .124), (.79, 0, .02, .15, .112), (.755, 0, .02, .08, .07)], kiris=.004); kal.yuzey('kok', KU, 40, 16)
for y, s in (('L', 1), ('R', -1)):
    X = s*.205; k0 = Z0-.155
    ust = Boru([(k0+.066, X-s*.03, .02, .024, .03), (k0+.045, X-s*.01, .02, .058, .066), (k0, X, .02, .069, .076), (k0-.09, X, .02, .062, .068), (k0-.19, X, .02, .057, .062), (k0-.27, X, .02, .056, .060), (k0-.31, X, .02, .036, .040)], us=2.1, kiris=.006, tohum=s*3)
    ust.yuzey('kol_'+y, KU, 26, 26)
    ust.yama('kol_'+y, KM, s*90*D, .13, .36, .62, .002, na=8); ust.yama('kol_'+y, KR, s*90*D, .372, .39, .60, .004, na=8, nt=2)
    ust.yama('kol_'+y, KM, s*90*D, .50, .64, .38, .005, na=6, nt=5)
    b = k0-.27
    on = Boru([(b+.035, X, .02, .034, .038), (b, X, .02, .055, .058), (b-.08, X, .018, .056, .058), (b-.16, X, .016, .048, .050), (b-.205, X, .015, .045, .046), (b-.222, X, .015, .036, .036)], us=2.1, kiris=.006, tohum=s*7)
    on.yuzey('onkol_'+y, KU, 24, 22)
    on.yama('onkol_'+y, KR, s*90*D, .05, .9, .08, .003)
    mn = Boru([(b-.195, X, .015, .046, .047), (b-.222, X, .015, .045, .046)], us=2.1); mn.yuzey('onkol_'+y, KP, 24, 2)
    # eldiven: baş parmak öne (-Y), avuç gövdeye bakar
    e = b-.222
    av = Boru([(e+.02, X, .015, .024, .03), (e-.02, X, .012, .023, .037), (e-.07, X, .008, .021, .044), (e-.098, X, .008, .017, .042)], us=2.6); av.yuzey('el_'+y, KP, 18, 8)
    av.yama('el_'+y, KM, s*90*D, .25, .85, .5, .003, na=6)
    def parmak(d, cy, boy, r=.0098):
        z = e-.092
        for q0, q1 in ((0, .52), (.48, 1)):
            f = lambda q: (z-boy*q, X-s*.026*q*q, cy)
            (a0, x0, y0), (a1, x1, y1) = f(q0), f(q1); hh = r*.8
            Boru([(a0+hh, x0, y0, r*.55, r*.55), (a0, x0, y0, r, r), ((a0+a1)/2, (x0+x1)/2, y0, r*.97, r*.97), (a1, x1, y1, r*.93, r*.93), (a1-hh, x1, y1, r*.5, r*.5)], us=2).yuzey(d, KP, 10, 8)
    parmak('isaret_'+y, -.021, .072)
    for c, h in ((-.0005, .080), (.0195, .074), (.038, .058)): parmak('parmak_'+y, c, h, .0094)
    bp = Parca(); eski = P.get('_b'); P['_b'] = bp
    Boru([(.012, 0, 0, .006, .006), (0, 0, 0, .012, .012), (-.032, 0, 0, .0115, .0115), (-.06, 0, 0, .010, .010), (-.069, 0, 0, .005, .005)], us=2).yuzey('_b', KP, 10, 10)
    M = Matrix.Translation((X-s*.008, -.022, e-.028)) @ Matrix.Rotation(-38*D, 4, 'X') @ Matrix.Rotation(s*14*D, 4, 'Y')
    p('el_'+y).ekle([M @ q for q in bp.v], bp.f, KP); del P['_b']
    # bacak
    X = s*.09
    uy = Boru([(.90, X, .02, .06, .08), (.85, X, .02, .084, .106), (.76, X+s*.004, .02, .089, .102), (.64, X+s*.003, .02, .078, .088), (.54, X, .018, .068, .076), (.47, X, .015, .066, .074), (.42, X, .015, .044, .050)], us=2.2, kiris=.008, tohum=s*11)
    uy.yuzey('bacak_'+y, KU, 28, 34)
    uy.yama('bacak_'+y, KR, s*38*D, .12, .90, .045, .003, nt=26)
    uy.yama('bacak_'+y, KU, s*92*D, .36, .66, .52, .015, na=7, nt=6); uy.yama('bacak_'+y, KM, s*92*D, .33, .45, .55, .020, na=7, nt=4)
    uy.yama('bacak_'+y, KP, 0, .74, .94, .55, .006, na=7, nt=6)
    bl = Boru([(.51, X, .02, .044, .050), (.47, X, .018, .066, .073), (.40, X, .026, .068, .077), (.30, X, .028, .066, .075), (.21, X, .028, .072, .082), (.155, X, .028, .070, .080), (.135, X, .028, .058, .066)], us=2.2, kiris=.010, tohum=s*17)
    bl.yuzey('baldir_'+y, KU, 28, 34); bl.yama('baldir_'+y, KR, s*38*D, .12, .93, .05, .003, nt=26)
    # bot (sabit yönü öne): gövde, taban, krem şerit, bağcık
    a = 'ayak_'+y
    Boru([(.175, X, .032, .050, .058), (.13, X, .032, .051, .060), (.09, X, .024, .050, .070), (.07, X, .01, .048, .085)], us=2.3).yuzey(a, KP, 24, 8)
    def ayak(z0, z1, buyut, mat, us=2.5):
        Boru([(z0, X, -.035, .050+buyut, .132+buyut), (z1, X, -.035, .051+buyut, .135+buyut)], us=us).yuzey(a, mat, 36, 1)
    Boru([(.100, X, .005, .030, .070), (.090, X, -.012, .042, .098), (.070, X, -.028, .049, .122), (.045, X, -.035, .051, .133), (.030, X, -.035, .051, .134)], us=2.5).yuzey(a, KP, 36, 10)
    Boru([(.082, X, .045, .046, .050), (.040, X, .045, .054, .057)], us=2.4).yuzey(a, KM, 24, 3)
    ayak(.036, .026, .004, KR); ayak(.026, .0, .006, 'Ic_Siyah')
    for j in range(5):
        z = .158-.019*j; yy = -.030-.0135*max(0, j-1)
        Boru([(z+.004, X, yy, .028, .006), (z-.004, X, yy-.001, .028, .006)], us=2.2).yuzey(a, KM, 12, 1)

# --- rozetler: web tarafında logo dokusu giydirilir ------------------------------
def rozet(ad, d, a, t0, t1, w, off):
    n, m = 8, 8; v = [gov(a-w+2*w*i/n, t0+(t1-t0)*j/m, off) for j in range(m+1) for i in range(n+1)]
    f = [[j*(n+1)+i, (j+1)*(n+1)+i, (j+1)*(n+1)+i+1, j*(n+1)+i+1] for j in range(m) for i in range(n)]
    me = bpy.data.meshes.new(ad); kp = Vector(E[d][1]); me.from_pydata([q-kp for q in v], [], f); uv = me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv = ((l.vertex_index % (n+1))/n, 1-(l.vertex_index//(n+1))/m)
    me.polygons.foreach_set('use_smooth', [True]*len(f)); me.materials.append(bpy.data.materials.new(ad)); return ad, d, me
gov.kr = 0
rz = [rozet('rozet_gogus', 'govde', 30*D, .38, .72, .34, .007), rozet('rozet_sirt', 'govde', 180*D, .30, .70, .50, .012)]

# --- sahne ve dışa aktarma ---------------------------------------------------------
sc = bpy.data.scenes.new('cikti'); bpy.context.window.scene = sc; nes = {}
for n, (e, k) in E.items():
    o = bpy.data.objects.new('k_'+n, None); sc.collection.objects.link(o); nes[n] = o
    if e: o.parent = nes[e]; o.location = Vector(k)-Vector(E[e][1])
    else: o.location = k
top = 0
for n, q in P.items():
    for mat in dict.fromkeys(q.m):
        f = [g for g, m in zip(q.f, q.m) if m == mat]; kul = sorted({i for g in f for i in g}); y = {i: j for j, i in enumerate(kul)}
        me = bpy.data.meshes.new(n+'_'+mat); kp = Vector(E[n][1]); me.from_pydata([q.v[i]-kp for i in kul], [], [[y[i] for i in g] for g in f])
        me.materials.append(bpy.data.materials[mat]); me.polygons.foreach_set('use_smooth', [True]*len(f))
        me.set_sharp_from_angle(angle=math.radians(55 if mat.startswith('Kumas') else 24)); top += sum(len(g)-2 for g in f)
        o = bpy.data.objects.new(n+'_'+mat, me); sc.collection.objects.link(o); o.parent = nes[n]
for ad, d, me in rz: o = bpy.data.objects.new(ad, me); sc.collection.objects.link(o); o.parent = nes[d]
print('UCGEN', top)
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_active_scene=True, export_yup=True, export_animations=False, export_cameras=False, export_lights=False)
