shader_type sky;
uniform float papier = 0.0;
uniform float nuit = 0.0;
uniform float rose = 0.0;
uniform float gris = 0.0;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void sky() {
	float h = clamp(EYEDIR.y, 0.0, 1.0);
	vec3 c = mix(vec3(0.62, 0.80, 0.92), vec3(0.16, 0.42, 0.78), pow(h, 0.6));
	c = mix(c, mix(vec3(0.98, 0.66, 0.44), vec3(0.42, 0.44, 0.72), pow(h, 0.5)), rose * 0.85);
	c = mix(c, mix(vec3(0.70, 0.74, 0.78), vec3(0.48, 0.54, 0.62), h), gris * 0.8);
	c = mix(c, mix(vec3(0.10, 0.15, 0.31), vec3(0.015, 0.03, 0.10), pow(h, 0.5)), nuit);
	// etoiles rondes
	vec2 q = EYEDIR.xz / (abs(EYEDIR.y) + 0.35) * 26.0;
	vec2 i = floor(q);
	float r = h2(i);
	vec2 o = vec2(h2(i + 3.1), h2(i + 7.7)) * 0.6 + 0.2;
	c += vec3(1.0, 0.97, 0.88) * step(0.86, r) * smoothstep(0.07 * r, 0.02, distance(fract(q), o)) * nuit * (1.0 - gris) * step(0.0, EYEDIR.y);
	COLOR = mix(c, vec3(0.52, 0.745, 0.80), papier);
}
