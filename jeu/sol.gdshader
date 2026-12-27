shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
uniform sampler2D couleurs : source_color, filter_linear_mipmap, repeat_disable;
// vu de haut : la France entiere, peinte avec ses routes et ses toits
uniform sampler2D peinture : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float haut = 0.0;
// le pays d'a cote : la meme peinture, refletee a partir du bord ; COLOR y ajoute roche, neige et sable
uniform float dehors = 0.0;
vec2 miroir(vec2 p) {
	vec2 m = vec2(40000.0, 27500.0);
	p = mod(p, 2.0 * m);
	return clamp(mix(p, 2.0 * m - p, step(m, p)), vec2(24.0), m - 24.0);
}
global uniform float papier;
uniform vec3 coin = vec3(0.0, 0.0, 256.0);
// tranchees des voies ferrees : la terre y est ouverte
uniform int coupe_n = 0;
uniform vec4 coupe[40];
// l'emprise d'une gare : le sol et ses rues y laissent la place aux quais et a la cour
uniform int plat_n = 0;
uniform vec4 plat_a[10];     // centre, cos, sin
uniform vec4 plat_b[10];     // le long des quais, puis en travers
varying vec3 mp;
varying float plat;
varying flat float genre;
void vertex() {
	mp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	genre = COLOR.a;
	plat = NORMAL.y;
}
float bruit(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	vec4 h = fract(sin(vec4(dot(i, vec2(12.7, 31.1)), dot(i + vec2(1, 0), vec2(12.7, 31.1)), dot(i + vec2(0, 1), vec2(12.7, 31.1)), dot(i + vec2(1, 1), vec2(12.7, 31.1)))) * 4375.5);
	return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
float couronnes(vec2 p) {
	vec2 i = floor(p), f = p - i;
	float b = 9.0, t = 0.0;
	vec2 n = vec2(0.0);
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 g = vec2(float(x), float(y));
		vec3 h = fract(sin(vec3(dot(i + g, vec2(12.7, 31.1)), dot(i + g, vec2(26.9, 18.3)), dot(i + g, vec2(41.3, 28.9)))) * 4375.5);
		float r = 0.54 + 0.22 * h.z;
		vec2 v = (f - g - 0.5 - (h.xy - 0.5) * 0.7) / r;
		float e = dot(v, v);
		if (e < b) { b = e; n = v; t = h.x; }
	}
	b = sqrt(b);
	float a = fwidth(p.x) + fwidth(p.y);
	float k = (1.0 - 0.40 * smoothstep(0.74, 1.0, b)) * (1.0 - 0.17 * (n.x + n.y) * step(b, 1.0)) * (0.92 + 0.16 * t);
	return mix(k, 0.93, smoothstep(0.35, 1.0, a));
}
void fragment() {
	for (int i = 0; i < coupe_n; i++) {
		vec2 ab = coupe[i].zw - coupe[i].xy; vec2 q = mp.xz - coupe[i].xy;
		// un rond-point : un vrai rond, son rayon est dans w
		if (coupe[i].z < -90000.0) { if (dot(q, q) < coupe[i].w * coupe[i].w) discard; continue; }
		float l2 = dot(ab, ab);
		float ll = sqrt(l2);
		float t = dot(q, ab) / ll;
		if (t > -0.25 && t < ll + 0.25 && abs(q.x * ab.y - q.y * ab.x) < 4.35 * ll) discard;
	}
	for (int i = 0; i < plat_n; i++) {
		vec2 q = mp.xz - plat_a[i].xy;
		vec2 l = vec2(q.x * plat_a[i].z + q.y * plat_a[i].w, -q.x * plat_a[i].w + q.y * plat_a[i].z);
		vec2 e = max(plat_b[i].xz + 5.0 - l, l - plat_b[i].yw + 5.0);
		if (length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) < 4.9) discard;
	}
	// la mer du dedans s'arrete au bord de la carte : celle du dehors prend la suite, sans bande plus claire
	if (dehors < 0.5 && genre > 0.3 && genre < 0.9 && (mp.x < 0.0 || mp.z < 0.0 || mp.x > 40000.0 || mp.z > 27500.0)) discard;
	vec3 c;
	ROUGHNESS = 1.0;
	if (genre > 0.9) {
		c = pow(COLOR.rgb, vec3(2.2));
		// goudron et trottoirs : un grain large et doux, plus de grand aplat
		float dr = length(VERTEX);
		if (dr < 260.0) c *= 1.0 + 0.10 * (bruit(mp.xz * 0.45) - 0.5) * (1.0 - smoothstep(90.0, 260.0, dr));
		c = mix(c, vec3(0.86, 0.80, 0.63), papier);
	} else if (genre > 0.3) {
		// eau : bords clairs, large profond, reflets doux
		float p = COLOR.r;
		float o = sin(mp.x * 0.09 + TIME * 0.7 + 2.0 * sin(mp.z * 0.043 + TIME * 0.3)) * sin(mp.z * 0.11 - TIME * 0.55);
		c = mix(vec3(0.055, 0.40, 0.38), vec3(0.012, 0.13, 0.215), smoothstep(0.02, 0.75, p));
		c = mix(vec3(0.55, 0.80, 0.74), c, smoothstep(0.0, 0.035, p + 0.008 * o));
		float d = length(VERTEX);
		c += 0.035 * smoothstep(0.55, 0.75, o) * (1.0 - smoothstep(300.0, 1400.0, d));
	} else {
		if (dehors > 0.5) c = mix(textureGrad(peinture, miroir(mp.xz) / vec2(40960.0, 32768.0), dFdx(mp.xz) / vec2(40960.0, 32768.0), dFdy(mp.xz) / vec2(40960.0, 32768.0)).rgb, COLOR.rgb, clamp(COLOR.a / 0.28, 0.0, 1.0));
		else if (haut > 0.5) c = texture(peinture, mp.xz / vec2(40960.0, 32768.0)).rgb;
		else c = texture(couleurs, ((mp.xz - coin.xy) / coin.z * 127.0 + 0.5) / 128.0).rgb;
		float d = length(VERTEX);
		float n = bruit(mp.xz * 0.35) - 0.5;
		float l0 = dot(c, vec3(0.3, 0.55, 0.15));
		if (haut > 0.5) {
			// vue de haut, une foret est faite de couronnes rondes, pas d'un aplat
			float fo = smoothstep(1.7, 2.1, c.g / (c.r + 0.001)) * (1.0 - smoothstep(0.125, 0.165, l0)) * (1.0 - smoothstep(3200.0, 6500.0, d));
			if (fo > 0.01) c *= mix(1.0, couronnes(mp.xz / 19.0), fo);
		}
		// ville : des dalles de pierre aux coins ronds, posees en quinconce, visibles de pres
		// jamais sur la neige ni sur une pente de rocher
		float gris = (1.0 - smoothstep(0.62, 0.72, l0)) * smoothstep(0.965, 0.985, plat) * smoothstep(0.24, 0.34, l0) * (1.0 - smoothstep(0.30, 0.42, (c.r - c.b) / (c.r + 0.001)));
		if (haut < 0.5 && gris > 0.01 && d < 90.0) {
			vec2 q = mp.xz / vec2(1.5, 1.0);
			q.x += 0.5 * mod(floor(q.y), 2.0);
			vec2 k = floor(q);
			vec2 e = abs(q - k - 0.5) * vec2(1.5, 1.0) - vec2(0.75, 0.5) + 0.14;
			float j = length(max(e, 0.0)) - 0.14 + 0.035;
			float fl = fwidth(mp.x) + fwidth(mp.z) + 0.001;
			float jo = smoothstep(-0.5 * fl, 0.5 * fl + 0.01, j) * (1.0 - smoothstep(0.12, 0.5, fl));
			float te = fract(sin(dot(k, vec2(12.7, 31.1))) * 4375.5) - 0.5;
			c *= 1.0 + gris * (1.0 - smoothstep(35.0, 90.0, d)) * (0.10 * te - 0.17 * jo);
		}
		c = clamp(mix(vec3(l0), c, 1.18) * 1.16, 0.0, 1.0);
		// un champ de colza reste doux, jamais fluo
		float vif = min(c.r, c.g) - c.b;
		c = mix(c, vec3(0.86, 0.72, 0.30) * dot(c, vec3(0.42, 0.52, 0.06)) / 0.754, smoothstep(0.42, 0.75, vif) * 0.60);
		c *= 1.0 + 0.09 * smoothstep(-0.12, 0.12, n) * (1.0 - smoothstep(60.0, 320.0, d)) - 0.03;
	}
	if (papier > 0.0) {
		// de tres loin : la carte de papier du jeu
		vec3 fond = genre > 0.3 && genre < 0.9 ? vec3(0.52, 0.745, 0.80) : vec3(0.868, 0.815, 0.645);
		if (genre > 0.3 && genre < 0.9) fond = mix(vec3(0.20, 0.44, 0.50), fond, smoothstep(0.0, 0.05, COLOR.r));
		ALBEDO = mix(c, vec3(0.0), papier);
		EMISSION = fond * papier;
	} else ALBEDO = c;
}
