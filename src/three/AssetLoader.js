import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { buildVoxelCharacter, createStandardVoxelClips } from './VoxelBuilder.js';

/**
 * Dual-track AssetLoader:
 * 1) Attempts to load Blender-exported `.glb` from `assets/models/<id>.glb`
 * 2) Seamlessly falls back to our identical VoxelBuilder with AnimationClips
 *    so gameplay never breaks and Blender .glb files can drop-in replace any unit.
 */
export class AssetLoader {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.cache = new Map();
    this.defaultClips = createStandardVoxelClips();
  }

  async loadUnitModel(template) {
    const id = template.id;
    if (this.cache.has(id)) {
      return this._instantiate(this.cache.get(id), template);
    }

    const url = `./assets/models/${id}.glb`;
    try {
      const gltf = await this._tryLoadGltf(url);
      if (gltf && gltf.scene) {
        this.cache.set(id, { type: 'glb', gltf });
        return this._instantiate(this.cache.get(id), template);
      }
    } catch {
      // No external .glb yet or offline fallback -> use built-in voxel rig
    }

    this.cache.set(id, { type: 'procedural', template });
    return this._instantiate(this.cache.get(id), template);
  }

  _tryLoadGltf(url) {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        (err) => reject(err)
      );
    });
  }

  _instantiate(entry, template) {
    let group;
    let clips = {};

    if (entry.type === 'glb') {
      group = SkeletonUtils.clone(entry.gltf.scene);
      group.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      // Map GLB animations by name or fall back to standard clips
      (entry.gltf.animations || []).forEach((clip) => {
        clips[clip.name] = clip;
      });
      Object.entries(this.defaultClips).forEach(([k, clip]) => {
        if (!clips[k]) clips[k] = clip;
      });
    } else {
      const built = buildVoxelCharacter(template);
      group = built.group;
      clips = built.clips;
    }

    const mixer = new THREE.AnimationMixer(group);
    const actions = {};
    Object.entries(clips).forEach(([name, clip]) => {
      actions[name] = mixer.clipAction(clip);
    });

    if (actions.Idle) {
      actions.Idle.play();
    }

    return { group, mixer, actions, currentAction: actions.Idle || null };
  }
}
