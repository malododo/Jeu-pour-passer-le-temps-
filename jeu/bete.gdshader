shader_type spatial;
render_mode specular_disabled, diffuse_lambert_wrap, cull_back;
// les betes des champs : UV.x dit la piece (0 corps, 1 tete, 2 a 5 pattes, 6 queue), UV.y et UV2.x l'axe ou elle tourne
// INSTANCE_CUSTOM : tete baissee (0 a 1), pas (radians), amplitude du pas, hasard
void vertex() {
	if (IN_SHADOW_PASS) VERTEX -= NORMAL * 0.04;
	float p = floor(UV.x + 0.5);
	float an = 0.0;
	if (p == 1.0) an = INSTANCE_CUSTOM.x * 1.25 + sin(TIME * 1.7 + INSTANCE_CUSTOM.w * 40.0) * 0.05;
	else if (p == 6.0) an = sin(TIME * 2.3 + INSTANCE_CUSTOM.w * 30.0) * 0.18;
	else if (p >= 2.0) an = sin(INSTANCE_CUSTOM.y + (p == 2.0 || p == 5.0 ? 0.0 : 3.14159)) * INSTANCE_CUSTOM.z;
	if (an != 0.0) {
		vec2 a = vec2(UV2.x, UV.y), d = VERTEX.xy - a;
		float c = cos(an), s = sin(an);
		VERTEX.xy = a + vec2(d.x * c + d.y * s, d.y * c - d.x * s);
		NORMAL.xy = vec2(NORMAL.x * c + NORMAL.y * s, NORMAL.y * c - NORMAL.x * s);
	}
	COLOR.rgb = mix(COLOR.rgb, COLOR.rgb, 0.0);
}
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 1.0;
}
