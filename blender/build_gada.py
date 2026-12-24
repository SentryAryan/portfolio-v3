"""Builds the portfolio Gada and exports it as a Draco-compressed .glb.

Run headless:   blender -b -P blender/build_gada.py -- --out public/models/gada.glb
Or through the Blender MCP / Text Editor: set OUT_PATH, then run.

The mace is built in its own scene, so nothing in the open .blend is touched.
Blender is Z-up and -Y-front; the glTF exporter turns that into +Y up, +Z front.
Final size: 2.4 units tall, centred on the origin.
"""

import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

SCENE_NAME = "GadaBuild"
TARGET_HEIGHT = 2.4
TAU = math.pi * 2

# Material names are read by the website to apply its lighting presets.
GOLD, SAFFRON, BRONZE = 0, 1, 2
MATERIALS = [
    ("GadaGold", "#d4af37", 1.0, 0.28),
    ("GadaSaffron", "#ff6b00", 0.9, 0.34),
    ("GadaBronze", "#3a1d0c", 0.85, 0.5),
]


def output_path():
    if "--" in sys.argv:
        args = sys.argv[sys.argv.index("--") + 1:]
        if "--out" in args:
            return os.path.abspath(args[args.index("--out") + 1])
    preset = globals().get("OUT_PATH")
    if preset:
        return preset
    here = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(here, "..", "public", "models", "gada.glb")


