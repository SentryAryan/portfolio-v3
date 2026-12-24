"""Poses the rigged Hanuman model through his flight and exports public/models/hanuman.glb.

Run inside Blender with the source model imported into the active scene:
"Hanuman(Animated)" by NG Creations (CC BY 4.0), Sketchfab id c5af66701ee940f69a6b68384a5ba725.
See public/models/CREDITS.md. The front of the model is -Y, its right hand is at -X.

The export keeps the skeleton, with one clip whose second N is pose N below, so
the page can scrub and blend between poses as the visitor scrolls.
"""
import math
import os

import bpy
import mathutils
from mathutils import Matrix, Vector

OUT = os.path.join(r"C:\Development\personal-projects\portfolio-v3", "public", "models", "hanuman.glb")
FPS = 10
KEEP_FACES = 0.8
HAND_SIZE = 1.18
# Palms that carry are tipped towards the viewer, or they are seen edge-on.
PALM_UP = (0, -0.5, 1)
PALM_DOWN = (0, -0.2, -1)

# Directions each bone points, as (x, y, z). The order of the poses is the order of the clip.
RELAXED_LEGS = {"RightUpLeg": (-0.1, -0.2, -1), "RightLeg": (-0.05, 0.3, -1), "LeftUpLeg": (0.1, 0.05, -1), "LeftLeg": (0.08, 0.45, -1)}
TRAILING_LEGS = {"RightUpLeg": (-0.1, 0.45, -0.9), "RightLeg": (-0.05, 0.8, -0.6), "LeftUpLeg": (0.1, 0.6, -0.8), "LeftLeg": (0.08, 0.9, -0.45)}
LEAP_LEGS = {"RightUpLeg": (-0.12, -0.95, -0.35), "RightLeg": (-0.05, 0.25, -1), "LeftUpLeg": (0.14, 0.35, -1), "LeftLeg": (0.08, 0.9, -0.55)}
CROUCH_LEGS = {"RightUpLeg": (-0.25, -0.9, -0.3), "RightLeg": (-0.05, 0.55, -0.85), "LeftUpLeg": (0.3, -0.45, -0.85), "LeftLeg": (0.08, 0.95, -0.3)}
CARRY_RIGHT = {"RightArm": (-0.55, 0.1, -0.8), "RightForeArm": (-0.15, -1, 0.15), "RightHand": (0, -1, -0.1)}

