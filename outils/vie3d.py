# Images 3D de la simulation « Vie étudiante » (Blender 4.5).
# blender -b --factory-startup -t 5 -P vie3d.py -- <dossier absolu> <echelle> <echantillons> <travaux séparés par des virgules>
# travaux : tete0..4  plus  ch-<coiffure>  <lieu>  <lieu>-av  (rue) maison campus-cegep campus-uni cafeR gymR magasin-cegep magasin-uni [-h : neige]
#           arbre-<saison>  sol sol-h  collines-<saison>  auto0..3 bus nuage lampadaire  ballon reveil
import bpy, bmesh, sys, math, os, random, time
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, ECH, SPP, JOBS = os.path.abspath(A[0]), float(A[1]), int(A[2]), A[3].split(',')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modelage3d.py'), encoding='utf8').read())

# ============================================================ Personnages
PEAUX = [('#fbd8c0', '#e2a48c', '#c4685a'), ('#f2b98e', '#cf8a64', '#c4685a'), ('#cf9060', '#a5683f', '#a8584a'), ('#965f3d', '#6d4028', '#8a4a40'), ('#6a412b', '#472a1c', '#7c403a')]
TEINTES = ['#2a1c17', '#5b3a22', '#b07a3c', '#ecc874', '#c04a26', '#4d469a']
HUMEURS = ['neutre', 'joie', 'effort', 'surprise', 'triste', 'concentre', 'clin']
PAS = 3.4
MOULES = {}
def grain(x, y, z, r, m, e=(1, 1, 1), rot=(0, 0, 0)):       # petite boule au maillage partagé : des centaines d'exemplaires sans ralentir
    k = m.as_pointer()
    if k not in MOULES:
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=20, v_segments=12, radius=1); me = bpy.data.meshes.new('g'); b.to_mesh(me); b.free(); me.materials.append(m); MOULES[k] = me
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('g', MOULES[k]); o.location = (x, y, z); o.rotation_euler = rot; o.scale = (e[0] * r, e[1] * r, e[2] * r); COL.objects.link(o); CUR.append(o); return o
def orienter(g, dx):
    bpy.context.view_layer.update(); M = Matrix.Translation((dx, 0, 0)) @ Matrix.Rotation(math.radians(5), 4, 'X') @ Matrix.Rotation(math.radians(34), 4, 'Z')
    for o in g: o.matrix_world = M @ o.matrix_world
def crane_cache():                                        # crâne invisible : il cache ce qui passe derrière la tête
    m = mat('#ffffff'); g = groupe(lambda: (crane(m), [bille(s * .97, .1, -.08, 1, m, (.13, .2, .25), (0, 0, s * -.35)) for s in (-1, 1)]))
    for o in g: o.is_holdout = True
    return g
def cheveux(st, coul):
    p = dict(cheveux=coul, ruban='#f2b84a'); m = mat(coul, .5, coat=.15, bois='z')
    if st == 'court': coiffure(dict(p, coupe='court'))
    elif st == 'boucle': coiffure(dict(p, coupe='boucles'))
    elif st == 'chignon': coiffure(dict(p, coupe='chignon'))
    elif st == 'rase': crane(mat(coul, .85, bump=.5, ech=3), 1.012, lambda x, y, z: z > .6 - .3 * abs(x) ** 1.5 if y < -.15 else z > (.62 - (y + .15) * 1.15 if y < .35 else -.35 - .1 * y), .02)
    elif st == 'afro':
        r = random.Random(7); mm = mat(coul, .75, bump=.6, ech=2)
        crane(mm, 1.2, lambda x, y, z: z > .5 - .2 * abs(x) or (y > .05 and z > -.4), .04)
        for i in range(760):
            a = r.random() * math.tau; b = r.random() ** .55 * 1.95; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)))
            if n.z > .5 - .2 * abs(n.x) or n.y > -.05: grain(*(n * 1.32 + Vector((0, .1, .1))), .17 + r.random() * .05, mm)
    elif st == 'long':
        crane(m, 1.05, lambda x, y, z: z > .55 - .35 * abs(x) ** 1.5 if y < -.15 else z > (.62 - (y + .15) * 1.15 if y < .35 else -.35 - .1 * y), .05)
        for i in range(9): a = -1.15 + i * .29; meche([(math.sin(a) * .15, -.2, 1.14), (math.sin(a) * .62, -.72, .98), (math.sin(a) * .9, -.84 + abs(a) * .42, .66 - .12 * abs(a))], .17, m)
        for i in range(30):
            a = math.radians(-16 + i * 212 / 29); c, s = math.cos(a), math.sin(a); f = .06 * math.sin(i * 2.3)
            meche([(c * .7, s * .7, .8), (c * 1.06, s * 1.03, .25), (c * 1.12, s * 1.08, -.5), (c * (1.06 + f), s * (1.02 + f), -1.1), (c * (.98 + f), s * (.95 + f), -1.36 - .06 * math.sin(i * 1.7))], .24, m)
