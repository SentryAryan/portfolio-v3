"""Builds the Sanjeevani mountain and exports public/models/parvat.glb.

Run inside Blender; it works in its own scene. The mountain's origin sits at the
top of its torn root, about 1.7 units wide, with the peak 1.05 up.
"""
import math
import os
import random

import bmesh
import bpy
from mathutils import Vector, noise

OUT = os.path.join(r"C:\Development\personal-projects\portfolio-v3", "public", "models", "parvat.glb")
SEGMENTS = 260
TOP_RINGS = 90
ROOT_RINGS = 46
ROOT_DEPTH = 0.39
PEAKS = ((0.0, 0.02, 1.0, 0.42), (-0.42, 0.1, 0.62, 0.3), (0.45, -0.08, 0.7, 0.28), (0.12, 0.3, 0.5, 0.25))

ROCK = ((0.165, 0.095, 0.052), (0.075, 0.042, 0.028), (0.27, 0.16, 0.085))
SOIL = ((0.09, 0.038, 0.018), (0.04, 0.018, 0.012))
MOSS = ((0.035, 0.13, 0.022), (0.07, 0.19, 0.03), (0.018, 0.075, 0.018))
SNOW = ((0.86, 0.84, 0.8), (0.68, 0.7, 0.74))
PINE = ((0.012, 0.085, 0.028), (0.03, 0.14, 0.04))

rng = random.Random(7)
noise.seed_set(11)

scene = bpy.data.scenes.get("Parvat_Build") or bpy.data.scenes.new("Parvat_Build")
bpy.context.window.scene = scene
for old in list(scene.objects):
    bpy.data.objects.remove(old, do_unlink=True)


def material(name, roughness, glow=None):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    shader = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Roughness"].default_value = roughness
    if glow:
        shader.inputs["Base Color"].default_value = (*glow, 1)
        shader.inputs["Emission Color"].default_value = (*glow, 1)
        shader.inputs["Emission Strength"].default_value = 1.4
    else:
        colour = next((n for n in tree.nodes if n.type == "VERTEX_COLOR"), None) or tree.nodes.new("ShaderNodeVertexColor")
        colour.layer_name = "Col"
        tree.links.new(colour.outputs["Color"], shader.inputs["Base Color"])
    return mat


STONE = material("ParvatStone", 0.88)
HERB = material("Sanjeevani", 0.4, glow=(0.16, 0.85, 0.3))


def fbm(point, octaves=5):
    return noise.fractal(Vector(point), 0.9, 2.1, octaves)


def ridged(point):
    return 1 - abs(fbm(point, 4))


def outline(angle):
    """The ragged edge of the slab, seen from above."""
    at = (math.cos(angle) * 1.7, math.sin(angle) * 1.7, 0.3)
    return 0.8 * (1 + 0.14 * fbm(at) + 0.05 * fbm((at[0] * 4, at[1] * 4, 2.0)))


def height(x, y, edge):
    """The land: peaks, ridges running off them and broken ground, falling to the rim."""
    land = 0.0
    for px, py, tall, wide in PEAKS:
        distance = math.hypot(x - px, (y - py) * 1.25) / wide
        land = max(land, tall * math.exp(-distance ** 1.45))
    crags = (ridged((x * 3.1, y * 3.1, 0.7)) - 0.6) * 0.3 + fbm((x * 9, y * 9, 3.0)) * 0.035
    rim = 1 - edge ** 6
    return max(0.0, land + crags * (0.35 + land)) * rim + fbm((x * 5, y * 5, 9.0)) * 0.02


def shade(palette, point, scale=7.0):
    """One of a few close tones, in patches, with a little grain."""
    pick = (fbm((point.x * scale, point.y * scale, point.z * scale)) + 1) / 2
    base = palette[min(len(palette) - 1, int(max(0.0, pick) * len(palette)))]
    grain = 1 + rng.uniform(-0.12, 0.12)
    return tuple(min(1.0, c * grain) for c in base)


def finish(name, bm, colour_of, mat):
    """Turns a bmesh into a flat-shaded object with a colour for every face."""
    bm.normal_update()
    colours = [colour_of(face) for face in bm.faces]
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    layer = mesh.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
    for polygon, colour in zip(mesh.polygons, colours):
        for index in polygon.loop_indices:
            layer.data[index].color = (*colour, 1)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    return obj


