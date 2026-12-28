shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
uniform vec4 couleur : source_color = vec4(1.0);
uniform float large = 1.0;
void vertex() {
	// le trait garde la meme epaisseur a l'ecran, sans jamais etre plus fin que la voie
	vec4 v = MODEL_MATRIX * vec4(VERTEX, 1.0);
	float d = distance(CAMERA_POSITION_WORLD, v.xyz);
	VERTEX += NORMAL * clamp(d * 0.0032 * large, 0.5, 60.0) * UV.x;
	VERTEX.y += clamp(d * 0.003, 0.12, 9.0);
}
void fragment() {
	ALBEDO = couleur.rgb;
}
