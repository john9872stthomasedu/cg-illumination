#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// height displacement
uniform vec2 ground_size;
uniform float height_scalar;
uniform sampler2D heightmap;
// material
uniform float mat_shininess;
uniform vec2 texture_scale;
// camera
uniform vec3 camera_position;
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

uniform int active_light;

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

void main() {
    // Get initial position of vertex (prior to height displacement)
    vec4 world_pos = world * vec4(position, 1.0);

    float d = 2.0 * height_scalar * (texture(heightmap, uv).r - 0.5);
    vec3 vertex = vec3(world_pos.x, world_pos.y + d, world_pos.z);

    vec2 step = 1.0 / texture_scale;
    vec3 neighbor1_pos = vec3(world_pos.x, world_pos.y + 2.0 * height_scalar * (texture(heightmap, clamp(uv + vec2(0, step.y), 0.0, 1.0)).r - 0.5), world_pos.z + step.y * ground_size.y);
    vec3 neighbor2_pos = vec3(world_pos.x + step.x * ground_size.x, world_pos.y + 2.0 * height_scalar * (texture(heightmap, clamp(uv + vec2(step.x, 0), 0.0, 1.0)).r - 0.5), world_pos.z);
    vec3 tangent = neighbor1_pos - vertex;
    vec3 bitangent = neighbor2_pos - vertex;
    vec3 normal = normalize(cross(tangent, bitangent));
    
    // Pass diffuse and specular illumination onto the fragment shader
    
    vec3 N = normal;
    vec3 L = normalize(light_positions[active_light] - vertex);
    diffuse_illum = light_colors[active_light] * max(dot(N, L), 0.0);
    vec3 R = normalize(2.0 * dot(N, L) * N - L);
    vec3 V = normalize(camera_position - vertex);
    specular_illum = light_colors[active_light] * pow(max(dot(R, V), 0.0), mat_shininess);
    
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * vec4(vertex, 1.0);
}
