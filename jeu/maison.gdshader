shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// les maisons vues de pres. Leur couleur et leur forme voyagent avec elles, sans rien prendre dans la reserve commune des objets
// les quartiers bien desservis repeignent leurs facades et leurs volets : une carte du pays, un point tous les 64 m (monde.gd, soigner)
uniform sampler2D soin : filter_linear, repeat_disable, hint_default_black;
varying float frais;
varying vec3 lieu;
varying vec3 sens;
void vertex() {
	// x et y : biais des cotes ; z : demi-largeur et profondeur en centimetres ; w : couleur du mur
	float zw = INSTANCE_CUSTOM.z;
	float lo = floor(zw / 4096.0);
	vec4 fuseau = vec4(INSTANCE_CUSTOM.xy, max(0.5, lo * 0.01), max(1.0, (zw - lo * 4096.0) * 0.01));
	float co = INSTANCE_CUSTOM.w;
	vec3 teinte = vec3(floor(co / 65536.0), mod(floor(co / 256.0), 256.0), mod(co, 256.0)) / 255.0;
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	// parcelles en biais : les cotes de la maison suivent la rue voisine
	float t = clamp((fuseau.w * 0.5 - VERTEX.z) / fuseau.w, 0.0, 1.2);
	VERTEX.x += (VERTEX.x < 0.0 ? fuseau.x : fuseau.y) * t * min(1.0, abs(VERTEX.x) / fuseau.z);
	lieu = VERTEX;
	sens = NORMAL;
	COLOR.rgb = mix(COLOR.rgb, COLOR.rgb * teinte, COLOR.a);
	frais = textureLod(soin, MODEL_MATRIX[3].xz / vec2(49152.0, 40960.0), 0.0).r;
}
vec3 chaud(vec3 c) {
	float l = dot(c, vec3(0.3, 0.55, 0.15));
	return clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
}
void fragment() {
	float vm = 1.0 - smoothstep(60.0, 160.0, length(VERTEX));
	float ta = sin(lieu.x * 0.9 + 1.7 * sin(lieu.y * 0.7 + lieu.z * 0.31)) * sin(lieu.z * 1.1 + 1.3 * sin(lieu.y * 0.9 - lieu.x * 0.27));
	vec3 c = pow(COLOR.rgb, vec3(2.2)) * (1.0 + 0.05 * ta * vm);
	{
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
	// repeint : les couleurs reprennent de l'eclat, surtout les volets et les portes, et le bas des murs est propre
	if (frais > 0.01) {
		float l = dot(c, vec3(0.3, 0.55, 0.15));
		float sat = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) / (max(c.r, max(c.g, c.b)) + 0.02);
		c = mix(c, clamp(mix(vec3(l), c, 1.10 + 0.08 * smoothstep(0.25, 0.7, sat)) * 1.05, 0.0, 1.0), frais);
	}
	ALBEDO = chaud(c);
	ROUGHNESS = 1.0;
}
