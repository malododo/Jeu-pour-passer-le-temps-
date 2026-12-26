shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
// traits d'encre autour des formes, comme dans le jeu d'origine
uniform sampler2D prof : hint_depth_texture, filter_nearest;
uniform float controle = 0.0;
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
	// rien sur le pourtour de l'ecran
	vec2 m = min(SCREEN_UV, 1.0 - SCREEN_UV);
	ALPHA *= step(p.x * 1.5, m.x) * step(p.y * 1.5, m.y);
	if (controle > 0.5) {
		ALBEDO = vec3(fract(i * 40.0), clamp(e * 10.0, 0.0, 1.0), step(1e-7, i));
		ALPHA = 1.0;
	}
}
