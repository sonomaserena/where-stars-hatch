# P3-04B: author the planet doll's jog as a new action on the existing rig.
#
# Run inside Blender 4.3.2 on a FRESH COPY of h-dressed-finished.blend:
#   blender -b <copy>.blend --python author_jog.py --python-exit-code 1 -- <output.blend>
#
# Nothing on the rig, the meshes, the weights or the existing actions is changed. The script adds:
#   * action "Jog | skeleton" (16 bones, keys every half frame, linear) with an NLA track "Jog", muted
#     like the other clip tracks, on the armature;
#   * action "Jog | knee shapes" (Knee volume.L/.R, Seat compression) with an NLA track "Jog" on the
#     shape keys of each of the five meshes, as the existing clips have.
#
# How the motion is made. The jog is in place: the root never travels, and the planet test moves the
# doll in code. Each foot follows a path described in the body's frame: on the ground it slides
# backward at exactly the ground speed, so in the world it stays planted; then it peels off its heel
# around the ball of the foot, swings forward with a lifted knee, and lands flat. Hip and knee angles
# come from two-bone planar IK in the leg's plane, and the foot angle keeps the sole flat or rolled as
# the path asks. The upper body adds a slight forward lean, a shoulder counter-twist, a loose arm
# swing with bent elbows and a head that stays nearly level.
import bpy, math, sys
from mathutils import Quaternion, Vector

# ---------- parameters ----------
FPS = 24.0
CYCLE = 0.5            # seconds per cycle (two steps), so 4 steps a second
SPEED = 2.0            # metres per second over the ground at playback rate 1
SAMPLES = 48           # samples per cycle: one every quarter frame
DUTY = 0.36            # share of the cycle each foot is on the ground
LAND_F = 0.08          # ankle lands this far ahead of the hip (m)
HEEL_START = 0.55      # share of stance after which the heel peels off around the ball
HEEL_MAX = math.radians(30)   # foot roll at toe-off
SWING_LIFT = 0.06      # extra ankle height at mid-swing (m)
TOEOFF_EASE = 0.45     # the foot leaves at this share of ground speed, softening the heel kick
LANDING_EASE = 0.45    # and arrives at this share, so the leg doesn't reach far forward (corrective pass:
                       # a high thigh pushed the trousers through the sweater hem)
BOB_MID, BOB_AMP = -0.048, 0.027   # root height: lowest at mid-stance, highest in flight
LEAN = math.radians(2)  # forward lean of the spine (7 degrees pushed the sweater hem into the trousers)
TWIST = math.radians(5) # shoulder counter-twist
ARM_SWING = math.radians(30)
ARM_FWD = math.radians(-6)     # arms carried a little forward
ELBOW = math.radians(55)       # elbow bend, plus a little more when the arm is forward
ELBOW_VAR = math.radians(12)

L1, L2 = 0.245, 0.18           # thigh and shin lengths (from the rig)
HIP_Z, HIP_X = 0.545, 0.165    # hip height and half-width at rest (armature space, Z up, forward = -Y)
ANKLE_Z = 0.12                 # ankle height with the foot flat on the ground
BALL = Vector((0.0, -0.18, -0.12))   # front of the flat sole relative to the ankle (measured from the mesh)
HEEL = Vector((0.0, 0.14, -0.12))    # back of the heel relative to the ankle (measured from the mesh)

def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)

