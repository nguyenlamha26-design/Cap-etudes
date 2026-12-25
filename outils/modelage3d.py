# Outils de modelage communs (Blender 4.5) : matières, formes, têtes et pièces de corps. Chargé par vie3d.py.
def rgb(h, k=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) * k for x in c) + (1,)
S = None; COL = None
def raz():
    global S, COL
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection; MATS.clear()
MATS = {}
def mat(c, r=.5, metal=0, emi=0, trans=0, bump=0, sub=0, coat=0, bois=None, ech=1, alpha=1):
    k = (c, r, metal, emi, trans, bump, sub, coat, bois, ech, alpha)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Coat Weight'].default_value = coat; b.inputs['Alpha'].default_value = alpha
    if sub: b.inputs['Subsurface Weight'].default_value = sub; b.inputs['Subsurface Scale'].default_value = .05
    if emi: b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = emi
    if bois or bump:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0]); ns = n.new('ShaderNodeTexNoise')
        mp.inputs['Scale'].default_value = {'x': (1.2, 14, 14), 'z': (14, 14, 1.2), 'y': (14, 1.2, 14), None: (1, 1, 1)}[bois]
        ns.inputs['Scale'].default_value = (1.6 if bois else 22) * ech; ns.inputs['Detail'].default_value = 5; l.new(mp.outputs[0], ns.inputs['Vector'])
        if bois:
            cr = n.new('ShaderNodeValToRGB'); a = rgb(c, .62); z = rgb(c, 1.22); cr.color_ramp.elements[0].color = a; cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[1].color = z; cr.color_ramp.elements[1].position = .72
            l.new(ns.outputs['Fac'], cr.inputs[0]); l.new(cr.outputs[0], b.inputs['Base Color'])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump or .12; bp.inputs['Distance'].default_value = .02; l.new(ns.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    MATS[k] = m; return m
CUR = []     # objets du groupe en cours
def pose(o, m, lisse=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if lisse and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    CUR.append(o); return o
def objet(faire, loc, rot=(0, 0, 0)):   # création directe, sans opérateur (beaucoup plus rapide)
    b = bmesh.new(); faire(b); me = bpy.data.meshes.new('o'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('o', me); o.location = loc; o.rotation_euler = rot; COL.objects.link(o); return o
def bloc(x, y, z, sx, sy, sz, m, bev=.03, rot=0, seg=3):   # centre, tailles ; arêtes arrondies
    def f(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(sx, sy, sz), verts=b.verts)
    o = objet(f, (x, y, z), (0, 0, rot))
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, .49 * min(sx, sy, sz)); b.segments = seg; b.limit_method = 'NONE'; b.harden_normals = True
    return pose(o, m, bool(bev))
def cyl(x, y, z, r, h, m, r2=None, bev=.01, rot=(0, 0, 0), v=40):
    o = objet(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=v, radius1=r, radius2=r if r2 is None else r2, depth=h), (x, y, z), rot)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, h * .45, r * .45); b.segments = 3; b.angle_limit = .6; b.harden_normals = True
    return pose(o, m)
def bille(x, y, z, r, m, e=(1, 1, 1), rot=(0, 0, 0)):
    o = objet(lambda b: bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=18, radius=r), (x, y, z), rot); o.scale = e; return pose(o, m)
def tore(x, y, z, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=12, location=(x, y, z), rotation=rot); return pose(bpy.context.object, m)
def tour(x, y, z, prof, m, v=48):   # objet tourné : profil [(rayon, hauteur)…]
    vs, fs = [], []
    for r, h in prof:
        for i in range(v): a = i * math.tau / v; vs.append((r * math.cos(a), r * math.sin(a), h))
    for j in range(len(prof) - 1):
        for i in range(v): fs.append((j * v + i, j * v + (i + 1) % v, (j + 1) * v + (i + 1) % v, (j + 1) * v + i))
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('t', me); o.location = (x, y, z); COL.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return pose(o, m)
def fil(pts, r, m, cyc=False):
    c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    s.use_cyclic_u = cyc; o = bpy.data.objects.new('f', c); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def texte(t, x, y, z, h, m, larg=None, ep=.02):
    c = bpy.data.curves.new('tx', 'FONT'); c.body = t; c.size = h; c.extrude = ep; c.bevel_depth = min(.004, h * .008); c.space_character = 1.08; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load('C:/Windows/Fonts/segoeuib.ttf', check_existing=True)
    o = bpy.data.objects.new('tx', c); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); COL.objects.link(o); o.data.materials.append(m); bpy.context.view_layer.update()
    if larg and o.dimensions.x > larg: o.scale = [larg / o.dimensions.x] * 3
    CUR.append(o); return o