def plus(k):
    if k == 0:                                            # lunettes
        n = mat('#23242c', .3, coat=.6)
        for s in (-1, 1): y = surf(.36, .12) - .17; fil([(s * .36 + .29 * math.cos(a), y + .05 * abs(math.cos(a)), .12 + .31 * math.sin(a)) for a in [i * math.tau / 16 for i in range(16)]], .03, n, True); bille(s * .36, y + .02, .12, 1, mat('#dff2ff', .05, alpha=.12, coat=1), (.27, .02, .29)); fil([(s * .64, y + .05, .16), (s * .95, -.4, .14), (s * 1.02, .05, .06)], .026, n)
        fil([(-.09, surf(.05, .14) - .16, .16), (0, surf(0, .14) - .19, .2), (.09, surf(.05, .14) - .16, .16)], .026, n)
    elif k == 1:                                          # barbe
        crane(mat(TEINTES[1], .8, bump=.7, ech=2.4), 1.03, lambda x, y, z: y < .12 and z < -.3 + .5 * max(0, abs(x) - .62) and not ((x / .36) ** 2 + ((z + .47) / .16) ** 2 < 1), .07)
    elif k == 2:                                          # moustache
        m = mat(TEINTES[1], .7, bois='x'); [meche([(s * -.02, surf(0, -.32) - .06, -.31), (s * .2, surf(.2, -.36) - .08, -.34), (s * .5, surf(.5, -.38) - .05, -.3)], .13, m) for s in (-1, 1)]
    else:                                                 # casquette
        c = mat('#34507e', .75, bump=.12); crane(c, 1.27, lambda x, y, z: z > .36 + .1 * y, .05); bille(0, 0, 1.36, .09, c); fil([(0, -.3 + 0 * i, 0) for i in range(2)], .0001, c)
        vs = []; n = 24
        for j in range(5):
            for i in range(n + 1): a = math.pi * (1.12 + .76 * i / n); r = 1.2 + .55 * j / 4 * math.sin(math.pi * (.1 + .8 * i / n)); vs.append((r * math.cos(a), r * math.sin(a), .52 - .05 * j - .1 * math.cos(a) ** 2))
        me = bpy.data.meshes.new('v'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(4) for i in range(n)]); o = bpy.data.objects.new('v', me); COL.objects.link(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; pose(o, c)
def soleil(d, w, c, a): l = bpy.data.lights.new('s', 'SUN'); l.energy = w; l.color = rgb(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o)
def personnages(job):
    if job.startswith('tete'):
        s = PEAUX[int(job[4])]; p = dict(peau=s[0], ombre=s[1], levre=s[2], iris='#4a2a18', cheveux='#4a3226', joue='#f08a80' if int(job[4]) < 3 else '#b0503f'); fs = [lambda h=h: visage(p, h) for h in HUMEURS]
    elif job == 'plus': fs = [lambda k=k: plus(k) for k in range(4)]
    else: fs = [lambda c=c: cheveux(job[3:], c) for c in TEINTES]
    for i, f in enumerate(fs):
        g = groupe(f)
        if not job.startswith('tete'): g += crane_cache()
        orienter(g, i * PAS)
    soleil((.55, .75, -.8), 2.6, '#fff0dc', .5); soleil((-.9, .35, -.15), .9, '#b8ccff', .8); soleil((.1, .9, -.35), 1.5, '#ffe0c0', .4); ciel('#e8ecff', .55)
    n = len(fs); ortho((n - 1) * PAS / 2, -20, .18, n * PAS, n * 260, 260, 0); S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = -.25

# ============================================================ Intérieurs : repère 1000 x 380, le sol touche le mur à y = 300
F, HOR, OEIL, MUR = 900.0, 135.0, 2.2, 12.0
X = lambda px, d: (px - 500) * d / F
Z = lambda py, d: OEIL - (py - HOR) * d / F
PROF = lambda py, z=0: F * (OEIL - z) / (py - HOR)
AV = []
def avant(f): g = groupe(f); AV.extend(g); return g
def rect(x, y, w, h, d, ep, m, bev=.015, seg=3): return bloc(X(x + w / 2, d), d + ep / 2, Z(y + h / 2, d), w * d / F, ep, h * d / F, m, bev, seg=seg)
def mur(c, trous=(), bump=.05):
    o = bloc(0, MUR + .15, 2.4, 22, .3, 6, mat(c, .88, bump=bump), 0)
    for x, y, w, h in trous:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(X(x + w / 2, MUR), MUR + .1, Z(y + h / 2, MUR))); k = bpy.context.object; k.scale = (w * MUR / F, 2, h * MUR / F); k.hide_render = True
        m = o.modifiers.new('t', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
def fenetre(x, y, w, h, c='#ffffff', rideau=None):       # vitre transparente : le ciel est dessiné derrière par la page
    m = mat(c, .45, coat=.2); e = 7
    for a in ((x - e, y - e, w + 2 * e, e), (x - e, y + h, w + 2 * e, e), (x - e, y, e, h), (x + w, y, e, h), (x + w / 2 - 2.5, y, 5, h), (x, y + h * .42, w, 5)): rect(*a, MUR - .05, .2, m, .015)
    rect(x - 14, y + h + 6, w + 28, 7, MUR - .22, .35, m, .02)
    if rideau:
        t = mat(rideau, .9, sub=.05, bump=.05); cyl(X(x + w / 2, MUR - .25), MUR - .25, Z(y - 16, MUR), .035, (w + 70) * MUR / F, mat('#c8a060', .3, .8), rot=(0, math.pi / 2, 0))
        for s in (0, 1): [cyl(X((x - 26 + i * 8) if s == 0 else (x + w + 26 - i * 8), MUR - .25), MUR - .25 - (i % 2) * .06, Z(y + h / 2 + 4, MUR), .075, (h + 42) * MUR / F, t, bev=0, v=16) for i in range(5)]
def parquet(c, larg=.42):
    r = random.Random(4); x = -11; bloc(0, 8.5, -.06, 24, 8, .04, mat(teinte(c, .45), .9), 0)
    while x < 11:
        y = 5.6 - r.random() * 1.8
        while y < MUR: L = 1.8 + r.random(); bloc(x, y + L / 2, -.02, larg - .012, L - .012, .04, mat(teinte(c, r.choice([.86, .95, 1.03, 1.12])), .42, bois='y', coat=.15), .008, seg=1); y += L
        x += larg
def tuiles(c1, c2, pas=.8):
    bloc(0, 8.5, -.06, 24, 8, .04, mat(teinte(c2, .7), .9), 0)
    for i in range(-13, 14):
        for j in range(9): bloc(i * pas, 5.4 + j * pas, -.02, pas - .02, pas - .02, .04, mat(c1 if (i + j) % 2 else c2, .28, coat=.35), .012, seg=1)
def plinthe(c='#ffffff'): bloc(0, MUR - .04, .1, 22, .08, .2, mat(c, .5, coat=.2), .02)
def chaise(px, py, c='#3e6fb0', sens=1):
    d = PROF(py); x = X(px, d); a = mat('#9aa2ae', .35, .9); p = mat(c, .45, coat=.3); bloc(x, d, .31, .42, .42, .05, p, .024); bloc(x - .2 * sens, d, .66, .05, .4, .3, p, .024)
    for sx in (-1, 1):
        for sy in (-1, 1): cyl(x + sx * .17, d + sy * .16, .15, .018, .3, a, bev=0, v=12)
    for sy in (-1, 1): cyl(x - .2 * sens, d + sy * .14, .45, .018, .34, a, bev=0, v=12)
def pupitre(px, py, c='#d29a62'):
    d = PROF(py) - .3; x = X(px, d); a = mat('#8a929e', .35, .9); bloc(x, d, .56, .98, .56, .05, bois(c), .022)
    for sx in (-1, 1): cyl(x + sx * .42, d + .18, .27, .02, .54, a, bev=0, v=12); cyl(x + sx * .42, d - .2, .27, .02, .54, a, bev=0, v=12)
    bloc(x - .02, d - .02, .592, .3, .22, .012, mat('#ffffff', .8), .003, .1); bloc(x + .28, d + .02, .605, .17, .22, .04, mat(['#e4572e', '#2f8f5b', '#8b5cf6'][int(px) % 3], .5, coat=.2), .01, -.2); cyl(x + .08, d - .13, .594, .01, .2, mat('#f2b233', .4), rot=(0, math.pi / 2, .5), bev=0, v=8)
def cadre_mur(x, y, w, h, c, bord='#ffffff'): rect(x - 4, y - 4, w + 8, h + 8, MUR - .06, .06, mat(bord, .5, coat=.2), .015); rect(x, y, w, h, MUR - .07, .02, mat(c, .7), .004)
def lampe_plafond(px): cyl(X(px, 10), 10, 3.85, .008, 1.2, mat('#444444'), bev=0, v=8); tour(X(px, 10), 10, 3.02, [(.0, .3), (.06, .3), (.1, .26), (.36, .02), (.37, 0), (.35, .01), (.08, .24)], mat('#f2f2ee', .4, coat=.4)); bille(X(px, 10), 10, 3.08, .1, mat('#fff0c8', .4, emi=5))
def rangee(x0, x1, y, d, r, k=1):                        # livres posés sur une tablette (pixels)
    x = x0
    while x < x1 - 12:
        w = (9 + r.random() * 9) * k; h = (24 + r.random() * 14) * k
        if r.random() < .08: x += 14 * k; continue
        livre(X(x + w / 2, d), d + .16, Z(y, d), w * d / F * .94, .26, h * d / F, r.choice(['#c0563f', '#2f6f9f', '#e0a43a', '#5a8f4e', '#7a4a8f', '#d97757', '#e8dcc0', '#2e3a50', '#3aa6a0']), -.12 if r.random() < .07 else 0); x += w
def horloge(px, py): x, z = X(px, MUR), Z(py, MUR); D = (math.pi / 2, 0, 0); cyl(x, MUR - .06, z, .32, .1, mat('#2e3a50', .4, coat=.5), rot=D, bev=.03); cyl(x, MUR - .115, z, .27, .02, mat('#ffffff', .5), rot=D); [bille(x + .22 * math.sin(i * math.tau / 12), MUR - .13, z + .22 * math.cos(i * math.tau / 12), .012, mat('#333333')) for i in range(12)]
def eclairage(k=1, c='#fff0d8', fen=None):
    ciel('#eef2ff', .5); aire((-4.5, 4, 5.6), (0, 10, .8), 3, 620 * k, c); aire((5, 4.2, 4.6), (1, 10, 1), 3.5, 300 * k, '#dcebff'); aire((0, 10, 5), (0, 10.6, 0), 4, 200 * k, '#ffe2b0')
    if fen: aire((X(fen, MUR), MUR + 1.2, 3.3), (X(fen, MUR) * .5, 8.5, 0), 1.6, 260, '#e6f3ff')

def classe():
    mur('#f3e7cd', [(40, 60, 150, 150)]); parquet('#cf9f6e'); plinthe(); fenetre(40, 60, 150, 150, rideau='#5a93c9')
    rect(318, 48, 444, 174, MUR - .12, .14, bois('#8a5a36'), .03); rect(330, 60, 420, 150, MUR - .13, .02, mat('#2f6350', .85, bump=.05), .004); rect(330, 216, 420, 8, MUR - .3, .24, bois('#a87446'), .02)
    [cyl(X(380 + i * 60, 11.8), 11.8, Z(214, 11.8), .025, .16, mat(c, .9), rot=(0, math.pi / 2, .1 * i), bev=.005, v=12) for i, c in enumerate(['#ffffff', '#ffe27a', '#ff9fb0'])]; bloc(X(700, 11.8), 11.8, Z(211, 11.8), .26, .12, .09, mat('#3a4a5e', .8), .02)
    horloge(840, 60); cadre_mur(888, 90, 84, 62, '#4f9bd9'); [bille(X(910 + i * 18, 11.9), 11.92, Z(120 + (i * 13 % 14), 11.9), 1, mat('#6cc070', .7), (.13, .02, .1)) for i in range(3)]
    d = 11.5; rect(880, 236, 110, 64, d, .4, bois('#b9804e'), .03); [rangee(886, 984, 262, d - .02, random.Random(2), .75)]; plante(X(955, d), d + .15, Z(236, d), .75); tour(X(905, d), d + .15, Z(236, d), [(0, 0), (.13, 0), (.15, .02), (.04, .05), (.03, .1), (0, .1)], mat('#7a4a2a')); bille(X(905, d), d + .15, Z(236, d) + .27, .17, mat('#3f8fd0', .35, coat=.6)); [bille(X(905, d) + a, d + .02, Z(236, d) + .27 + b, 1, mat('#5fb35a', .6), (.07, .04, .06)) for a, b in ((-.05, .05), (.07, -.04))]
    chaise(150, 352, '#e4a13a'); chaise(640, 352, '#3e8f6a'); chaise(390, 360, '#3e6fb0'); eclairage(1, fen=115)
    avant(lambda: (pupitre(190, 352), pupitre(680, 352), pupitre(434, 360)))
def info():
    mur('#dfe7f3', [(820, 50, 140, 130)]); tuiles('#aeb8c8', '#a2adbf'); plinthe('#5a6a84'); fenetre(820, 50, 140, 130)
    rect(40, 28, 720, 12, MUR - .06, .08, mat('#5aa9f0', .4, emi=1.6), .02); d = 10.9; rect(30, 246, 950, 12, d - .5, .95, mat('#f2f5fa', .4, coat=.3), .03); [rect(x, 258, 10, 48, d, .5, mat('#6a7890', .4), .02) for x in (50, 300, 545, 800, 950)]
    for x in (160, 420, 680): rect(x - 58, 157, 116, 76, d, .09, mat('#20263a', .35, coat=.5), .04); rect(x - 52, 163, 104, 64, d - .012, .012, mat('#0d1626', .2, coat=.6), .004); rect(x - 7, 230, 14, 18, d + .05, .06, mat('#4a556a', .4, .5), .01); rect(x - 24, 243, 48, 5, d - .1, .3, mat('#4a556a', .4, .5), .015); bloc(X(x, d - .32), d - .32, Z(246, d) + .02, .62, .2, .03, mat('#e8ecf4', .5), .012); bille(X(x + 42, d - .32), d - .32, Z(246, d) + .03, 1, mat('#e8ecf4', .3, coat=.6), (.05, .075, .035))
    rect(870, 176, 60, 70, d, .5, mat('#2a3146', .4, coat=.4), .04); [rect(880, 190 + i * 12, 40, 3, d - .01, .02, mat('#6af0b0', .4, emi=3), .003) for i in range(3)]
    chaise(160, 352, '#8b5cf6'); chaise(420, 360, '#3e6fb0'); eclairage(.9, '#eef2ff', 890)
def labo():
    mur('#d5ece8', [(800, 40, 150, 120)]); tuiles('#d9e4e6', '#c6d5d9'); plinthe('#7fb0ac'); fenetre(800, 40, 150, 120); [rect(x, 0, 3, 300, MUR - .005, .02, mat('#c2dfda', .6), 0) for x in range(330, 790, 90)]
    rect(60, 62, 230, 44, MUR - .06, .06, mat('#f7c93a', .5, coat=.3), .02); texte('LUNETTES OBLIGATOIRES', X(175, MUR), MUR - .08, Z(84, MUR), .26, mat('#2a2a30', .6), 2.8, .008)
    rect(340, 60, 420, 100, MUR - .5, .5, mat('#f6fafb', .45, coat=.2), .03); [rect(348 + i * 104, 68, 96, 84, MUR - .515, .02, mat('#bfe0ea', .15, alpha=.35, coat=.8), .01) for i in range(4)]; r = random.Random(3)
    for i in range(16): x = X(362 + i * 25, 11.7); c = r.choice(['#4fd1c5', '#f56565', '#9f7aea', '#f6ad55', '#63b3ed']); cyl(x, 11.6, Z(146, 11.6) + .12, .08, .24, mat(c, .2, coat=.8)); cyl(x, 11.6, Z(146, 11.6) + .28, .04, .08, mat('#ffffff', .5))
    chd = 11.6; rect(690, 170, 60, 70, chd, .4, mat('#e8eef2', .4), .02)
    def paillasse():
        d = 9.7; rect(70, 246, 860, 14, d - .3, 1.0, mat('#39475a', .25, coat=.6), .03); rect(86, 260, 828, 78, d - .2, .8, mat('#eef3f6', .5, coat=.2), .03)
        for i in range(6): rect(96 + i * 136, 268, 126, 62, d - .23, .05, mat('#7fb8c4', .5, coat=.3), .02); rect(146 + i * 136, 276, 26, 5, d - .28, .04, mat('#d9dee6', .3, .9), .01)
        g = lambda: mat('#e9f7ff', .05, alpha=.28, coat=1); zt = Z(246, d - .1)
        for x, c in ((200, '#2fd0c0'), (260, '#f25a5a'), (600, '#a06af5'), (680, '#ffa53a')):
            u = X(x, d); tour(u, d, zt, [(0, .01), (.25, .01), (.27, .04), (.09, .36), (.085, .56), (.11, .58)], g()); tour(u, d, zt, [(0, .02), (.235, .02), (.245, .05), (.18, .18), (0, .185)], mat(c, .2, coat=.8, emi=.25))
        u = X(790, d); tour(u, d, zt, [(0, 0), (.2, 0), (.2, .05), (.05, .08), (.05, .5), (0, .5)], mat('#e8ecf2', .35, coat=.4)); cyl(u - .1, d, zt + .55, .06, .4, mat('#2e3a50', .3, coat=.5), rot=(0, .5, 0)); bloc(u - .04, d, zt + .22, .3, .24, .03, mat('#2e3a50', .4), .01)
        [cyl(X(120 + i * 12, d), d, zt + .15, .035, .28, mat(c, .15, alpha=.75, coat=1), v=16) for i, c in enumerate(['#ff7a9a', '#5ad0f0', '#ffe05a', '#7ae08a'])]; bloc(X(138, d), d, zt + .1, .62, .16, .04, bois('#c08a50'), .01)
    avant(paillasse); eclairage(1, '#f4f8ff', 875)
def stage():
    mur('#dceff5', [(60, 50, 160, 130)]); tuiles('#e6eef2', '#d5e2e9'); plinthe('#8fc4d6'); fenetre(60, 50, 160, 130); rect(-200, 196, 1400, 10, MUR - .05, .06, mat('#7fc0d4', .5), .02)
    rect(560, 80, 120, 80, MUR - .3, .2, mat('#2a3248', .4, coat=.5), .04); rect(568, 88, 104, 58, MUR - .315, .02, mat('#0a1c1c', .2, coat=.6), .004); [cyl(X(590 + i * 20, 11.7), 11.68, Z(153, 11.7), .03, .03, mat(c, .4, emi=1.5), rot=(math.pi / 2, 0, 0)) for i, c in enumerate(['#5fe1a0', '#ffcf5c', '#ff7a7a'])]
    rect(330, 70, 150, 100, MUR - .06, .06, mat('#ffffff', .5), .02); [rect(342, 84 + i * 18, 60 + (i * 31 % 60), 6, MUR - .075, .02, mat(['#4f9bd9', '#aab8c8', '#aab8c8', '#7fc48a'][i], .6), .002) for i in range(4)]
    d = 10.6; b = mat('#ffffff', .7, bump=.06, sub=.05); ac = mat('#c4ccd6', .3, .9)
    bloc(X(750, d), d, .52, 3.6, 1.3, .16, mat('#8fb8cc', .4, coat=.3), .05); bloc(X(750, d), d, .68, 3.5, 1.24, .2, b, .09); bloc(X(645, d), d, .86, .8, .95, .2, b, .1); bloc(X(795, d), d - .02, .75, 2.4, 1.32, .16, mat('#7fd0d8', .75, bump=.06), .07); bloc(X(715, d), d - .02, .77, .35, 1.34, .16, b, .07)
    for s in (-1, 1): bloc(X(750, d) + s * 1.82, d, .8, .08, 1.3, .75, mat('#eef3f7', .4, coat=.3), .04); [cyl(X(750, d) + s * 1.5, d + t * .5, .22, .035, .4, ac) for t in (-1, 1)]; [bille(X(750, d) + s * 1.5, d + t * .5, .06, .07, mat('#3a4250', .5)) for t in (-1, 1)]
    u = X(945, 11.2); cyl(u, 11.2, 1.25, .025, 2.4, ac); tore(u, 11.2, .06, .25, .03, ac); bloc(u, 11.15, 2.2, .26, .1, .42, mat('#cfeeff', .1, alpha=.6, coat=1), .05); d2 = 11.4; rect(480, 236, 66, 64, d2, .4, mat('#f4f8fa', .45, coat=.3), .03); rect(486, 254, 54, 3, d2 - .01, .02, ac, .002); plante(X(513, d2), d2 + .2, Z(236, d2), .55)
    eclairage(1, '#f6faff', 140)
def biblio():
    mur('#ecdcbc'); parquet('#a8744a'); r = random.Random(9); m = bois('#8a5a36'); d = 11.3; rect(16, 14, 968, 286, d + .4, .2, bois('#6d4429'), .02)
    for y in (24, 94, 164, 234, 292): rect(14, y, 972, 9, d, .5, m, .02)
    for i in range(6): rect(12 + i * 193, 10, 10, 290, d - .02, .5, m, .02)
    for y in (94, 164, 234):
        for i in range(5): rangee(26 + i * 193, 200 + i * 193, y, d + .02, r, 1.15)
    for i in range(5): rangee(26 + i * 193, 200 + i * 193, 292, d + .02, r, 1.1)
    d2 = 10.9; bois2 = bois('#c08a52'); [fil([(X(560, d2) + s * .26, d2 - .5, 0), (X(560, d2) + s * .2, d2 + .3, 3.3)], .035, bois2) for s in (-1, 1)]; [cyl(X(560, d2), d2 - .5 + .8 * i / 9, .35 + i * .33, .025, .46, bois2, rot=(0, math.pi / 2, 0)) for i in range(9)]
    chaise(330, 360, '#9a4a3a'); chaise(700, 360, '#9a4a3a', -1); eclairage(.8, '#ffe6bc'); [point((X(x, 9.5), 9.5, 3.1), 60, '#ffc878') for x in (250, 750)]
    def table():
        d = 8.5; w = bois('#b67a48', r=.3); bloc(X(530, d), d, .62, 5.4, .95, .08, w, .035); [bloc(X(x, d), d + t * .3, .3, .12, .12, .6, w, .03) for x in (285, 775) for t in (-1, 1)]; z = .66; u = X(520, d)
        tour(u, d + .1, z, [(0, 0), (.16, 0), (.16, .03), (.03, .05), (.025, .34), (0, .34)], mat('#d9a441', .28, 1)); tour(u, d + .1, z + .3, [(0, .16), (.08, .16), (.26, .02), (.27, 0), (.25, .01), (.07, .14)], mat('#2f8f5b', .3, coat=.7)); point((u, d + .05, z + .32), 14, '#ffd890', .06)
        bloc(X(420, d), d - .1, z + .01, .34, .24, .012, mat('#ffffff', .8), .003, .1); [bloc(X(610, d), d + .05, z + .03 + i * .055, .36 - i * .03, .26, .05, mat(c, .5, coat=.2), .012, .1 * i) for i, c in enumerate(['#2f6f9f', '#c0563f', '#e0a43a'])]; cyl(X(470, d), d - .2, z + .06, .05, .12, mat('#ffffff', .4, coat=.5))
    avant(table)
def chambre():
    mur('#cfdcf4', [(40, 40, 170, 130)]); parquet('#c4946a'); plinthe(); fenetre(40, 40, 170, 130, rideau='#f3a6b8')
    cadre_mur(385, 66, 84, 112, '#ec5f8a'); e = [(X(427, MUR) + (.42 if i % 2 == 0 else .18) * math.sin(i * math.pi / 5), Z(122, MUR) + (.42 if i % 2 == 0 else .18) * math.cos(i * math.pi / 5)) for i in range(10)]
    def et(b): bmesh.ops.recalc_face_normals(b, faces=[bmesh.ops.extrude_face_region(b, geom=[b.faces.new([b.verts.new((p[0], 0, p[1])) for p in e])])['geom'][0]] if 0 else [b.faces.new([b.verts.new((p[0], 0, p[1])) for p in e])])
    o = objet(et, (0, MUR - .09, 0)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; pose(o, mat('#ffffff', .5), False)
    rect(500, 120, 150, 8, MUR - .4, .4, bois('#d9a870'), .02); rangee(508, 590, 120, MUR - .38, random.Random(5), .9); plante(X(622, 11.75), 11.78, Z(120, 11.75), .5); [cadre_mur(700 + i * 66, 60 + (i % 2) * 16, 50, 60, c, '#e8c890') for i, c in enumerate(['#ffd166', '#7fc8a9', '#8fa8f0'])]
    pts = [(500 + i * 24, 34 + 12 * math.sin(i * math.pi / 3) ** 2) for i in range(20)]; fil([(X(a, 11.8), 11.85, Z(b, 11.8)) for a, b in pts], .008, mat('#5a5a5a')); [bille(X(a, 11.8), 11.83, Z(b + 5, 11.8), .045, mat('#ffd98a', .4, emi=6)) for a, b in pts]
    d = 10.6; b = bois('#a87242'); x0, x1 = X(575, d), X(945, d); w = x1 - x0; c = (x0 + x1) / 2
    bloc(c, d, .2, w, 1.7, .16, b, .04); [bloc(x, d, .12, .14, 1.7, .24, b, .03) for x in (x0 + .1, x1 - .1)]; bloc(x0, d, .62, .14, 1.8, 1.05, b, .05); bloc(x1, d, .4, .12, 1.8, .65, b, .05); bl = mat('#ffffff', .75, bump=.05, sub=.05)
    bloc(c, d, .36, w - .2, 1.62, .2, bl, .09); bloc(x0 + .62, d + .05, .56, .8, 1.2, .24, bl, .12); bloc(c + .75, d + .08, .49, w - 1.75, 1.5, .1, mat('#5b8def', .8, bump=.08, sub=.05), .05); bloc(x0 + 1.35, d + .08, .5, .35, 1.52, .1, mat('#dfe9ff', .8), .05)
    dt = 10.9; m = bois('#d29a62'); bloc(X(210, dt), dt, .72, 3.2, .9, .08, m, .03); bloc(X(105, dt), dt, .34, .8, .8, .68, mat('#f6f0e4', .5, coat=.2), .03); [bloc(X(105, dt), dt - .41, .18 + i * .22, .7, .03, .19, mat('#fffaf0', .5), .015) for i in range(3)]; [bille(X(105, dt), dt - .45, .18 + i * .22, .03, mat('#d9a441', .3, 1)) for i in range(3)]; [bloc(X(325, dt), dt + s * .35, .34, .08, .08, .68, m, .02) for s in (-1, 1)]
    z = .76; bloc(X(215, dt), dt - .05, z + .015, .85, .5, .03, mat('#aab2c0', .3, .8), .012); rect(170, 191, 90, 54, dt + .2, .03, mat('#2a3142', .35, coat=.5), .02); tour(X(120, dt), dt + .1, z, [(0, 0), (.14, 0), (.14, .03), (.02, .05), (.02, .4), (0, .4)], mat('#ec5f8a', .35, coat=.6)); tour(X(120, dt), dt + .1, z + .36, [(0, .2), (.07, .2), (.2, 0), (.19, .01), (.05, .18)], mat('#ec5f8a', .35, coat=.6)); point((X(120, dt), dt + .05, z + .36), 10, '#ffdca0', .05)
    cyl(X(300, dt), dt, z + .1, .08, .2, mat('#ffd166', .4, coat=.5)); [cyl(X(300 + i * 3 - 4, dt), dt, z + .24, .012, .22, mat(k, .5), rot=(.1 * i, .12 * i - .1, 0), bev=0, v=8) for i, k in enumerate(['#e4572e', '#4f86ec', '#2fae78'])]
    rect(472, 240, 70, 8, dt - .05, .62, m, .02); rect(477, 248, 60, 64, dt, .52, mat('#f6f0e4', .5, coat=.2), .03); [(rect(482, 254 + i * 28, 50, 24, dt - .03, .04, mat('#fffaf0', .5), .012), bille(X(507, dt), dt - .05, Z(266 + i * 28, dt), .03, mat('#d9a441', .3, 1))) for i in range(2)]
    chaise(220, 360, '#ec5f8a'); td = 9.2; [cyl(X(520, td), td, .012 + i * .003, 1.45 - i * .28, .02, mat(k, .95, bump=.4), v=64) for i, k in enumerate(['#8b5cf6', '#f3ecff', '#a98bf8', '#f3ecff', '#8b5cf6'])]
    eclairage(.95, '#fff0dc', 125)
    def couette():
        bl2 = mat('#5b8def', .8, bump=.08, sub=.05); o = bloc(c + .72, d - .72, .52, w - 1.7, .5, .52, bl2, .2, seg=6); bloc(x0 + 1.32, d - .72, .53, .36, .52, .53, mat('#dfe9ff', .8), .16, seg=5)
    avant(couette)
def cafe():
    mur('#8f4f34'); r = random.Random(1)
    for j in range(17):
        for i in range(-13, 14): bloc(i * .8 + (j % 2) * .4, MUR - .02, .14 + j * .27, .77, .1, .245, mat(teinte('#a86b52', r.choice([.86, .94, 1, 1.07, 1.15])), .85, bump=.25), .02, seg=2)
    parquet('#80563a'); rect(36, 12, 228, 118, MUR - .16, .1, bois('#6d4429'), .03); rect(44, 20, 212, 102, MUR - .17, .02, mat('#26282c', .85), .004); W = mat('#f8ecd2', .7, emi=.3); texte('MENU', X(150, MUR), MUR - .19, Z(40, MUR), .32, W, None, .004); texte('Latté 4,75 $', X(150, MUR), MUR - .19, Z(72, MUR), .25, W, None, .004); texte('Muffin 3,25 $', X(150, MUR), MUR - .19, Z(99, MUR), .25, W, None, .004)
    d = 11; rect(36, 206, 256, 94, d - .4, .9, bois('#7a4a2c', 'z'), .04); rect(28, 196, 272, 13, d - .5, 1.05, bois('#d2a06a'), .03); z = Z(196, d - .5); u = X(110, d)
    ac = mat('#d5dae2', .22, .95); bloc(u, d, z + .3, .85, .5, .55, ac, .06); bloc(u, d, z + .62, .9, .55, .08, mat('#c0392b', .3, coat=.7), .03); [cyl(u + s * .2, d - .3, z + .32, .05, .1, mat('#2a2a2a', .4)) for s in (-1, 1)]; [cyl(u - .3 + i * .2, d, z + .72, .07, .11, mat('#ffffff', .3, coat=.6), .055) for i in range(4)]
    tour(X(205, d), d, z, [(0, .1), (.32, .1), (.33, .12), (.04, .09), (.05, .02), (.18, 0), (0, 0)], mat('#ffffff', .3, coat=.6)); [(cyl(X(205, d) + math.cos(a) * .16, d + math.sin(a) * .14, z + .17, .06, .11, mat('#e8d8c0', .7), .085), bille(X(205, d) + math.cos(a) * .16, d + math.sin(a) * .14, z + .25, 1, mat('#a0642e', .7, bump=.3), (.105, .105, .08))) for a in [i * math.tau / 5 for i in range(5)]]; bille(X(205, d), d, z + .1, 1, mat('#dff2ff', .05, alpha=.16, coat=1), (.36, .36, .34))
    rect(330, 96, 300, 8, MUR - .4, .4, bois('#6d4429'), .02); [cyl(X(350 + i * 26, 11.7), 11.75, Z(96, 11.7) + .1, .085, .2, mat(k, .35, coat=.6)) for i, k in enumerate(['#ffffff', '#e4572e', '#f2c14e', '#3aa6a0', '#ffffff'])]; plante(X(500, 11.7), 11.75, Z(96, 11.7), .55); plante(X(590, 11.7), 11.75, Z(96, 11.7), .45)
    rect(756, 56, 108, 82, MUR - .2, .14, mat('#3a2a1e', .5, coat=.2), .015); rect(763, 63, 94, 68, MUR - .21, .02, mat('#f0d9a8', .7), .004); [cyl(X(810, MUR), MUR - .23, Z(100, MUR), .3 - i * .1, .02, mat(k, .6), rot=(math.pi / 2, 0, 0)) for i, k in enumerate(['#c0563f'])]; cyl(X(810, MUR), MUR - .25, Z(100, MUR), .16, .02, mat('#5a3420', .6), rot=(math.pi / 2, 0, 0)); plante(X(935, 11.3), 11.3, 0, 1.5, n=30)
    ban = mat('#3f7f6a', .85, bump=.12); [tour(X(x, 9.1), 9.1, 0, [(0, 0), (.2, 0), (.2, .03), (.04, .05), (.04, .26), (.24, .27), (.26, .32), (.22, .36), (0, .37)], ban) for x in (520, 670, 820)]
    [(cyl(X(x, 10), 10, 3.6, .01, 1.4, mat('#222222'), bev=0, v=8), tour(X(x, 10), 10, 2.72, [(.02, .3), (.08, .28), (.24, .04), (.25, 0), (.23, .02), (.06, .26)], mat('#d9a441', .3, 1)), bille(X(x, 10), 10, 2.76, .09, mat('#ffdf9a', .4, emi=7)), point((X(x, 10), 10, 2.6), 45, '#ffbe70')) for x in (420, 670, 900)]
    eclairage(.75, '#ffdcae')
    def table():
        d = 8.35; w = bois('#a86c3c', r=.28); u = X(672, d); o = cyl(u, d, .66, 1.08, .07, w, bev=.03, v=72); o.scale = (1, .46, 1); cyl(u, d, .33, .06, .62, mat('#2a2a2e', .4, .6)); tour(u, d, 0, [(0, .06), (.1, .06), (.34, .02), (.34, 0), (0, 0)], mat('#2a2a2e', .4, .6)); z = .7
        for x, k in ((600, '#e4572e'), (680, '#ffffff'), (750, '#3aa6a0')): v = X(x, d); cyl(v, d, z + .01, .13, .02, mat('#ffffff', .3, coat=.6)); cyl(v, d, z + .09, .06, .14, mat(k, .3, coat=.7), .075); cyl(v, d, z + .155, .062, .006, mat('#5a3420', .4), bev=0); tore(v + .085, d, z + .09, .04, .012, mat(k, .3, coat=.7), (math.pi / 2, 0, 0))
    avant(table)
def gym():
    mur('#e4e8f0'); m = '#dda868'; parquet(m); rect(-300, 206, 1600, 94, MUR - .1, .12, bois('#e0b070', 'z'), .02); rect(-300, 196, 1600, 10, MUR - .13, .14, mat('#e4572e', .4, coat=.4), .02)
    L = mat('#ffffff', .5, coat=.2); [bloc(0, y, .003, 22, .07, .004, L, 0) for y in (8.0, 11.2)]; tore(X(500, 9.7), 9.7, .0, 1.4, .025, mat('#e4572e', .5))
    for i in range(4): rect(70 + i * 90, 120, 78, 70, MUR - .06, .06, mat('#bfe2ff', .2, coat=.8, emi=.35), .02); rect(66 + i * 90, 116, 86, 5, MUR - .1, .1, mat('#8a94a6', .4), .01)
    rect(470, 60, 190, 74, MUR - .2, .2, mat('#1f2536', .4, coat=.4), .04); LED = mat('#ff6a3a', .4, emi=4); texte('42 : 38', X(565, MUR), MUR - .23, Z(98, MUR), .55, LED, None, .004)
    [rect(690 + i * 46, 30, 34, 62 + (i % 2) * 8, MUR - .06, .04, mat(k, .8, bump=.08), .01) for i, k in enumerate(['#4f86ec', '#f2a024'])]
    d = 10.7; u = X(860, d); g = mat('#6a7486', .35, .8); cyl(u + .3, d + .4, 1.6, .08, 3.2, g); fil([(u + .3, d + .4, 2.9), (u + .1, d + .3, 3.05), (u - .25, d, 2.95)], .06, g); bloc(u - .35, d, 3.0, 1.5, .06, 1.0, mat('#ffffff', .3, alpha=.92, coat=.6), .03); [bloc(u - .35 + a, d - .035, 2.85 + b, w, .02, h, mat('#e4572e', .5), .003) for a, b, w, h in ((0, .24, .6, .05), (0, -.2, .6, .05), (-.28, .02, .05, .48), (.28, .02, .05, .48))]
    tore(u - .35, d - .32, 2.62, .26, .025, mat('#f05a28', .4, coat=.5)); [fil([(u - .35 + .26 * math.cos(a), d - .32 + .26 * math.sin(a), 2.61), (u - .35 + .2 * math.cos(a + s * .4), d - .32 + .2 * math.sin(a + s * .4), 2.35), (u - .35 + .13 * math.cos(a), d - .32 + .13 * math.sin(a), 2.12)], .007, mat('#ffffff', .8)) for a in [i * math.tau / 10 for i in range(10)] for s in (-1, 1)]
    b = 11.3; bloc(X(110, b), b, .3, 2.6, .5, .08, bois('#c98a4c'), .03); [bloc(X(110, b) + s, b, .14, .08, .4, .28, g, .02) for s in (-1, 1)]; bloc(X(70, b), b, .46, .5, .34, .26, mat('#8b5cf6', .8, bump=.1), .1); [bille(X(170 + i * 22, b), b - .1, .15 if i < 2 else .4, .15, mat(k, .6, bump=.15)) for i, k in enumerate(['#e8742c', '#f2c14e'])]
    eclairage(1.05, '#fff6e8')
def travail():
    mur('#eaf3ec'); tuiles('#e8ecef', '#d5dce0'); r = random.Random(6); m = mat('#f2f5f7', .4, coat=.3); d = 11.2; rect(34, 20, 392, 280, d + .4, .1, mat('#dfe6ea', .5), .02)
    [rect(30 + i * 390, 14, 10, 288, d - .05, .5, m, .02) for i in range(2)]; P = ['#e4572e', '#f2a024', '#4f86ec', '#2fae78', '#8b5cf6', '#ec5f8a', '#ffd166', '#3aa6a0']
    for y in (84, 156, 228, 294):
        rect(36, y, 388, 8, d - .05, .5, m, .02); rect(40, y + 1, 380, 6, d - .07, .02, mat('#ffcf3a', .5), .003); x = 46
        while x <= 402:
            k = r.choice(P); n = r.randint(1, 3); t = r.random(); w = 20 + r.random() * 8
            for _ in range(n):
                if x > 402: break
                u = X(x + w / 2, d); z = Z(y, d - .05); h = .36 + r.random() * .06 if t < .4 else .5
                if t < .4: bloc(u, d + .12, z + .26, w * d / F * .9, .22, .5, mat(k, .5, coat=.25), .02); bloc(u, d + .008, z + .3, w * d / F * .6, .01, .16, mat('#ffffff', .6), .003)
                elif t < .7: cyl(u, d + .12, z + .19, .12, .36, mat(k, .3, coat=.6)); cyl(u, d + .12, z + .19, .122, .14, mat('#ffffff', .5), bev=0)
                else: tour(u, d + .12, z, [(0, 0), (.1, 0), (.11, .02), (.11, .28), (.04, .38), (.04, .46), (0, .47)], mat(k, .15, coat=.9)); cyl(u, d + .12, z + .47, .045, .05, mat('#ffffff', .4))
                x += w + 2
    rect(470, 40, 330, 54, MUR - .16, .14, mat('#2f8f5b', .4, coat=.4), .04); texte('BIENVENUE', X(635, MUR), MUR - .19, Z(67, MUR), .5, mat('#ffffff', .5, emi=.5), None, .015); [cadre_mur(500 + i * 100, 120, 78, 56, k) for i, k in enumerate(['#ffd166', '#ffb4a2'])]; [texte(t, X(539 + i * 100, MUR), MUR - .1, Z(148, MUR), .3, mat('#c0392b', .6), None, .006) for i, t in enumerate(['2 / 5 $', '−20 %'])]
    rect(850, 60, 130, 240, MUR - .55, .55, mat('#5a6a7c', .4, coat=.4), .04); rect(860, 74, 110, 214, MUR - .56, .02, mat('#d8f0ff', .1, emi=.9), .004); [rect(860, 74 + j * 54, 110, 4, MUR - .6, .05, m, .004) for j in range(1, 4)]; [cyl(X(870 + i * 15, 11.42), 11.4, Z(126 + j * 54, 11.42) + .14, .055, .26, mat(P[(i + j * 3) % 8], .25, coat=.8), v=20) for i in range(7) for j in range(4)]
    eclairage(1, '#fbfdff')
    def comptoir():
        d = 9.0; g = mat('#2f9f66', .4, coat=.4); rect(484, 246, 372, 106, d - .1, .8, g, .05); rect(470, 236, 400, 15, d - .25, 1.05, mat('#f3f5f6', .3, coat=.5), .04); [rect(500 + i * 90, 268, 76, 66, d - .13, .05, mat('#37b577', .4, coat=.4), .02) for i in range(4)]; z = Z(236, d - .25); u = X(560, d)
        bloc(u, d + .1, z + .06, .62, .5, .12, mat('#2a3142', .4, coat=.4), .03); bloc(u, d + .22, z + .34, .56, .07, .38, mat('#2a3142', .4, coat=.4), .03); bloc(u, d + .18, z + .34, .48, .01, .3, mat('#62e6a6', .4, emi=1.4), .003); bloc(X(712, d), d, z + .012, .7, .4, .024, mat('#20242c', .15, coat=.9), .006); tour(X(800, d), d + .1, z, [(0, 0), (.1, 0), (.12, .24), (.1, .22), (0, .02)], mat('#ffffff', .3, alpha=.6, coat=.8)); [bille(X(800, d) + r.gauss(0, .04), d + .1 + r.gauss(0, .03), z + .1 + i * .022, .035, mat(P[i % 8], .3, coat=.6)) for i in range(9)]
    avant(comptoir)
LIEUX = dict(classe=classe, info=info, labo=labo, stage=stage, biblio=biblio, chambre=chambre, cafe=cafe, gym=gym, travail=travail)
EXPO = dict(cafe=1.2, biblio=1.25, labo=.7, stage=.7, travail=.75, info=.85)
def interieur(job):
    nom = job.split('-')[0]; AV.clear(); LIEUX[nom](); dev = job.endswith('-av'); av = set(o.name for o in AV)
    for o in list(COL.all_objects):
        if o.type in ('MESH', 'CURVE', 'FONT') and (o.name in av) != dev and not (nom == 'chambre' and not dev): o.visible_camera = False
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * F / 1000; c.shift_y = -(190 - HOR) / 1000; S.camera = o
    r = S.render; r.resolution_x, r.resolution_y, r.resolution_percentage = 1000, 380, int(100 * ECH); S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = EXPO.get(nom, 1.05) - 1.05

# ============================================================ Rue : vue droite légèrement plongeante, 100 pixels = 1 unité, sol à z = 0
def ortho(x, y, z, larg_u, rx, ry, plong):
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); COL.objects.link(o); cam.type = 'ORTHO'; cam.ortho_scale = larg_u if rx >= ry else larg_u * ry / rx; a = math.radians(plong); o.rotation_euler = (math.pi / 2 - a, 0, 0); o.location = (x, y * math.cos(a), z + 20 * math.sin(a)); cam.clip_end = 200; S.camera = o
    r = S.render; r.resolution_x, r.resolution_y, r.resolution_percentage = int(rx), int(ry), 100
CADRES = {}                                               # nom : (x0, y0, largeur, hauteur) en pixels autour du pied du bâtiment
def R(x, y, w, h, ep, m, av=0, bev=.02): return bloc((x + w / 2) / 100, -av / 100 + ep / 200, -(y + h / 2) / 100, w / 100, ep / 100, h / 100, m, bev)
BL = lambda: mat('#ffffff', .45, coat=.25)
GL = lambda: mat('#9fd0f2', .08, coat=1, emi=.12)
def fen(x, y, w, h, av=0, c=None):
    m = c or BL(); R(x, y, w, h, 4, GL(), av + 1, .003)
    for a in ((x - 4, y - 4, w + 8, 5), (x - 4, y + h - 1, w + 8, 5), (x - 4, y, 5, h), (x + w - 1, y, 5, h), (x + w / 2 - 1.5, y, 3, h), (x, y + h / 2 - 1.5, w, 3)): R(*a, 6, m, av + 4, .008)
    R(x - 7, y + h + 3, w + 14, 5, 12, m, av + 9, .01)
NEI = lambda: mat('#f6f9ff', .8, bump=.15, sub=.12, ech=.6)
def neige(x, y, w, ep, av, e=8): R(x, y - e * .6, w, e, ep, NEI(), av, .035)
def briques(x, y, w, h, c, av=0):
    r = random.Random(int(x) + 9); n = int(h / 8)
    for j in range(n):
        u = x - (j % 2) * 9
        while u < x + w: a, b = max(u, x), min(u + 17, x + w); b - a > 2 and R(a, y + j * h / n, b - a, h / n - 1, 4, mat(teinte(c, r.choice([.88, .95, 1, 1.06, 1.13])), .85, bump=.2), av + 1, .006); u += 18
def buisson(x, k=1, h=False): r = random.Random(int(x)); [bille(x / 100 + r.gauss(0, .1) * k, -.22 + r.gauss(0, .05), .12 * k + r.random() * .12 * k, (.1 + r.random() * .05) * k, NEI() if h and i > 7 else mat(r.choice(['#4c9a50', '#5cae5c', '#3f8a48']), .75, bump=.6, ech=1.5)) for i in range(12)]
def toit2(x0, x1, y0, yh, prof, c, deb=12, h=False):      # toit à deux pans vu de face (pignon) : triangle plein débordant, tuiles sur les rives
    m = mat(c, .6, bump=.1, coat=.1); cx = (x0 + x1) / 2
    def f(b, a=0): vs = [b.verts.new((p[0] / 100, 0, -p[1] / 100)) for p in ((x0, y0), (x1, y0), (cx, yh))]; q = bmesh.ops.extrude_face_region(b, geom=[b.faces.new(vs)]); bmesh.ops.translate(b, vec=(0, prof / 100, 0), verts=[v for v in q['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    o = objet(f, (0, 0, 0)); pose(o, mat('#f6dfbd', .8, bump=.06), False); L = math.hypot(cx - x0, y0 - yh) / 100 + deb / 100; a = math.atan2(y0 - yh, cx - x0)
    o = cyl(cx / 100, prof / 200 - .1, -yh / 100 + .045, .075, prof / 100 + .32, m, rot=(math.pi / 2, 0, 0)); h and cyl(cx / 100, prof / 200 - .1, -yh / 100 + .12, .09, prof / 100 + .3, NEI(), rot=(math.pi / 2, 0, 0), bev=.03)
    for s in (-1, 1):
        mx, mz = (cx + s * (x1 - cx) * .5) / 100 + s * deb / 200 * math.cos(a), (-(y0 + yh) / 2) / 100 - deb / 200 * math.sin(a); g = [bloc(mx, prof / 200 - .1, mz + .05, L, prof / 100 + .3, .09, m, .02)]
        if h: g.append(bloc(mx, prof / 200 - .1, mz + .13, L * .97, prof / 100 + .28, .1, NEI(), .045))
        tourne(g, mx, 0, mz, 'Y', s * a)
def maison(h):
    R(-70, -105, 140, 105, 120, mat('#f6dfbd', .85), 0); [R(-70, -100 + i * 9, 140, 7.6, 3, mat('#f8e4c6', .7), 2, .01) for i in range(12)]; [R(x, -106, 7, 106, 6, BL(), 4) for x in (-73, 66)]; bloc(.48, .5, 1.62, .2, .2, .55, mat('#a4492f', .8, bump=.3), .02); bloc(.48, .5, 1.92, .26, .26, .07, mat('#c9b8a0', .7), .02); h and bloc(.48, .5, 1.98, .24, .24, .08, NEI(), .035)
    toit2(-84, 84, -104, -166, 120, '#c4553f', h=h); cyl(0, -.03, 1.26, .12, .06, GL(), rot=(math.pi / 2, 0, 0)); tore(0, -.06, 1.26, .125, .025, BL(), (math.pi / 2, 0, 0))
    R(-18, -62, 36, 62, 6, BL(), 5); R(-14, -58, 28, 58, 5, mat('#3f7f6a', .4, coat=.4), 8); [R(-10, -52 + i * 26, 20, 19, 2, mat('#4a9079', .4, coat=.4), 9, .008) for i in range(2)]; bille(.09, -.12, .28, .025, mat('#e8bd4a', .25, 1)); fen(-58, -88, 30, 34); fen(28, -88, 30, 34)
    [R(x, -48, 6, 36, 4, mat('#4f86ec', .5), 6, .01) for x in ()]; R(-34, -70, 68, 6, 34, mat('#c4553f', .6), 32); h and neige(-34, -72, 68, 34, 32); [cyl(s * .3, -.28, .34, .025, .68, BL()) for s in (-1, 1)]; R(-30, -6, 60, 6, 40, mat('#b9a88f', .8), 38); [buisson(x, .9, h) for x in (-54, 50)]; R(-62, -56, 38, 8, 12, bois('#a87242'), 14); [bille(-.58 + i * .06, -.12, .6, .04, mat(['#ff6a8a', '#ffd24a', '#ffffff'][i % 3], .6)) for i in range(6) if not h]
def campus(t, h):
    P = mat('#efe6d3', .75, bump=.05); B = mat('#fbf7ee', .55, coat=.1); R(-175, -150, 350, 150, 130, P, 0); R(-182, -156, 364, 10, 150, B, 8); h and neige(-180, -160, 360, 140, 6); [R(-175, -12 - i * 0, 350, 12, 6, mat('#cdbfa3', .8), 5) for i in range(1)]
    [fen(x - 14, y, 28, 32, 1) for x in (-150, 150) for y in (-128, -76)]; R(-128, -152, 256, 152, 30, P, 26)
    [fen(x - 11, y, 22, 32, 27) for x in (-88, -44, 44, 88) for y in (-126, -76)]; toit2(-135, 135, -152, -200, 70, '#c9bb9e', 6, h); o = CUR[-1]
    for g in (0,): bpy.context.view_layer.update()
    R(-138, -154, 276, 22, 26, mat('#33588f', .45, coat=.3), 58); texte(t, 0, -.6, 1.43, .17, mat('#ffffff', .4, emi=.3), 2.3, .02); D = (math.pi / 2, 0, 0); cyl(0, -.1, 1.72, .14, .1, mat('#33588f', .4, coat=.4), rot=D); cyl(0, -.16, 1.72, .115, .02, mat('#ffffff', .5), rot=D); R(-1, -180, 2, 9, 1, mat('#222222'), 18.5, 0); R(0, -173, 7, 2, 1, mat('#222222'), 18.5, 0)
    for x in (-110, -66, -22, 22, 66, 110): tour(x / 100, -.44, .14, [(0, 0), (.1, 0), (.1, .05), (.075, .08), (.075, .6), (.065, 1.1), (.09, 1.13), (.1, 1.18), (0, 1.18)], B, 28)
    R(-27, -70, 54, 58, 8, B, 32); R(-22, -64, 44, 52, 6, bois('#7a4f30', 'z'), 35); R(-1, -64, 2, 52, 3, mat('#3f2a1a'), 37, 0); [bille(s * .05, -.4, .36, .022, mat('#e8bd4a', .25, 1)) for s in (-1, 1)]; [R(-140 - i * 8, -14 + i * 5, 280 + i * 16, 5, 30, mat(teinte('#d9cfbb', 1 - i * .04), .8, bump=.06), 58 + i * 9, .012) for i in range(3)]
    g = mat('#c8ced8', .3, .9); cyl(1.98, -.2, 1.25, .022, 2.5, g); bille(1.98, -.2, 2.52, .04, mat('#e8bd4a', .25, 1)); n = 14; vs = [(2.0 + .46 * i / n, -.2 + .05 * math.sin(i * .55), z) for z in (2.46, 2.16) for i in range(n + 1)]; me = bpy.data.meshes.new('d'); me.from_pydata(vs, [], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]); o = bpy.data.objects.new('d', me); COL.objects.link(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .012; pose(o, mat('#1f5fbf', .7))
    [bloc(2.23, -.235 + .0, 2.31, .46, .1, .06, mat('#ffffff', .7), 0), bloc(2.2, -.235, 2.4, .06, .1, .13, mat('#ffffff', .7), 0), bloc(2.2, -.235, 2.22, .06, .1, .13, mat('#ffffff', .7), 0)]; [buisson(x, 1.1, h) for x in (-168, 164)]
def auvent(x0, x1, y, prof, c1, c2, n, h=False):
    w = (x1 - x0) / n
    for i in range(n):
        m = mat(c1 if i % 2 == 0 else c2, .7, bump=.06); g = [bloc((x0 + (i + .5) * w) / 100, -prof / 200, 0, w / 100, prof / 100 + .04, .025, m, .008)]; tourne(g, 0, 0, 0, 'X', .55); [setattr(o, 'location', o.location) for o in g]; bpy.context.view_layer.update()
        for o in g: o.matrix_world = Matrix.Translation((0, -.04, -y / 100)) @ o.matrix_world
        bille((x0 + (i + .5) * w) / 100, -.04 - prof / 100 * math.cos(.55), -y / 100 - prof / 100 * math.sin(.55), 1, m, (w / 200, .015, .05))
def cafe_rue(h):
    briques(-80, -140, 160, 140, '#c07a50'); R(-80, -140, 160, 140, 120, mat('#8a5236', .9), -3); R(-86, -148, 172, 10, 134, mat('#5b3a26', .6), 8); h and neige(-84, -152, 168, 126, 6); R(-78, -138, 156, 20, 6, bois('#5b3a26'), 7); texte('CAFÉ', 0, -.12, 1.28, .17, mat('#ffe8c2', .4, emi=.8), None, .02); auvent(-80, 80, -114, 30, '#d9483b', '#ffffff', 8); R(-68, -86, 82, 64, 4, mat('#f6d6a0', .2, coat=1, emi=.35), 3, .003); D = bois('#5b3a26')
    [R(*a, 7, D, 7, .01) for a in ((-72, -90, 90, 5), (-72, -24, 90, 6), (-72, -88, 5, 66), (13, -88, 5, 66), (-30, -88, 4, 66))]; [bille(x / 100, -.09, .32, 1, mat('#7a4a2c', .7), (.09, .03, .09)) for x in (-50, -10)]; [cyl(x / 100, -.08, .36, .035, .07, mat('#ffffff', .4, coat=.5), .045) for x in (-50, -10)]; R(24, -74, 42, 74, 6, D, 5); R(30, -68, 30, 40, 4, GL(), 8, .003); bille(.6, -.13, .33, .025, mat('#e8bd4a', .25, 1))
    B = mat('#ffffff', .25, coat=.8); tour(.4, .1, 1.5, [(0, 0), (.12, 0), (.16, .08), (.17, .24), (.15, .25), (.14, .2), (0, .2)], B); tore(.6, .1, 1.62, .06, .022, B, (math.pi / 2, 0, 0)); cyl(-.92 + .0, -.5, .02, .001, .001, B); t = mat('#3f7f6a', .5, coat=.3); [cyl(-.62 + i * .0, -.5, .3, .2, .03, t) for i in range(1)]; cyl(-.62, -.5, .15, .02, .3, mat('#333333', .5)); [(cyl(-.62 + s * .28, -.5, .18, .09, .03, t), cyl(-.62 + s * .28, -.5, .09, .015, .18, mat('#333333', .5))) for s in (-1, 1)]
def gym_rue(h):
    R(-92, -128, 184, 128, 120, mat('#9aa8bf', .7, bump=.05), 0); [R(-92 + i * 23, -100, 2, 100, 2, mat('#8492ab', .7), 1, 0) for i in range(1, 8)]; R(-98, -134, 196, 8, 132, mat('#46536b', .5), 7); h and neige(-96, -138, 192, 126, 6); R(-92, -128, 184, 28, 8, mat('#ec5a30', .4, coat=.4), 9); texte('GYM', 0, -.14, 1.14, .22, mat('#ffffff', .4, emi=.5), None, .03); fen(-80, -90, 56, 42, 1, mat('#46536b', .5)); fen(24, -90, 56, 42, 1, mat('#46536b', .5)); R(-20, -56, 40, 56, 5, mat('#2f3a4e', .4, coat=.4), 4); R(-17, -52, 15, 46, 3, GL(), 6, .003); R(2, -52, 15, 46, 3, GL(), 6, .003)
    n = mat('#2a2e38', .4, .3); cyl(.62, -.3, .22, .025, .44, n, rot=(0, math.pi / 2, 0)); [cyl(.62 + s * .19, -.3, .22, .14, .07, mat('#ec5a30' if s > 0 else '#ec5a30', .4, coat=.4), rot=(0, math.pi / 2, 0)) for s in (-1, 1)]; [cyl(.62 + s * .27, -.3, .22, .1, .06, n, rot=(0, math.pi / 2, 0)) for s in (-1, 1)]; R(38, -8, 48, 8, 20, mat('#b9c2cf', .7), 40); buisson(-66, 1, h)
def magasin(t, h):
    R(-86, -120, 172, 120, 120, mat('#e2f0e4', .75, bump=.04), 0); R(-92, -126, 184, 8, 134, mat('#25774b', .5), 8); h and neige(-90, -130, 180, 126, 6); R(-86, -120, 172, 26, 10, mat('#2f9a62', .4, coat=.4), 11); texte(t, 0, -.16, 1.07, .165, mat('#ffffff', .4, emi=.5), 1.6, .02); auvent(-88, 88, -92, 28, '#37b577', '#f4fbf6', 11)
    R(-74, -70, 86, 56, 4, mat('#fff3cc', .2, coat=1, emi=.4), 3, .003); [R(*a, 7, BL(), 7, .01) for a in ((-78, -74, 94, 5), (-78, -16, 94, 5), (-78, -72, 5, 58), (11, -72, 5, 58))]; P = ['#e4572e', '#f2a024', '#4f86ec', '#2fae78', '#8b5cf6', '#ec5f8a']; [R(-70 + i * 11.6, -30 - j * 20, 9.6, 13, 4, mat(P[(i + j * 2) % 6], .5), 6, .012) for i in range(7) for j in range(2)]; R(26, -72, 48, 72, 6, BL(), 5); [R(29 + i * 22, -68, 20, 64, 3, GL(), 7, .003) for i in range(2)]
    R(28, -154, 30, 28, 8, mat('#ffffff', .4, coat=.4), 0); texte('24h', .43, -.02, 1.4, .13, mat('#e4572e', .5, emi=.5), None, .012); [(bloc(-.62 + i * .3, -.42, .08, .26, .2, .16, bois('#c08a50'), .015), [bille(-.7 + i * .3 + k * .08, -.44, .18, .045, mat(['#e4382e', '#f2a024', '#7ac043'][i], .35, coat=.5)) for k in range(3)]) for i in range(3)]
def arbre(s):
    r = random.Random(3); t = bois('#7a5238', 'z', .8)
    if s == 'hiver':
        cyl(0, 0, .12, .06, .24, t)
        for i in range(5):
            R0 = .36 - i * .062; z = .2 + i * .19
            [feu(z, R0, a, i) for a in range(16)]
        return
    fil([(0, 0, 0), (.02, 0, .3), (-.01, 0, .62)], .055, t); [fil([(0, 0, .4), (x * .5, 0, .55), (x, 0, .72)], .028, t) for x in (-.18, .18)]
    c = dict(ete=['#4fae52', '#62c062', '#3f9a48'], automne1=['#e8772c', '#f0923a', '#cf5a22'], automne2=['#f4bb35', '#ffd05a', '#dc9a28'], novembre=['#a8935a', '#8d7c4a', '#b5a36c'])[s]
    n = 150 if s != 'novembre' else 60; FEU = [mat(k, .7) for k in c]
    for (x, z, R0) in ((0, .72, .3), (-.17, .6, .2), (.17, .62, .21), (.02, .92, .21)):
        if s != 'novembre': bille(x, 0, z, R0 * .9, mat(c[2], .8, bump=.8, ech=1.2))
        for i in range(n): a, b = r.random() * math.tau, math.acos(2 * r.random() - 1); q = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))) * R0; grain(x + q.x, q.y, z + q.z, 1, FEU[r.randrange(3)], (.05, .035, .04), (r.random() * 3, r.random() * 3, r.random() * 3))
def feu(z, R0, a, i):
    t = a * math.tau / 16 + i * .2; m = mat(['#2f7a50', '#3a8a5c'][a % 2], .75, bump=.3); e = Vector((math.cos(t) * R0, math.sin(t) * R0, z)); h = Vector((0, 0, z + .3)); v = e - h; pose(objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=10, radius1=.02, radius2=.1 - i * .012, depth=v.length), (e + h) / 2, v.to_track_quat('Z', 'Y').to_euler()), m); bille(e.x * .86, e.y * .86, e.z + .075, 1, NEI(), (.09 - i * .01, .07, .035))
