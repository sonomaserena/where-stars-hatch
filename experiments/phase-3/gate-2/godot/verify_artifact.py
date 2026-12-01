"""Verify a distribution and compare entries of plain Godot PCK v4 archives."""
import argparse
import hashlib
import json
from pathlib import Path
import struct


def read_pack(path):
    data = path.read_bytes()
    magic, version, major, minor, patch, flags, base, directory = struct.unpack_from("<4s5I2Q", data)
    if (magic, version, flags) != (b"GDPC", 4, 2):
        raise ValueError(f"Expected a plain Godot PCK v4: {path}")
    count, = struct.unpack_from("<I", data, directory)
    position = directory + 4
    entries = {}
    for _ in range(count):
        length, = struct.unpack_from("<I", data, position)
        position += 4
        name = data[position:position + length].rstrip(b"\0").decode()
        position += length
        offset, size, md5, entry_flags = struct.unpack_from("<QQ16sI", data, position)
        position += 36
        payload = data[base + offset:base + offset + size]
        if entry_flags or len(payload) != size or hashlib.md5(payload).digest() != md5:
            raise ValueError(f"Invalid entry {name} in {path}")
        entries[name] = {"bytes": size, "sha256": hashlib.sha256(payload).hexdigest()}
    return {"engine": [major, minor, patch], "entries": entries}


def verify(directory):
    manifest = json.loads((directory / "build.json").read_text())
    manifest_files = set(manifest["files"]) | {"build.json"}
    if set(file.name for file in directory.iterdir()) != manifest_files:
        raise ValueError(f"Unexpected file set in {directory}")
    files = {}
    for name in sorted(manifest_files):
        path = directory / name
        with path.open("rb") as stream:
            record = {"bytes": path.stat().st_size, "sha256": hashlib.file_digest(stream, "sha256").hexdigest()}
        if name != "build.json" and manifest["files"][name] != record:
            raise ValueError(f"Manifest mismatch for {name}")
        files[name] = record
    return {
        "build": manifest["build"],
        "totalBytes": sum(file["bytes"] for file in files.values()),
        "files": files,
        "pack": read_pack(directory / "index.pck"),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact", type=Path)
    parser.add_argument("second_artifact", type=Path, nargs="?")
    args = parser.parse_args()
    first = verify(args.artifact)
    if args.second_artifact is None:
        result = first
    else:
        second = verify(args.second_artifact)
        result = {"first": first, "second": second}
        for key, a, b in (("differentFiles", first["files"], second["files"]),
                          ("differentPackEntries", first["pack"]["entries"], second["pack"]["entries"])):
            result[key] = [item for item in sorted(a.keys() | b.keys()) if a.get(item) != b.get(item)]
    print(json.dumps(result, indent=2))