def foot_path(u):
    """Ankle (forward f, height z) and foot roll for cycle phase u in [0, 1) of one foot.
    Forward f is metres ahead of the hip; roll is positive with the heel up (toe down)."""
    stance = DUTY
    travel = SPEED * CYCLE * DUTY            # ground covered during stance
    ball_land = LAND_F - BALL.y              # the ball sits ahead of the ankle
    if u < stance:
        s = u / stance
        ball_f = ball_land - travel * s      # the ground moves back under the body
        roll = HEEL_MAX * smooth((s - HEEL_START) / (1 - HEEL_START)) ** 1.0 if s > HEEL_START else 0.0
        # ankle = ball + R(roll) * (ankle - ball); in (f, z) with f forward: ankle sits 0.15 behind, 0.12 above
        rf, rz = BALL.y, -BALL.z
        f = ball_f + rf * math.cos(roll) + rz * math.sin(roll)
        z = 0.0 + -rf * math.sin(roll) + rz * math.cos(roll)
        return f, z, roll, True
    # swing: cubic Hermite from toe-off to landing, leaving and arriving at ground speed
    s = (u - stance) / (1 - stance)
    f0, z0, r0, _ = foot_path(stance - 1e-9)
    f1, z1 = LAND_F, ANKLE_Z
    m = -SPEED * CYCLE * (1 - stance)       # ground-speed tangent, in metres per unit of s
    h00, h10, h01, h11 = 2*s**3 - 3*s**2 + 1, s**3 - 2*s**2 + s, -2*s**3 + 3*s**2, s**3 - s**2
    f = h00 * f0 + h10 * m * TOEOFF_EASE + h01 * f1 + h11 * m * LANDING_EASE
    z = (1 - s) * z0 + s * z1 + SWING_LIFT * math.sin(math.pi * s) ** 1.3
    roll = r0 * (1 - s) ** 3 - math.radians(14) * math.sin(math.pi * s) ** 2 * s
    return f, z, roll, False

def leg_ik(hip_f, hip_z, f, z):
    """Thigh and shin angles about the leg's X axis (positive moves the knee or ankle backward)."""
    df, dz = f - hip_f, z - hip_z
    D = min(math.hypot(df, dz), L1 + L2 - 1e-4)
    bend = math.pi - math.acos(max(-1, min(1, (L1*L1 + L2*L2 - D*D) / (2*L1*L2))))
    psi = math.atan2(-df, -dz)               # direction hip->ankle, measured backward from straight down
    alpha = math.acos(max(-1, min(1, (L1*L1 + D*D - L2*L2) / (2*L1*D))))
    thigh = psi - alpha                      # knee in front of the hip-ankle line
    return thigh, bend

KNEE_WALK = [(41.0, 0.0), (50.2, 0.115), (58.6, 0.302), (61.9, 0.376)]   # from "Walk | knee shapes"
def knee_volume(deg):
    if deg <= KNEE_WALK[0][0]: return 0.0
    for (a0, v0), (a1, v1) in zip(KNEE_WALK, KNEE_WALK[1:]):
        if deg <= a1: return v0 + (v1 - v0) * (deg - a0) / (a1 - a0)
    return min(0.6, KNEE_WALK[-1][1] + 0.012 * (deg - KNEE_WALK[-1][0]))  # gentle beyond the walk, capped

ARM_AXIS = Vector((1, 0, 1)).normalized()      # positive swings the hand back (both arms, as in Walk)
ELBOW_AXIS_L = Vector((-1, 0, -0.8)).normalized()   # positive bends the elbow (from Walk's forearm keys)
ELBOW_AXIS_R = Vector((-1, 0, 0.8)).normalized()

def pose_at(u):
    """Every bone's rotation and the root location at cycle phase u."""
    out = {}
    bob = BOB_MID - BOB_AMP * math.cos(2 * math.pi * 2 * (u - DUTY / 2))
    out['Root.loc'] = (0.0, bob, 0.0)      # bone-local Y is up; no forward travel (in place)
    knees = {}
    for side, off in (('L', 0.0), ('R', 0.5)):
        f, z, roll, _ = foot_path((u + off) % 1.0)
        thigh, bend = leg_ik(0.0, HIP_Z + bob, f, z)
        # IK angles are "positive moves backward" about X: rig convention matches (probe: +X on Thigh/Shin moves back)
        out['Thigh.' + side] = Quaternion((1, 0, 0), thigh)
        out['Shin.' + side] = Quaternion((1, 0, 0), bend)
        # the foot bone is tilted, so its turn is made about the leg's hinge (armature X) seen from the
        # foot's own rest frame; a positive turn drops the toe
        out['Foot.' + side] = Quaternion(FOOT_HINGE[side], -(thigh + bend) + roll)
        knees[side] = math.degrees(bend)
    out['Pelvis'] = Quaternion()
    # left leg furthest forward near landing (u ~ 0): left shoulder back, left arm back
    phase = math.cos(2 * math.pi * (u - 0.97))
    spine = Quaternion((0, 1, 0), TWIST * phase) @ Quaternion((1, 0, 0), LEAN + math.radians(1.5) * math.cos(2 * math.pi * 2 * (u - DUTY / 2)))
    out['Spine'] = spine
    head = Quaternion().slerp(spine.inverted(), 0.85)
    out['Head'] = head
    out['UpperArm.L'] = Quaternion(ARM_AXIS, ARM_FWD + ARM_SWING * phase)
    out['UpperArm.R'] = Quaternion(Vector((1, 0, -1)).normalized(), ARM_FWD - ARM_SWING * phase)
    out['Forearm.L'] = Quaternion(ELBOW_AXIS_L, ELBOW + ELBOW_VAR * max(0, -phase))
    out['Forearm.R'] = Quaternion(ELBOW_AXIS_R, ELBOW + ELBOW_VAR * max(0, phase))
    out['Hand.L'] = Quaternion(); out['Hand.R'] = Quaternion()
    out['Root'] = Quaternion()
    return out, knees

