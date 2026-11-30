// Fixture-specific hemispheric response in the Compatibility sRGB framebuffer.
shader_type spatial;
render_mode unshaded, cull_back;

uniform vec3 base_rgb;
uniform vec3 light_direction;
uniform float intensity;
varying vec3 world_normal;

void vertex() {
	world_normal = MODEL_NORMAL_MATRIX * NORMAL;
}

void fragment() {
	float hemisphere = 0.5 + 0.5 * dot(normalize(world_normal), light_direction);
	ALBEDO = base_rgb * hemisphere * intensity;
}
