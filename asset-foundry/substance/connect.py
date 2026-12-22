"""Run inside Blender by setup.py: install the Substance add-on, set it to the CPU engine and check that they connect."""
import multiprocessing, sys, time
import bpy

NAME = 'Substance3DInBlender'
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if args: bpy.ops.preferences.addon_install(filepath=args[0], overwrite=True)
bpy.ops.preferences.addon_enable(module=NAME)
prefs = bpy.context.preferences.addons[NAME].preferences
from Substance3DInBlender.api import SUBSTANCE_Api as Api
from Substance3DInBlender.toolkit.callbacks import SUBSTANCE_ToolkitCallbacks as Callbacks

# the add-on starts on OpenGL, which needs a graphics card; cloud sessions have none
if prefs.sre_engine != 'CPU':
    if Api.toolkit_manager.process: Api.toolkit_manager.stop()
    prefs.sre_engine = 'CPU'
    prefs.sre_core_count = multiprocessing.cpu_count()
    Api.toolkit_init()
# Blender without a window never runs timers, so the add-on's own connection step is called here
for _ in range(20):
    if Callbacks.check_status() is None and Api.sre_ready(): break
    time.sleep(0.5)
ready = Api.sre_ready()
bpy.ops.wm.save_userpref()
Api.toolkit_shutdown()
if Api.toolkit_manager.process: Api.toolkit_manager.stop()
if not ready: raise SystemExit('SUBSTANCE_FAILED: Blender could not connect to the engine')
print('SUBSTANCE_OK: add-on', Api.sre_version, 'connected to the CPU engine')
