import * as THREE from 'three';
import { AssetLoader } from './AssetLoader.js';
import { CameraDirector } from './CameraDirector.js';
import { VfxManager } from './VfxManager.js';

const ALLY_SLOTS = [
  new THREE.Vector3(-2.6, 0, 0.4),   // 1號前排
  new THREE.Vector3(-4.2, 0, -1.7),  // 2號
  new THREE.Vector3(-4.5, 0, 2.2),   // 3號
  new THREE.Vector3(-6.1, 0, 0.2)    // 4號後排
];

const ENEMY_SLOTS = [
  new THREE.Vector3(2.8, 0, 0.3),    // 敵 1號前排 / Boss 位
  new THREE.Vector3(4.5, 0, -1.8),   // 敵 2號
  new THREE.Vector3(4.7, 0, 2.1),    // 敵 3號
  new THREE.Vector3(6.2, 0, 0.1)     // 敵 4號
];

export class BattleScene {
  constructor(containerEl, onUnitClicked = null) {
    this.container = containerEl;
    this.onUnitClicked = onUnitClicked;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0a0a0c');
    this.scene.fog = new THREE.Fog('#0a0a0c', 16, 36);

    const w = containerEl.clientWidth || window.innerWidth;
    const h = containerEl.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    this.cameraDirector = new CameraDirector(this.camera);
    this.cameraDirector.setOverview(true);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerEl.innerHTML = '';
    containerEl.appendChild(this.renderer.domElement);

    this.assetLoader = new AssetLoader();
    this.vfx = new VfxManager(this.scene);

    // Lighting
    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.72);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight('#ffffff', 1.35);
    this.dirLight.position.set(6, 14, 10);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 36;
    const d = 12;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);

    this.accentLight = new THREE.PointLight('#e60012', 2.2, 22);
    this.accentLight.position.set(0, 4.5, -5);
    this.scene.add(this.accentLight);

    // Arena groups
    this.arenaGroup = new THREE.Group();
    this.scene.add(this.arenaGroup);
    this.propsGroup = new THREE.Group();
    this.scene.add(this.propsGroup);
    this.unitsGroup = new THREE.Group();
    this.scene.add(this.unitsGroup);

    this._buildBaseArena();

    // Unit map: unitObj -> { group, mixer, actions, currentAction, basePos, isDeadAnimPlayed }
    this.unitVisuals = new Map();
    this.activeActor = null;
    this.selectedTarget = null;
    this.dimActive = false;

    // Raycaster for 3D target selection
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.renderer.domElement.addEventListener('pointerdown', (e) => this._handlePointerDown(e));
    window.addEventListener('resize', () => this.resize());
  }

  _buildBaseArena() {
    const floorGeo = new THREE.BoxGeometry(22, 0.5, 14);
    this.floorMat = new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.85, metalness: 0.1 });
    const floor = new THREE.Mesh(floorGeo, this.floorMat);
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    this.arenaGroup.add(floor);

    // Glowing grid lines
    this.gridHelper = new THREE.GridHelper(22, 22, '#e60012', '#27272a');
    this.gridHelper.position.y = 0.01;
    this.arenaGroup.add(this.gridHelper);

    // Background Gate Portal Arch (Solo Leveling inspired)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 3.8, -7.2);
    const frameGeo = new THREE.TorusGeometry(3.4, 0.28, 6, 12);
    this.gateFrameMat = new THREE.MeshStandardMaterial({
      color: '#18181b',
      emissive: '#e60012',
      emissiveIntensity: 0.85
    });
    const frame = new THREE.Mesh(frameGeo, this.gateFrameMat);

    const vortexGeo = new THREE.CircleGeometry(3.15, 16);
    this.gateVortexMat = new THREE.MeshBasicMaterial({
      color: '#e60012',
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    this.gateVortex = new THREE.Mesh(vortexGeo, this.gateVortexMat);
    gateGroup.add(frame, this.gateVortex);
    this.arenaGroup.add(gateGroup);
  }

  applyStageTheme(stageConfig) {
    if (!stageConfig) return;
    const themeColor = new THREE.Color(stageConfig.themeColor || '#e60012');
    const fogColor = new THREE.Color(stageConfig.fogColor || '#0a0a0c');

    this.scene.background = fogColor;
    this.scene.fog.color = fogColor;
    this.accentLight.color.copy(themeColor);
    this.gateFrameMat.emissive.copy(themeColor);
    this.gateVortexMat.color.copy(themeColor);

    // Rebuild themed voxel arena props
    while (this.propsGroup.children.length > 0) {
      const child = this.propsGroup.children.pop();
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }

    const propColor = stageConfig.floorAccent || stageConfig.themeColor || '#e60012';
    const positions = [
      [-8.5, -4.5], [-6.5, -5.5], [6.5, -5.5], [8.5, -4.5],
      [-9.0, 3.8], [9.0, 3.8]
    ];

    positions.forEach(([px, pz], idx) => {
      const h = 1.6 + (idx % 3) * 1.1;
      const geo = new THREE.BoxGeometry(0.95, h, 0.95);
      const mat = new THREE.MeshStandardMaterial({
        color: '#18181b',
        emissive: propColor,
        emissiveIntensity: stageConfig.stage === 8 ? 0.65 : 0.32,
        roughness: 0.6
      });
      const pillar = new THREE.Mesh(geo, mat);
      pillar.position.set(px, h / 2, pz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.propsGroup.add(pillar);
    });
  }

  async syncRosters(playerRoster, enemyRoster) {
    const activeSet = new Set([...playerRoster, ...enemyRoster]);

    // Remove units no longer present
    for (const [unit, vis] of this.unitVisuals.entries()) {
      if (!activeSet.has(unit)) {
        this.unitsGroup.remove(vis.group);
        this.unitVisuals.delete(unit);
      }
    }

    const placeTeam = async (roster, slots, isAlly) => {
      for (let i = 0; i < roster.length; i++) {
        const unit = roster[i];
        const slotPos = slots[Math.min(i, slots.length - 1)].clone();
        let vis = this.unitVisuals.get(unit);

        if (!vis) {
          vis = await this.assetLoader.loadUnitModel(unit);
          vis.isDeadAnimPlayed = false;
          vis.group.userData.unitRef = unit;
          vis.group.traverse((child) => {
            child.userData.unitRef = unit;
          });
          this.unitsGroup.add(vis.group);
          this.unitVisuals.set(unit, vis);
        }

        vis.basePos = slotPos;
        // If Andy is in ritual, move slightly off-stage back
        if (unit.inRitual) {
          vis.group.position.set(slotPos.x + (isAlly ? -2.2 : 2.2), 0.35, slotPos.z - 1.5);
        } else {
          vis.group.position.copy(slotPos);
        }
        vis.group.rotation.y = isAlly ? Math.PI / 2 : -Math.PI / 2;

        if (unit.hp <= 0 && !vis.isDeadAnimPlayed) {
          vis.isDeadAnimPlayed = true;
          this.playUnitAnim(unit, 'Die', true);
        } else if (unit.hp > 0 && vis.isDeadAnimPlayed) {
          vis.isDeadAnimPlayed = false;
          this.playUnitAnim(unit, 'Idle');
        }
      }
    };

    await placeTeam(playerRoster, ALLY_SLOTS, true);
    await placeTeam(enemyRoster, ENEMY_SLOTS, false);
  }

  getUnitWorldPos(unit) {
    const vis = this.unitVisuals.get(unit);
    if (vis) return vis.group.position.clone();
    return new THREE.Vector3(unit?.isAlly ? -3 : 3, 0, 0);
  }

  playUnitAnim(unit, animName, clampWhenFinished = false) {
    const vis = this.unitVisuals.get(unit);
    if (!vis || !vis.actions[animName]) return;

    const next = vis.actions[animName];
    if (vis.currentAction && vis.currentAction !== next) {
      vis.currentAction.fadeOut(0.12);
    }
    next.reset();
    next.clampWhenFinished = clampWhenFinished;
    next.setLoop(animName === 'Idle' ? THREE.LoopRepeat : THREE.LoopOnce, animName === 'Idle' ? Infinity : 1);
    next.fadeIn(0.12).play();
    vis.currentAction = next;

    if (animName !== 'Idle' && animName !== 'Die') {
      const durationMs = Math.max(250, (next.getClip()?.duration || 0.5) * 1000);
      setTimeout(() => {
        if (unit.hp > 0 && vis.currentAction === next && vis.actions.Idle) {
          next.fadeOut(0.15);
          vis.actions.Idle.reset().fadeIn(0.15).play();
          vis.currentAction = vis.actions.Idle;
        }
      }, durationMs);
    }
  }

  setHighlights(activeActor, selectedTarget) {
    this.activeActor = activeActor;
    this.selectedTarget = selectedTarget;
    for (const [unit, vis] of this.unitVisuals.entries()) {
      const ring = vis.group.getObjectByName('AuraRing');
      if (!ring) continue;
      if (unit === activeActor && unit.hp > 0) {
        ring.material.color.set('#ffe600');
        ring.material.opacity = 0.92;
      } else if (unit === selectedTarget && unit.hp > 0) {
        ring.material.color.set('#ff0033');
        ring.material.opacity = 0.92;
      } else if (unit.isDemonized && unit.hp > 0) {
        ring.material.color.set('#a855f7');
        ring.material.opacity = 0.7;
      } else {
        ring.material.opacity = 0.0;
      }
    }
  }

  setCinematicDim(active, accentHex = '#e60012') {
    this.dimActive = active;
    this.ambientLight.intensity = active ? 0.26 : 0.72;
    this.dirLight.intensity = active ? 0.55 : 1.35;
    if (active) {
      this.accentLight.color.set(accentHex);
      this.accentLight.intensity = 4.5;
    } else {
      this.accentLight.intensity = 2.2;
    }
  }

  projectUnitHead(unit) {
    const vis = this.unitVisuals.get(unit);
    if (!vis) return null;
    const scale = unit.voxel?.scale || 1.0;
    const worldPos = vis.group.position.clone().add(new THREE.Vector3(0, 2.3 * scale, 0));
    worldPos.project(this.camera);

    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    return {
      x: (worldPos.x * 0.5 + 0.5) * w,
      y: (-worldPos.y * 0.5 + 0.5) * h,
      visible: worldPos.z < 1
    };
  }

  _handlePointerDown(e) {
    if (!this.onUnitClicked) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.unitsGroup.children, true);
    if (hits.length > 0) {
      const unit = hits[0].object.userData.unitRef;
      if (unit && unit.hp > 0 && !unit.inRitual) {
        this.onUnitClicked(unit);
      }
    }
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  update(dt, timeScale = 1) {
    const scaledDt = dt * timeScale;
    for (const [unit, vis] of this.unitVisuals.entries()) {
      vis.mixer.update(scaledDt);
      const ring = vis.group.getObjectByName('AuraRing');
      if (ring && ring.material.opacity > 0) {
        ring.rotation.z += dt * 2.2;
      }
      // Subtle floating animation for ritual Andy
      if (unit.inRitual && unit.hp > 0) {
        vis.group.position.y = 0.45 + Math.sin(performance.now() * 0.005) * 0.16;
      }
    }

    if (this.gateVortex) {
      this.gateVortex.rotation.z -= dt * 0.8;
    }

    this.vfx.update(scaledDt);
    this.cameraDirector.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
