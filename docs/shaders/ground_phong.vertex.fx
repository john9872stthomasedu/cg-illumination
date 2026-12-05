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
uniform vec2 texture_scale;

// Output
out vec3 model_position;
out vec3 model_normal;
out vec2 model_uv;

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

    // Pass vertex position onto the fragment shader
    model_position = vertex;
    // Pass vertex normal onto the fragment shader
    model_normal = normal;
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * vec4(vertex, 1.0);
}
