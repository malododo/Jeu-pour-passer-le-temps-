shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
global uniform float nuit;
varying vec2 uvv;
varying flat vec4 coul;
varying vec3 monde;
varying vec3 dehors;
void vertex() {
	monde = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	dehors = (MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz;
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
	// deux matieres : crepi un peu use en bas des murs, rangs de tuiles sur les toits
	float dm = length(VERTEX);
	float vm = 1.0 - smoothstep(180.0, 420.0, dm);
	if (vm > 0.0) {
		float ta = sin(monde.x * 0.9 + 1.7 * sin(monde.y * 0.7 + monde.z * 0.31)) * sin(monde.z * 1.1 + 1.3 * sin(monde.y * 0.9 - monde.x * 0.27));
		c *= 1.0 + 0.05 * ta * vm;
		if (dehors.y < 0.2 && uvv.x > -1.0 && coul.a > 0.9) c *= 1.0 - 0.17 * vm * (1.0 - smoothstep(0.0, 0.32 + 0.08 * ta, uvv.y));
		else if (dehors.y > 0.2 && dehors.y < 0.97) {
			float rg = monde.y * 2.6 / max(0.35, sqrt(1.0 - dehors.y * dehors.y));
			float fr = fract(rg);
			float net = 1.0 - smoothstep(0.25, 0.7, fwidth(rg));
			c *= 1.0 - 0.17 * vm * net * (1.0 - smoothstep(0.0, 0.42, fr));
			vec2 co = normalize(vec2(-dehors.z, dehors.x) + 1e-4);
			float cl = dot(monde.xz, co) * 2.4 + 0.5 * mod(floor(rg), 2.0);
			float ne2 = 1.0 - smoothstep(0.25, 0.7, fwidth(cl));
			c *= 1.0 - 0.10 * vm * ne2 * (1.0 - smoothstep(0.04, 0.16, abs(fract(cl) - 0.5)));
		}
	}
	ALBEDO = chaud(c);
	EMISSION = vec3(1.0, 0.66, 0.26) * lum * 1.1;
}