def rue_sol(h):
    s = mat('#eef3fb', .85, bump=.12, ech=.6) if h else None
    for i in range(-1, 12): bloc(i * .5, 0, -.05, .488, .44, .1, s or mat(teinte('#d6cfc2', [1, .97, 1.03][i % 3]), .85, bump=.08), .012)
    bloc(2.5, 0, -.08, 9, .5, .1, mat('#a59e92' if not h else '#dfe7f2', .9), 0); bloc(2.5, -.26, -.06, 9, .08, .12, mat('#b9b2a5' if not h else '#dfe7f2', .8), .02); bloc(2.5, -1.7, -.13, 9, 2.8, .06, mat('#565b66' if not h else '#7d8592', .92, bump=.15, ech=2), 0); [bloc(i * 1.0 + .5, -.98, -.098, .5, .06, .006, mat('#f8dc72', .7), 0) for i in range(-1, 7)]
    if h: r = random.Random(2); [bille(((i * .37) % 5) + k, -.36 + r.gauss(0, .02), -.09, 1, NEI(), (.2, .1, .05)) for i in range(14) for k in (-5, 0, 5)]
def collines(s):
    c = dict(ete=('#7cc96a', '#5fb656'), automne=('#b8c45c', '#9cb04a'), novembre=('#aaa66c', '#8f8d5c'), hiver=('#f4f8ff', '#e2eaf5'))[s]; f = dict(ete=['#4fae52', '#3f9a48'], automne=['#e8772c', '#f4bb35', '#c85428', '#7fa648'], novembre=['#8d7c4a', '#6f7a4a'], hiver=['#3a7a5a', '#e8f0fa'])[s]; P = 12.0
    HX = ((1, 6, 3.4, 1.0, 0), (5, 6.5, 3.8, 1.18, 0), (9.2, 6, 3.6, .95, 0), (3, 3, 3.2, .62, 1), (7, 3, 3.6, .7, 1), (11, 3, 3.2, .6, 1))
    haut = lambda x, y: max([-.1 + h2 * math.sqrt(max(0, 1 - ((x - a - q) / w) ** 2 - ((y - b) / 1.4) ** 2)) for a, b, w, h2, k in HX for q in (-P, 0, P)])
    for (x, y, w, h2, k) in HX:
        [bille(x + q, y, -.1, 1, mat(c[k], .95, bump=.25, ech=.25), (w, 1.4, h2)) for q in (-P, 0, P)]
    bloc(6, 2, -.3, 40, 8, .5, mat(c[1], .95), 0); r = random.Random(5)
    for i in range(46):
        x, k = r.random() * P, r.random() < .5; y, w = (5.4 + r.random() * .6, .085) if k else (2.0 + r.random() * .9, .12); z = haut(x, y) - .03
        for q in (-P, 0, P): m = mat(f[i % len(f)], .85, bump=.6); cyl(x + q, y, z + .06, .012, .12, mat('#6b4a33', .9), bev=0, v=8); (cyl(x + q, y, z + .2, w * .8, w * 2.6, m, .005, 0, v=10) if s == 'hiver' or i % 4 == 0 else bille(x + q, y, z + .16, w, m))
