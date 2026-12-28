shader_type spatial;
// l'herbe et le ble autour de l'oeil : sans ecrire la profondeur, pour que l'encre ne cerne pas chaque brin
render_mode specular_disabled, diffuse_lambert_wrap, cull_disabled, depth_draw_never, shadows_disabled;
uniform float loin = 66.0;
uniform float vent = 1.0;
varying vec3 co;
void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz;
	float d = distance(o.xz, CAMERA_POSITION_WORLD.xz);
	// les touffes poussent et rentrent en douceur : jamais d'apparition brusque
	VERTEX *= 1.0 - smoothstep(loin * 0.62, loin, d + 6.0 * fract(o.x * 1.7 + o.z * 2.3));
	float h = max(0.0, VERTEX.y);
	float t = TIME * 1.5 + o.x * 0.11 + o.z * 0.07;
	vec3 v = (inverse(MODEL_MATRIX) * vec4(vec3(sin(t) + 0.45 * sin(t * 2.3 + 1.0), 0.0, 0.6 * cos(t * 0.8)) * 0.16 * vent * h * h, 0.0)).xyz;
	VERTEX += v;
	co = COLOR.rgb;
}
void fragment() {
	ALBEDO = co;
	ROUGHNESS = 1.0;
	ALPHA = 1.0;
	// un brin d'herbe s'eclaire comme le sol qui le porte
	NORMAL = normalize((VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
}