def feuille(x, y, z, L, la, az, pli, m, montee=1.0):   # feuille courbée qui part de (x, y, z)
    vs, fs = [], []; n = 10; dx, dy = math.cos(az), math.sin(az)
    for i in range(n + 1):
        f = i / n; w = la * math.sin(math.pi * min(1, f * .92 + .06)) ** .8; d = L * f * (.45 + pli * f * .6); h = L * (f * montee - pli * f * f * .9)
        for s, k in ((-1, .18), (0, 0), (1, .18)): vs.append((d * dx - s * w * dy, d * dy + s * w * dx, h + k * w))
    for i in range(n):
        for s in (0, 1): a = i * 3 + s; fs.append((a, a + 1, a + 4, a + 3))
    me = bpy.data.meshes.new('fe'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('fe', me); o.location = (x, y, z); COL.objects.link(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .006; s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = 1; return pose(o, m)
def groupe(f, *a):   # construit et renvoie la liste des objets créés
    global CUR
    g, CUR = CUR, []; f(*a); r, CUR = CUR, g; return r


VERRE = lambda: mat('#eef8ff', .06, alpha=.17, coat=1)
def larg(z): return 1 + .05 * math.exp(-((z + .3) / .3) ** 2) + .13 * math.exp(-((z + .78) / .24) ** 2)
def prof(z): return .96 + .09 * math.exp(-((z + .75) / .25) ** 2)
def forme(v):                                             # crâne rond, joues pleines, menton plus fin
    x, y, z = v; q = max(0, -z); x *= larg(z); y *= prof(z); return x, y, z * (1.04 if z > 0 else 1.0)
def surf(x, z):                                           # profondeur de la peau du visage en (x, z)
    a, b = 0.0, 1.2
    for _ in range(26):
        m = (a + b) / 2; q = max(0, -z); r = (x / larg(z)) ** 2 + (m / prof(z)) ** 2 + (z / (1.04 if z > 0 else 1)) ** 2
        if r < 1: a = m
        else: b = m
    return -a
def crane(m, k=1.0, garde=None, ep=0):
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=200 if garde else 64, v_segments=120 if garde else 40, radius=1)
    for v in b.verts: v.co = Vector(forme(v.co)) * k
    if garde: bmesh.ops.delete(b, geom=[v for v in b.verts if not garde(*(v.co / k))], context='VERTS')
    if garde:
        for _ in range(8): bmesh.ops.smooth_vert(b, verts=[v for v in b.verts if v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    me = bpy.data.meshes.new('c'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('c', me); COL.objects.link(o)
    if ep: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = ep; s.offset = 1; s = o.modifiers.new('b', 'BEVEL'); s.width = ep * .4; s.segments = 3
    return pose(o, m)
def plaque(haut, bas, x0, x1, m, av=.012, n=28, k=8):       # surface posée sur la peau, entre deux courbes z = haut(u) et z = bas(u)
    vs = []
    for j in range(k + 1):
        for i in range(n + 1): u = i / n; x = x0 + (x1 - x0) * u; z = haut(u) + (bas(u) - haut(u)) * j / k; vs.append((x, surf(x, z) - av, z))
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]); o = bpy.data.objects.new('p', me); COL.objects.link(o); return pose(o, m)
def trait(pts, r, m, av=.0): return fil([(x, surf(x, z) - av, z) for x, z in pts], r, m)
def visage(p, h):
    peau = mat(p['peau'], .5, sub=.12, coat=.08); crane(peau); lev = mat(p.get('levre', '#c4685a'), .45, sub=.1); ENC = mat(p.get('sourcil', p['cheveux']), .7); bl = mat('#fbfbf8', .18, coat=.9); fille = p.get('fille')
    for s in (-1, 1): bille(s * .97, .1, -.08, 1, peau, (.13, .2, .25), (0, 0, s * -.35)); bille(s * 1.02, .0, -.08, 1, mat(p['ombre'], .6), (.06, .1, .14), (0, 0, s * -.35))
    bille(0, surf(0, -.14) - .03, -.14, 1, peau, (.15, .15, .125)); [bille(s * .085, surf(.08, -.17) - .015, -.165, 1, peau, (.07, .08, .065)) for s in (-1, 1)]
    rose = mat(p.get('joue', '#f08a80'), .7, alpha=.34); [plaque(lambda u, s=s: -.29 + .13 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2)), lambda u, s=s: -.29 - .1 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2)), s * .56 - .17, s * .56 + .17, rose, .006) for s in (-1, 1)]
    ouv = {'neutre': .97, 'joie': .95, 'effort': .5, 'surprise': 1.12, 'triste': .74, 'concentre': .74, 'clin': 0}[h]; ex, ez = .36, .12
    for s in (-1, 1):
        y = surf(ex, ez) + .1
        if ouv == 0 or (h == 'effort' and False):
            trait([(s * (ex - .2), ez - .02), (s * ex, ez - .09), (s * (ex + .2), ez)], .026, mat('#2a1a16', .6), .01)
            continue
        ry, rz = .22, .29; bille(s * ex, y, ez, 1, bl, (.235, ry, rz)); gx = .025 + (.0 if h != 'triste' else .02); gz = {'triste': -.07, 'effort': .0}.get(h, .0); ri = .15 * 1.13 if h != 'surprise' else .135
        def pt(dx, dz, r, c, av, em=0): yy = y - ry * math.sqrt(max(.02, 1 - (dx / .235) ** 2 - (dz / rz) ** 2)); bille(s * ex + dx, yy - av, ez + dz, 1, mat(c, .15, coat=1, emi=em), (r, .03, r * 1.08), (dz * 2.2, 0, dx * 3.4))
        pt(gx, gz, ri, p['iris'], .0); pt(gx, gz, ri * .6, '#120c0a', .016); pt(gx - .05, gz + .065, .042, '#ffffff', .042, 1.5); pt(gx + .055, gz - .055, .02, '#ffffff', .04, 1)
        lim = ez + rz * (ouv * 2 - 1) * (1 if ouv < 1 else 1); pench = {'effort': -.35, 'concentre': -.28, 'triste': .3}.get(h, 0)      # paupière : calotte de peau au-dessus de la limite
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=30, radius=1)
        for v in b.verts: v.co = Vector((v.co.x * .256, v.co.y * (ry + .024), v.co.z * (rz + .024)))
        if ouv < 1: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, lim - ez), plane_no=(s * math.sin(pench), .25, math.cos(pench)), clear_inner=True); me = bpy.data.meshes.new('l'); b.to_mesh(me); o = bpy.data.objects.new('l', me); o.location = (s * ex, y, ez); COL.objects.link(o); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .02; pose(o, peau)
        b.free(); zl = min(lim, ez + rz + .01); w = .235 * math.sqrt(max(.1, 1 - min(.95, abs(zl - ez) / rz) ** 2)) if ouv < 1 else .12
        zz = lambda dx: (ez + (rz + .012) * math.sqrt(max(0, 1 - (dx / .25) ** 2))) if ouv > .95 else min(lim - math.tan(pench) * s * dx, ez + (rz + .012) * math.sqrt(max(0, 1 - (dx / .25) ** 2)))
        def yy(dx, z0): return y - (ry + .034) * math.sqrt(max(.0, 1 - (dx / .27) ** 2 - ((z0 - ez) / (rz + .05)) ** 2))
        cil = [(s * ex + dx, yy(dx, zz(dx)), zz(dx)) for dx in [-.21 + i * .042 for i in range(11)]]; fil(cil, .024 if fille else .015, mat('#1c1210', .6))
        if fille: [barre3(cil[i if s > 0 else 10 - i], (cil[i if s > 0 else 10 - i][0] + s * .075, cil[i if s > 0 else 10 - i][1] - .035, cil[i if s > 0 else 10 - i][2] + .05 + .02 * (9 - i)), .012, mat('#1c1210', .6)) for i in (8, 9, 10)]
        zi, zm, ze = {'neutre': (.57, .64, .56), 'joie': (.62, .72, .62), 'effort': (.36, .47, .53), 'surprise': (.66, .76, .66), 'triste': (.63, .57, .46), 'concentre': (.41, .5, .53)}.get(h, (.5, .56, .5)); trait([(s * .17, zi), (s * .38, zm), (s * .6, ze)], .034 if fille else .052, ENC, .035)
    if ouv == 0: [trait([(s * .17, .48), (s * .38, .55), (s * .6, .49)], .034 if fille else .052, ENC, .035) for s in (-1, 1)]
    N, D = mat('#4a1416', .6), mat('#fffdf6', .25, coat=.6); arc = lambda u: math.sin(math.pi * u)
    if h == 'joie':
        H = lambda u: -.4 - .07 * arc(u); B = lambda u: -.4 - .36 * arc(u) ** .8; plaque(H, B, -.33, .33, N, .01); plaque(lambda u: H(u * .86 + .07) - .004, lambda u: H(u * .86 + .07) - .1 * arc(u) ** .5, -.28, .28, D, .022); plaque(lambda u: -.62 - .02 * (1 - arc(u)) , lambda u: -.62 - .118 * arc(u) ** .7, -.17, .17, mat('#e8707a', .4, coat=.4), .02)
        trait([(-.33 + .066 * i, H(i / 10)) for i in range(11)], .022, lev, .006); trait([(-.33 + .033 * i, B(i / 20)) for i in range(21)], .024, lev, .006); [trait([(s * .36, -.34), (s * .39, -.39), (s * .36, -.44)], .012, mat(p['ombre'], .6), .004) for s in (-1, 1)]
    elif h == 'effort':
        H = lambda u: -.42 + .035 * arc(u); B = lambda u: -.42 - .15 * arc(u) ** .35; plaque(H, B, -.27, .27, D, .012); trait([(-.27 + .054 * i, -.49 if 0 < i < 10 else -.46) for i in range(11)], .007, mat('#8a6a60', .6), .02); [trait([(x, -.4), (x, -.56)], .005, mat('#a88a80', .6), .02) for x in (-.18, -.09, 0, .09, .18)]
        trait([(-.27 + .054 * i, H(i / 10)) for i in range(11)], .024, lev, .008); trait([(-.27 + .027 * i, B(i / 20)) for i in range(21)], .024, lev, .008)
        g = mat('#9adcff', .05, alpha=.85, coat=1); [bille(x, surf(min(.8, abs(x)) * (1 if x > 0 else -1), z) - .03, z, 1, g, (.05, .04, .075)) for x, z in ((.62, .66), (-.5, .72))]
    elif h == 'surprise':
        c = lambda u: math.sqrt(max(0, 1 - (2 * u - 1) ** 2)); plaque(lambda u: -.53 + .15 * c(u), lambda u: -.53 - .17 * c(u), -.13, .13, N, .012); trait([(.13 * math.cos(a), -.54 + .16 * math.sin(a)) for a in [i * math.tau / 20 for i in range(21)]], .026, lev, .01); plaque(lambda u: -.62 + .03 * c(u), lambda u: -.62 - .06 * c(u), -.08, .08, mat('#e8707a', .4), .018)
    elif h == 'triste':
        trait([(-.2, -.56), (-.1, -.5), (0, -.48), (.1, -.5), (.2, -.56)], .028, lev, .008); trait([(-.08, -.6), (0, -.585), (.08, -.6)], .012, mat(p['ombre'], .6), .004)
        bille(.6, surf(.6, -.1) - .035, -.12, 1, mat('#9adcff', .05, alpha=.85, coat=1), (.055, .045, .085))
    elif h == 'concentre': trait([(-.17, -.49), (-.05, -.52), (.08, -.505), (.19, -.45)], .026, lev, .008); trait([(.2, -.41), (.235, -.45), (.22, -.49)], .011, mat(p['ombre'], .6), .004)
    else: trait([(-.2, -.45), (-.1, -.5), (0, -.515), (.1, -.5), (.2, -.45)], .026, lev, .008)
    if p.get('taches'): [bille(s * a, surf(a, z) - .0, z, 1, mat('#c87a50', .7), (.018, .008, .018)) for s in (-1, 1) for a, z in ((.42, -.2), (.52, -.16), (.6, -.22), (.5, -.27))]
