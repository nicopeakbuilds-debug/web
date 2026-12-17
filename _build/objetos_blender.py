"""Objetos plateados de cada rubro, renderizados en Blender (16/12/2026).

Por qué así: Nico pidió ilustraciones con su marca (plateado facetado, como la montaña de los banners, con filo lima)
que se iluminen con los rayos de la web. Cada objeto se renderiza con 4 luces por separado:
  base = luz ambiente muy baja;  a = luz desde la izquierda;  b = desde arriba a la izquierda;  c = desde arriba.
Cada luz trae su contraluz lima. La web apila las 4 imágenes sumándolas (mix-blend-mode: plus-lighter) y np.js
cambia cuánto pesa cada una según de dónde viene la luz: queda iluminado como si fuera 3D, sin cargar 3D.

Uso (tarda ~1 min solo en abrir Blender):
  blender -b --python _build/objetos_blender.py -- CARPETA_SALIDA [rubros...]
  NP_SAMPLES=16 NP_RES=360 para una prueba rápida.
Después: python _build/objetos_webp.py CARPETA_SALIDA  (pasa a webp en img/obj/).
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else os.path.join(os.path.dirname(__file__), "render")
SOLO = args[1:]
SAMPLES = int(os.environ.get("NP_SAMPLES", "128"))
RES = int(os.environ.get("NP_RES", "760"))
LIMA = (0.62, 0.92, 0.18)
LIMA_POR = {"plastic-surgery": .35}  # en la cara el lima manchaba mejillas y cuello
PASES = {"a": 180, "b": 135, "c": 95}  # ángulo de la luz en la pantalla: 180 = izquierda, 90 = arriba


# ---------- escena ----------
def limpiar():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for col in (bpy.data.meshes, bpy.data.lights, bpy.data.cameras, bpy.data.curves, bpy.data.materials):
        for x in list(col):
            if x.users == 0: col.remove(x)


def preparar():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA"):
        try:
            pr.compute_device_type = tipo; pr.get_devices()
            if any(d.type == tipo for d in pr.devices): break
        except TypeError:
            continue
    for d in pr.devices: d.use = d.type != "CPU"
    sc.cycles.device = "GPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    w = bpy.data.worlds.new("mundo"); sc.world = w; w.use_nodes = True
    return sc


def material(nombre, color, rugosidad, metal=1.0):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1); p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rugosidad
    return m


def plata(): return material("plata", (0.80, 0.82, 0.86), 0.32)
def grafito(): return material("grafito", (0.20, 0.21, 0.23), 0.38)


def terminar(o, mat=None, bisel=0.012, facetado=True):
    """Material, bisel chico (los filos agarran luz) y sombreado plano (caras facetadas)."""
    o.data.materials.clear(); o.data.materials.append(mat or plata())
    if bisel:
        b = o.modifiers.new("bisel", "BEVEL"); b.width = bisel; b.segments = 1; b.limit_method = "ANGLE"
    if facetado:
        for p in o.data.polygons: p.use_smooth = False
    return o


def malla(nombre, verts, caras):
    me = bpy.data.meshes.new(nombre); me.from_pydata(verts, [], caras); me.update()
    o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o)
    return o


def cubo(nombre, c, t, rot=(0, 0, 0), mat=None, bisel=0.012):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot)
    o = bpy.context.active_object; o.name = nombre; o.scale = t
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return terminar(o, mat, bisel)


def girar_todo(objs, grados_z, grados_x=0):
    """Gira el conjunto alrededor del origen (para verlo de tres cuartos)."""
    vacio = bpy.data.objects.new("pivote", None); bpy.context.scene.collection.objects.link(vacio)
    for o in objs: o.parent = vacio
    vacio.rotation_euler = (math.radians(grados_x), 0, math.radians(grados_z))
    return objs + [vacio]


# ---------- los cinco objetos ----------
def techo():
    """Casa con techo a dos aguas de tejas en hileras, chimenea, puerta y ventana con parteluz."""
    o = []
    w, d, h, cum = 1.7, 1.3, 1.0, 0.8
    v = [(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, -d/2, h), (0, -d/2, h + cum), (-w/2, -d/2, h),
         (-w/2, d/2, 0), (w/2, d/2, 0), (w/2, d/2, h), (0, d/2, h + cum), (-w/2, d/2, h)]
    f = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (4, 9, 5, 0), (2, 7, 8, 3), (3, 8, 9, 4)]
    o.append(terminar(malla("casa", v, f), bisel=0.01))
    ang = math.atan2(cum, w / 2); largo = math.hypot(w / 2, cum) + 0.22
    for lado in (-1, 1):
        for k in range(6):  # hileras de tejas: cada una un escalón que pisa a la de abajo
            t = (k + 0.5) / 6
            x = lado * (w / 2 + 0.11 - t * (w / 2 + 0.11)); z = h - 0.07 + t * (cum + 0.09) + 0.06
            o.append(cubo(f"teja{lado}{k}", (x, 0, z), (largo / 6 + 0.05, d + 0.3, 0.05), (0, lado * (ang + 0.06), 0), bisel=0.01))
    o.append(cubo("chimenea", (0.48, 0.25, h + 0.72), (0.22, 0.22, 0.6)))
    o.append(cubo("chim-tapa", (0.48, 0.25, h + 1.04), (0.3, 0.3, 0.06)))
    o.append(cubo("puerta", (0.38, -d/2 - 0.02, 0.33), (0.34, 0.04, 0.62), mat=grafito()))
    o.append(cubo("ventana", (-0.42, -d/2 - 0.02, 0.56), (0.42, 0.04, 0.34), mat=grafito()))
    o.append(cubo("parteluz-v", (-0.42, -d/2 - 0.045, 0.56), (0.03, 0.03, 0.34)))
    o.append(cubo("parteluz-h", (-0.42, -d/2 - 0.045, 0.56), (0.42, 0.03, 0.03)))
    o.append(cubo("ventanita", (0, -d/2 - 0.02, h + 0.3), (0.2, 0.04, 0.2), mat=grafito()))
    return girar_todo(o, -34)


def hvac():
    """Equipo exterior de aire: gabinete, rejilla redonda con aspas, persianas al costado y patas."""
    o = []
    o.append(cubo("gabinete", (0, 0, 0.75), (1.7, 0.7, 1.3), bisel=0.05))
    cx, cz, y = -0.2, 0.75, -0.36
    for r, grosor in ((0.52, 0.04), (0.36, 0.018), (0.2, 0.018)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=grosor, major_segments=40, minor_segments=8, location=(cx, y - 0.02, cz), rotation=(math.pi / 2, 0, 0))
        o.append(terminar(bpy.context.active_object, bisel=0))
    o.append(cubo("rayo-h", (cx, y - 0.03, cz), (1.0, 0.02, 0.02), bisel=0))
    o.append(cubo("rayo-v", (cx, y - 0.03, cz), (0.02, 0.02, 1.0), bisel=0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.53, depth=0.04, location=(cx, y + 0.01, cz), rotation=(math.pi / 2, 0, 0))
    o.append(terminar(bpy.context.active_object, mat=grafito(), bisel=0))
    for k in range(5):
        a = 2 * math.pi * k / 5
        o.append(cubo(f"aspa{k}", (cx + 0.24 * math.cos(a), y + 0.0, cz + 0.24 * math.sin(a)), (0.42, 0.012, 0.13), (math.radians(32), -a, 0), bisel=0.004))
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.08, depth=0.08, location=(cx, y - 0.04, cz), rotation=(math.pi / 2, 0, 0))
    o.append(terminar(bpy.context.active_object))
    for k in range(7):
        o.append(cubo(f"persiana{k}", (0.86, 0.0, 0.25 + k * 0.15), (0.04, 0.56, 0.07), (math.radians(30), 0, 0), mat=grafito(), bisel=0.004))
    for x in (-0.6, 0.6):
        o.append(cubo(f"pata{x}", (x, 0, 0.05), (0.18, 0.8, 0.1)))
    return girar_todo(o, -30)


def _deformar_gota(o, alto=1.25, ancho=0.82):
    for v in o.data.vertices:
        p = v.co.normalized(); t = math.acos(max(-1, min(1, p.z)))
        r = ancho * math.sin(t) * math.sin(t / 2) ** 1.25; az = math.atan2(p.y, p.x)
        v.co = (r * math.cos(az), r * math.sin(az), alto * math.cos(t))


def gota():
    """Gota facetada como una gema, una gotita y la onda que deja en el agua."""
    o = []
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(0, 0, 1.45))
    g = bpy.context.active_object; _deformar_gota(g); o.append(terminar(g, bisel=0))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(0.95, -0.2, 0.55))
    g2 = bpy.context.active_object; _deformar_gota(g2, 0.32, 0.22); o.append(terminar(g2, bisel=0))
    for r, z in ((0.95, 0.0), (1.4, -0.02)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.025, major_segments=48, minor_segments=6, location=(0, 0, z))
        t = bpy.context.active_object; t.scale = (1, 1, 0.6); o.append(terminar(t, bisel=0))
    return girar_todo(o, 0, 0)


def foliculo():
    """Unidad folicular (injerto): bulbo facetado con tres pelos que salen curvándose."""
    o = []
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(0, 0, 0))
    b = bpy.context.active_object
    for v in b.data.vertices:
        x, y, z = v.co; t = (z + 1) / 2  # 0 abajo, 1 arriba
        k = 0.55 * (1 - t) ** 0.35 * (0.35 + 0.65 * math.sin(math.pi * min(1, t * 1.15))) + 0.12 * t
        v.co = (x * k / max(0.001, math.hypot(x, y) or 1) * math.hypot(x, y), y * k / max(0.001, math.hypot(x, y) or 1) * math.hypot(x, y), z * 0.62)
    o.append(terminar(b, bisel=0))
    for ang, alto, curva in ((-0.55, 1.55, -0.5), (0.08, 1.9, 0.3), (0.62, 1.45, 0.75)):
        cu = bpy.data.curves.new("pelo", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.05; cu.bevel_resolution = 1
        cu.resolution_u = 6; sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
        pts = [(0, 0, 0.5), (math.sin(ang) * 0.5 + curva * 0.1, 0.05, 0.5 + alto * 0.5), (math.sin(ang) * 1.05 + curva * 0.45, 0.1, 0.5 + alto)]
        for bp, p, r in zip(sp.bezier_points, pts, (1.0, 0.75, 0.25)):
            bp.co = p; bp.radius = r; bp.handle_left_type = bp.handle_right_type = "AUTO"
        ob = bpy.data.objects.new("pelo", cu); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        bpy.ops.object.convert(target="MESH"); o.append(terminar(bpy.context.active_object, bisel=0))
    return girar_todo(o, 15)


def cabeza():
    """Cabeza humana de MPFB, cortada en el cuello y facetada (busto clásico low poly), de perfil a la izquierda."""
    bpy.ops.mpfb.create_human()
    h = bpy.context.active_object
    grupos = {g.index for g in h.vertex_groups if g.name.lower().startswith(("helpergeometry", "jointcubes", "helper-", "joint-"))}
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(h.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    bpy.data.objects.remove(h, do_unlink=True)
    for x in list(bpy.data.objects):
        if x.type in ("MESH", "ARMATURE", "EMPTY"): bpy.data.objects.remove(x, do_unlink=True)
    bm = bmesh.new(); bm.from_mesh(me)
    dl = bm.verts.layers.deform.active
    tope = max(v.co.z for v in bm.verts if not (dl and any(i in grupos for i in v[dl].keys())))
    corte = tope - 0.33
    borrar = [v for v in bm.verts if v.co.z < corte or (dl and any(i in grupos for i in v[dl].keys()))]
    bmesh.ops.delete(bm, geom=borrar, context="VERTS"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("cabeza", me); bpy.context.scene.collection.objects.link(o)
    o.location = (0, 0, -corte)
    dec = o.modifiers.new("facetas", "DECIMATE"); dec.ratio = 0.09
    terminar(o, bisel=0)
    return girar_todo([o], -78)


OBJETOS = {"roofing": techo, "hvac": hvac, "plumbing": gota, "hair-transplant": foliculo, "plastic-surgery": cabeza}


# ---------- cámara, luces y pases ----------
def caja_de(objs):
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs if o.type in ("MESH", "CURVE") for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def camara(mn, mx, picada=12):
    c = (mn + mx) / 2; tam = max(mx.x - mn.x, mx.z - mn.z, (mx.y - mn.y) * 0.7)
    cd = bpy.data.cameras.new("cam"); cd.lens = 85; cd.sensor_width = 36
    cam = bpy.data.objects.new("cam", cd); bpy.context.scene.collection.objects.link(cam)
    dist = tam * 0.66 / math.tan(math.atan(18 / 85)) + (mx.y - mn.y) / 2
    p = math.radians(picada)
    cam.location = c + Vector((0, -dist * math.cos(p), dist * math.sin(p)))
    cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return c, tam


def luz(nombre, centro, angulo, tam, energia, color=(1, 1, 1), atras=False, elev=32, ancha=False):
    """Luz de área en el ángulo de pantalla dado (180 izquierda, 90 arriba), de frente o a contraluz."""
    a, e = math.radians(angulo), math.radians(elev)
    dist = tam * 4.2
    off = Vector((math.cos(a) * math.cos(e), (1 if atras else -1) * math.sin(e) * (1.6 if atras else 1), math.sin(a) * math.cos(e))) * dist
    ld = bpy.data.lights.new(nombre, "AREA"); ld.energy = energia * tam * tam; ld.size = tam * (1.2 if atras else 4.5 if ancha else 2.6); ld.color = color  # ancha y suave: los frentes planos no se queman
    lo = bpy.data.objects.new(nombre, ld); bpy.context.scene.collection.objects.link(lo)
    lo.location = centro + off; lo.rotation_euler = (centro - lo.location).to_track_quat("-Z", "Y").to_euler()
    return lo


def renderizar(slug, sc):
    limpiar()
    objs = OBJETOS[slug]()
    mn, mx = caja_de(objs)
    centro, tam = camara(mn, mx)
    fondo = sc.world.node_tree.nodes["Background"]
    carpeta = os.path.join(OUT, slug); os.makedirs(carpeta, exist_ok=True)
    pases = {"base": None, **PASES}
    for nombre, ang in pases.items():
        for x in [o for o in bpy.data.objects if o.type == "LIGHT"]: bpy.data.objects.remove(x, do_unlink=True)
        if ang is None:
            fondo.inputs["Color"].default_value = (0.55, 0.58, 0.62, 1); fondo.inputs["Strength"].default_value = 0.012
        else:
            fondo.inputs["Strength"].default_value = 0
            luz("clave", centro, ang, tam, 55 if ang > 150 else 300, ancha=ang > 150)
            luz("relleno", centro, ang - 70, tam, 30, elev=10)
            luz("lima", centro, ang, tam, 170 * LIMA_POR.get(slug, 1), LIMA, atras=True, elev=18)
        sc.render.filepath = os.path.join(carpeta, nombre + ".png")
        bpy.ops.render.render(write_still=True)
        print("listo", slug, nombre, flush=True)


if __name__ == "__main__":
    sc = preparar()
    for s in (SOLO or OBJETOS):
        try:
            renderizar(s, sc)
        except Exception as e:
            import traceback; traceback.print_exc(); print("FALLO", s, e, flush=True)
