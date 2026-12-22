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
- Keep Adobe's files out of this repository, which is public. Before committing maps made from an Adobe library material, check that material's license and record it.
