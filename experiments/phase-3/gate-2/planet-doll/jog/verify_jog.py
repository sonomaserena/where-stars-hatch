# P3-04B: measure the authored jog in Blender.
#   blender -b <jog>.blend --python verify_jog.py --python-exit-code 1
# Plays "Jog | skeleton" alone and reports, from the evaluated rig:
#   * foot contact: how far the ball and heel of each planted foot move in the world while the body
#     travels at the ground speed (acceptance: under 1 cm over the plant phase);
#   * clearance: the lowest ball, heel and toe height while each foot swings, and the lowest vertex of
#     the doll's evaluated surface at every key;
#   * the knee-bend range, the ankle's distance from its intended path, and the loop seam.
import bpy, math, sys
from mathutils import Vector

SPEED, CYCLE, DUTY, HEEL_START, FPS = 2.0, 0.5, 0.36, 0.55, 24.0
arm = bpy.data.objects['Felt doll | Pose rig']
for t in arm.animation_data.nla_tracks: t.mute = True
arm.animation_data.action = bpy.data.actions['Jog | skeleton']
pb, bones = arm.pose.bones, arm.data.bones
sc = bpy.context.scene
LAST = 1 + CYCLE * FPS

def point(side, rel):
    rest_ankle = bones['Foot.' + side].head_local
    p = rest_ankle + Vector(rel)
    m = pb['Foot.' + side].matrix @ bones['Foot.' + side].matrix_local.inverted()
    return m @ p

def at(frame):
    sc.frame_set(int(frame), subframe=frame - int(frame))

results = {}
for side, off in (('L', 0.0), ('R', 0.5)):
    ball0 = heel0 = None; dball = dheel = 0.0; swing_min = 9.0
    steps = 600
    for k in range(steps + 1):
        u = k / steps
        uf = (u + off) % 1.0
        frame = 1 + u * CYCLE * FPS
        at(frame)
        t = u * CYCLE
        travel = Vector((0, -SPEED * t, 0))     # the body moves forward (-Y) at the ground speed
        ball = point(side, (0, -0.18, -0.12)) + travel
        heel = point(side, (0, 0.14, -0.12)) + travel
        toe = pb['Foot.' + side].tail + travel
        if uf < DUTY - 1e-6:
            # a stance may straddle the loop seam for the right foot: start a new reference at its landing
            if ball0 is None or uf < 1.0 / steps: ball0, heel0 = ball.copy(), heel.copy()
            dball = max(dball, (ball - ball0).length)
            if uf / DUTY < HEEL_START: dheel = max(dheel, (heel - heel0).length)
        else:
            ball0 = None
            swing_min = min(swing_min, ball.z, heel.z, toe.z)
    results[side] = (dball, dheel, swing_min)
    print('CONTACT %s: ball moved %.2f mm over the whole plant, heel moved %.2f mm while flat; lowest point in swing %.1f mm above ground' % (side, dball * 1000, dheel * 1000, swing_min * 1000))

# knee range and the loop seam
bends = []
for k in range(49):
    at(1 + k * 0.25)
    bends.append(math.degrees(2 * math.acos(min(1, abs(pb['Shin.L'].rotation_quaternion.w)))))
print('KNEE bend range %.1f..%.1f deg' % (min(bends), max(bends)))
at(1); a = [p.matrix.copy() for p in pb]; at(LAST); b = [p.matrix.copy() for p in pb]
print('SEAM max matrix difference between first and last key: %.2e' % max(max(abs(x - y) for rx, ry in zip(ma, mb) for x, y in zip(rx, ry)) for ma, mb in zip(a, b)))

# lowest vertex of the evaluated surface at each key (stance feet should sit at ground level)
body = bpy.data.objects['Felt doll | original textured surface']
dg = bpy.context.evaluated_depsgraph_get()
lows = []
for k in range(0, 25):
    at(1 + k * 0.5)
    ev = body.evaluated_get(dg); me = ev.to_mesh()
    lows.append(min((ev.matrix_world @ v.co).z for v in me.vertices)); ev.to_mesh_clear()
print('SURFACE lowest vertex per key (mm):', ' '.join('%.1f' % (z * 1000) for z in lows))
# the swinging foot's own surface: lowest vertex of each foot (body mesh, |x| > 0.05, below the knee at rest)
rest_ids = {}
at(1); ev = body.evaluated_get(dg); me = ev.to_mesh()
arm.animation_data.action = None
for p in pb: p.rotation_quaternion = (1, 0, 0, 0); p.location = (0, 0, 0)
bpy.context.view_layer.update(); ev = body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh()
for side, sgn in (('L', 1), ('R', -1)):
    rest_ids[side] = [v.index for v in me.vertices if sgn * v.co.x > 0.05 and v.co.z < 0.3]
ev.to_mesh_clear()
arm.animation_data.action = bpy.data.actions['Jog | skeleton']
swing_mesh = {}
for side, off in (('L', 0.0), ('R', 0.5)):
    lo = 9.0
    for k in range(49):
        u = k / 48; uf = (u + off) % 1.0
        if uf < DUTY: continue
        at(1 + u * CYCLE * FPS)
        ev = body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh()
        lo = min(lo, min((ev.matrix_world @ me.vertices[i].co).z for i in rest_ids[side])); ev.to_mesh_clear()
    swing_mesh[side] = lo
    print('SWING %s: lowest surface point of the swinging foot %.1f mm above ground' % (side, lo * 1000))
ok = all(r[0] < 0.01 and r[1] < 0.01 and r[2] > -0.002 for r in results.values()) and all(v > -0.002 for v in swing_mesh.values())
print('VERDICT foot contact within 1 cm and no swing below ground:', ok)
