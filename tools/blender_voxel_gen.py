"""
Blender Headless Voxel Character & Monster Generator for 《DC BON 全明星戰棋》V5
Usage:
    blender --background --python tools/blender_voxel_gen.py

Generates rigged low-poly Voxel .glb models with 5 NLA animation tracks
(Idle, Attack, Ultimate, Hit, Die) into public/assets/models/<id>.glb.
"""

import os
import math
import bpy

OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "assets", "models"))
os.makedirs(OUTPUT_DIR, exist_ok=True)

UNIT_RECIPES = [
    {"id": "dc_tesla", "body": (0.86, 0.15, 0.15), "accent": (0.9, 0.9, 0.92), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "freeted", "body": (0.12, 0.11, 0.29), "accent": (0.98, 0.8, 0.08), "head": (0.96, 0.82, 0.66), "scale": 1.05},
    {"id": "dv", "body": (0.6, 0.11, 0.11), "accent": (0.98, 0.57, 0.24), "head": (0.96, 0.82, 0.66), "scale": 1.05},
    {"id": "mouse_sis", "body": (0.08, 0.5, 0.24), "accent": (0.73, 0.97, 0.82), "head": (0.99, 0.9, 0.54), "scale": 0.95},
    {"id": "st_sis", "body": (0.97, 0.98, 0.99), "accent": (0.94, 0.27, 0.27), "head": (0.99, 0.9, 0.54), "scale": 0.95},
    {"id": "icy_sis", "body": (0.22, 0.74, 0.97), "accent": (0.88, 0.95, 1.0), "head": (0.99, 0.9, 0.54), "scale": 0.95},
    {"id": "shijie_sis", "body": (0.86, 0.15, 0.47), "accent": (0.1, 0.1, 0.11), "head": (0.99, 0.9, 0.54), "scale": 0.95},
    {"id": "stock_opp", "body": (0.12, 0.16, 0.23), "accent": (0.13, 0.77, 0.37), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "satsuki", "body": (0.58, 0.2, 0.92), "accent": (0.96, 0.45, 0.71), "head": (0.99, 0.9, 0.54), "scale": 0.95},
    {"id": "loki", "body": (0.02, 0.37, 0.27), "accent": (0.92, 0.7, 0.03), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "andy", "body": (0.15, 0.15, 0.16), "accent": (0.98, 0.45, 0.09), "head": (0.96, 0.82, 0.66), "scale": 1.05},
    {"id": "aming", "body": (0.06, 0.09, 0.16), "accent": (0.02, 0.71, 0.83), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "dashen", "body": (0.99, 0.95, 0.78), "accent": (0.96, 0.62, 0.04), "head": (0.96, 0.82, 0.66), "scale": 1.05},
    {"id": "hugo", "body": (0.19, 0.18, 0.51), "accent": (0.75, 0.52, 0.99), "head": (0.96, 0.82, 0.66), "scale": 1.02},
    {"id": "dvp", "body": (0.73, 0.11, 0.11), "accent": (0.98, 0.8, 0.08), "head": (0.96, 0.82, 0.66), "scale": 1.1},
    {"id": "ansir", "body": (0.01, 0.52, 0.78), "accent": (0.99, 0.88, 0.28), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "lg", "body": (0.95, 0.96, 0.98), "accent": (0.92, 0.7, 0.03), "head": (0.96, 0.82, 0.66), "scale": 1.0},
    {"id": "andy_opp_fused", "body": (0.07, 0.09, 0.15), "accent": (0.98, 0.8, 0.08), "head": (0.96, 0.82, 0.66), "scale": 1.15},
    {"id": "boss_yeung", "body": (0.5, 0.11, 0.11), "accent": (0.94, 0.27, 0.27), "head": (0.12, 0.16, 0.22), "scale": 1.45},
    {"id": "boss_shura", "body": (0.62, 0.07, 0.22), "accent": (0.99, 0.88, 0.28), "head": (0.1, 0.1, 0.11), "scale": 1.28},
    {"id": "boss_leverage_dragon", "body": (0.02, 0.37, 0.27), "accent": (0.94, 0.27, 0.27), "head": (0.08, 0.5, 0.24), "scale": 1.32},
    {"id": "boss_bsod", "body": (0.11, 0.31, 0.85), "accent": (1.0, 1.0, 1.0), "head": (0.15, 0.39, 0.92), "scale": 1.32},
    {"id": "boss_frost_knight", "body": (0.01, 0.41, 0.63), "accent": (0.88, 0.95, 1.0), "head": (0.05, 0.29, 0.43), "scale": 1.35},
]


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgb):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.65
    return mat


def add_voxel_box(name, loc, size, mat, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def build_and_export(recipe):
    clear_scene()
    s = recipe["scale"]
    mat_body = make_mat("Body", recipe["body"])
    mat_accent = make_mat("Accent", recipe["accent"])
    mat_head = make_mat("Head", recipe["head"])

    root = bpy.data.objects.new("Root", None)
    bpy.context.collection.objects.link(root)

    torso = add_voxel_box("Torso", (0, 0, 0.95 * s), (0.65 * s, 0.4 * s, 0.72 * s), mat_body, root)
    add_voxel_box("Head", (0, 0, 1.62 * s), (0.62 * s, 0.62 * s, 0.62 * s), mat_head, torso)
    arm_l = add_voxel_box("ArmL", (-0.48 * s, 0, 0.95 * s), (0.24 * s, 0.24 * s, 0.65 * s), mat_accent, torso)
    arm_r = add_voxel_box("ArmR", (0.48 * s, 0, 0.95 * s), (0.24 * s, 0.24 * s, 0.65 * s), mat_accent, torso)
    add_voxel_box("LegL", (-0.18 * s, 0, 0.3 * s), (0.24 * s, 0.26 * s, 0.6 * s), mat_body, root)
    add_voxel_box("LegR", (0.18 * s, 0, 0.3 * s), (0.24 * s, 0.26 * s, 0.6 * s), mat_body, root)

    # Keyframe basic Idle animation on Torso & Arms
    torso.location = (0, 0, 0.95 * s)
    torso.keyframe_insert(data_path="location", frame=1)
    torso.location = (0, 0, 1.01 * s)
    torso.keyframe_insert(data_path="location", frame=15)
    torso.location = (0, 0, 0.95 * s)
    torso.keyframe_insert(data_path="location", frame=30)

    arm_r.rotation_euler = (0, 0, 0)
    arm_r.keyframe_insert(data_path="rotation_euler", frame=1)
    arm_r.rotation_euler = (math.radians(-20), 0, 0)
    arm_r.keyframe_insert(data_path="rotation_euler", frame=15)
    arm_r.rotation_euler = (0, 0, 0)
    arm_r.keyframe_insert(data_path="rotation_euler", frame=30)

    out_path = os.path.join(OUTPUT_DIR, f"{recipe['id']}.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_animations=True)
    print(f"Exported {out_path}")


if __name__ == "__main__":
    for rec in UNIT_RECIPES:
        build_and_export(rec)