def roue(x, y, r=.085): D = (math.pi / 2, 0, 0); cyl(x, y, r, r, .07, mat('#22242a', .8), rot=D, bev=.02); cyl(x, y - .036, r, r * .55, .01, mat('#d5dae2', .25, .9), rot=D); 
def auto(i):
    c = mat(['#ee5a34', '#4f8bf0', '#35b57e', '#9063f8'][i], .25, coat=1); V = mat('#bfe4fb', .08, coat=1)
    def carre(x0, x1, z0, z1, e0, e1, ep, m):             # caisse arrondie dont le toit est plus court que la base
        def f(b): vs = [b.verts.new(p) for y in (-ep / 2, ep / 2) for p in ((x0, y, z0), (x1, y, z0), (x1 - e1, y * .86, z1), (x0 + e0, y * .86, z1))]; b.faces.new(vs[:4]); b.faces.new(vs[4:]); [b.faces.new((vs[k], vs[(k + 1) % 4], vs[4 + (k + 1) % 4], vs[4 + k])) for k in range(4)]; bmesh.ops.recalc_face_normals(b, faces=b.faces)
        o = objet(f, (0, 0, 0)); q = o.modifiers.new('b', 'BEVEL'); q.width = .035; q.segments = 4; return pose(o, m)
    carre(-.42, .42, .06, .22, .02, .03, .42, c); carre(-.31, .28, .2, .37, .09, .13, .38, c); carre(-.255, -.02, .215, .34, .06, .0, .392, V); carre(.01, .235, .215, .34, 0, .1, .392, V); [roue(x, -.19) for x in (-.24, .25)]; [roue(x, .19) for x in (-.24, .25)]; bille(.41, -.13, .16, 1, mat('#fff6c8', .2, emi=2), (.03, .05, .035)); bille(-.42, -.13, .17, 1, mat('#e02a2a', .3, emi=.8), (.02, .05, .03)); bloc(-.0, -.213, .19, .07, .01, .012, mat('#e8ecf2', .3, .9), .003)
