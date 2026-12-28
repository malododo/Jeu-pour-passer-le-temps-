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
	vec2 h = vec2(textureLod(prof, SCREEN_UV + vec2(p.x, 0.0), 0.0).r, textureLod(prof, SCREEN_UV - vec2(p.x, 0.0), 0.0).r);
	vec2 v = vec2(textureLod(prof, SCREEN_UV + vec2(0.0, p.y), 0.0).r, textureLod(prof, SCREEN_UV - vec2(0.0, p.y), 0.0).r);
	// la profondeur stockee vaut un sur la distance : un plan reste droit, seul un vrai bord ressort
	// le plus fort des deux sens, jamais leur somme : sinon chaque marche d'un bord en biais fait un point noir
	float e = max(2.0 * i - h.x - h.y, 2.0 * i - v.x - v.y) * 1.35 / max(i, 1e-7);
	float d = PROJECTION_MATRIX[3][2] / max(i, 1e-7);
	ALBEDO = vec3(0.02, 0.012, 0.008);
	ALPHA = smoothstep(0.03, 0.09, e) * 0.85 * (1.0 - smoothstep(350.0, 1500.0, d)) * step(1e-7, i);
	// une marche de trottoir n'est pas un contour : deux sols presque a la meme hauteur, l'un pres de l'autre, n'ont pas de trait entre eux
	vec2 o = vec2(p.x, 0.0); float l = h.x;
	if (h.y < l) { l = h.y; o = vec2(-p.x, 0.0); }
	if (v.x < l) { l = v.x; o = vec2(0.0, p.y); }
	if (v.y < l) { l = v.y; o = vec2(0.0, -p.y); }
	vec4 q0 = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, i, 1.0);
	vec4 q1 = INV_PROJECTION_MATRIX * vec4((SCREEN_UV + o) * 2.0 - 1.0, l, 1.0);
	float y0 = (INV_VIEW_MATRIX * vec4(q0.xyz / q0.w, 1.0)).y; float y1 = (INV_VIEW_MATRIX * vec4(q1.xyz / q1.w, 1.0)).y;
	float loin = PROJECTION_MATRIX[3][2] / max(l, 1e-7) - d;
	ALPHA *= 1.0 - (1.0 - smoothstep(0.17, 0.28, abs(y0 - y1))) * (1.0 - smoothstep(2.0, 5.0, loin)) * smoothstep(1.8, 2.6, d);
	// rien sur le pourtour de l'ecran
	vec2 m = min(SCREEN_UV, 1.0 - SCREEN_UV);
	ALPHA *= step(p.x * 1.5, m.x) * step(p.y * 1.5, m.y);
	if (controle > 0.5) {
		ALBEDO = vec3(fract(i * 40.0), clamp(e * 10.0, 0.0, 1.0), step(1e-7, i));
		ALPHA = 1.0;
	}
}