def barre3(a, b, r, m):
    a, b = Vector(a), Vector(b); v = b - a; return pose(objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=10, radius1=r, radius2=r * .35, depth=v.length), (a + b) / 2, v.to_track_quat('Z', 'Y').to_euler()), m)
def meche(pts, r0, m, n=16):                              # mèche effilée : tube dont le rayon diminue vers la pointe
    c = bpy.data.curves.new('m', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; u = i / (len(pts) - 1); p.radius = r0 * (.75 + .55 * math.sin(math.pi * min(1, u * 1.15))) * (1 - .93 * u ** 2.4)
    o = bpy.data.objects.new('m', c); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def coiffure(p):
    st = p['coupe']; m = mat(p['cheveux'], .52, coat=.12, bois='z' if st not in ('boucles', 'macarons') else None, bump=.0 if st not in ('boucles', 'macarons') else .3); r = random.Random(4)
    front = lambda x, y, z: z > .55 - .35 * abs(x) ** 1.5 if y < -.15 else z > (.62 - (y + .15) * 1.15 if y < .35 else -.35 - .1 * y)
    if st != 'bonnet' and st != 'casque': crane(m, 1.05, front, .05)
    if st == 'queue':
        for i in range(9): a = -1.15 + i * .29; meche([(math.sin(a) * .15, -.2, 1.14), (math.sin(a) * .62, -.72, .98), (math.sin(a) * .9, -.84 + abs(a) * .42, .66 - .12 * abs(a))], .17, m)
        [meche([(s * .8, -.45, .72), (s * .98, -.34, .3), (s * .93, -.4, -.12)], .11, m) for s in (-1, 1)]; tore(0, .86, .74, .16, .06, mat(p.get('ruban', '#e84a6a'), .5, coat=.3), (.9, 0, 0)); [meche([(0, .84, .76), (x * .4 - .1, 1.25, .86), (x - .3, 1.45, .3), (x * .8 - .35, 1.38, -.45)], .24, m) for x in (-.16, .0, .16)]
    elif st == 'court':
        for i in range(12): a = -1.35 + i * .245; meche([(math.sin(a) * .2, .15, 1.12), (math.sin(a) * .66, -.55, 1.12 + r.random() * .1), (math.sin(a + .22) * .86, -.86 + abs(a) * .4, .74 - r.random() * .1)], .2, m)
        [meche([(s * .9, -.2, .55), (s * 1.0, -.26, .2), (s * .95, -.33, -.05)], .1, m) for s in (-1, 1)]
    elif st == 'epis':
        for i in range(34): a = r.random() * math.tau; b = r.random() ** .6 * 1.25; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a) * .95 + .08, math.cos(b) * 1.04)); n.z > .1 and meche([tuple(n * .95), tuple(n * 1.16 + Vector((.08, -.08, .03))), tuple(n * 1.33 + Vector((.2, -.2, .02 - .1 * r.random())))], .2, m)
        for i in range(8): a = -1.0 + i * .28; meche([(math.sin(a) * .5, -.55, 1.0), (math.sin(a) * .75, -.86, .86), (math.sin(a + .25) * .84, -.94 + abs(a) * .34, .6)], .16, m)
    elif st == 'boucles':
        for i in range(210): a = r.random() * math.tau; b = r.random() ** .55 * 1.75; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))); front(*n) and bille(*(n * 1.1), .13 + r.random() * .06, m)
    elif st == 'chignon':
        for i in range(9): a = -1.25 + i * .31; meche([(math.sin(a) * .9, -.86 + abs(a) * .42, .66 - .14 * abs(a)), (math.sin(a) * .75, -.4, 1.02), (math.sin(a) * .2, .4, 1.1)], .16, m)
        bille(0, .42, 1.22, .36, m, (1, .95, .85)); [tore(0, .42, 1.2 + i * .1, .26 - i * .05, .07, m, (.2, .1 * i, 0)) for i in range(3)]; tore(0, .4, 1.02, .27, .05, mat(p.get('ruban', '#c86ae8'), .4, coat=.5), (-.2, 0, 0)); [meche([(s * .88, -.34, .5), (s * 1.0, -.42, .1), (s * .9, -.48, -.2)], .05, m) for s in (-1, 1)]
    elif st == 'macarons':
        for i in range(420): a = r.random() * math.tau; b = r.random() ** .55 * 1.65; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))); front(*n) and bille(*(n * 1.05), .09, m)
        for s in (-1, 1): [bille(s * .74 + r.gauss(0, .15), .15 + r.gauss(0, .13), 1.12 + r.gauss(0, .13), .16, m) for _ in range(34)]; tore(s * .62, .12, .9, .17, .06, mat(p.get('ruban', '#ffd24a'), .4, coat=.4), (0, s * .6, 0))
    elif st == 'bonnet':
        c = mat(p['ruban'], .3, coat=.8); crane(c, 1.06, lambda x, y, z: z > (.4 if y < 0 else .4 - y * .5), .05); f = mat('#23262e', .5); crane(f, 1.085, lambda x, y, z: abs(z - .52 + y * .1) < .045, .03)
        for s in (-1, 1): bille(s * .3, surf(.3, .62) - .1, .64, 1, mat('#5ad0f0', .08, .3, coat=1), (.2, .1, .13)); fil([(s * .3 + .22 * math.cos(a), surf(.3, .62) - .12, .64 + .15 * math.sin(a)) for a in [i * math.tau / 12 for i in range(12)]], .03, f, True)
    elif st == 'casque':
        c = mat(p['ruban'], .2, coat=1); crane(c, 1.16, lambda x, y, z: z > (.42 if y < -.1 else .42 - (y + .1) * 1.6 if y < .3 else -.3), .07); crane(mat('#ffffff', .3, coat=.6), 1.245, lambda x, y, z: abs(x) < .11 and z > .45, .01); f = mat('#22252c', .4)
        crane(f, 1.2, lambda x, y, z: abs(z - .7) < .19 and y < -.3, .06); crane(mat('#ff9a3a', .08, .55, coat=1), 1.27, lambda x, y, z: abs(z - .7) < .135 and y < -.42, .02); [meche([(s * .9, -.3, .4), (s * .98, -.35, 0), (s * .9, -.42, -.35)], .08, mat(p['cheveux'], .5)) for s in (-1, 1)]
    if p.get('bandeau'): crane(mat(p['bandeau'], .7, bump=.1), 1.1, lambda x, y, z: abs(z - .66 + .18 * (y + .5)) < .07, .05)