def bus():
    c = mat('#ffbe1e', .3, coat=.8); bloc(0, 0, .29, 1.28, .44, .44, c, .08, seg=5); bloc(0, -.222, .19, 1.26, .012, .05, mat('#2f6fd0', .4, coat=.4), .004); V = mat('#bfe4fb', .08, coat=1); [bloc(-.49 + i * .225, -.222, .37, .19, .012, .15, V, .02) for i in range(4)]; bloc(.49, -.226, .335, .15, .012, .23, V, .02); bloc(.638, 0, .37, .012, .36, .17, V, .02); [roue(x, -.2, .1) for x in (-.38, .36)]; bille(.64, -.14, .15, 1, mat('#fff6c8', .2, emi=2), (.02, .04, .035)); bloc(.3, 0, .53, .4, .3, .04, mat('#e8a90e', .4), .02)
def nuage():
    m = mat('#ffffff', .95, sub=.2, emi=.75); [bille(x, 0, z, r, m) for x, z, r in ((0, .02, .2), (.2, -.03, .15), (-.21, -.03, .14), (.07, .12, .15), (-.1, .1, .13), (.33, -.07, .09), (-.33, -.07, .08))]
def lampadaire():
    m = mat('#3f4757', .4, .5, coat=.3); tour(0, 0, 0, [(0, 0), (.07, 0), (.07, .04), (.035, .08), (.024, .12), (.02, .88), (0, .88)], m, 20); fil([(0, 0, .86), (.02, 0, .98), (.11, 0, 1.0)], .018, m); tour(.12, 0, .9, [(.02, .1), (.05, .08), (.09, .02), (.085, .015), (0, .05)], m, 24); bille(.12, 0, .92, 1, mat('#fff0c0', .3, emi=1.2), (.055, .055, .035))
