shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
uniform sampler2D couleurs : source_color, filter_linear_mipmap, repeat_disable;
// vu de haut : la France entiere, peinte avec ses routes et ses toits
uniform sampler2D peinture : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float haut = 0.0;
// le pays d'a cote : la meme peinture, refletee a partir du bord ; COLOR y ajoute roche, neige et sable
uniform float dehors = 0.0;
vec2 miroir(vec2 p) {
	vec2 m = vec2(64000.0, 44000.0);
	p = mod(p, 2.0 * m);
	return clamp(mix(p, 2.0 * m - p, step(m, p)), vec2(24.0), m - 24.0);
}
global uniform float papier;
global uniform float nuit;
global uniform float annee;
// l'annee ou chaque rue recoit ses maisons : avant, ce n'est qu'un chemin de terre dans l'herbe (arrivees.py)
global uniform sampler2D arrivee : filter_nearest, repeat_disable;
uniform vec3 coin = vec3(0.0, 0.0, 256.0);
uniform float dalles = 1.0;
// tranchees des voies ferrees : la terre y est ouverte
// une carte des distances au bord : moins de 128, c'est ouvert
uniform bool coupe_o = false;
uniform sampler2D coupe_t : filter_linear, repeat_disable;
// l'emprise d'une gare : le sol et ses rues y laissent la place aux quais et a la cour
uniform int plat_n = 0;
uniform vec4 plat_a[10];     // centre, cos, sin
uniform vec4 plat_b[10];     // le long des quais, puis en travers
varying vec3 mp;
varying float plat;
varying flat float genre;
varying float rue_v;      // 1 en ville, 0 sur une route de campagne
void vertex() {
	mp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	genre = COLOR.a;
	rue_v = clamp((COLOR.a * 255.0 - 253.0) * 0.5, 0.0, 1.0);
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
// --- l'eau dessinee : lagon, large, ecailles de lumiere, ecume qui va et vient. p : profondeur (0 au bord) ; d : distance de l'oeil
float hz_(vec2 i) { return fract(sin(dot(i, vec2(12.7, 31.1))) * 4375.5); }
float br(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hz_(i), hz_(i + vec2(1, 0)), f.x), mix(hz_(i + vec2(0, 1)), hz_(i + vec2(1, 1)), f.x), f.y); }
// des ecailles rondes qui derivent : la trame de la mer dessinee
vec2 ecailles(vec2 p, float t) {
	vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0;
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 g = vec2(float(x), float(y)); float h = hz_(i + g), k = hz_(i + g + 57.3);
		vec2 o = g + 0.5 + 0.38 * vec2(sin(t * (0.6 + 0.5 * h) + h * 6.3), cos(t * (0.5 + 0.5 * k) + k * 6.3)) - f;
		float e = dot(o, o); if (e < a) { b = a; a = e; } else if (e < b) b = e;
	}
	return vec2(sqrt(a), sqrt(b));
}
vec3 eau(float p, vec2 m, float d, vec3 v, float t, float nu) {
	float pres = 1.0 - smoothstep(260.0, 1300.0, d);
	// trois teintes franches, fondues : lagon, eau, large
	float bo = p + 0.012 * (br(m * 0.035 + t * 0.03) - 0.5);
	vec3 c = mix(vec3(0.20, 0.60, 0.56), vec3(0.035, 0.36, 0.40), smoothstep(0.015, 0.20, bo));
	c = mix(c, vec3(0.012, 0.17, 0.27), smoothstep(0.18, 0.80, bo));
	// de grandes plaques plus claires, comme peintes
	c *= 0.95 + 0.10 * smoothstep(0.42, 0.62, br(m * 0.011 + vec2(t * 0.012, -t * 0.008)));
	// la houle : des cretes claires et rondes, qui avancent
	vec2 w = m * 0.055 + 0.8 * vec2(br(m * 0.02 + t * 0.05), br(m * 0.02 + 9.0 - t * 0.04)) + 0.42 * vec2(br(m * 0.10 + t * 0.06), br(m * 0.10 + 31.0 - t * 0.05));
	vec2 e = pres > 0.01 ? ecailles(w, t) : vec2(0.0, 1.0);
	float tr = smoothstep(0.03, 0.17, e.y - e.x);
	c = mix(c * 1.0, c * 1.22 + vec3(0.010, 0.035, 0.035), (1.0 - tr) * pres * (0.45 + 0.55 * smoothstep(0.35, 0.65, br(m * 0.03 - t * 0.06))));
	// l'ecume : deux lisieres rondes qui vont et viennent sur la plage
	float va = 0.5 + 0.5 * sin(t * 0.55 + 5.0 * br(m * 0.012));
	float fe = br(m * 0.22 + t * 0.10) * 0.6 + br(m * 0.09 - t * 0.05) * 0.4;
	float l1 = 0.012 + 0.014 * va, l2 = 0.040 + 0.018 * (1.0 - va);
	float ec = 1.0 - smoothstep(l1, l1 + 0.006, p + (fe - 0.5) * 0.016);
	float li = smoothstep(0.55, 0.62, fe) * (1.0 - smoothstep(0.002, 0.007, abs(p + (fe - 0.5) * 0.02 - l2)));
	c = mix(c, vec3(0.86, 0.95, 0.92), clamp(ec * 0.85 + li * 0.75 * (0.4 + 0.6 * pres), 0.0, 1.0));
	// le ciel se pose a l'horizon, et le soleil fait des eclats en etoile
	float ra = pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0);
	c = mix(c, vec3(0.42, 0.66, 0.78), ra * 0.42);
	float s = hz_(floor(w * 1.7)); vec2 q = fract(w * 1.7) - 0.5;
	float cl = pow(max(0.0, sin(t * (0.8 + s) + s * 40.0)), 12.0) * step(0.80, s);
	c += vec3(0.85, 0.85, 0.70) * cl * (1.0 - smoothstep(0.03, 0.13, length(q))) * (1.0 - smoothstep(120.0, 520.0, d)) * (1.0 - nu);
	return c;
}
void fragment() {
	if (coupe_o && textureLod(coupe_t, (mp.xz - coin.xy) / coin.z, 0.0).r * 255.0 < 128.0) discard;
	for (int i = 0; i < plat_n; i++) {
		vec2 q = mp.xz - plat_a[i].xy;
		vec2 l = vec2(q.x * plat_a[i].z + q.y * plat_a[i].w, -q.x * plat_a[i].w + q.y * plat_a[i].z);
		vec2 e = max(plat_b[i].xz + 5.0 - l, l - plat_b[i].yw + 5.0);
		if (length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) < 4.9) discard;
	}
	// la mer du dedans s'arrete au bord de la carte : celle du dehors prend la suite, sans bande plus claire
	if (dehors < 0.5 && genre > 0.3 && genre < 0.9 && (mp.x < 0.0 || mp.z < 0.0 || mp.x > 64000.0 || mp.z > 44000.0)) discard;
	vec3 c;
	ROUGHNESS = 1.0;
	if (genre > 0.9) {
		c = pow(COLOR.rgb, vec3(2.2));
		// les lignes blanches n'arrivent que dans les annees 1930 a la campagne, puis partout
		bool trait = abs(genre * 255.0 - 254.0) < 0.4;
		float neuf = smoothstep(1921.0, 1933.0, annee);
		float arr = 1900.0 + textureLod(arrivee, mp.xz / vec2(65536.0, 49152.0), 0.0).r * 255.0;
		bool chemin = annee < arr - 0.5 && haut < 0.5 && dehors < 0.5;
		if (trait && (annee < 1934.0 || chemin)) discard;
		// goudron et trottoirs : un grain large et doux, plus de grand aplat
		float dr = length(VERTEX);
		if (dr < 260.0) c *= 1.0 + 0.10 * (bruit(mp.xz * 0.45) - 0.5) * (1.0 - smoothstep(90.0, 260.0, dr));
		float lu = dot(c, vec3(0.3, 0.55, 0.15));
		bool goudron = lu < 0.16;
		if (chemin) {
			vec3 pre = texture(couleurs, ((mp.xz - coin.xy) / coin.z * 127.0 + 0.5) / 128.0).rgb;
			pre = clamp(mix(vec3(dot(pre, vec3(0.3, 0.55, 0.15))), pre, 1.18) * 1.12, 0.0, 1.0);
			float te = bruit(mp.xz * 0.9) * 0.6 + bruit(mp.xz * 2.7) * 0.4;
			vec3 terre = vec3(0.46, 0.385, 0.275) * (0.86 + 0.28 * te);
			c = goudron ? mix(terre, pre, 0.30 + 0.45 * smoothstep(0.45, 0.62, bruit(mp.xz * 0.55))) : pre;
			goudron = false;
		}
		if (goudron && neuf < 0.999) {
			// avant le goudron : des paves en ville, de la terre claire battue a la campagne, avec ses ornieres plus pales
			float te = bruit(mp.xz * 0.9) * 0.6 + bruit(mp.xz * 2.7) * 0.4;
			vec3 terre = vec3(0.46, 0.385, 0.275) * (0.86 + 0.28 * te);
			if (dr < 60.0) terre *= 1.0 - 0.16 * smoothstep(0.70, 0.80, bruit(mp.xz * 3.6)) * (1.0 - smoothstep(25.0, 60.0, dr));
			vec3 paves = mix(vec3(0.215, 0.195, 0.170), vec3(0.175, 0.170, 0.170), bruit(mp.xz * 0.35)) * (dr < 70.0 ? mix(couronnes(mp.xz * 4.2), 0.93, smoothstep(40.0, 70.0, dr)) : 0.93);
			c = mix(mix(terre, paves, smoothstep(0.35, 0.65, rue_v)), c, neuf);
		}
		if (dr < 110.0 && plat > 0.9 && !chemin) {
			float vi = 1.0 - smoothstep(55.0, 110.0, dr);
			float fl = fwidth(mp.x) + fwidth(mp.z) + 0.001;
			if (goudron && neuf < 0.5) {
				// ni reprise ni plaque sur les paves
			} else if (goudron) {
				// le goudron vecu : une reprise plus sombre aux coins ronds, une plaque d'egout de temps en temps, un grain fin
				vec2 g = floor(mp.xz / 9.0), q = mp.xz - (g + 0.5) * 9.0;
				float h = hz_(g), k = hz_(g + 31.7), an = h * 6.283;
				vec2 o = 4.0 * (vec2(hz_(g + 7.1), hz_(g + 13.3)) - 0.5); q -= o;
				if (h > 0.58) {
					vec2 r = mat2(vec2(cos(an), -sin(an)), vec2(sin(an), cos(an))) * q;
					vec2 e = abs(r) - vec2(1.0 + 1.6 * k, 0.7 + 0.6 * h) + 0.25;
					float dd = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 0.25;
					float re = 1.0 - smoothstep(-fl, fl, dd);
					c *= 1.0 - vi * (0.20 * re + 0.22 * (1.0 - smoothstep(0.03, 0.06 + fl, abs(dd))));
				} else if (h < 0.20) {
					float ra = length(q);
					float pl = 1.0 - smoothstep(0.40 - fl, 0.40 + fl, ra);
					vec2 m = abs(fract(q * 7.0) - 0.5);
					vec3 fo = vec3(0.105, 0.100, 0.100) * (0.80 + 0.35 * step(0.30, max(m.x, m.y)) * (1.0 - smoothstep(0.05, 0.20, fl)));
					c = mix(c, fo, pl * vi);
					c *= 1.0 - 0.35 * vi * (1.0 - smoothstep(0.02, 0.045 + fl, abs(ra - 0.42)));
				}
				c *= 1.0 + 0.07 * vi * (hz_(floor(mp.xz * 9.0)) - 0.5) * (1.0 - smoothstep(0.06, 0.25, fl));
			} else {
				// le trottoir : des dalles larges, en quinconce, chacune un peu differente
				vec2 q = mp.xz / vec2(1.25, 0.85); q.x += 0.5 * mod(floor(q.y), 2.0);
				vec2 k = floor(q), e = abs(q - k - 0.5) * vec2(1.25, 0.85) - vec2(0.625, 0.425) + 0.10;
				float jo = smoothstep(-0.5 * fl, 0.5 * fl + 0.01, length(max(e, 0.0)) - 0.10 + 0.022) * (1.0 - smoothstep(0.10, 0.40, fl));
				c *= 1.0 + vi * (0.09 * (hz_(k) - 0.5) - 0.15 * jo);
			}
		}
		c = mix(c, vec3(0.86, 0.80, 0.63), papier);
	} else if (genre > 0.3) {
		c = eau(COLOR.r, mp.xz, length(VERTEX), (INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz, TIME, nuit);
	} else {
		if (dehors > 0.5) c = mix(textureGrad(peinture, miroir(mp.xz) / vec2(65536.0, 49152.0), dFdx(mp.xz) / vec2(65536.0, 49152.0), dFdy(mp.xz) / vec2(65536.0, 49152.0)).rgb, COLOR.rgb, clamp(COLOR.a / 0.28, 0.0, 1.0));
		else if (haut > 0.5) c = texture(peinture, mp.xz / vec2(65536.0, 49152.0)).rgb;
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
		if (haut < 0.5 && dalles > 0.5 && gris > 0.01 && d < 90.0) {
			vec2 q = mp.xz / vec2(0.95, 0.62);
			q.x += 0.5 * mod(floor(q.y), 2.0);
			vec2 k = floor(q);
			vec2 e = abs(q - k - 0.5) * vec2(0.95, 0.62) - vec2(0.475, 0.31) + 0.09;
			float j = length(max(e, 0.0)) - 0.09 + 0.024;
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
