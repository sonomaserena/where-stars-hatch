"""Stage the frozen Gate 2 assets and export with the verified Gate 1 toolchain."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import time

ROOT = Path(__file__).resolve().parent
PHASE = ROOT.parent.parent
REPO = PHASE.parent.parent
SHARED = ROOT.parent / "shared"
MANIFEST = REPO / "research/phase-3/03-assets/fixture-manifest.json"
FROZEN = "1a3a9a92db4bc9c7dc23f1d50249072e2e56e32f"
MANIFEST_SHA256 = "cce0dc95c3154ba67e01e95ed2af56cf4d09bde8a3070c90c2e71d0de489096d"
EDITOR = "4.7.2.stable.official.ed1daf0bf"
TEMPLATE_SHA256 = "d3ee2f08cef0cf3cf6678a6355a92a8db48ccdd35cbd2e8bfd5f0e8a0b4032a0"


def sha256(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def record(path):
    return {"bytes": path.stat().st_size, "sha256": sha256(path)}


def check(path, expected):
    if sha256(path) != expected:
        raise SystemExit(f"SHA-256 mismatch: {path}")
    print(f"Verified {expected}  {path.name}", flush=True)


def godot(project, *args):
    start = time.monotonic()
    subprocess.run(["godot", "--headless", "--path", project, *args], check=True)
    print(f"Godot {args[0]}: {time.monotonic() - start:.3f} s", flush=True)


def stage_inputs(stage, manifest):
    for asset, item, name in [
        ("kaykit-knight", "original_runtime_glb", "Knight.glb"),
        ("static-controls", "derived_glb", "controls.glb"),
    ]:
        entry = manifest["assets"][asset][item]
        original = SHARED / entry["path"]
        check(original, entry["sha256"])
        shutil.copyfile(original, stage / name)
    shutil.copyfile(MANIFEST, stage / MANIFEST.name)


def build(commit, stage, output, *, import_only=False):
    version = subprocess.check_output(["godot", "--version"], text=True).strip()
    if version != EDITOR:
        raise SystemExit(f"Expected {EDITOR}, got {version}.")
    data = Path(os.environ.get("XDG_DATA_HOME") or (Path.home() / ".local/share"))
    template = data / "godot/export_templates/4.7.2.stable/web_nothreads_release.zip"
    check(template, TEMPLATE_SHA256)
    check(MANIFEST, MANIFEST_SHA256)
    manifest = json.loads(MANIFEST.read_text())
    if not stage.is_absolute() or not output.is_absolute() or output.is_relative_to(stage):
        raise SystemExit("Use absolute new stage and output paths, with output outside stage.")
    shutil.copytree(ROOT / "project", stage)
    stage_inputs(stage, manifest)
    build_id = f"P3-03D-{commit[:12]}"
    shell = stage / "shell.html"
    shell.write_text(shell.read_text().replace("__BUILD_ID__", build_id))

    godot(stage, "--import")
    if import_only:
        godot(stage, "--", "--inventory")
        return

    output.mkdir()
    godot(stage, "--export-release", "Web", output / "index.html")
    for filename in ("GODOT-LICENSE.txt", "GODOT-THIRD-PARTY-NOTICES.txt"):
        shutil.copyfile(PHASE / "gate-1/godot" / filename, output / filename)
    shutil.copyfile(SHARED / "inputs/kaykit/LICENSE.txt", output / "KAYKIT-LICENSE.txt")
    shutil.copyfile(ROOT / "ASSET-NOTICES.txt", output / "ASSET-NOTICES.txt")
    shutil.copyfile(MANIFEST, output / MANIFEST.name)
    metadata = {
        "build": build_id,
        "sourceCommit": commit,
        "fixtureCommit": FROZEN,
        "fixtureManifestSha256": MANIFEST_SHA256,
        "editor": version,
        "template": {"file": template.name, "version": "4.7.2.stable", "sha256": TEMPLATE_SHA256},
        "renderer": "gl_compatibility",
        "backend": "WebGL2",
        "threads": False,
        "files": {file.name: record(file) for file in sorted(output.iterdir())},
    }
    (output / "build.json").write_text(json.dumps(metadata, indent=2) + "\n")
    print(json.dumps(metadata, indent=2), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_commit")
    parser.add_argument("stage", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--import-only", action="store_true")
    args = parser.parse_args()
    build(args.source_commit, args.stage, args.output, import_only=args.import_only)
