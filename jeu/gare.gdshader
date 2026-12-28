shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// les gares : chaque face dit sa matiere dans la transparence (atelier/gares.py, gares.gd)
global uniform float nuit;
instance uniform vec4 fuseau = vec4(0.0, 0.0, 1.0, 1.0);
instance uniform float dedans = 0.0;   // sous la terre : les murs renvoient la lumiere des lampes
instance uniform float reve = 0.0;     // la gare que l'on n'a pas encore payee : 1 possible, 2 impossible
instance uniform vec2 cap = vec2(1.0, 0.0);
varying vec3 lieu;
varying vec3 sens;
varying vec3 oeil;
varying flat vec4 k;
void vertex() {
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.12;
	lieu = VERTEX; sens = NORMAL; k = COLOR;
	oeil = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz - CAMERA_POSITION_WORLD;
}
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.7, 31.1))) * 4375.5); }
float bruit(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y);
}
// une assise de blocs aux coins ronds : x = joint, y = tirage du bloc
vec2 bloc(vec2 p, vec2 t, float r, float j) {
	p /= t; p.x += 0.5 * mod(floor(p.y), 2.0);
	vec2 c = floor(p), e = abs(p - c - 0.5) * t - 0.5 * t + r;
	float d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - r + j;
	float f = fwidth(p.x * t.x) + fwidth(p.y * t.y) + 1e-4;
	return vec2(smoothstep(-0.6 * f, 0.6 * f + 0.004, d) * (1.0 - smoothstep(0.10 * t.y, 0.55 * t.y, f)), h1(c) - 0.5);
}
void fragment() {
	float m = k.a;
	if (reve > 0.5 && mod(floor(FRAGCOORD.x) + floor(FRAGCOORD.y), 2.0) > 0.5) discard;
	if (m > 0.93 && m < 0.97 && mod(floor(FRAGCOORD.x) + floor(FRAGCOORD.y), 2.0) > 0.5) discard;
	vec3 c = pow(k.rgb, vec3(2.2));
	float d = length(VERTEX);
	float v = 1.0 - smoothstep(70.0, 220.0, d);
	vec2 co = normalize(vec2(-sens.z, sens.x) + 1e-5);
	vec2 p = vec2(dot(lieu.xz, co), lieu.y);
	float lum = 0.0;
	if (m < 0.05 || m > 0.985) c *= 1.0 + 0.05 * (bruit(p * 0.8) - 0.5);
	else if (m < 0.15) {
		vec2 b = bloc(p, vec2(0.92, 0.44), 0.05, 0.016);
		c *= 1.0 + v * (0.13 * b.y - 0.24 * b.x) + 0.06 * (bruit(p * 1.7) - 0.5);
	} else if (m < 0.25) {
		vec2 b = bloc(p, vec2(0.40, 0.15), 0.03, 0.012);
		c = mix(c * (1.0 + v * 0.30 * b.y), vec3(0.62, 0.55, 0.45), v * 0.55 * b.x);
	} else if (m < 0.35) c *= 1.0 + 0.11 * (bruit(p * 0.9) - 0.5) + 0.06 * v * (bruit(p * 5.0) - 0.5);
	else if (m < 0.55) {
		// la pente du toit : rangs qui se chevauchent
		float pente = lieu.y / max(0.30, sqrt(max(0.0, 1.0 - sens.y * sens.y)));
		bool tuile = m < 0.45;
		vec2 t = tuile ? vec2(0.30, 0.40) : vec2(0.34, 0.27);
		vec2 q = vec2(p.x, pente) / t;
		float f = fwidth(q.x) + fwidth(q.y);
		float net = v * (1.0 - smoothstep(0.35, 1.0, f));
		if (tuile) {
			float o = cos(q.x * 6.2832);
			float bo = fract(q.y + 0.10 * o);
			c *= 1.0 + net * (0.13 * o - 0.30 * (1.0 - smoothstep(0.0, 0.30, bo)) + 0.20 * (h1(floor(vec2(q.x + 0.5, q.y + 0.10 * o))) - 0.5));
		} else {
			q.x += 0.5 * mod(floor(q.y), 2.0);
			vec2 e = fract(q);
			c *= 1.0 + net * (0.16 * (h1(floor(q)) - 0.5) - 0.24 * (1.0 - smoothstep(0.0, 0.16, e.y)) - 0.13 * (1.0 - smoothstep(0.02, 0.08, min(e.x, 1.0 - e.x))));
		}
		c *= 1.0 + 0.07 * (bruit(lieu.xz * 0.35) - 0.5);
	} else if (m < 0.65 || (m > 0.93 && m < 0.97)) {
		// les vitres : le ciel s'y reflete, et la nuit elles s'allument
		vec3 r = reflect(normalize(oeil), normalize((MODEL_MATRIX * vec4(sens, 0.0)).xyz));
		float fr = pow(1.0 - abs(dot(normalize(oeil), normalize((MODEL_MATRIX * vec4(sens, 0.0)).xyz))), 3.0);
		vec3 ciel = mix(vec3(0.55, 0.62, 0.60), vec3(0.42, 0.66, 0.86), clamp(r.y * 1.4 + 0.2, 0.0, 1.0));
		float ra = smoothstep(0.42, 0.5, abs(fract((p.x + p.y * 0.8) * 0.22) - 0.5)) * v;
		c = mix(c, ciel, clamp(0.18 + 0.6 * fr + 0.16 * ra, 0.0, 0.85));
		lum = nuit * (0.55 + 0.45 * h1(floor(vec2(p.x / 2.6, lieu.y / 3.6))));
	} else if (m < 0.75) {
		vec2 q = vec2(lieu.x * cap.x + lieu.z * cap.y, -lieu.x * cap.y + lieu.z * cap.x);
		vec2 b = bloc(q, vec2(1.25, 0.82), 0.09, 0.022);
		c *= 1.0 + v * (0.10 * b.y - 0.17 * b.x) + 0.08 * (bruit(q * 0.22) - 0.5);
	} else if (m < 0.85) {
		vec2 q = vec2(lieu.x * cap.x + lieu.z * cap.y, -lieu.x * cap.y + lieu.z * cap.x);
		float ne = abs(fract(q.x / 0.9) - 0.5);
		c *= 1.0 - 0.14 * v * smoothstep(0.44, 0.47, ne) + 0.07 * (bruit(q * 0.6) - 0.5);
	} else lum = 0.25 + 0.75 * max(nuit, dedans);
	// le bas des murs garde un peu d'ombre et de poussiere
	if (abs(sens.y) < 0.3 && m < 0.36) c *= 1.0 - 0.13 * v * (1.0 - smoothstep(0.0, 1.3, fract(lieu.y / 4000.0) * 4000.0 + 0.4)) * step(abs(lieu.y), 60.0) * step(length(lieu.xz), 400.0);
	float l = dot(c, vec3(0.3, 0.55, 0.15));
	c = clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
	if (reve > 0.5) c = mix(c, reve > 1.5 ? vec3(0.75, 0.10, 0.04) : vec3(0.10, 0.55, 0.22), 0.45);
	ALBEDO = c;
	EMISSION = lum > 0.0 ? mix(vec3(1.0, 0.74, 0.38), k.rgb, step(0.85, m)) * lum * 0.85 : c * dedans * 0.42;
	ROUGHNESS = 1.0;
}
