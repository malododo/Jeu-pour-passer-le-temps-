shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 1.0;
}
