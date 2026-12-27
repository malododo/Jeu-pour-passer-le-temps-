shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
global uniform float nuit;
varying vec2 uvv;
varying flat vec4 coul;
void vertex() {
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	uvv = UV;
	coul = COLOR;
}
float boite(vec2 p, vec2 b, float r) {
	vec2 q = abs(p) - b + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec3 chaud(vec3 c) {
	float l = dot(c, vec3(0.3, 0.55, 0.15));
	return clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
}
void fragment() {
	vec3 c = pow(coul.rgb, vec3(2.2));
	ROUGHNESS = 1.0;
	float lum = 0.0;
	if (coul.a > 0.9 && uvv.x > -1.0) {
		float d = length(VERTEX);
		float v = 1.0 - smoothstep(500.0, 1100.0, d);
		if (v > 0.0 && uvv.y > 0.0) {
			vec2 q = vec2(fract(uvv.x) - 0.5, fract(uvv.y) - 0.5);
			float e = fwidth(uvv.x) + fwidth(uvv.y);
			float f = boite(q, vec2(0.19, 0.29), 0.07);
			float g = boite(q, vec2(0.33, 0.31), 0.05);
			vec3 volet = mix(vec3(0.09, 0.24, 0.10), vec3(0.16, 0.26, 0.34), step(0.72, fract(coul.r * 37.0)));
			c = mix(c, volet, v * (1.0 - smoothstep(-e, e, g)) * (1.0 - smoothstep(0.0, 1.0, e * 1.6)));
			c = mix(c, vec3(0.80, 0.78, 0.72), v * (1.0 - smoothstep(-e, e, f - 0.03)) * (1.0 - smoothstep(0.2, 1.0, e)));
			c = mix(c, vec3(0.10, 0.17, 0.24), v * (1.0 - smoothstep(-e, e, f)));
			// le soir, une fenetre sur trois s'allume
			if (nuit > 0.05) {
				float h = fract(sin(dot(floor(uvv) + coul.rg * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
				lum = v * (1.0 - smoothstep(-e, e, f)) * step(0.66, h) * smoothstep(0.15, 0.7, nuit + h * 0.25);
			}
		}
	}
	ALBEDO = chaud(c);
	EMISSION = vec3(1.0, 0.66, 0.26) * lum * 1.1;
}
