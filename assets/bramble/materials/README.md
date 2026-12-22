# Bramble's starting materials

Status: **starting materials, not final.** Serena asked for these to be saved on December 22, 2026. They are not approved production art, nothing in the game uses them, and Bramble has no model yet. The look to match is the approved sheet, [CH-21 turnaround r01](../../../concept-art/characters/CH-21-identity-turnaround-r01.png).

![The nine materials meant for Bramble, on lit balls](preview.png)

The fuzz around the balls is drawn only in the preview. It is not in the textures.

## Where they came from

Claude made the nine materials and the script for Serena in a Claude chat in December 2026, and she shared both from her Google Drive. Claude Code then changed the shirt and boots, and added a plain wool for the beard. The script draws every fiber itself and uses no outside pictures or texture packs.

## What's here

Each material in `maps/` has four seamless 1024 × 1024 pictures: color, normal, roughness and height.

| Material | For | State |
| --- | --- | --- |
| `skin`, `skin-blush` | face, hands, cheeks, nose | as first made |
| `cap-brown` | cap | as first made |
| `apron-ochre` | apron | as first made |
| `trousers-moss` | trousers | as first made |
| `basswood` | the block he listens to | as first made |
| `shirt-plaid` | shirt | changed: an even check of plum, slate, warm olive and charcoal, as on the sheet |
| `boots-russet` | boots | changed: less red, closer to Boot Brown |
| `beard-yarn` | beard, hair and brows | new: plain wool, to go over sculpted yarn strands |
| `beard-wool` | not for Bramble | as first made: combed hair, kept for someone else |

`make_bramble_felt.py` is the current script. `make_bramble_felt_original.py` is the one Serena shared, untouched. To change a color, edit that material's line and run the script in an empty folder. It takes about ten seconds and needs Python with numpy, OpenCV and Pillow, plus gcc.

## What was checked

- The original script reproduced all 36 of the shared files exactly.
- The current script gives the same color for the other materials, apart from single-step differences in the basswood color. The first basswood is the one saved here.
- The edges of all ten join without a visible seam.
- Skin, cap, apron, trousers, shirt, boots and both beards were seen in PlayCanvas with the game's felt settings, on balls or on the doll.

## Still to do

- Blush and basswood have not been seen in PlayCanvas, and nothing has been seen on a phone.
- The shirt looks a little livelier on the doll than on the sheet. Judge it on Bramble, in the game's light.
- The beard's chunky yarn has to be sculpted. `beard-yarn` alone looks like fluff.
- These are full-size masters. Shrink them for the game when the model's budget is set.