POSES = (
    # 0 dropping out of the sky, hands open
    {"Spine": (0, 0.05, 1), "Neck": (0, -0.3, 1), "RightArm": (-0.9, 0, 0.3), "RightForeArm": (-0.75, -0.2, 0.65), "RightHand": (-0.6, -0.2, 0.75),
     "LeftArm": (0.9, 0, 0.3), "LeftForeArm": (0.75, -0.2, 0.65), "palm": PALM_DOWN, "fist": 0, **TRAILING_LEGS},
    # 1 reaching out for the Gada
    {"Spine": (-0.12, -0.2, 1), "Neck": (-0.15, -0.25, 1), "RightArm": (-0.9, -0.45, 0.2), "RightForeArm": (-0.7, -0.7, 0.3), "RightHand": (-0.6, -0.75, 0.25),
     "LeftArm": (0.85, 0.2, -0.3), "LeftForeArm": (0.7, -0.1, -0.6), "palm": PALM_DOWN, "fist": 0.25, **LEAP_LEGS},
    # 2 the Gada caught, held proud
    {"Spine": (0, -0.12, 1), "Neck": (0, -0.15, 1), "LeftArm": (0.75, 0.05, -0.65), "LeftForeArm": (0.3, -0.75, -0.55), "palm": (0, -1, 0.3), "fist": 1,
     **CARRY_RIGHT, **LEAP_LEGS},
    # 3 flying out, one arm stretched ahead
    {"Spine": (0, -0.3, 1), "Neck": (0, 0.05, 1), "RightArm": (-0.4, 0.35, -0.85), "RightForeArm": (-0.25, -0.2, -0.95), "RightHand": (-0.1, -0.7, -0.7),
     "LeftArm": (0.3, -0.75, 0.6), "LeftForeArm": (0.1, -0.7, 0.72), "palm": PALM_DOWN, "fist": 1, **TRAILING_LEGS},
    # 4 pulling up over the mountain, looking down at it
    {"Spine": (0.05, -0.35, 1), "Neck": (0.15, -0.65, 0.75), "LeftArm": (0.85, -0.2, -0.45), "LeftForeArm": (0.55, -0.7, -0.45), "palm": PALM_UP, "fist": 1,
     **CARRY_RIGHT, **RELAXED_LEGS},
    # 5 stooping to get his hand under it
    {"Spine": (0.12, -0.6, 0.8), "Neck": (0.15, -0.7, 0.7), "LeftArm": (0.6, -0.65, -0.48), "LeftForeArm": (0.45, -0.88, -0.1), "palm": PALM_UP, "fist": 1,
     **CARRY_RIGHT, **CROUCH_LEGS},
    # 6 heaving it up
    {"Spine": (0.05, -0.3, 1), "Neck": (0.05, -0.3, 1), "LeftArm": (0.95, -0.3, -0.05), "LeftForeArm": (0.3, -0.55, 0.78), "palm": PALM_UP, "fist": 1,
     **CARRY_RIGHT, **CROUCH_LEGS},
    # 7 held high overhead
    {"Spine": (0, -0.05, 1), "Neck": (0, -0.2, 1), "LeftArm": (0.75, -0.1, 0.45), "LeftForeArm": (0.05, -0.15, 1), "palm": PALM_UP, "fist": 1,
     **CARRY_RIGHT, **LEAP_LEGS},
    # 8 the flight home, legs streaming behind
    {"Spine": (0, -0.28, 1), "Neck": (0, -0.05, 1), "LeftArm": (0.65, -0.3, 0.7), "LeftForeArm": (0.1, -0.35, 0.93), "palm": PALM_UP, "fist": 1,
     "RightArm": (-0.45, 0.3, -0.85), "RightForeArm": (-0.2, -0.75, -0.6), "RightHand": (-0.05, -1, -0.3), **TRAILING_LEGS},
    # 9 arrived, standing tall in the air
    {"Spine": (0, 0.04, 1), "Neck": (0, -0.12, 1), "LeftArm": (0.6, -0.1, 0.8), "LeftForeArm": (-0.02, -0.1, 1), "palm": PALM_UP, "fist": 1,
     **CARRY_RIGHT, **RELAXED_LEGS},
)
# Parents first: a bone is aimed in the space its parent has already given it.
ORDER = ("Spine", "Neck", "RightArm", "RightForeArm", "RightHand", "LeftArm", "LeftForeArm", "RightUpLeg", "RightLeg", "LeftUpLeg", "LeftLeg")
CHILD = {"Spine": "Spine1", "Neck": "Head", "RightArm": "RightForeArm", "RightForeArm": "RightHand", "RightHand": "RightHandIndex1",
         "LeftArm": "LeftForeArm", "LeftForeArm": "LeftHand", "LeftHand": "LeftHandIndex1", "RightUpLeg": "RightLeg", "RightLeg": "RightFoot",
         "LeftUpLeg": "LeftLeg", "LeftLeg": "LeftFoot"}
CURL = ((0.55, -0.3, -0.75), (1, 0.2, -0.2), (0.4, 0.8, 0.3))

scene = bpy.context.scene
arm = next(o for o in scene.objects if o.type == "ARMATURE")
meshes = [o for o in scene.objects if o.type == "MESH" and o.parent == arm]


def select(objects, active):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active


def pose_bone(short):
    return next(b for b in arm.pose.bones if b.name.split(":")[-1].rsplit("_", 1)[0] == short)


def at(short):
    return arm.matrix_world @ pose_bone(short).head


def reset():
    for bone in arm.pose.bones:
        bone.matrix_basis.identity()
        bone.rotation_mode = "QUATERNION"
    bpy.context.view_layer.update()


