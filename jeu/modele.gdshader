shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
instance uniform vec4 teinte = vec4(1.0);
varying vec3 lieu;
// boue et poussiere, surtout en bas : 0 sort du depot, 1 n'a jamais ete lave
instance uniform float crasse = 0.0;
instance uniform vec4 fuseau = vec4(0.0, 0.0, 1.0, 1.0);
void vertex() {
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	// parcelles en biais : les cotes de la maison suivent la rue voisine
	float t = clamp((fuseau.w * 0.5 - VERTEX.z) / fuseau.w, 0.0, 1.2);
	VERTEX.x += (VERTEX.x < 0.0 ? fuseau.x : fuseau.y) * t * min(1.0, abs(VERTEX.x) / fuseau.z);
	lieu = VERTEX;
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
	if (crasse > 0.01) {
		float tb = sin(lieu.x * 2.3 + 1.9 * sin(lieu.y * 1.7)) * sin(lieu.z * 2.9 + 1.4 * sin(lieu.x * 1.1));
		float bas = 1.0 - smoothstep(0.35, 1.7 + 0.35 * tb, lieu.y);
		c = mix(c, vec3(0.17, 0.125, 0.08), clamp(crasse * (0.62 * bas + 0.14 + 0.06 * tb), 0.0, 0.75));
	}
	ALBEDO = chaud(c);
	ROUGHNESS = 1.0;
}