def tourne(objs, cx, cy, cz, ax, ang):                    # fait pivoter un groupe autour d'un point
    from mathutils import Matrix
    bpy.context.view_layer.update(); M = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(ang, 4, ax) @ Matrix.Translation((-cx, -cy, -cz))
    for o in objs: o.matrix_world = M @ o.matrix_world

def bois(c, ax='x', r=.42): return mat(c, r, bois=ax, coat=.18)


def teinte(c, q): h = c.lstrip('#'); return '#' + ''.join('%02x' % min(255, int(int(h[i:i + 2], 16) * q)) for i in (0, 2, 4))

def aire(p, vers, t, w, c):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = rgb(c)[:3]; l.size = t; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o); return l
def point(p, w, c, r=.12):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = rgb(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = p; COL.objects.link(o); return l
def ciel(c, k):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(c); b.inputs[1].default_value = k
def livre(x, y, z, ep, prof, h, c, pench=0):              # livre debout, dos tourné vers nous
    m = mat(c, .55, bump=.05, coat=.1); o = bloc(x, y, z + h / 2, ep, prof, h, m, .012); q = [o] + [bloc(x, y - prof / 2 - .001, z + h * f, ep * .86, .004, .012, mat('#e6c476', .4, .6), .001, seg=1) for f in (.16, .82)]
    if pench: tourne(q, x, y, z, 'Y', pench)
def plante(x, y, z, k, c=('#3f8f45', '#57a852', '#2f7a3d'), n=22, pot='#c86a40'):
    tour(x, y, z, [(.13 * k, 0), (.17 * k, .02), (.21 * k, .3 * k), (.23 * k, .34 * k), (.2 * k, .35 * k), (.18 * k, .31 * k), (0, .31 * k)], mat(pot, .6, coat=.1))
    for q in range(n): random.seed(q); feuille(x, y, z + .3 * k, (.75 + random.random() * .35) * k, .075 * k, q * 2.4, .35 + random.random() * .45, mat(c[q % 3], .42, sub=.08, coat=.1), .95)
