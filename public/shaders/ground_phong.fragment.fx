#version 300 es
precision mediump float;

// Input
in vec3 model_position;
in vec3 model_normal;
in vec2 model_uv;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform float mat_shininess;
uniform sampler2D mat_texture;
// camera
uniform vec3 camera_position;
// lights
uniform vec3 ambient; // Ia
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

uniform int active_light;

// Output
out vec4 FragColor;

void main() {
    vec3 N = normalize(model_normal);
    vec3 L = normalize(light_positions[active_light] - model_position);
    vec3 diffuse_illum = light_colors[active_light] * max(dot(N, L), 0.0);
    vec3 R = 2.0 * dot(N, L) * N - L;
    vec3 V = normalize(camera_position - model_position);
    vec3 specular_illum = light_colors[active_light] * mat_specular * pow(max(dot(R, V), 0.0), mat_shininess);

    // Color
    FragColor = vec4(mat_color * texture(mat_texture, model_uv).rgb * (ambient + diffuse_illum) + specular_illum, 1.0);
}
