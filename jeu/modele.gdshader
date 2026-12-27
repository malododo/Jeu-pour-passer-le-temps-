shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
instance uniform vec4 teinte = vec4(1.0);
varying vec3 lieu;
varying vec3 sens;
varying flat float maison;
// boue et poussiere, surtout en bas : 0 sort du depot, 1 n'a jamais ete lave
instance uniform float crasse = 0.0;
instance uniform vec4 fuseau = vec4(0.0, 0.0, 1.0, 1.0);
// chemin parcouru : les roues et les bielles suivent (atelier/mobiles.py)
instance uniform float tour = 0.0;
// bus et trams articules : place de chaque soufflet (du plus loin au plus pres du milieu) et son angle
instance uniform vec4 pli_x = vec4(0.0);
instance uniform vec4 pli_a = vec4(0.0);
void vertex() {
	if (tour != 0.0 && UV.x != 0.0) {
		float t = tour / abs(UV.x);
		float co = cos(t); float si = sin(t);
		if (UV.x > 0.0) {
			vec2 d = (VERTEX.xy - UV2) / vec2(UV.y, 1.0);
			VERTEX.xy = UV2 + vec2(d.x * co + d.y * si, d.y * co - d.x * si) * vec2(UV.y, 1.0);
			NORMAL.xy = vec2(NORMAL.x * co + NORMAL.y * si, NORMAL.y * co - NORMAL.x * si);
		} else {
			vec2 b = UV2 / vec2(0.909, 1.0);
			vec2 e = (vec2(b.x * co + b.y * si, b.y * co - b.x * si) - b) * vec2(0.909, 1.0);
			VERTEX.xy += e * (UV.y >= 0.0 ? vec2(1.0, UV.y) : vec2(-UV.y));
		}
	}
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	// parcelles en biais : les cotes de la maison suivent la rue voisine
	float t = clamp((fuseau.w * 0.5 - VERTEX.z) / fuseau.w, 0.0, 1.2);
	VERTEX.x += (VERTEX.x < 0.0 ? fuseau.x : fuseau.y) * t * min(1.0, abs(VERTEX.x) / fuseau.z);
	if (pli_x.x != 0.0) {
		float x0 = VERTEX.x;
		for (int i = 0; i < 4; i++) {
			float px = pli_x[i];
			if (px == 0.0) continue;
			// le soufflet se plie en accordeon sur un metre
			float s = smoothstep(-0.5, 0.5, (px < 0.0 ? px - x0 : x0 - px));
			float an = pli_a[i] * s;
			float ca = cos(an), sa = sin(an);
			vec2 d = VERTEX.xz - vec2(px, 0.0);
			VERTEX.xz = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca) + vec2(px, 0.0);
			NORMAL.xz = vec2(NORMAL.x * ca - NORMAL.z * sa, NORMAL.x * sa + NORMAL.z * ca);
		}
	}
	lieu = VERTEX;
	sens = NORMAL;
	maison = abs(fuseau.w - 1.0) > 0.001 ? 1.0 : 0.0;      // seules les maisons ont une vraie profondeur de parcelle
	vec3 te = INSTANCE_CUSTOM.a > 0.5 ? INSTANCE_CUSTOM.rgb : teinte.rgb;
	COLOR.rgb = mix(COLOR.rgb, COLOR.rgb * te, COLOR.a);
}
vec3 chaud(vec3 c) {
	float l = dot(c, vec3(0.3, 0.55, 0.15));
	return clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
}
void fragment() {
	float vm = 1.0 - smoothstep(60.0, 160.0, length(VERTEX));
	float ta = sin(lieu.x * 0.9 + 1.7 * sin(lieu.y * 0.7 + lieu.z * 0.31)) * sin(lieu.z * 1.1 + 1.3 * sin(lieu.y * 0.9 - lieu.x * 0.27));
	vec3 c = pow(COLOR.rgb, vec3(2.2)) * (1.0 + 0.05 * ta * vm);
	if (maison > 0.5) {
		// les memes matieres que les maisons vues de loin : tuiles, et bas de mur use
		float vt = 1.0 - smoothstep(120.0, 300.0, length(VERTEX));
		if (sens.y > 0.2 && sens.y < 0.97) {
			float rg = lieu.y * 2.6 / max(0.35, sqrt(1.0 - sens.y * sens.y));
			c *= 1.0 - 0.17 * vt * (1.0 - smoothstep(0.25, 0.7, fwidth(rg))) * (1.0 - smoothstep(0.0, 0.42, fract(rg)));
			vec2 co = normalize(vec2(-sens.z, sens.x) + 1e-4);
			float cl = dot(lieu.xz, co) * 2.4 + 0.5 * mod(floor(rg), 2.0);
			c *= 1.0 - 0.10 * vt * (1.0 - smoothstep(0.25, 0.7, fwidth(cl))) * (1.0 - smoothstep(0.04, 0.16, abs(fract(cl) - 0.5)));
		} else if (sens.y < 0.2) c *= 1.0 - 0.15 * vt * (1.0 - smoothstep(0.0, 1.1 + 0.2 * ta, lieu.y));
	}
	if (crasse > 0.01) {
		float tb = sin(lieu.x * 2.3 + 1.9 * sin(lieu.y * 1.7)) * sin(lieu.z * 2.9 + 1.4 * sin(lieu.x * 1.1));
		float bas = 1.0 - smoothstep(0.35, 1.7 + 0.35 * tb, lieu.y);
		c = mix(c, vec3(0.17, 0.125, 0.08), clamp(crasse * (0.62 * bas + 0.14 + 0.06 * tb), 0.0, 0.75));
	}
	ALBEDO = chaud(c);
	ROUGHNESS = 1.0;
}