def ballon():
    m = mat('#ee7a30', .7, bump=.25, ech=2); bille(0, 0, .13, .13, m); n = mat('#6a3214', .7); [tore(0, 0, .13, .1305, .004, n, a) for a in ((.3, .2, 0), (math.pi / 2 + .2, .3, 0), (.2, math.pi / 2, 0))]
def reveil():
    c = mat('#ee5a34', .3, coat=.8); D = (math.pi / 2, 0, 0); cyl(0, 0, .17, .15, .12, c, rot=D, bev=.03); cyl(0, -.065, .17, .12, .01, mat('#ffffff', .4), rot=D); bloc(0, -.075, .2, .012, .006, .08, mat('#222222'), 0); bloc(.03, -.075, .17, .07, .006, .012, mat('#222222'), 0); [bille(s * .1, 0, .31, 1, c, (.06, .05, .045), (0, s * .6, 0)) for s in (-1, 1)]; [fil([(s * .08, 0, .06), (s * .13, 0, .0)], .014, mat('#d5dae2', .3, .9)) for s in (-1, 1)]; tore(0, 0, .36, .035, .01, mat('#d5dae2', .3, .9), D)
def dehors(job):                                          # (dessin, x0, y0, largeur, hauteur, plongée, échelle)
    h = job.endswith('-h'); b = job[:-2] if h else job; U = lambda f, *a: (lambda: f(*a))
    T = {'maison': (U(maison, h), -105, -215, 210, 225), 'campus-cegep': (U(campus, 'CÉGEP', h), -200, -265, 460, 285), 'campus-uni': (U(campus, 'UNIVERSITÉ', h), -200, -265, 460, 285), 'cafeR': (U(cafe_rue, h), -100, -190, 200, 205), 'gymR': (U(gym_rue, h), -110, -150, 220, 165), 'magasin-cegep': (U(magasin, 'DÉPANNEUR', h), -105, -165, 210, 180), 'magasin-uni': (U(magasin, 'ÉPICERIE', h), -105, -165, 210, 180),
         'sol': (U(rue_sol, h), 0, 0, 500, 110), 'nuage': (nuage, -45, -35, 90, 60), 'lampadaire': (lampadaire, -15, -108, 45, 115), 'ballon': (ballon, -16, -29, 32, 32), 'reveil': (reveil, -22, -42, 44, 46), 'bus': (bus, -72, -62, 144, 72)}
    if b in T: f, x0, y0, w, H = T[b]
    elif b[:4] == 'auto': f, x0, y0, w, H = U(auto, int(b[4])), -50, -45, 100, 54
    elif b[:5] == 'arbre': f, x0, y0, w, H = U(arbre, b[6:]), -48, -128, 96, 138
    else: f, x0, y0, w, H = U(collines, b[9:]), 0, -150, 1200, 170
    f(); pl = 30 if b == 'sol' else 3 if b[:8] == 'collines' else 9
    if b == 'sol':                                         # le haut de l'image est le bord arrière du trottoir
        ortho(w / 200, 0, 0, w / 100, w * 2 * ECH, H * 2 * ECH, pl); a = math.radians(pl); S.camera.location = Vector((w / 200, -20 * math.cos(a), 20 * math.sin(a))) + Vector((0, .22, 0)) - Vector((0, math.sin(a), math.cos(a))) * (H / 200)
    else:
        a = math.radians(pl); c = -(y0 + H / 2) / 100; ortho((x0 + w / 2) / 100, 0, 0, w / 100, w * 2 * ECH, H * 2 * ECH, pl); S.camera.location = Vector(((x0 + w / 2) / 100, -20 * math.cos(a), 20 * math.sin(a))) + Vector((0, math.sin(a), math.cos(a))) * c
    soleil((.5, .8, -.85), 3.4, '#fff1d8', .12); soleil((-.8, .5, -.4), .7, '#bcd2ff', .8); ciel('#cfe2ff', .75); S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = -.75 if h or 'hiver' in job else -.45

os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); MOULES.clear(); r = S.render; r.film_transparent = True; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    n = job.split('-')[0]; (personnages if job.startswith(('tete', 'ch-')) or job == 'plus' else interieur if n in LIEUX else dehors)(job)
    if job.startswith(('tete', 'ch-')) or job == 'plus': r.resolution_percentage = int(100 * ECH)
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA'; r.image_settings.quality = 86; r.threads_mode = 'FIXED'; r.threads = 5; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
