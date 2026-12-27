shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
uniform sampler2D couleurs : source_color, filter_linear_mipmap, repeat_disable;
// vu de haut : la France entiere, peinte avec ses routes et ses toits
uniform sampler2D peinture : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float haut = 0.0;
global uniform float papier;
uniform vec3 coin = vec3(0.0, 0.0, 256.0);
varying vec3 mp;
varying flat float genre;
void vertex() {
	mp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	genre = COLOR.a;
}
float bruit(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	vec4 h = fract(sin(vec4(dot(i, vec2(12.7, 31.1)), dot(i + vec2(1, 0), vec2(12.7, 31.1)), dot(i + vec2(0, 1), vec2(12.7, 31.1)), dot(i + vec2(1, 1), vec2(12.7, 31.1)))) * 4375.5);
	return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
void fragment() {
	vec3 c;
	ROUGHNESS = 1.0;
	if (genre > 0.9) {
		c = pow(COLOR.rgb, vec3(2.2));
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
		if (haut > 0.5) c = texture(peinture, mp.xz / vec2(32768.0, 24576.0)).rgb;
		else c = texture(couleurs, ((mp.xz - coin.xy) / coin.z * 127.0 + 0.5) / 128.0).rgb;
		float d = length(VERTEX);
		float n = bruit(mp.xz * 0.35) - 0.5;
		float l0 = dot(c, vec3(0.3, 0.55, 0.15));
		c = clamp(mix(vec3(l0), c, 1.18) * 1.16, 0.0, 1.0);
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
