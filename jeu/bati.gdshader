shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_disabled;
global uniform float nuit;
global uniform float annee;
varying vec2 uvv;
varying flat vec4 coul;
// maisons rachetees pour laisser passer une voie : centre, rayon au carre, numero de la maison
// une image : une ligne par numero, autant de maisons que l'on veut dans toute la France, et tres peu de lectures par point
uniform int rase_n = 0;
uniform sampler2D rase_t : filter_nearest, repeat_disable;
varying vec3 monde;
varying vec3 dehors;
void vertex() {
	monde = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	dehors = (MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz;
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	uvv = UV;
	// une maison qui n'est pas encore construite n'existe pas : tous ses points se rejoignent
	float arrive = floor((UV.x + 200.0) / 1000.0);
	uvv.x -= 1000.0 * arrive;
	if (annee < 1900.0 + arrive - 0.5) VERTEX = vec3(0.0, -400.0, 0.0);
	// le numero de la maison est range dans la hauteur de facade : une maison rachetee disparait tout entiere
	float num = floor((UV.y + 50.0) / 100.0);
	uvv.y -= 100.0 * num;
	for (int i = 0; i < rase_n; i++) {
		vec4 r = texelFetch(rase_t, ivec2(i, int(clamp(num, 0.0, 499.0))), 0);
		if (r.z <= 0.0) break;
		vec2 e = monde.xz - r.xy;
		if (dot(e, e) < r.z) { VERTEX = vec3(0.0, -400.0, 0.0); break; }
	}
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
			// la meme facade que de pres, simplifiee : volets, encadrement rond, petits bois, balcons, et une boutique en bas
			vec2 ca = floor(uvv);
			float hc = fract(sin(dot(ca + coul.rg * 71.0, vec2(41.3, 289.1))) * 24634.6);
			float hv = fract(coul.r * 37.0 + coul.b * 19.0);
			vec3 volet = hv < 0.28 ? vec3(0.07, 0.20, 0.10) : hv < 0.5 ? vec3(0.13, 0.25, 0.33) : hv < 0.68 ? vec3(0.32, 0.10, 0.07) : hv < 0.84 ? vec3(0.52, 0.50, 0.42) : vec3(0.22, 0.13, 0.07);
			float net = 1.0 - smoothstep(0.0, 1.0, e * 1.6);
			bool rez = uvv.y < 1.0 && fract(coul.g * 53.0 + coul.b * 7.0) > 0.45;
			if (rez) {
				vec3 bois = hc < 0.25 ? vec3(0.04, 0.17, 0.10) : hc < 0.5 ? vec3(0.05, 0.12, 0.27) : hc < 0.75 ? vec3(0.33, 0.06, 0.05) : vec3(0.18, 0.09, 0.05);
				float de = boite(q + vec2(0.0, 0.03), vec2(0.44, 0.45), 0.05);
				float vi = boite(q + vec2(0.0, 0.10), vec2(0.37, 0.27), 0.05);
				c = mix(c, bois, v * (1.0 - smoothstep(-e, e, de)));
				c = mix(c, vec3(0.13, 0.20, 0.25), v * (1.0 - smoothstep(-e, e, vi)));
				float ra = step(0.5, fract(q.x * 6.0));
				if (hc > 0.35 && q.y > 0.12 && q.y < 0.27) c = mix(c, mix(vec3(0.90, 0.86, 0.74), bois * 1.9 + vec3(0.10, 0.0, 0.0), ra), v * step(abs(q.x), 0.45) * net);
				f = vi;
			} else {
				float ferme = step(0.86, hc);
				c = mix(c, volet, v * (1.0 - smoothstep(-e, e, g)) * net);
				c = mix(c, volet * 0.72, v * net * (1.0 - smoothstep(-e, e, g + 0.03)) * step(0.5, fract(q.y * 13.0)) * (1.0 - smoothstep(0.05, 0.25, e)));
				c = mix(c, vec3(0.80, 0.78, 0.72), v * (1.0 - smoothstep(-e, e, f - 0.035)) * (1.0 - smoothstep(0.2, 1.0, e)));
				vec3 vitre = mix(vec3(0.09, 0.17, 0.25), vec3(0.17, 0.28, 0.36), smoothstep(-0.25, 0.25, q.y));
				float bo = min(abs(q.x), abs(q.y - 0.08));
				vitre = mix(vitre, vec3(0.78, 0.76, 0.70), (1.0 - smoothstep(0.012, 0.02 + e, bo)) * (1.0 - smoothstep(0.04, 0.2, e)));
				c = mix(c, mix(vitre, volet, ferme), v * (1.0 - smoothstep(-e, e, f)));
				if (ferme > 0.5) f = 1.0;
				// un balcon filant de temps en temps
				if (uvv.y > 1.0 && fract(coul.b * 91.0 + ca.y * 0.381) > 0.74) {
					c = mix(c, vec3(0.045, 0.05, 0.055), v * net * 0.75 * step(-0.46, q.y) * step(q.y, -0.16) * (0.45 + 0.55 * step(0.55, fract(q.x * 14.0))));
					c = mix(c, vec3(0.70, 0.67, 0.60), v * net * step(abs(q.y + 0.47), 0.025));
				}
			}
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
	// le dessous des toits : du bois sombre, jamais un trou de ciel
	if (!FRONT_FACING) c = coul.a > 0.9 ? c * 0.5 : vec3(0.10, 0.060, 0.038) + c * 0.12;
	ALBEDO = chaud(c);
	EMISSION = vec3(1.0, 0.66, 0.26) * lum * 1.1;
}
