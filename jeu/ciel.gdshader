shader_type sky;
void sky() {
	float h = clamp(EYEDIR.y, 0.0, 1.0);
	COLOR = mix(vec3(0.62, 0.80, 0.92), vec3(0.16, 0.42, 0.78), pow(h, 0.6));
}
