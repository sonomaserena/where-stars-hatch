#!/usr/bin/env python3
"""Set up Adobe's Substance 3D add-on for Blender on a Linux session, then check that the two connect.

  python3 -I asset-foundry/substance/setup.py FOLDER_OF_ZIPS

FOLDER_OF_ZIPS holds the founder's zips, downloaded from their Drive (see README.md). Zip names don't matter: the parts
are found by the file names inside and checked against PARTS. Adobe's files are never kept in this repository.
"""
import hashlib, os, pathlib, shutil, subprocess, sys, tempfile, zipfile

HOME = pathlib.Path.home() / 'Adobe/Substance3DIntegrationTools'   # where the add-on looks
ADDON = '912ab7177b432f7e36f9405d4c1c67e8624ca5af089f186ce04d810a53fbe132'   # Substance3DInBlender-3.1.0.zip
VERSION = '3.1.0'
# where each part belongs, and its SHA-256
PARTS = {
    'engines/libsubstance_ogl3_blend.so': '633d0378c90071eeb745f9d50903df7c9efa16ef5ad0ec90b400d17fd94e0efa',
    'engines/libsubstance_sse2_blend.so': '1408a5bed0232db990ffa515408c4b84d581535f6062c9e1766d79d0fb140246',
    'engines/libsubstance_vk_blend.so': 'c65c3b085bdc63b497c73f54c26f9cb1e028dc28905f47c98f43a8b5c4d305d2',
    'libEGL.so.1.1.0': '48f73270b101d6b56718c8dcaa5c11b53a8fddbb6245951d23a25c65a75863a2',
    'libFreeImage.so': '8d56bc45dcd0c44b48fa3e599c268c19d8b356c554ce8b209902bcb85d88ceb5',
    'libGL.so.1.7.0': '2f6c47516a4d97d2ebf35da54e53a1787fc8402ead6aa264e41c1e2ae2bebaa1',
    'libQt5Core.so.5.15.8': '89fe7879a9f37f9c0ae707d29217f5eeb494b6c3e2ea8abce39dd6bf3d56233e',
    'libQt5Gui.so.5.15.8': '3f2739de1514b0d8aef947b5dd31000dedac81203f9629f58ef991df10f9ffcd',
    'libQt5Network.so.5.15.8': 'a7dec0d6ce155aca569e0005b210fa3b9421730ee623662c5dec8fcf670227d8',
    'libjsoncpp.so.1.9.5': '920dc90ab279166da37c849af60db86cc43a718afa683548c760f8c510a9480c',
    'libsubstance_connector.so': 'fb0862a70411a11006f1741504a880d948241a24c08376eb25ea8577fc53d4c8',
    'libsubstance_linker.so': 'ba87fa394e9c5367b000d2d34cfb8a904a34008437efd1771ee70b778b75d798',
    'substance_remote_engine': '113ae443c08206d6503153fb1fb108c4cd63c69f807b8fb42027f6826c96d2f9',
}
LINKS = {'libEGL.so': 'libEGL.so.1.1.0', 'libEGL.so.1': 'libEGL.so.1.1.0', 'libGL.so': 'libGL.so.1.7.0', 'libGL.so.1': 'libGL.so.1.7.0',
         'libjsoncpp.so.25': 'libjsoncpp.so.1.9.5', 'libQt5Core.so.5': 'libQt5Core.so.5.15.8', 'libQt5Gui.so.5': 'libQt5Gui.so.5.15.8',
         'libQt5Network.so.5': 'libQt5Network.so.5.15.8'}
FOCAL = '''Types: deb
URIs: http://archive.ubuntu.com/ubuntu
Suites: focal focal-updates
Components: main
Architectures: amd64
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
'''
sha = lambda b: hashlib.sha256(b).hexdigest()


def openssl(tmp):
    """The engine needs OpenSSL 1.1, which current Ubuntu dropped. Take the signed package from Ubuntu 20.04 and
    unpack it beside the engine only; the system's own OpenSSL is untouched."""
    for d in ('lists/partial', 'cache/archives/partial', 'src', 'x'): (tmp / d).mkdir(parents=True)
    (tmp / 'src/focal.sources').write_text(FOCAL)
    apt = ['apt-get', '-q', '-o', 'Dir::Etc::sourcelist=/dev/null', '-o', f'Dir::Etc::sourceparts={tmp}/src', '-o', f'Dir::State::lists={tmp}/lists',
           '-o', f'Dir::Cache={tmp}/cache', '-o', 'APT::Sandbox::User=root']
    subprocess.run([*apt, 'update'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([*apt, 'download', 'libssl1.1'], check=True, cwd=tmp, stdout=subprocess.DEVNULL)
    subprocess.run(['dpkg', '-x', str(next(tmp.glob('libssl1.1_*.deb'))), str(tmp / 'x')], check=True)
    for n in ('libssl.so.1.1', 'libcrypto.so.1.1'): shutil.copy2(tmp / 'x/usr/lib/x86_64-linux-gnu' / n, HOME / n)


def main(folder):
    addon, found, want = None, {}, {pathlib.PurePath(p).name: p for p in PARTS}
    for z in sorted(pathlib.Path(folder).glob('*.zip')):
        if sha(z.read_bytes()) == ADDON: addon = z; continue
        with zipfile.ZipFile(z) as f:
            for i in f.infolist():
                part = want.get(pathlib.PurePath(i.filename).name)
                if part and part not in found and '__MACOSX' not in i.filename:
                    data = f.read(i)
                    if sha(data) == PARTS[part]: found[part] = data
    missing = [p for p in PARTS if p not in found] + ([] if addon else ['the add-on zip, version ' + VERSION])
    if missing: sys.exit('Missing or changed: ' + ', '.join(missing))
    if HOME.exists(): shutil.rmtree(HOME)
    for part, data in found.items():
        out = HOME / part; out.parent.mkdir(parents=True, exist_ok=True); out.write_bytes(data); out.chmod(0o755)
    for link, target in LINKS.items(): (HOME / link).symlink_to(target)
    (HOME / 'version.txt').write_text(VERSION)
    with tempfile.TemporaryDirectory() as t: openssl(pathlib.Path(t))
    check = pathlib.Path(__file__).resolve().parent / 'connect.py'
    sys.exit(subprocess.run(['blender', '-b', '--python-exit-code', '1', '--python', str(check), '--', str(addon.resolve())]).returncode)


if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