def linear(hex_color):
    def channel(value):
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

    return tuple(channel(int(hex_color[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1.0,)


def make_materials():
    materials = []
    for name, color, metallic, roughness in MATERIALS:
        material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        material.use_nodes = True
        shader = material.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = linear(color)
        shader.inputs["Metallic"].default_value = metallic
        shader.inputs["Roughness"].default_value = roughness
        materials.append(material)
    return materials


class Builder:
    """Collects every part into one mesh, so there is one UV atlas and three draw calls."""

    def __init__(self):
        self.verts = []
        self.faces = []
        self.face_materials = []

    def add(self, verts, faces, material, matrix=None):
        offset = len(self.verts)
        matrix = matrix or Matrix.Identity(4)
        self.verts.extend(matrix @ Vector(v) for v in verts)
        self.faces.extend([index + offset for index in face] for face in faces)
        self.face_materials.extend([material] * len(faces))

    def revolve(self, profile, segments, material, radius_fn=None, matrix=None):
        """Lathe a (radius, z) profile around Z. A radius of 0 closes into a pole."""
        verts, rings = [], []
        for radius, z in profile:
            if radius <= 1e-6:
                rings.append([len(verts)])
                verts.append((0.0, 0.0, z))
                continue
            ring = []
            for s in range(segments):
                angle = TAU * s / segments
                r = radius_fn(radius, angle, z) if radius_fn else radius
                ring.append(len(verts))
                verts.append((r * math.cos(angle), r * math.sin(angle), z))
            rings.append(ring)

        faces = []
        for lower, upper in zip(rings, rings[1:]):
            for s in range(segments):
                t = (s + 1) % segments
                if len(lower) == 1:
                    faces.append([lower[0], upper[t], upper[s]])
                elif len(upper) == 1:
                    faces.append([lower[s], lower[t], upper[0]])
                else:
                    faces.append([lower[s], lower[t], upper[t], upper[s]])
        self.add(verts, faces, material, matrix)

    def torus(self, z, radius, tube, material, segments=56, sides=8):
        profile = [
            (radius + tube * math.cos(TAU * i / sides), z + tube * math.sin(TAU * i / sides))
            for i in range(sides + 1)
        ]
        self.revolve(profile, segments, material)

    def sweep(self, points, tube, material, sides=8):
        """Tube along an open path, capped at both ends."""
        verts = []
        for i, point in enumerate(points):
            ahead = points[min(i + 1, len(points) - 1)]
            behind = points[max(i - 1, 0)]
            tangent = (ahead - behind).normalized()
            side = tangent.orthogonal().normalized() if i == 0 else (side - tangent * side.dot(tangent)).normalized()
            up = tangent.cross(side)
            for k in range(sides):
                angle = TAU * k / sides
                verts.append(point + (side * math.cos(angle) + up * math.sin(angle)) * tube)
        faces = []
        for i in range(len(points) - 1):
            for k in range(sides):
                a, b = i * sides + k, i * sides + (k + 1) % sides
                faces.append([a, b, b + sides, a + sides])
        faces.append([k for k in range(sides)][::-1])
        faces.append([(len(points) - 1) * sides + k for k in range(sides)])
        self.add(verts, faces, material)

    def petal(self, length, width, thickness, material, matrix, rows=7, cols=6):
        """Pointed lotus petal: a cupped, closed shell growing along +Z, facing -Y."""
        verts, faces = [], []
        for face_side in (0, 1):
            for r in range(rows + 1):
                v = r / rows
                half = width * math.sin(math.pi * min(0.97, 0.12 + 0.88 * v)) ** 0.8 * (1 - v ** 3)
                for c in range(cols + 1):
                    u = c / cols * 2 - 1
                    cup = 0.35 * width * u * u - 0.22 * length * v * v
                    ridge = thickness * (1 - u * u) * (1 - v)
                    y = cup - ridge if face_side == 0 else cup + ridge * 0.4
                    verts.append((u * half, y, v * length))
        stride = cols + 1
        back = (rows + 1) * stride
        for r in range(rows):
            for c in range(cols):
                a = r * stride + c
                faces.append([a, a + 1, a + stride + 1, a + stride])
                faces.append([back + a, back + a + stride, back + a + stride + 1, back + a + 1])
        for r in range(rows):
            for edge, flip in ((0, False), (cols, True)):
                a = r * stride + edge
                quad = [a, a + stride, back + a + stride, back + a]
                faces.append(quad[::-1] if flip else quad)
        for c in range(cols):
            faces.append([c, back + c, back + c + 1, c + 1])
        self.add(verts, faces, material, matrix)

    def lotus(self, z, count, ring_radius, open_angle, length, width, material, twist=0.0, inverted=False):
        for i in range(count):
            matrix = (
                Matrix.Translation((0, 0, z))
                @ Matrix.Rotation(TAU * i / count + twist, 4, "Z")
                @ Matrix.Translation((0, -ring_radius, 0))
                @ Matrix.Rotation(math.pi if inverted else 0, 4, "X")
                @ Matrix.Rotation(-open_angle if inverted else open_angle, 4, "X")
            )
            self.petal(length, width, 0.035, material, matrix)

    def sphere(self, center, radius, material, segments=12, rings=8):
        profile = [(math.sin(math.pi * i / rings) * radius, -math.cos(math.pi * i / rings) * radius) for i in range(rings + 1)]
        self.revolve(profile, segments, material, matrix=Matrix.Translation(center))


def build_head(b, center=1.35, radius=1.0, flutes=16):
    squash = 0.94

    def fluted(r, angle, z):
        flute = abs(math.sin(angle * flutes / 2)) ** 0.4
        return r * (1 - 0.085 * (1 - flute))

    rings = 34
    profile = []
    for i in range(rings + 1):
        phi = math.pi * (0.04 + 0.92 * i / rings)
        profile.append((math.sin(phi) * radius, center - math.cos(phi) * radius * squash))
    b.revolve(profile, flutes * 6, SAFFRON, fluted)

    # Gold ribs seated in the grooves, pole to pole.
    for f in range(flutes):
        angle = TAU * f / flutes
        points = []
        for i in range(29):
            phi = math.pi * (0.07 + 0.86 * i / 28)
            r = math.sin(phi) * radius * 0.918
            points.append(Vector((r * math.cos(angle), r * math.sin(angle), center - math.cos(phi) * radius * squash)))
        b.sweep(points, 0.02, GOLD, sides=6)

    # Equatorial girdle with studs.
    b.torus(center, radius * 1.0, 0.062, GOLD)
    b.torus(center + 0.12, radius * 0.995, 0.022, BRONZE)
    b.torus(center - 0.12, radius * 0.995, 0.022, BRONZE)
    for i in range(32):
        angle = TAU * i / 32
        b.sphere((math.cos(angle) * radius * 1.062, math.sin(angle) * radius * 1.062, center), 0.038, GOLD, 8, 5)

    top = center + radius * squash
    b.revolve([(0, top - 0.08), (0.34, top - 0.06), (0.47, top - 0.02), (0.44, top + 0.04), (0.3, top + 0.07), (0.2, top + 0.1)], 48, GOLD)
    b.lotus(top, 16, 0.3, 1.25, 0.24, 0.07, GOLD)
    finial = [
        (0.2, 0.09), (0.17, 0.14), (0.25, 0.2), (0.29, 0.29), (0.26, 0.37), (0.15, 0.43), (0.09, 0.47),
        (0.13, 0.52), (0.14, 0.55), (0.08, 0.6), (0.05, 0.65), (0.07, 0.7), (0.035, 0.76), (0.0, 0.93),
    ]
    b.revolve([(r, top + z) for r, z in finial], 40, GOLD)


def build_neck(b):
    b.revolve([(0.2, 0.0), (0.3, 0.08), (0.27, 0.16), (0.42, 0.28), (0.5, 0.4), (0.4, 0.47), (0.0, 0.5)], 48, BRONZE)
    b.lotus(0.14, 14, 0.24, 1.0, 0.66, 0.15, GOLD)
    b.lotus(0.1, 14, 0.22, 1.42, 0.52, 0.125, SAFFRON, twist=math.pi / 14)
    b.torus(0.08, 0.235, 0.05, GOLD, 64)


def build_handle(b):
    shaft = [(0.135, -2.1), (0.15, -1.8), (0.14, -1.0), (0.165, -0.3), (0.2, 0.02)]
    b.revolve(shaft, 40, BRONZE)
    # Leather-style wrap on the grip.
    turns, steps = 11, 14
    helix = []
    for i in range(turns * steps + 1):
        angle = TAU * i / steps
        helix.append(Vector((0.158 * math.cos(angle), 0.158 * math.sin(angle), -1.92 + 0.88 * i / (turns * steps))))
    b.sweep(helix, 0.024, SAFFRON, sides=6)
    for z, r, tube in ((-0.22, 0.175, 0.03), (-0.32, 0.17, 0.018), (-0.96, 0.165, 0.045), (-2.0, 0.155, 0.045), (-2.12, 0.16, 0.028)):
        b.torus(z, r, tube, GOLD, 64)


def build_pommel(b):
    b.lotus(-2.14, 10, 0.12, 0.8, 0.3, 0.09, GOLD, inverted=True)
    b.revolve([(0.13, -2.14), (0.2, -2.22), (0.25, -2.34), (0.21, -2.47), (0.12, -2.54), (0.09, -2.58)], 40, SAFFRON)
    b.torus(-2.34, 0.252, 0.028, GOLD, 64)
    b.revolve([(0.0, -2.86), (0.045, -2.72), (0.11, -2.62), (0.09, -2.56)], 32, GOLD)


def fit(b):
    """Scale to TARGET_HEIGHT and centre on the origin."""
    low = Vector(tuple(min(v[i] for v in b.verts) for i in range(3)))
    high = Vector(tuple(max(v[i] for v in b.verts) for i in range(3)))
    scale = TARGET_HEIGHT / (high.z - low.z)
    center = (low + high) / 2
    b.verts = [(v - center) * scale for v in b.verts]


def make_object(scene, b):
    old = scene.collection.objects.get("Gada")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    mesh = bpy.data.meshes.new("GadaMesh")
    mesh.from_pydata([tuple(v) for v in b.verts], [], b.faces)
    for material in make_materials():
        mesh.materials.append(material)
    for polygon, material in zip(mesh.polygons, b.face_materials):
        polygon.material_index = material
        polygon.use_smooth = True
    mesh.validate()
    obj = bpy.data.objects.new("Gada", mesh)
    scene.collection.objects.link(obj)
    return obj


def finish(obj):
    """Consistent outward normals, sharp edges over 40 degrees, packed non-overlapping UVs."""
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.002)
    bpy.ops.object.mode_set(mode="OBJECT")
    if hasattr(obj.data, "set_sharp_from_angle"):
        obj.data.set_sharp_from_angle(angle=math.radians(40))


def main():
    path = output_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    window = bpy.context.window
    previous = window.scene if window else None
    scene = bpy.data.scenes.get(SCENE_NAME) or bpy.data.scenes.new(SCENE_NAME)
    if window:
        window.scene = scene

    builder = Builder()
    build_head(builder)
    build_neck(builder)
    build_handle(builder)
    build_pommel(builder)
    fit(builder)
    obj = make_object(scene, builder)
    finish(obj)

    obj.data.calc_loop_triangles()
    triangles = len(obj.data.loop_triangles)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_active_scene=True,
        export_yup=True,
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    report = {
        "path": os.path.abspath(path),
        "triangles": triangles,
        "height": round(obj.dimensions.z, 3),
        "bytes": os.path.getsize(path),
    }
    if window and previous:
        window.scene = previous
    print("GADA_BUILD", report)
    return report


result = main()