def mountain():
    bm = bmesh.new()
    rings = []
    crown = bm.verts.new((0, 0, height(0, 0, 0)))
    for r in range(1, TOP_RINGS + 1):
        edge = r / TOP_RINGS
        ring = []
        for s in range(SEGMENTS):
            angle = (s + 0.5 * (r % 2)) / SEGMENTS * math.tau
            reach = outline(angle) * edge
            x, y = math.cos(angle) * reach, math.sin(angle) * reach * 0.78
            ring.append(bm.verts.new((x, y, height(x, y, edge))))
        rings.append(ring)
    # The torn root: clods and fangs of earth hanging under the rim.
    for r in range(1, ROOT_RINGS):
        depth = r / ROOT_RINGS
        ring = []
        for s in range(SEGMENTS):
            angle = s / SEGMENTS * math.tau
            clod = fbm((math.cos(angle) * 5, math.sin(angle) * 5, depth * 6))
            reach = outline(angle) * (1 - depth ** 1.6) * (1 + 0.22 * clod)
            x, y = math.cos(angle) * reach, math.sin(angle) * reach * 0.78
            fang = max(0.0, fbm((x * 7, y * 7, 1.0))) * 0.16 * math.sin(depth * math.pi)
            ring.append(bm.verts.new((x, y, -ROOT_DEPTH * depth ** 0.8 - fang + clod * 0.03)))
        rings.append(ring)
    point = bm.verts.new((0, 0, -ROOT_DEPTH - 0.02))

    def stitch(a, b, flip=False):
        for s in range(SEGMENTS):
            t = (s + 1) % SEGMENTS
            for tri in ((a[s], b[s], b[t]), (a[s], b[t], a[t])):
                bm.faces.new(tri[::-1] if flip else tri)

    for s in range(SEGMENTS):
        bm.faces.new((crown, rings[0][s], rings[0][(s + 1) % SEGMENTS]))
    for r in range(TOP_RINGS - 1):
        stitch(rings[r], rings[r + 1])
    stitch(rings[TOP_RINGS - 1], rings[TOP_RINGS])
    for r in range(TOP_RINGS, len(rings) - 1):
        stitch(rings[r], rings[r + 1])
    for s in range(SEGMENTS):
        bm.faces.new((rings[-1][s], point, rings[-1][(s + 1) % SEGMENTS]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    def colour(face):
        centre = face.calc_center_median()
        up = face.normal.z
        if centre.z < -0.015:
            return shade(SOIL, centre, 9)
        if centre.z > 0.66 + 0.09 * fbm((centre.x * 8, centre.y * 8, 0)) and up > 0.35:
            return shade(SNOW, centre)
        if up > 0.66 + 0.2 * fbm((centre.x * 6, centre.y * 6, 4)) and centre.z < 0.55:
            return shade(MOSS, centre)
        # Bands of strata across the bare faces.
        band = math.sin(centre.z * 55 + fbm((centre.x * 4, centre.y * 4, centre.z * 4)) * 3)
        tone = shade(ROCK, centre, 5)
        return tuple(c * (1.18 if band > 0.55 else 1.0) for c in tone)

    return finish("Parvat", bm, colour, STONE)


def surface_points(land, count, accept):
    """Points on the mountain's faces that pass `accept`, with their normals."""
    faces = [p for p in land.data.polygons if accept(p)]
    rng.shuffle(faces)
    return [(p.center.copy(), p.normal.copy()) for p in faces[:count]]


def boulders(land):
    bm = bmesh.new()
    for centre, _ in surface_points(land, 170, lambda p: p.center.z > -0.2):
        size = rng.uniform(0.012, 0.042)
        made = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=size)["verts"]
        for v in made:
            v.co *= 1 + rng.uniform(-0.3, 0.3)
            v.co += centre
    return finish("Boulders", bm, lambda f: shade(ROCK, f.calc_center_median(), 11), STONE)


def pines(land):
    bm = bmesh.new()
    green = lambda p: p.normal.z > 0.6 and 0.02 < p.center.z < 0.5
    for centre, _ in surface_points(land, 240, green):
        tall = rng.uniform(0.045, 0.085)
        for tier in range(3):
            radius = tall * (0.34 - tier * 0.08)
            made = bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=radius, radius2=0, depth=tall * 0.55)["verts"]
            for v in made:
                v.co += centre + Vector((0, 0, tall * (0.25 + tier * 0.27)))
    return finish("Pines", bm, lambda f: shade(PINE, f.calc_center_median(), 14), STONE)


def herbs(land):
    """The glowing Sanjeevani: tufts of narrow leaves, mostly on the side facing the viewer."""
    bm = bmesh.new()
    near = lambda p: p.normal.z > 0.45 and p.center.y < 0.1 and 0.03 < p.center.z < 0.62
    for centre, _ in surface_points(land, 70, near):
        for leaf in range(6):
            turn = leaf / 6 * math.tau + rng.random()
            lean, long = rng.uniform(0.3, 0.9), rng.uniform(0.025, 0.05)
            along = Vector((math.cos(turn) * lean, math.sin(turn) * lean, 1)).normalized()
            side = along.orthogonal().normalized() * long * 0.16
            base = bm.verts.new(centre)
            left = bm.verts.new(centre + along * long * 0.55 + side)
            tip = bm.verts.new(centre + along * long)
            right = bm.verts.new(centre + along * long * 0.55 - side)
            bm.faces.new((base, left, tip, right))
    mesh = bpy.data.meshes.new("Herbs")
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(HERB)
    HERB.use_backface_culling = False
    obj = bpy.data.objects.new("Herbs", mesh)
    scene.collection.objects.link(obj)
    return obj


land = mountain()
parts = [land, boulders(land), pines(land), herbs(land)]
bpy.ops.object.select_all(action="DESELECT")
for part in parts:
    part.select_set(True)
bpy.context.view_layer.objects.active = land
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=True, use_active_scene=True, export_yup=True,
    export_animations=False, export_vertex_color="MATERIAL",
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
)
print("exported", os.path.getsize(OUT), "faces", sum(len(o.data.polygons) for o in parts))