# Free the rig from the file's wrapper empties, put the hips at the origin and bake the scale.
if arm.animation_data:
    arm.animation_data_clear()
reset()
select([arm], arm)
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
for wrapper in [o for o in scene.objects if o.type == "EMPTY"]:
    bpy.data.objects.remove(wrapper, do_unlink=True)
bpy.context.view_layer.update()
arm.matrix_world = Matrix.Translation(-at("Hips")) @ arm.matrix_world
bpy.context.view_layer.update()
select([arm, *meshes], arm)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

for mesh in meshes:
    decimate = mesh.modifiers.new("decimate", "DECIMATE")
    decimate.ratio = KEEP_FACES
    select([mesh], mesh)
    bpy.ops.object.modifier_move_to_index(modifier=decimate.name, index=0)
    bpy.ops.object.modifier_apply(modifier=decimate.name)


def rotate(short, rotation):
    """Turns a bone about its head by a world-space rotation."""
    bone = pose_bone(short)
    world = arm.matrix_world.to_quaternion()
    local = (world.inverted() @ rotation @ world).to_matrix().to_4x4()
    pivot = Matrix.Translation(bone.head)
    bone.matrix = pivot @ local @ pivot.inverted() @ bone.matrix
    bpy.context.view_layer.update()


def aim(short, child, target):
    current = (at(child) - at(short)).normalized()
    rotate(short, current.rotation_difference(Vector(target).normalized()))


def palm_normal():
    """Out of the left palm. With the arms out at rest, the palms face the floor."""
    forward = (at("LeftHandIndex1") - at("LeftHand")).normalized()
    thumb = (at("LeftHandThumb2") - at("LeftHand")).normalized()
    return forward.cross(thumb).normalized() * PALM_SIGN


reset()
PALM_SIGN = 1.0
PALM_SIGN = -1.0 if palm_normal().z > 0 else 1.0

# The fist is shaped once, then the same finger angles are blended into every pose.
aim("RightHand", "RightHandIndex1", (0, -1, -0.1))
for joint, direction in enumerate(CURL, start=1):
    aim(f"RightHandIndex{joint}", f"RightHandIndex{joint + 1}", direction)
FIST = [pose_bone(f"RightHandIndex{joint}").rotation_quaternion.copy() for joint in (1, 2, 3)]


def palm_error(target):
    """Angle still to turn the left hand, about its own length, to face the palm along `target`."""
    axis = (at("LeftHandIndex1") - at("LeftHand")).normalized()
    want = Vector(target).normalized()
    want = (want - axis * want.dot(axis)).normalized()
    have = palm_normal()
    have = (have - axis * have.dot(axis)).normalized()
    return math.atan2(have.cross(want).dot(axis), have.dot(want))


def twist(short, child, radians):
    axis = (at(child) - at(short)).normalized()
    rotate(short, mathutils.Quaternion(axis, radians))


def strike(pose):
    reset()
    for bone in ORDER:
        if bone in pose:
            aim(bone, CHILD[bone], pose[bone])
    for foot, toe in (("LeftFoot", "LeftToeBase"), ("RightFoot", "RightToeBase")):
        shin = (at(foot) - at(foot.replace("Foot", "Leg"))).normalized()
        aim(foot, toe, shin + Vector((0, -0.35, -0.2)))
    # The hand runs on from the forearm, and the forearm takes part of the turn,
    # as a real wrist cannot make all of it.
    along = (at("LeftHand") - at("LeftForeArm")).normalized()
    across = Vector((1, 0.1, 0.05)) if along.z > 0.7 else along
    aim("LeftHand", "LeftHandIndex1", across)
    twist("LeftForeArm", "LeftHand", palm_error(pose["palm"]) * 0.6)
    aim("LeftHand", "LeftHandIndex1", across)
    twist("LeftHand", "LeftHandIndex1", palm_error(pose["palm"]))
    for joint, closed in zip((1, 2, 3), FIST):
        bone = pose_bone(f"RightHandIndex{joint}")
        bone.rotation_quaternion = mathutils.Quaternion().slerp(closed, pose["fist"])
    for hand in ("LeftHand", "RightHand"):
        pose_bone(hand).scale = (HAND_SIZE,) * 3
    bpy.context.view_layer.update()


