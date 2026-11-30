"""Compare CSS-pixel captures at 375 × 547 against the accepted PlayCanvas build."""
import json
from pathlib import Path
import sys
from PIL import Image

SIZE = (375, 547)
EGG_REGION = (100, 135, 275, 350)


def read(path):
    with Image.open(path) as image:
        assert image.size == SIZE, (path, image.size)
        return list(image.convert("RGB").get_flattened_data())


def egg_mask(pixels, state):
    x0, y0, x1, y1 = EGG_REGION
    mask = set()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = pixels[y * SIZE[0] + x]
            if (state == "amber" and r > g + 10 and g > b + 10) or (
                state == "blue" and b > g + 10 and g > r + 10
            ):
                mask.add(y * SIZE[0] + x)
    return mask


def bounds(mask):
    points = [(i % SIZE[0], i // SIZE[0]) for i in mask]
    return [min(x for x, _ in points), min(y for _, y in points),
            max(x for x, _ in points), max(y for _, y in points)]


def mean_delta(first, second, indices):
    return sum(sum(abs(a - b) for a, b in zip(first[i], second[i])) for i in indices) / (3 * len(indices))


def compare(build_dir, reference_dir):
    metadata = json.loads((build_dir / "build.json").read_text())
    evidence = {"build": metadata["build"], "reference": "P3-02B-d6139f7dfb27",
                "viewport": SIZE, "states": {}}
    for state in ("amber", "blue"):
        reference = read(reference_dir / f"A-{state}.png")
        trial = read(build_dir / f"A-{state}.png")
        second = read(build_dir / f"B-{state}.png")
        reference_egg = egg_mask(reference, state)
        trial_egg = egg_mask(trial, state)
        common = reference_egg & trial_egg
        scene_crop = range(90 * SIZE[0], 480 * SIZE[0])
        evidence["states"][state] = {
            "referenceEggBounds": bounds(reference_egg), "godotEggBounds": bounds(trial_egg),
            "silhouetteIoU": len(common) / len(reference_egg | trial_egg),
            "meanAbsoluteRgbDeltaInsideEgg": mean_delta(reference, trial, common),
            "meanAbsoluteRgbDeltaSceneCrop": mean_delta(reference, trial, scene_crop),
            "cleanBuildsIdenticalPixels": trial == second,
        }
    return evidence


if __name__ == "__main__":
    print(json.dumps(compare(Path(sys.argv[1]), Path(sys.argv[2])), indent=2))
