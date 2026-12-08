import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { VertexData } from '@babylonjs/core';
import { Mesh } from '@babylonjs/core/Meshes/mesh';

import { KeyboardEventTypes } from "@babylonjs/core/Events/keyboardEvents";

const BASE_URL = import.meta.env.BASE_URL || '/';

class Renderer {
    constructor(canvas, engine, material_callback, ground_mesh_callback) {
        this.canvas = canvas;
        this.engine = engine;
        this.scenes = [
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            }
        ];
        this.active_scene = 0;
        this.active_light = 0;
        this.shading_alg = 'gouraud';

        this.scenes.forEach((scene, idx) => {
            scene.materials = material_callback(scene.scene);
            scene.ground_mesh = ground_mesh_callback(scene.scene, scene.ground_subdivisions);
            this['createScene'+ idx](idx);
        });
    }

    createScene0(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);        
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);

        let input = {};
        scene.onKeyboardObservable.add((kbInfo) => {
            const key = kbInfo.event.key.toLowerCase();
            if (kbInfo.type === KeyboardEventTypes.KEYDOWN) {
                input[key] = true;
            } else if (kbInfo.type === KeyboardEventTypes.KEYUP) {
                input[key] = false;
            }
        });

        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...

            if (input["a"]) {
                current_scene.lights[this.active_light].position.x -= 0.1;
            }
            if (input["d"]) {
                current_scene.lights[this.active_light].position.x += 0.1;
            }
            if (input["f"]) {
                current_scene.lights[this.active_light].position.y -= 0.1;
            }
            if (input["r"]) {
                current_scene.lights[this.active_light].position.y += 0.1;
            }
            if (input["w"]) {
                current_scene.lights[this.active_light].position.z -= 0.1;
            }
            if (input["s"]) {
                current_scene.lights[this.active_light].position.z += 0.1;
            }
            

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }
    
    createScene1(scene_idx){
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create Models
        let doublePyramid = new Mesh('doublePyramid', scene);
        let vertex_positions = [
            -1, .5, -1,
            -.2, .5, -1,
            .2, .5, -1,
            1, .5, -1,
            1, .5, -.2,
            1, .5, .2,
            1, .5, 1,
            .2, .5, 1,
            -.2, .5, 1,
            -1, .5, 1,
            -1, .5, .2,
            -1, .5, -.2,
            -.2, 1.5, -.2,
            .2, 1.5, -.2,
            .2, 1.5, .2,
            -.2, 1.5, .2,
            -.2, 2.5, -.2,
            .2, 2.5, -.2,
            .2, 2.5, .2,
            -.2, 2.5, .2,
            -1, 3.5, -1,
            -.2, 3.5, -1,
            .2, 3.5, -1,
            1, 3.5, -1,
            1, 3.5, -.2,
            1, 3.5, .2,
            1, 3.5, 1,
            .2, 3.5, 1,
            -.2, 3.5, 1,
            -1, 3.5, 1,
            -1, 3.5, .2,
            -1, 3.5, -.2
        ];
        doublePyramid.metadata = {
            mat_color: new Color3(1, 0.8, 0.22),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 32,
            texture_scale: new Vector2(1.0, 1.0)
        }
        let indices = [
            0, 3, 6,
            0, 6, 9,
            0, 1, 12,
            1, 13, 12,
            1, 2, 13,
            2, 3, 13,
            3, 4, 13,
            4, 14, 13,
            4, 5, 14,
            5, 6, 14,
            6, 7, 14,
            7, 15, 14,
            7, 8, 15,
            8, 9, 15,
            9, 10, 15,
            10, 12, 15,
            10, 11, 12,
            11, 0, 12,//
            12, 13, 16,
            13, 17, 16,
            13, 18, 17,
            13, 14, 18,
            14, 19, 18,
            14, 15, 19,
            15, 16, 19,
            12, 16, 15,//
            20, 16, 21,
            21, 16, 17,
            21, 17, 22,
            22, 17, 23,
            23, 17, 24,
            24, 17, 18,
            24, 18, 25,
            25, 18, 26,
            26, 18, 27,
            27, 18, 19,
            27, 19, 28,
            28, 19, 29,
            29, 19, 30,
            30, 19, 16,
            30, 16, 31,
            31, 16, 20,
            20, 23, 26,
            26, 29, 20
        ];

        let new_positions = [];
        let new_indices = [];
        for (let i = 0; i < indices.length; i++) {
            let index = indices[i] * 3;
            new_positions.push(vertex_positions[index], vertex_positions[index + 1], vertex_positions[index + 2]);
            new_indices.push(i);
        }

        let vertex_data = new VertexData();
        vertex_data.positions = new_positions;
        vertex_data.indices = new_indices;
        let normals = [];
        VertexData.ComputeNormals(new_positions, new_indices, normals);
        vertex_data.normals = normals;

        vertex_data.applyToMesh(doublePyramid);
        doublePyramid.material = materials['illum_' + this.shading_alg];
        
        current_scene.models.push(doublePyramid);

        // Create Lights
        let light0 = new PointLight('light0', new Vector3(0.0, 1.5, 5.0), scene);
        light0.diffuse = new Color3(1.0, 0.2, 0.2);        
        light0.specular = new Color3(1.0, 0.2, 0.2);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 1.5, -5.0), scene);
        light1.diffuse = new Color3(0.2, 1.0, 0.2);        
        light1.specular = new Color3(0.2, 1.0, 0.2);
        current_scene.lights.push(light1);

        let light2 = new PointLight('light2', new Vector3(5.0, 1.5, 0.0), scene);
        light2.diffuse = new Color3(0.2, 0.2, 1.0);        
        light2.specular = new Color3(0.2, 0.2, 1.0);
        current_scene.lights.push(light2);

        let light3 = new PointLight('light3', new Vector3(-5.0, 1.5, 0.0), scene);
        light3.diffuse = new Color3(1.0, 1.0, 1.0);        
        light3.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light3);

        let input = {};
        scene.onKeyboardObservable.add((kbInfo) => {
            const key = kbInfo.event.key.toLowerCase();
            if (kbInfo.type === KeyboardEventTypes.KEYDOWN) {
                input[key] = true;
            } else if (kbInfo.type === KeyboardEventTypes.KEYUP) {
                input[key] = false;
            }
        });

        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...
            if (input["a"]) {
                current_scene.lights[this.active_light].position.x -= 0.1;
            }
            if (input["d"]) {
                current_scene.lights[this.active_light].position.x += 0.1;
            }
            if (input["f"]) {
                current_scene.lights[this.active_light].position.y -= 0.1;
            }
            if (input["r"]) {
                current_scene.lights[this.active_light].position.y += 0.1;
            }
            if (input["w"]) {
                current_scene.lights[this.active_light].position.z -= 0.1;
            }
            if (input["s"]) {
                current_scene.lights[this.active_light].position.z += 0.1;
            }

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
        
    }

    createScene2(scene_idx){
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let other_texture = RawTexture.CreateRGBTexture(new Uint8Array([180, 150, 235]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create Models
        let sphere = CreateSphere('sphere', {segments: 64}, scene);
        sphere.position = new Vector3(2.0, 4.5, -3.0);
        sphere.metadata = {
            mat_color: new Color3(0.90, 0.15, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(3.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let sphere2 = CreateSphere('sphere', {segments: 64, diameterX: 3, diameterY: 1}, scene);
        sphere2.position = new Vector3(-1.0, 2.5, 4.0);
        sphere2.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 3.0)
        }
        sphere2.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere2);

        let sphere3 = CreateSphere('sphere', {segments: 64, diameterX: 1, diameterZ: 3, diameterY: 1.5}, scene);
        sphere3.position = new Vector3(-4.0, 1.5, 6.0);
        sphere3.metadata = {
            mat_color: new Color3(0.70, 0.55, 0.4),
            mat_texture: other_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(0.75, 1.87)
        }
        sphere3.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere3);

        let sphere4 = CreateSphere('sphere', {segments: 64, diameterX: 1, diameterY: 5}, scene);
        sphere4.position = new Vector3(8.0, 4, -6.0);
        sphere4.metadata = {
            mat_color: new Color3(0.6, 0.85, 0.1),
            mat_texture: other_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(0.75, 1.87)
        }
        sphere4.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere4);
        
        // Create Lights
        let light0 = new PointLight('light0', new Vector3(0.0, 9.0, 0.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);        
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(12.0, 4.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);        
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        let light2 = new PointLight('light2', new Vector3(5.0, 1.0, 7.0), scene);
        light2.diffuse = new Color3(1.0, 1.0, 1.0);        
        light2.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light2);

        let input = {};
        scene.onKeyboardObservable.add((kbInfo) => {
            const key = kbInfo.event.key.toLowerCase();
            if (kbInfo.type === KeyboardEventTypes.KEYDOWN) {
                input[key] = true;
            } else if (kbInfo.type === KeyboardEventTypes.KEYUP) {
                input[key] = false;
            }
        });

        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...
            if (input["a"]) {
                current_scene.lights[this.active_light].position.x -= 0.1;
            }
            if (input["d"]) {
                current_scene.lights[this.active_light].position.x += 0.1;
            }
            if (input["f"]) {
                current_scene.lights[this.active_light].position.y -= 0.1;
            }
            if (input["r"]) {
                current_scene.lights[this.active_light].position.y += 0.1;
            }
            if (input["w"]) {
                current_scene.lights[this.active_light].position.z -= 0.1;
            }
            if (input["s"]) {
                current_scene.lights[this.active_light].position.z += 0.1;
            }

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
        
    }

    updateShaderUniforms(scene_idx, shader) {
        let current_scene = this.scenes[scene_idx];
        shader.setVector3('camera_position', current_scene.camera.position);
        shader.setColor3('ambient', current_scene.scene.ambientColor);
        shader.setInt('num_lights', current_scene.lights.length);

        shader.setInt('active_light', this.active_light);

        let light_positions = [];
        let light_colors = [];
        current_scene.lights.forEach((light) => {
            light_positions.push(light.position.x, light.position.y, light.position.z);
            light_colors.push(light.diffuse);
        });
        shader.setArray3('light_positions', light_positions);
        shader.setColor3Array('light_colors', light_colors);
    }

    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        this.active_scene = idx;
    }

    setShadingAlgorithm(algorithm) {
        this.shading_alg = algorithm;

        this.scenes.forEach((scene) => {
            let materials = scene.materials;
            let ground_mesh = scene.ground_mesh;

            ground_mesh.material = materials['ground_' + this.shading_alg];
            scene.models.forEach((model) => {
                model.material = materials['illum_' + this.shading_alg];
            });
        });
    }

    setHeightScale(scale) {
        this.scenes.forEach((scene) => {
            let ground_mesh = scene.ground_mesh;
            ground_mesh.metadata.height_scalar = scale;
        });
    }

    setActiveLight(idx) {
        console.log(idx);
        this.active_light = idx;
    }
}

export { Renderer }
