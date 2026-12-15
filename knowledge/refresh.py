"""Regenerate a candidate snapshot outside the repository, then optionally install it."""

import argparse
import csv
import hashlib
import json
import posixpath
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OLD = ROOT / "knowledge/snapshot"
MARK = ".repository-compiler.json"
COMPILER = "80c9ac6bb2c29acea4520a40b78c0da47023b678"


def read(path):
    return json.loads(path.read_bytes())


def write(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def require(test, message):
    if not test:
        raise SystemExit(message)


def git(path, *args):
    return subprocess.check_output(["git", "-C", path, *args], text=True).strip()


def manifest(folder, sha):
    # The nested compiler manifest covers its own files. Cover the entire edition
    # as well, so discovery also skips Markdown, HTML and the game-specific index.
    entries = {}
    for p in sorted(folder.rglob("*")):
        require(not p.is_symlink(), f"Unexpected symlink {p}")
        if p.is_file() and p != folder / MARK:
            entries[p.relative_to(folder).as_posix()] = hashlib.sha256(
                p.read_bytes()
            ).hexdigest()
    return {"generator": "repository-compiler", "source": sha, "files": entries}


def render(L, sha, previous):
    G = ROOT
    C = L / "compiler"
    registry = read(C / "registry.json")["resources"]
    check = read(C / "verification.json")
    files = {
        r["path"]: r
        for r in read(C / "inventory.json")["entries"]
        if r["kind"] != "generated" and not r["path"].startswith("knowledge/")
    }
    regs = {r["id"]: r for r in registry}
    require(
        not any(r["path"].startswith("knowledge/snapshot/") for r in registry),
        "Recursive discovery",
    )
    hashes = {}
    for p, f in files.items():
        path = G / p
        require(f["type"] == "blob" and not path.is_symlink(), f"Unsupported entry {p}")
        content = path.read_bytes()
        oid = hashlib.sha1(
            b"blob " + str(len(content)).encode() + b"\0" + content
        ).hexdigest()
        require(oid == f["oid"], f"Working copy differs from HEAD at {p}")
        hashes[p] = hashlib.sha256(content).hexdigest()
    base = "https://github.com/sonomaserena/where-stars-hatch/blob/" + sha + "/"

    def href(p):
        return base + urllib.parse.quote(p, safe="/")

    def link(p):
        return "[" + p + "](" + href(p) + ")"

    def area(p):
        for prefix, label in [
            ("game/src/", "Runtime"),
            ("game/test/", "Tests"),
            ("game/tools/", "Game tools"),
            ("game/", "Build and delivery"),
            ("assets/", "Asset files"),
            ("concept-art/engine/plans/", "Plans"),
            ("concept-art/studio/", "Studio"),
            ("concept-art/engine/", "Brief engine"),
            ("concept-art/", "Concept references"),
            ("design/narrative/", "Narrative"),
            ("design/audio", "Sound design"),
            ("design/", "Design"),
            ("research/", "Research"),
            ("experiments/", "Experiments"),
            ("audio-research/", "Listening studies"),
            ("studio-agent/", "Studio agent"),
            ("concept-planner/", "Planner"),
            ("asset-foundry/", "Asset Foundry"),
        ]:
            if p.startswith(prefix):
                return label
        return "Repository"

    build = (G / "game/build.mjs").read_text(encoding="utf-8")
    payloads = {}
    for p, f in files.items():
        f.update(area=area(p), sha256=hashes[p], source=href(p))
        r = regs[f["resource_id"]]
        if r["path"] == p and r.get("summary"):
            f["description"] = r["summary"]
        if p.startswith(("game/src/", "game/test/")) and p.endswith((".js", ".mjs")):
            code = (G / p).read_text(encoding="utf-8")
            deps = re.findall(
                r"""^import\s+(?:[^;'"]*?\sfrom\s*)?['"]([^'"]+)['"]""",
                code,
                re.MULTILINE,
            )
            f["imports"] = [
                posixpath.normpath(posixpath.join(posixpath.dirname(p), d))
                if d.startswith(".")
                else d
                for d in deps
            ]
            f["exports"] = re.findall(
                r"^export (?:async )?(?:function|const|class|let) (\w+)",
                code,
                re.MULTILINE,
            )
            for d in f["imports"]:
                if d in files:
                    files[d].setdefault("imported_by", []).append(p)
                elif d.startswith("game/"):
                    raise SystemExit(f"Unresolved import {d}")
        if p.startswith("assets/"):
            if (
                p.endswith(".glb") and hashes[p] in build
            ) or p == "assets/places/places.bin":
                if p.endswith("bin"):
                    require(
                        hashes[p] == read(G / "assets/places/places.json")["sha256"],
                        "Place hash mismatch",
                    )
                f["asset_role"] = "Build payload"
                payloads[p] = hashes[p]
            elif p.endswith(".blend"):
                f["asset_role"] = "Editable master"
            elif "/meshy/" in p:
                f["asset_role"] = "Generation source"
            elif "/reference/" in p:
                f["asset_role"] = "Reference"
            elif "/scripts/" in p:
                f["asset_role"] = "Production tools and poses"
            elif p.endswith(".glb"):
                f["asset_role"] = "Other export"
            else:
                f["asset_role"] = "Documentation and metadata"
    require(
        set(payloads)
        == {
            p
            for p, f in previous["files"].items()
            if f.get("asset_role") == "Build payload"
        },
        "Review build payload changes before refreshing",
    )
    mismatches = []
    for m in csv.DictReader(
        (G / "concept-art/manifest.tsv").open(encoding="utf-8"), delimiter="\t"
    ):
        p = "concept-art/" + m["path"]
        if (
            p not in files
            or hashes[p] != m["sha256"]
            or files[p]["bytes"] != int(m["bytes"])
        ):
            mismatches.append(p)
        else:
            files[p]["manifest_match"] = True
    require(not mismatches, f"Manifest discrepancies {mismatches}")
    v = "design/asset-register.json"
    a = "design/audio-register.json"
    art = read(G / v)
    sets = {
        "Visual": art["assets"],
        "Collection": art["collections"],
        "Sheet": art["sheetAssignments"],
        "Audio": read(G / a)["entries"],
    }
    items = {}
    missing = []
    for kind, rows in sets.items():
        for row in rows:
            k = kind + "/" + row["id"]
            require(k not in items, f"Duplicate {k}")
            paths = row.get("referencePaths", []) + row.get("planPaths", [])
            if kind == "Sheet":
                require(
                    all("Visual/" + x in items for x in row["subjects"]),
                    f"Missing subject in {k}",
                )
                paths += sorted(
                    p
                    for p in files
                    if p.startswith("concept-art/engine/plans/" + row["id"] + "-r")
                )
            paths = list(dict.fromkeys(paths))
            missing.extend(p for p in paths if p not in files)
            items[k] = {
                "kind": kind,
                "record": row,
                "register": a if kind == "Audio" else v,
                "paths": [p for p in paths if p in files],
            }
            for p in items[k]["paths"]:
                files[p].setdefault("records", []).append(k)
    require(not missing, f"Missing references {missing}")
    topics = previous["topics"]
    for t in topics:
        for p in t["paths"]:
            require(p in files, f"Review the guide reference to {p}")
        for k in t["records"]:
            require(k in items, f"Review the guide reference to {k}")
    decisions = []
    for log, p in [
        ("Project", "design/decisions.md"),
        ("Playable", "design/playable-slice-decisions.md"),
    ]:
        for i, line in enumerate((G / p).read_text(encoding="utf-8").splitlines(), 1):
            match = re.match("^## (D-\\d+.*?) · (.*)", line)
            if match:
                decisions.append(
                    {
                        "id": log + "/" + match[1],
                        "title": match[2],
                        "path": p,
                        "line": i,
                    }
                )
    print("decisions", len(decisions), "files", len(files), "items", len(items))
    print(
        "runtime",
        [
            (p, f.get("imports"))
            for p, f in files.items()
            if f["area"] == "Runtime" and "description" not in f
        ],
    )
    print(
        "unmatched plans",
        [p for p, f in files.items() if f["area"] == "Plans" and "records" not in f],
    )
    print("import count", sum(len(f.get("imports", [])) for f in files.values()))
    data = {
        "version": 1,
        "commit": sha,
        "compiler_commit": COMPILER,
        "base": base,
        "topics": topics,
        "decisions": decisions,
        "records": items,
        "files": files,
        "review": read(C / "review.json"),
        "counts": check["counts"],
    }
    write(L / "knowledge.json", data)
    md = "# Where Stars Hatch  /  Field guide\n\n[Library home](README.md) · [Assets](ASSETS.md) · [Decision index](DECISIONS.md)\n\n"
    for section in dict.fromkeys(t["section"] for t in topics):
        md += "## " + section + "\n\n"
        for t in topics:
            if t["section"] == section:
                md += (
                    "### "
                    + t["title"]
                    + "\n\n"
                    + t["body"]
                    + "\n\n"
                    + " · ".join(link(p) for p in t["paths"])
                    + "\n\n"
                )
                if t["records"]:
                    md += (
                        "Related entries — "
                        + ", ".join(
                            k.split("/")[1] + " " + items[k]["record"]["name"]
                            for k in t["records"]
                        )
                        + "\n\n"
                    )
    md += (
        "## Runtime map\n\nModule | Responsibility | Direct test imports\n---|---|---\n"
    )
    for p, f in files.items():
        if f["area"] == "Runtime":
            md += (
                link(p)
                + " | "
                + f.get("description", "Review needed").replace("|", "&#124;")
                + " | "
                + (
                    ", ".join(
                        link(y)
                        for y in f.get("imported_by", [])
                        if y.startswith("game/test/")
                    )
                    or "—"
                )
                + "\n"
            )
    (L / "GUIDE.md").write_text(md)
    (L / "DECISIONS.md").write_text(
        "# Decision index\n\n[Library home](README.md) · Always cite the log together with its number.\n\n"
        + "\n".join(
            f"- [{d['id']}]({href(d['path'])}#L{d['line']}) · {d['title']}"
            for d in decisions
        )
        + "\n"
    )
    md = (
        "# Asset atlas\n\n[Library home](README.md) · [Fox example](GUIDE.md#follow-the-fox-budling)\n\nThe build selects eight payloads. Each matches the SHA-256 recorded by the build or the place metadata. The concept manifest covers "
        + str(sum(bool(f.get("manifest_match")) for f in files.values()))
        + " matching images. Other reference paths can also occur in the register.\n\n"
    )
    for role in sorted({f["asset_role"] for f in files.values() if "asset_role" in f}):
        md += "## " + role + "\n\n"
        for p, f in files.items():
            if f.get("asset_role") == role:
                md += "- " + link(p) + " · " + format(f["bytes"], ",") + " bytes\n"
    md += "\nRegister snapshot below. Consult [D-046](DECISIONS.md) for later acceptance of CH-28 through CH-35. Sheet status comes verbatim from the register. Saved plan revisions are linked independently of that status.\n"
    for kind, rows in sets.items():
        md += (
            "\n## "
            + kind
            + " · "
            + str(len(rows))
            + "\n\nID | Subject | Category | Register state or action | Related paths\n---|---|---|---|---\n"
        )
        for row in rows:
            rec = items[kind + "/" + row["id"]]
            md += (
                " | ".join(
                    [
                        row["id"],
                        row.get("name")
                        or (row["purpose"] + " · " + ", ".join(row["subjects"])),
                        row.get("category", "—"),
                        row.get(
                            "status",
                            row.get("identityStatus", row.get("planCode", "—")),
                        )
                        + (" · " + row["action"] if "action" in row else ""),
                        " · ".join(link(p) for p in rec["paths"]) or "—",
                    ]
                )
                + "\n"
            )
    (L / "ASSETS.md").write_text(md)
    # Preserve the reviewed viewer and narrative. Replace its data without
    # interpreting any strings from the repository as HTML or JavaScript.
    page = (OLD / "Review.html").read_text(encoding="utf-8")
    tag = "<script type=application/json id=data>"
    header, tail = page.split(tag)
    _, footer = tail.split("</script>", 1)
    label = f"{len(files):,} files &nbsp; · &nbsp; {len(items)} register entries &nbsp; · &nbsp; {len(decisions)} decisions &nbsp; · &nbsp; {sha[:7]}"
    header = re.sub(r"<p>[\d,]+ files .*?</p>", f"<p>{label}</p>", header)
    encoded = (L / "knowledge.json").read_text(encoding="utf-8").replace("<", r"\u003c")
    (L / "Review.html").write_text(
        header + tag + encoded + "</script>" + footer, encoding="utf-8"
    )
    (L / "README.md").write_text(
        f"# Where Stars Hatch\n\nSource commit `{sha}` · {len(files):,} indexed project files.\n\n[Field guide](GUIDE.md) · [Assets](ASSETS.md) · [Decisions](DECISIONS.md) · [Data](knowledge.json) · [Verification](VERIFICATION.md)\n\nOpen Review.html locally. Read the [maintenance notes](../README.md) before using the carried-forward editorial summaries.\n"
    )
    (L / "VERIFICATION.md").write_text(
        f"# Refresh checks\n\nVerified {len(files):,} file hashes against `{sha}`, {len(payloads)} build payloads and the concept manifest. [Compiler verification](compiler/VERIFICATION.md) · [Review queue](compiler/REVIEW.md). Review carried-forward guide text separately.\n"
    )
    (L / "DATA.md").write_text(
        "# Data guide\n\nSee the [library entry point](../README.md) for joins and refresh instructions.\n"
    )
    write(L / MARK, manifest(L, sha))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--compiler", type=Path, default=ROOT.parent / "Repository-Compiler"
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Install the verified candidate in knowledge/snapshot",
    )
    args = parser.parse_args()
    tool = args.compiler.resolve()
    require(
        git(tool, "rev-parse", "HEAD") == COMPILER
        and not git(tool, "status", "--porcelain", "--", "compiler"),
        "Use a clean pinned Repository Compiler checkout",
    )
    sha = git(ROOT, "rev-parse", "HEAD")

    def clean():
        require(
            not git(ROOT, "status", "--porcelain", "--untracked-files=no")
            and git(ROOT, "rev-parse", "HEAD") == sha,
            "Start from a clean, committed revision",
        )

    clean()
    previous = read(OLD / "knowledge.json")

    def intact():
        require(
            manifest(OLD, previous["commit"]) == read(OLD / MARK),
            "Snapshot changed. Preserve and review edits before refreshing.",
        )

    intact()
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp) / "snapshot"

        def compiler(command):
            args = [
                sys.executable,
                "-B",
                "-m",
                "compiler",
                command,
                str(ROOT),
                "--ref",
                sha,
                "-o",
                str(stage / "compiler"),
            ]
            if command == "compile":
                args += ["--enrichment", str(OLD / "compiler/enrichment.json")]
            return json.loads(subprocess.check_output(args, cwd=tool))

        compiler("compile")
        result = compiler("check")
        print("Excluded generated paths:", result["counts"]["generated_excluded"])
        render(stage, sha, previous)
        clean()
        intact()
        if args.apply:
            with tempfile.TemporaryDirectory(dir=OLD.parent) as local:
                candidate = Path(local) / "new"
                backup = Path(local) / "old"
                shutil.copytree(stage, candidate)
                require(
                    manifest(candidate, sha) == read(stage / MARK),
                    "Copy verification failed",
                )
                OLD.rename(backup)
                try:
                    candidate.rename(OLD)
                except BaseException:
                    backup.rename(OLD)
                    raise
            print(
                "Updated knowledge/snapshot. Review changes and editorial text before committing."
            )
        else:
            print("Dry run passed. No changes installed.")


if __name__ == "__main__":
    main()
