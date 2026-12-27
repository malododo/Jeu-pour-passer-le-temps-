shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// tout pres de l'oeil, cet arbre laisse sa place a sa version ronde (monde.gd, _arbres_ronds)
uniform vec4 oeil = vec4(0.0);
void vertex() {
	vec2 d = MODEL_MATRIX[3].xz - oeil.xz;
	if (dot(d, d) < oeil.w * oeil.w) VERTEX = vec3(0.0);
}
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 1.0;
}