FOOT_HINGE = {}

def main(out_path):
    arm = bpy.data.objects['Felt doll | Pose rig']
    for side in 'LR':
        rest = arm.data.bones['Foot.' + side].matrix_local.to_quaternion()
        FOOT_HINGE[side] = (rest.inverted() @ Vector((1, 0, 0))).normalized()
    assert 'Jog | skeleton' not in bpy.data.actions, 'this copy already has a jog'
    act = bpy.data.actions.new('Jog | skeleton'); act.use_fake_user = False
    kact = bpy.data.actions.new('Jog | knee shapes')
    bones = [b.name for b in arm.data.bones]
    fcs = {}
    for b in bones:
        for i in range(4): fcs[(b, 'rq', i)] = act.fcurves.new(f'pose.bones["{b}"].rotation_quaternion', index=i, action_group=b)
        for i in range(3): fcs[(b, 'loc', i)] = act.fcurves.new(f'pose.bones["{b}"].location', index=i, action_group=b)
        for i in range(3): fcs[(b, 'sc', i)] = act.fcurves.new(f'pose.bones["{b}"].scale', index=i, action_group=b)
    kfc = {n: kact.fcurves.new(f'key_blocks["{n}"].value') for n in ('Knee volume.L', 'Knee volume.R', 'Seat compression')}
    prev = {}
    for k in range(SAMPLES + 1):
        u = (k % SAMPLES) / SAMPLES
        frame = 1 + k * (CYCLE * FPS / SAMPLES)          # 1, 1.5, 2, ... 13
        pose, knees = pose_at(u)
        for b in bones:
            q = pose.get(b, Quaternion())
            if b in prev and prev[b].dot(q) < 0: q = -q   # keep quaternion signs continuous
            prev[b] = q
            for i in range(4): fcs[(b, 'rq', i)].keyframe_points.insert(frame, q[i], options={'FAST'})
            loc = pose['Root.loc'] if b == 'Root' else (0, 0, 0)
            for i in range(3): fcs[(b, 'loc', i)].keyframe_points.insert(frame, loc[i], options={'FAST'})
            for i in range(3): fcs[(b, 'sc', i)].keyframe_points.insert(frame, 1.0, options={'FAST'})
        kfc['Knee volume.L'].keyframe_points.insert(frame, knee_volume(knees['L']), options={'FAST'})
        kfc['Knee volume.R'].keyframe_points.insert(frame, knee_volume(knees['R']), options={'FAST'})
        kfc['Seat compression'].keyframe_points.insert(frame, 0.0, options={'FAST'})
    for a in (act, kact):
        for fc in a.fcurves:
            for p in fc.keyframe_points: p.interpolation = 'LINEAR'
            fc.update()
    act['jog_parameters'] = {'cycle_s': CYCLE, 'ground_speed_mps': SPEED, 'samples_per_cycle': SAMPLES, 'duty': DUTY}
    # NLA tracks, muted like the other clip tracks
    tr = arm.animation_data.nla_tracks.new(); tr.name = 'Jog'
    tr.strips.new('Jog | skeleton', 1, act); tr.mute = True
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' and o.data.shape_keys else None
        if not sk or not sk.animation_data or 'Walk' not in [t.name for t in sk.animation_data.nla_tracks]: continue
        t = sk.animation_data.nla_tracks.new(); t.name = 'Jog'; t.strips.new('Jog | knee shapes', 1, kact); t.mute = True
    bpy.ops.wm.save_as_mainfile(filepath=out_path, compress=False)
    print('JOG_AUTHORED', out_path, 'frames 1..%g' % (1 + CYCLE * FPS))

if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1])
