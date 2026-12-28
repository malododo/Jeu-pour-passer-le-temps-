shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// tout pres de l'oeil, cet arbre laisse sa place a sa version ronde (monde.gd, _arbres_ronds)
uniform vec4 oeil = vec4(0.0);
void vertex() {
	vec2 d = MODEL_MATRIX[3].xz - oeil.xz;
	if (dot(d, d) < oeil.w * oeil.w) VERTEX = vec3(0.0);
}
void fragment() {
	// les memes couleurs que de pres (decor.gdshader)
	vec3 c = pow(COLOR.rgb, vec3(2.2)); float l = dot(c, vec3(0.3, 0.55, 0.15));
	ALBEDO = clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
	ROUGHNESS = 1.0;
}
