"""Build the frozen fixture in this fresh source checkout."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

EDITOR = "4.7.2.stable.official.ed1daf0bf"
TEMPLATE_SHA256 = "d3ee2f08cef0cf3cf6678a6355a92a8db48ccdd35cbd2e8bfd5f0e8a0b4032a0"
ROOT = Path(__file__).resolve().parent
FIXTURE = ROOT.parent / "babylon" / "scene.json"
NOTICES = ("GODOT-LICENSE.txt", "GODOT-THIRD-PARTY-NOTICES.txt")


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def godot(*args):
    start = time.monotonic()
    subprocess.run(["godot", "--headless", "--path", str(ROOT), *args], check=True)
    print(f"Godot {' '.join(args[:2])}: {time.monotonic() - start:.2f} s", flush=True)


def export(source_commit, output):
    if (ROOT / ".godot").exists() or (ROOT / "scene.json").exists():
        raise SystemExit("Restore editable inputs into a fresh source directory.")
    if not output.is_absolute() or output.is_relative_to(ROOT):
        raise SystemExit("Use an absolute output path outside the Godot project.")
    editor = subprocess.check_output(["godot", "--version"], text=True).strip()
    if editor != EDITOR:
        raise SystemExit(f"Expected {EDITOR}, got {editor}.")
    data = Path(os.environ.get("XDG_DATA_HOME") or (Path.home() / ".local/share"))
    template = data / "godot/export_templates/4.7.2.stable/web_nothreads_release.zip"
    if sha256(template) != TEMPLATE_SHA256:
        raise SystemExit("The release export template differs from the verified official ZIP.")

    build = f"P3-02C-{source_commit[:12]}"
    shell = ROOT / "shell.html"
    metadata = {
        "build": build,
        "sourceCommit": source_commit,
        "editor": editor,
        "template": {"file": template.name, "version": "4.7.2.stable", "sha256": TEMPLATE_SHA256},
        "fixtureSha256": sha256(FIXTURE),
        "renderer": "gl_compatibility",
        "backend": "WebGL2",
        "threads": False,
    }
    output.mkdir(parents=True, exist_ok=False)
    shutil.copyfile(FIXTURE, ROOT / "scene.json")
    shell.write_text(shell.read_text().replace("__BUILD_ID__", build))
    print(json.dumps(metadata), flush=True)
    godot("--import")
    godot("--export-release", "Web", str(output / "index.html"))
    for notice in NOTICES:
        shutil.copyfile(ROOT / notice, output / notice)
    (output / "build.json").write_text(json.dumps(metadata, indent=2) + "\n")


if __name__ == "__main__":
    export(sys.argv[1], Path(sys.argv[2]))
