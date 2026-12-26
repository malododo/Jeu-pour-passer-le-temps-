shader_type canvas_item;
// image aux coins arrondis, remplie comme une vignette
uniform vec2 taille = vec2(100.0, 60.0);
uniform vec4 rayons = vec4(8.0);
uniform float ratio = 1.5;
uniform float gris = 0.0;
void fragment() {
	float r = taille.x / taille.y;
	vec2 u = UV - 0.5;
	if (r > ratio) u.y *= ratio / r; else u.x *= r / ratio;
	vec4 c = texture(TEXTURE, u + 0.5);
	float l = dot(c.rgb, vec3(0.3, 0.55, 0.15)) * 0.55;
	c.rgb = mix(c.rgb, vec3(l), gris);
	vec2 p = (UV - 0.5) * taille;
	float ra = p.x < 0.0 ? (p.y < 0.0 ? rayons.x : rayons.w) : (p.y < 0.0 ? rayons.y : rayons.z);
	vec2 q = abs(p) - taille * 0.5 + ra;
	float d = min(max(q.x, q.y), 0.0) + length(max(q, vec2(0.0))) - ra;
	c.a *= clamp(0.5 - d / max(fwidth(d), 0.001), 0.0, 1.0);
	COLOR = c;
}
