shader_type canvas_item;
// les bords de l'image filent quand on roule vite ; le centre reste net et ne coute rien
uniform sampler2D ecran_t : hint_screen_texture, filter_linear;
uniform float force = 0.0;
void fragment() {
	vec2 d = SCREEN_UV - vec2(0.5, 0.45);
	float b = smoothstep(0.30, 0.62, length(d)) * force;
	if (b < 0.02) { COLOR = vec4(0.0); }
	else {
		vec3 c = vec3(0.0);
		for (int i = 0; i < 6; i++) c += textureLod(ecran_t, SCREEN_UV - d * b * 0.022 * float(i), 0.0).rgb;
		COLOR = vec4(c / 6.0, min(1.0, b * 2.5));
	}
}
