# Substance 3D in Blender

Serena has made Adobe's Substance 3D add-on for Blender (3.1.0) available to every session (December 22, 2026). It opens Substance materials (`.sbsar` files) in Blender and turns them into texture maps. Having it here doesn't authorize any asset work.

**Setting it up.** Cloud sessions start empty, so do this when a task needs Substance. It takes a few minutes.

1. In Serena's Google Drive, find the folder named `Adobe`. Download its zips to one folder outside this repository. Skip `engines.zip`, which is over the connector's 10 MB limit, and one of the two `libsubstance_sse2_blend.so` zips, which hold the same file.
2. Run `python3 -I asset-foundry/substance/setup.py THAT_FOLDER`. It checks every part, installs the add-on and ends with `SUBSTANCE_OK`.

`setup.py` needs Blender 4.3 on the PATH and Ubuntu's package archive, because the engine needs OpenSSL 1.1. It puts that library beside the engine only.

**Checked December 22, 2026** (Blender 4.3.2, Ubuntu 24.04): the add-on installs, the CPU engine starts, and the two connect.

**Not checked:** loading a material and making maps from it. There was no `.sbsar` file to try. In Blender without a window, the add-on's timers don't run, so a script has to do the waiting itself. [connect.py](connect.py) shows this for the connection; making maps will need the same care.

**Limits**

- Use the CPU engine. The add-on starts on OpenGL, which needs a graphics card.
- This plays finished `.sbsar` materials. It can't author new ones; that takes Substance Designer.
- Keep Adobe's files out of this repository, which is public. The library's terms below cover the maps too.

## Finding materials: the Substance 3D Assets library

[Adobe's library](https://substance3d.adobe.com/assets/allassets) held 23,469 assets on December 22, 2026: materials as `.sbsar`, and models as FBX, GLB and USD. Serena has an account and works without a computer.

**Who does what.** Sessions can browse the library signed out, in Playwright's Chromium. Downloading needs Serena's sign-in, so give them a direct link to one chosen asset. They download it on their phone and put it in the `Adobe` Drive folder. The download hasn't been tried on their phone yet. Never ask for their Adobe password.

**Cost.** Serena's account covers the full library (confirmed December 22, 2026), so choose the best material, free or not. Never buy anything or change the plan.

**Search.** On December 22, 2026 the site's search was failing: sorting by relevance gave an error, and other sorting ignored the search word. The free list and category pages worked, for example [Fabric](https://substance3d.adobe.com/assets/allassets?category=Fabric) (1,121 materials). Scroll one and filter the names.

**Suggested for the first test, not chosen as art:** [Wool loden boiled](https://substance3d.adobe.com/assets/allassets/df99cd7042c7476ee67a10d50786cc8c51e40f30), a procedural `.sbsar`. The same shelf also has Felt, Synthetic Felt Rough and several stitched felts.

**Terms** ([April 22, 2025](https://www.adobe.com/go/substance3dassets); check for a newer version before use):

- An asset may ship as part of a larger work, such as the game, or changed into a new work. The work's main value can't be the asset itself.
- Nobody else may be able to download or extract the asset by itself. This repository is public, so don't commit a library material, a library model or plain maps exported from one. Decide where such files will be kept before using any in the game.
- Library assets, and anything made from them, may not be used to create, train, test or improve AI systems. Don't send them to Muse, Meshy or another generator without checking this first.
- They can't go into a logo or trademark. That rules them out for the wordmark.
