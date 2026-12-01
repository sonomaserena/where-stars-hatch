extends SceneTree
## Save the native imported scene in text or uncompressed binary for inspection.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var directory := args[0]
	var extension := args[1]
	for asset in ["Knight", "controls"]:
		var scene: PackedScene = load("res://" + asset + ".glb")
		var code := ResourceSaver.save(scene, directory.path_join(asset + "." + extension))
		if code != OK:
			quit(code)
			return
	quit()
