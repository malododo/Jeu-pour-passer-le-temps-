shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
instance uniform vec4 teinte = vec4(1.0);
instance uniform vec4 fuseau = vec4(0.0, 0.0, 1.0, 1.0);
void vertex() {
	// parcelles en biais : les cotes de la maison suivent la rue voisine
	float t = clamp((fuseau.w * 0.5 - VERTEX.z) / fuseau.w, 0.0, 1.2);
	VERTEX.x += (VERTEX.x < 0.0 ? fuseau.x : fuseau.y) * t * min(1.0, abs(VERTEX.x) / fuseau.z);
	COLOR.rgb = mix(COLOR.rgb, COLOR.rgb * teinte.rgb, COLOR.a);
}
void fragment() {
	ALBEDO = pow(COLOR.rgb, vec3(2.2));
	ROUGHNESS = 1.0;
}
