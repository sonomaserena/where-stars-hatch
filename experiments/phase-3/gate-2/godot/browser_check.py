"""Run the matched captures, independent material diagnostics or touch checks."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import time

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

MANIFEST = Path(__file__).resolve().parents[4] / "research/phase-3/03-assets/fixture-manifest.json"
SPEC = json.loads(MANIFEST.read_text())
CLIPS = SPEC["assets"]["kaykit-knight"]["animation_reference"]["clips"]


def send(page, action, **data):
    return page.evaluate("([action, data]) => p3Probe.send(action, data)", [action, data])


def snapshot(page):
    return page.evaluate("p3Probe.snapshot()")


def capture(page, directory, name):
    path = directory / f"{name}.png"
    page.evaluate("""() => {
      document.querySelector('.controls').style.visibility = 'hidden';
      document.querySelector('footer').style.visibility = 'hidden';
    }""")
    try:
        page.locator("canvas").screenshot(path=path, scale="css")
    finally:
        page.evaluate("""() => {
          document.querySelector('.controls').style.visibility = '';
          document.querySelector('footer').style.visibility = '';
        }""")
    with Image.open(path) as image:
        assert image.size == (375, 547), image.size
    return hashlib.sha256(path.read_bytes()).hexdigest()


def baseline(page, directory, report):
    report["captures"] = []
    for fixture in ("knight", "textile", "environment"):
        for distance in ("close", "gameplay"):
            for lighting in ("neutral", "dusk"):
                state = send(page, "view", fixture=fixture, distance=distance, lighting=lighting)
                name = f"{fixture}-{distance}-{lighting}"
                report["captures"].append({
                    "name": name, "sha256": capture(page, directory, name), "state": state,
                })
    send(page, "view", fixture="knight", distance="gameplay", lighting="neutral")
    report["samples"] = []
    for clip in CLIPS:
        name = clip["name"]
        for requested, *expected in clip["samples"]:
            measured = send(page, "sample", clip=name, seconds=requested)["result"]
            joints = measured["joints"]
            actual = [joints["hips"][1], joints["hand.r"][2], joints["foot.l"][1],
                      measured["min"][1], measured["max"][1]]
            report["samples"].append({
                "clip": name, "requested": requested, "expected": expected, "measured": measured,
                "absoluteErrorM": [abs(a - e) for a, e in zip(actual, expected)],
                "timeErrorS": measured["seconds"] - requested,
            })
            if (name == "Interact" and requested == 0.65) or (name == "Walking_A" and 0 < requested < 0.9):
                capture(page, directory, f"{name}-{requested:.3f}")
                send(page, "view", distance="close")
                capture(page, directory, f"{name}-close-{requested:.3f}")
                send(page, "view", distance="gameplay")
    report["playback"] = []
    for clip in ("Idle", "Walking_A", "Interact"):
        send(page, "play", clip=clip)
        start = time.monotonic()
        for target in (0.30, 0.88, 1.23, 1.65):
            page.wait_for_timeout(max(0, (target - (time.monotonic() - start)) * 1000))
            state = send(page, "state")
            report["playback"].append({"startedClip": clip, "wallS": time.monotonic() - start, **state})


def rgb_delta(directory, original, changed):
    with Image.open(directory / f"{original}.png") as source, Image.open(directory / f"{changed}.png") as target:
        baseline_rgb = source.convert("RGB")
        target_rgb = target.convert("RGB")
        background = Image.new("RGB", source.size, baseline_rgb.getpixel((0, 0)))
        channels = ImageChops.difference(baseline_rgb, background).split()
        union = ImageChops.lighter(channels[0], ImageChops.lighter(channels[1], channels[2]))
        mask = union.point(lambda value: 255 if value > 0 else 0)
        stats = ImageStat.Stat(ImageChops.difference(baseline_rgb, target_rgb), mask)
        return {"pixels": stats.count[0], "channelMeans": stats.mean, "mean": sum(stats.mean) / 3}


def diagnostics(page, directory, report):
    report["diagnostics"] = []
    for light in ("neutral", "dusk"):
        send(page, "view", fixture="textile", distance="close", lighting=light)
        original = f"{light}-baseline"
        before = capture(page, directory, original)
        for variant in ("normal-off", "roughness-075"):
            changed = f"{light}-{variant}"
            send(page, "diagnostic", mode=variant)
            sha256 = capture(page, directory, changed)
            send(page, "diagnostic", mode="baseline")
            restored = capture(page, directory, f"{light}-restored-{variant}")
            report["diagnostics"].append({
                "light": light, "mode": variant, "before": before, "changed": sha256,
                "restored": restored, "restoresBaseline": restored == before,
                "pixelDelta": rgb_delta(directory, original, changed),
            })
            assert restored == before


def ready(page):
    page.wait_for_function("window.p3Probe || document.querySelector('#status').textContent.includes('failed')",
                           timeout=45000)
    assert page.evaluate("Boolean(window.p3Probe)"), page.locator("#measurements").inner_text()


def touch(page, directory, report):
    page.locator("#lighting").tap()
    page.wait_for_function("document.querySelector('#lighting').textContent === 'Dusk'")
    report["tapped"] = snapshot(page)
    for _ in range(2):
        page.locator("#motion").select_option("Walking_A")
        page.wait_for_function("p3Probe.snapshot().state.clip === 'Walking_A'")
        page.locator("#motion").select_option("Interact")
        page.wait_for_function("p3Probe.snapshot().state.clip === 'Interact'")
        page.wait_for_function("p3Probe.snapshot().state.clip === 'Idle'")
    page.locator("#fixture").select_option("textile")
    page.wait_for_function("p3Probe.snapshot().state.view.fixture === 'textile'")
    page.locator("#distance").tap()
    page.wait_for_function("p3Probe.snapshot().state.view.distance === 'close'")
    page.locator("#fixture").select_option("environment")
    page.wait_for_function("p3Probe.snapshot().state.view.fixture === 'environment'")
    page.locator("#status").tap()
    page.screenshot(path=directory / "portrait.png", scale="css")
    report["controlsExercised"] = snapshot(page)
    page.reload()
    ready(page)
    report["refreshed"] = snapshot(page)
    assert report["refreshed"]["state"]["view"]["lighting"] == "neutral"
    assert report["refreshed"]["state"]["clip"] == "Idle"


def run(url, directory, mode):
    directory.mkdir(parents=True)
    report = {"mode": mode, "console": [], "errors": [], "requests": []}
    started = time.monotonic()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
            headless=True,
            args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        report["browser"] = browser.version
        report["context"] = "Headless Chromium, SwiftShader, mobile/touch emulation"
        context = browser.new_context(viewport={"width": 375, "height": 547},
                                      device_scale_factor=2, is_mobile=True, has_touch=True)
        page = context.new_page()
        page.on("console", lambda event: report["console"].append({"level": event.type, "text": event.text}))
        page.on("pageerror", lambda error: report["errors"].append(str(error)))
        page.on("requestfailed", lambda request: report["errors"].append(f"{request.url}: {request.failure}"))
        page.on("response", lambda response: report["requests"].append([response.status, response.url]))
        try:
            page.goto(url + ("?inspect=1" if mode != "touch" else ""), wait_until="load")
            ready(page)
            report["initial"] = snapshot(page)
            assert report["initial"]["render"] == [375, 547]
            assert "WebGL 2" in report["initial"]["gl"]
            {"baseline": baseline, "diagnostics": diagnostics, "touch": touch}[mode](page, directory, report)
            assert not report["errors"], report["errors"]
        except Exception as error:
            report["errors"].append(str(error))
            page.screenshot(path=directory / "failure.png", scale="css", timeout=4000)
            raise
        finally:
            report["wallS"] = time.monotonic() - started
            (directory / f"{mode}.json").write_text(json.dumps(report, indent=2) + "\n")
            browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("directory", type=Path)
    parser.add_argument("mode", choices=("baseline", "diagnostics", "touch"))
    args = parser.parse_args()
    run(args.url, args.directory, args.mode)
