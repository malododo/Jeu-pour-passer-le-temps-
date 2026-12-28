shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled, fog_disabled;
uniform float force = 0.5;
void fragment() {
	ALBEDO = pow(COLOR.rgb, vec3(2.2));
	ALPHA = COLOR.a * force;
}
