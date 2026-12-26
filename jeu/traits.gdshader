shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
// traits d'encre autour des formes, comme dans le jeu d'origine
uniform sampler2D prof : hint_depth_texture, filter_nearest;
void vertex() {
	POSITION = vec4(VERTEX.xy, 1.0, 1.0);
}
void fragment() {
	vec2 p = 1.15 / VIEWPORT_SIZE * max(1.0, VIEWPORT_SIZE.y / 720.0);
	float i = textureLod(prof, SCREEN_UV, 0.0).r;
	float s = textureLod(prof, SCREEN_UV + vec2(p.x, 0.0), 0.0).r + textureLod(prof, SCREEN_UV - vec2(p.x, 0.0), 0.0).r + textureLod(prof, SCREEN_UV + vec2(0.0, p.y), 0.0).r + textureLod(prof, SCREEN_UV - vec2(0.0, p.y), 0.0).r;
	// la profondeur stockee vaut un sur la distance : un plan reste droit, seul un vrai bord ressort
	float e = (4.0 * i - s) / max(i, 1e-7);
	float d = PROJECTION_MATRIX[3][2] / max(i, 1e-7);
	ALBEDO = vec3(0.02, 0.012, 0.008);
	ALPHA = smoothstep(0.03, 0.09, e) * 0.85 * (1.0 - smoothstep(350.0, 1500.0, d)) * step(1e-7, i);
}
