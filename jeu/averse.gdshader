shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// la pluie et la neige vues d'une cabine : en vrai volume, jamais a l'interieur du vehicule
uniform vec3 oeil;
uniform mat4 vers;            // du monde vers le vehicule
uniform vec4 creux;           // demi-largeur, arriere, avant, haut
uniform float neige = 0.0;
uniform vec4 teinte = vec4(0.80, 0.88, 0.96, 0.5);
const vec3 BO = vec3(17.0, 10.0, 17.0);
float h(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
varying float vu;
void vertex() {
	float i = float(INSTANCE_ID);
	float k = 0.7 + 0.6 * h(i + 3.1);
	vec3 p = vec3(h(i), h(i + 71.7), h(i + 143.3)) * BO;
	p.y -= TIME * mix(11.0, 1.3, neige) * k;
	p.x += mix(TIME * 0.9, sin(TIME * k + i) * 0.5, neige);
	p = oeil + mod(p - mod(oeil, BO), BO) - BO * 0.5;
	vec3 r = (vers * vec4(p, 1.0)).xyz;
	bool dans = abs(r.x) < creux.x && r.z > creux.y && r.z < creux.z && r.y < creux.w;
	vec3 d = p - oeil;
	vec3 c = normalize(cross(vec3(0.0, 1.0, 0.0), d) + vec3(1e-4, 0.0, 0.0));
	vec3 a = neige > 0.5 ? normalize(cross(d, c)) : vec3(-0.08, 1.0, 0.0);
	vec2 t = neige > 0.5 ? vec2(0.05, 0.05) * k : vec2(0.009, 0.34 * k);
	VERTEX = dans ? vec3(0.0, -1e5, 0.0) : p + c * VERTEX.x * t.x + a * VERTEX.y * t.y;
	vu = smoothstep(0.6, 1.8, length(d)) * (1.0 - smoothstep(6.5, 8.5, length(d)));
}
void fragment() {
	vec2 q = UV * 2.0 - 1.0;
	float b = neige > 0.5 ? 1.0 - smoothstep(0.7, 1.0, length(q)) : 1.0 - smoothstep(0.75, 1.0, abs(q.y));
	ALBEDO = teinte.rgb;
	ALPHA = teinte.a * vu * b;
}
