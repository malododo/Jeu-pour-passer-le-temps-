shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
uniform sampler2D affiche : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
void vertex() { if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.12; }
void fragment() {
	vec3 c = texture(affiche, UV).rgb;
	float l = dot(c, vec3(0.3, 0.55, 0.15));
	ALBEDO = clamp(mix(vec3(l), c, 1.10) * vec3(1.03, 1.0, 0.95), 0.0, 1.0);
	ROUGHNESS = 1.0;
}
