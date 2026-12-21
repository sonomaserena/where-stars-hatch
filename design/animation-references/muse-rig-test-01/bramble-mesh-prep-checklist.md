# Bramble mesh-prep checklist
Built from your Bramble joint list (B00–B09), so the mesh you are making now drops onto the rig you already have. The axolotl rig worked as-is; Bramble will too if these landmarks land in the same places.

## Set the scene first
- [ ] Character faces **-Y**, Z up, feet on Z=0, total height **1.00** (scale later with `CTRL_root`).
- [ ] Character's left is **+X** (`_L` bones sit at +X). Mirror on X, then check you haven't mirrored him backwards.
- [ ] Model in the front bind pose, arms angled slightly away from the apron, elbows with a slight backward pre-bend and knees with a slight forward pre-bend — that pre-bend is what tells the IK which way to fold.

## Landmark heights to model to (Z, height = 1.00)
| Landmark | Z | Rig bone that pivots there |
|---|---:|---|
| Boot sole / toe | 0.00–0.045 | `DEF_toe_L/R` |
| Ankle (top of boot) | 0.11 | `DEF_foot_L/R` |
| Knee / trouser cuff top | 0.29 | `DEF_shin_L/R` |
| Wrist / hand top | 0.47 | `DEF_hand_L/R` |
| Pelvis / apron waist, hip pivot | 0.48 | `DEF_pelvis`, `DEF_thigh_L/R` |
| Elbow / sleeve cuff | 0.60 | `DEF_forearm_L/R` |
| Apron waist bone, pocket tops | 0.60 | `DEF_apron_01` |
| Chest / apron bib top | 0.73 | `DEF_chest` |
| Brass apron buttons | 0.74 | `DEF_apron_strap_L/R` (pinned end) |
| Shoulder pivot | 0.76 | `DEF_upper_arm_L/R` |
| Beard tip | 0.71–0.78 | `DEF_beard_02` |
| Neck / beard-collar junction | 0.80 | `DEF_neck` |
| Head pivot (skull base, below ears) | 0.85 | `DEF_head` |
| Mouth, inside moustache | 0.86 | `DEF_jaw`, `DEF_beard_01` |
| Bead eyes | 0.925 | `DEF_eye_L/R` |
| Brows | 0.955 | `DEF_brow_L/R` |
| Cap base | 0.97 | `DEF_cap` |
| Top of head | 1.00 | `DEF_head` tail |

Side landmarks (X from centre): hips ±0.085, shoulders ±0.155, elbows ±0.205, wrists ±0.225, eyes ±0.055, brass buttons ±0.09.

## Keep these as separate objects (or separate mesh islands)
Each one is carried by its own secondary bone, so joining them to the body will make weighting fight you:
- [ ] Cap → `DEF_cap`
- [ ] Beard + moustache → `DEF_beard_01` / `DEF_beard_02` (follows jaw at ~70%)
- [ ] Apron bib, skirt and pockets → `DEF_apron_01` / `DEF_apron_02`
- [ ] Apron straps + brass buttons → `DEF_apron_strap_L/R` (button end stays pinned to chest while the clavicle moves underneath)
- [ ] Pocket tools → parent rigidly to the apron, no deform weights of their own
- [ ] Bead eyes → `DEF_eye_L/R`; brows → `DEF_brow_L/R`
- [ ] Boots → `DEF_foot_L/R` + `DEF_toe_L/R` (rigid; only toe roll if he steps)

## Topology that saves pain later
- [ ] An edge loop either side of every pivot: shoulder, elbow, wrist, hip, knee, ankle, neck, jaw. Felt wants broad, rigid-ish falloff — 2–3 loops per joint is plenty, no dense rubbery deformation needed.
- [ ] Hard-ish weight boundaries at: cap edge, apron strap edges, brass buttons, beard-to-face seam, boot-to-trouser cuff. Those seams are real in felt, so let them be seams in the mesh too.
- [ ] Fingers as 3 groups per hand (thumb / index / remaining fingers) to match `DEF_thumb`, `DEF_index`, `DEF_fingers` — they compress, they don't curl past ~70°.
- [ ] Leave a small gap or clean seam where the beard meets the apron bib, so the head tilt (8–12° toward the wood) doesn't drag the apron.
- [ ] Mouth as a shape key (`mouth_ah`) inside the moustache, not modelled open; blink is a shape key too, not a bone.

## Vertex groups
Name them exactly after the 40 deform bones and automatic weights will map 1:1:
`DEF_pelvis, DEF_spine_01, DEF_spine_02, DEF_chest, DEF_neck, DEF_head, DEF_jaw,`
`DEF_eye_L/R, DEF_brow_L/R, DEF_clavicle_L/R, DEF_upper_arm_L/R, DEF_forearm_L/R,`
`DEF_hand_L/R, DEF_thumb_L/R, DEF_index_L/R, DEF_fingers_L/R, DEF_thigh_L/R,`
`DEF_shin_L/R, DEF_foot_L/R, DEF_toe_L/R, DEF_apron_strap_L/R,`
`DEF_cap, DEF_beard_01, DEF_beard_02, DEF_apron_01, DEF_apron_02`

## Before you weight: three test poses
Pose these with the rig first; if the mesh survives them, weighting is nearly done.
1. **Listening** — one `CTRL_hand_IK` up to the ear (wood on `SKT_prop_wood_L/R`), head tilt 8–12°, chest lean 5–10°. Watch: elbow fold, strap staying pinned, beard clearing the apron.
2. **Working bend** — chest bend toward 25°. Watch: apron bib following chest, beard tip not clipping pockets.
3. **Jaw + blink** — `DEF_jaw` open ~8° with `mouth_ah`, blink shape key. Watch: beard follows at ~70% and never detaches from the face.

Keep squash/stretch within ~3–5% throughout — felt moves as a material, it doesn't stretch like rubber.
