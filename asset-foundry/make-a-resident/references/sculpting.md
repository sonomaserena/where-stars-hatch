# From sheet to sculpt

The tools are in [experiments/resident-sculpts](../../../experiments/resident-sculpts/README.md), whose notes cover each person made so far. Run everything from the repository root.

## Before spending anything

Check that it's this person's turn. Someone without clips waits for them, or for December 27 (D-098).

Check the Meshy balance, and look in `assets/NAME/meshy/` in case it's already been made. Serena's subscription ends December 28, 2026, with December 27 as the last safe day. Until then her existing credits can be spent without asking (D-098), and she's told what was spent. Buying more or renewing always needs her OK.

## The pictures

1. **Add the person to `WHO` in `cut_views.py`:** where the front, side and back figures sit on `CH-XX-identity-turnaround-r01.png`, the top of the head, the soles, and where the legs part. Run `python3 experiments/resident-sculpts/cut_views.py XX`. All three views come out at one scale on plain cream, without the floor shadow or labels.
2. **Open every picture.** Look for cropped hair, leftover lettering and a gap between the legs that you can see at arm's length.
3. **If a hem hides the crotch,** a wedge cut between the legs is too thin and they fuse. Add the person to `RETAKE` and run `XX-r02`, which moves the legs apart from the hem down and adds the three-quarter view.
4. **When two views disagree, leave one out.** The Gardener's curls came out best with the back picture missing. Painting in a corrected back made them pebbly and ragged, twice.
5. **Garments and heads on their own** use `pieces.py`. Props use `props.py`.

Commit and push the pictures. Meshy reads them from GitHub, at that commit.

## The settings

| For | Tool and settings | Credits |
| --- | --- | --- |
| People, heads, clothes, anything soft or stitched | `multi_image_to_3d`, `meshy-7.5`, `t-pose`, no texture, 200,000 triangles | 20 |
| Hard props: tools, boxes, books | `meshy-smart-topology-latest`, 15,000 to 20,000 triangles | 10 |

The cheap one makes crisp tools and tears oven mitts. Don't use it for cloth. Don't use Meshy's own rigging or animation: residents share the doll's bones.

**Thin things vanish.** A rod sculpted at a third of its length survived, but stretching it back would have smeared the bamboo joints, so it was built by hand.

## Keep it and check it

`bash experiments/resident-sculpts/fetch.sh NAME SHORT-ID MODEL-URL` saves the sculpt, slices it into `gaps.txt` and draws it in clay into `assets/NAME/evidence/`. Add `head`, `bust` or `prop` to frame those. Download everything the day it's made.

Each line of `gaps.txt` is a height, then every separate outline from left to right:

- **Low down,** two outlines are two legs. One wide outline is fused trousers. Make it again with `RETAKE`.
- **Higher up,** arms should be outlines of their own, apart from the body.
- **`watertight True`** means it's closed. It doesn't mean the pieces are separate.

## Is it worth a second try?

Make it again when the legs or sleeves are fused, or when the hair is the wrong kind of hair. Fix it by hand when it's a nose, an extra button, a loose scrap or a solid garment. The Mothkeeper's second whole body turned her hands into balls, so when only the head is wrong, buy only a head.
