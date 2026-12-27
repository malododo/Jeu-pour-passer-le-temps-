shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled;
void vertex() {
	// un peu vers l'oeil : la tache reste posee sur la route sans s'y enfoncer
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float d = distance(CAMERA_POSITION_WORLD, w);
	VERTEX.y += clamp(d * 0.0012, 0.0, 1.5);
}
void fragment() {
	vec2 p = abs(UV * 2.0 - 1.0);
	float r = pow(pow(p.x, 3.0) + pow(p.y, 3.0), 1.0 / 3.0);
	ALBEDO = vec3(0.05, 0.06, 0.09);
	ALPHA = 0.42 * (1.0 - smoothstep(0.45, 1.0, r));
}
