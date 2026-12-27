shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// la meme matiere que modele.gdshader, sans reglage par objet : le telephone n'a que 4 096 places pour ces reglages
varying vec3 lieu;
void vertex() {
	// l'ombre est calculee un peu a l'interieur des murs : plus de dents de scie
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.22;
	lieu = VERTEX;
	vec3 te = INSTANCE_CUSTOM.a > 0.5 ? INSTANCE_CUSTOM.rgb : vec3(1.0);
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
	ALBEDO = chaud(c);
	ROUGHNESS = 1.0;
}
