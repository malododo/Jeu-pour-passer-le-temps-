shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;
// deux tons nets, clair dessus et gris doux dessous, comme un dessin
varying float haut;
void vertex() { haut = NORMAL.y; }
void fragment() {
	vec3 c = COLOR.rgb;
	ALBEDO = pow(mix(c * 0.80, c, smoothstep(-0.28, -0.12, haut)), vec3(2.2));
}