scene.render.fps = FPS
scene.frame_start, scene.frame_end = 0, (len(POSES) - 1) * FPS
previous = {}
for index, pose in enumerate(POSES):
    strike(pose)
    for bone in arm.pose.bones:
        rotation = bone.rotation_quaternion.copy()
        # The same turn has two quaternions: keep the one that blends the short way.
        if bone.name in previous and rotation.dot(previous[bone.name]) < 0:
            rotation.negate()
            bone.rotation_quaternion = rotation
        previous[bone.name] = rotation
        bone.keyframe_insert("rotation_quaternion", frame=index * FPS)
        bone.keyframe_insert("scale", frame=index * FPS)
arm.animation_data.action.name = "flight"


def follow(child, bone_name):
    """Fixes `child` to a bone, where it now stands."""
    world = child.matrix_world.copy()
    child.parent, child.parent_type, child.parent_bone = arm, "BONE", pose_bone(bone_name).name
    bpy.context.view_layer.update()
    child.matrix_world = world


# Everything below is fixed to bones in the rest pose, so it rides along with them.
arm.data.pose_position = "REST"
bpy.context.view_layer.update()

marks = []
for name, hand, offset in (("grip_r", "RightHand", (0, 0, -0.02)), ("palm_l", "LeftHand", (0, 0, -0.035))):
    # The page finds these by name, so an earlier run must not have taken it.
    if name in bpy.data.objects:
        bpy.data.objects[name].name = f"{name}_old"
    mark = bpy.data.objects.new(name, None)
    scene.collection.objects.link(mark)
    mark.location = (at(hand) + at(f"{hand}Index1")) / 2 + Vector(offset)
    bpy.context.view_layer.update()
    follow(mark, hand)
    marks.append(mark)

# The model has no tail: a high curl rising from the hips.
TAIL = [(0, 0.08, -0.02), (0, 0.34, -0.2), (0.02, 0.62, -0.08), (0.04, 0.72, 0.26),
        (0.03, 0.6, 0.56), (0.02, 0.4, 0.66), (0, 0.34, 0.52), (0, 0.45, 0.46)]
RADII = [1.2, 1.15, 1.05, 0.95, 0.85, 0.75, 0.8, 1.15]
curve = bpy.data.curves.new("tail", "CURVE")
curve.dimensions = "3D"
curve.bevel_depth, curve.bevel_resolution, curve.resolution_u, curve.use_fill_caps = 0.045, 6, 16, True
spline = curve.splines.new("BEZIER")
spline.bezier_points.add(len(TAIL) - 1)
for point, position, radius in zip(spline.bezier_points, TAIL, RADII):
    point.co, point.radius = position, radius
    point.handle_left_type = point.handle_right_type = "AUTO"
fur = bpy.data.materials.get("TailFur") or bpy.data.materials.new("TailFur")
fur.use_nodes = True
shader = next(n for n in fur.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
shader.inputs["Base Color"].default_value = (0.19, 0.055, 0.022, 1)
shader.inputs["Roughness"].default_value = 0.85
curve.materials.append(fur)
tail = bpy.data.objects.new("tail", curve)
scene.collection.objects.link(tail)
select([tail], tail)
bpy.ops.object.convert(target="MESH")
follow(tail, "Hips")
arm.data.pose_position = "POSE"

select([arm, *meshes, tail, *marks], arm)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=True, use_active_scene=True, export_yup=True,
    export_animations=True, export_animation_mode="ACTIVE_ACTIONS", export_frame_range=True,
    export_image_format="JPEG", export_image_quality=90,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
)
print("exported", os.path.getsize(OUT), "faces", sum(len(m.data.polygons) for m in meshes))
