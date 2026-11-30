# Godot Web Gate 1 fixture

Godot 4.7.2 stable, GDScript, Compatibility and the standard single-threaded Web release template. Restore this project and the sibling Babylon scene specification from the same commit.

```sh
source_commit=$(git rev-parse HEAD)
stage=$(mktemp -d)
git archive "$source_commit" experiments/phase-3/gate-1/godot experiments/phase-3/gate-1/babylon/scene.json | tar -x -C "$stage"
python3 "$stage/experiments/phase-3/gate-1/godot/build.py" "$source_commit" "$stage/export"
python3 -m http.server 8765 --directory "$stage/export"
```

The recipe stages the shared fixture, stamps the source commit into the custom HTML shell, imports with `godot --headless --import` and exports with `godot --headless --export-release Web`. Each run starts without an import cache. To edit visually, copy the sibling `scene.json` into a disposable project checkout and open `project.godot`. The scene tree is editable and its script generates the mesh from the shared specification at runtime.

The shader reproduces the shared hemisphere response in the Compatibility framebuffer. It uses the same analytic outward normals as PlayCanvas, including the explicitly assigned pole normals. The reflected Z coordinate and clockwise face winding map the fixture into Godot. JavaScript supplies a fixed one-render-pixel-per-CSS-pixel canvas and presents state received from Godot. The GDScript input handler tests the orthographic pointer ray against the egg triangles.

Redistributions include the versioned [Godot license](GODOT-LICENSE.txt) and [third-party notices](GODOT-THIRD-PARTY-NOTICES.txt).
