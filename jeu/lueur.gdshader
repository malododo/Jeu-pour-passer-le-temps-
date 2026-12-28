shader_type spatial;
render_mode unshaded, blend_add, shadows_disabled, depth_draw_never, cull_disabled;
// la nuit, la lumiere des phares posee sur la route devant chaque vehicule
global uniform float nuit;
uniform float sens = 1.0;
varying float loin;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float d = distance(CAMERA_POSITION_WORLD, w);
	loin = d;
	VERTEX.y += clamp(d * 0.0016, 0.0, 1.8);
}
void fragment() {
	float a = sens > 0.0 ? UV.y : 1.0 - UV.y;          // 0 contre le vehicule, 1 au bout du faisceau
	float x = (UV.x * 2.0 - 1.0) / mix(0.42, 1.0, sqrt(a));
	float f = (1.0 - smoothstep(0.35, 1.0, abs(x))) * smoothstep(0.0, 0.10, a) * (1.0 - smoothstep(0.35, 1.0, a));
	// deux ronds plus vifs pres des lanternes
	vec2 p = vec2((abs(UV.x * 2.0 - 1.0) - 0.24) * 2.6, (a - 0.07) * 11.0);
	f += 1.3 * (1.0 - smoothstep(0.0, 0.75, length(p)));
	ALBEDO = vec3(1.0, 0.80, 0.42) * f * 0.42 * smoothstep(0.15, 0.8, nuit);
	ALPHA = 1.0;
}
