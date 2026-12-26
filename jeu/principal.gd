extends Node3D
func _ready():
	var c := Camera3D.new(); add_child(c); c.position = Vector3(4, 4, 7); c.look_at(Vector3.ZERO)
	var s := DirectionalLight3D.new(); s.rotation_degrees = Vector3(-50, 40, 0); s.shadow_enabled = true; add_child(s)
	var m := MeshInstance3D.new(); var b := CapsuleMesh.new(); b.radius = 1; b.height = 3; m.mesh = b; add_child(m)
	print("PILOTE ", RenderingServer.get_video_adapter_name())
	if "--photos" in OS.get_cmdline_user_args():
		for i in 5: await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_jpg("/tmp/photos/0.jpg", .9)
		get_tree().quit()
