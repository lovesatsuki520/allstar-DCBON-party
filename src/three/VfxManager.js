import * as THREE from 'three';

export class VfxManager {
  constructor(scene) {
    this.scene = scene;
    this.activeEffects = [];
    this.boxGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  }

  spawnBurst(origin, color = '#ffe600', count = 18, speed = 5.5, life = 0.65) {
    const group = new THREE.Group();
    const particles = [];
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.75,
      roughness: 0.4
    });

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.boxGeo, mat);
      m.position.copy(origin);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * speed * 1.4,
        Math.random() * speed + 1.2,
        (Math.random() - 0.5) * speed * 1.4
      );
      group.add(m);
      particles.push({ mesh: m, vel });
    }

    this.scene.add(group);
    this.activeEffects.push({
      type: 'burst',
      group,
      particles,
      age: 0,
      life,
      dispose: () => {
        this.scene.remove(group);
        mat.dispose();
      }
    });
  }

  spawnRingWave(origin, color = '#00e5ff', maxScale = 4.2, life = 0.55) {
    const geo = new THREE.RingGeometry(0.4, 0.65, 24);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(origin.x, 0.08, origin.z);
    mesh.rotation.x = -Math.PI / 2;
    this.scene.add(mesh);

    this.activeEffects.push({
      type: 'ring',
      mesh,
      maxScale,
      age: 0,
      life,
      dispose: () => {
        this.scene.remove(mesh);
        geo.dispose();
        mat.dispose();
      }
    });
  }

  spawnBeam(from, to, color = '#facc15', life = 0.35, thickness = 0.14) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = Math.max(0.1, dir.length());
    const geo = new THREE.BoxGeometry(thickness, thickness, len);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(from).addScaledVector(dir, 0.5);
    mesh.lookAt(to);
    this.scene.add(mesh);

    this.activeEffects.push({
      type: 'beam',
      mesh,
      age: 0,
      life,
      dispose: () => {
        this.scene.remove(mesh);
        geo.dispose();
        mat.dispose();
      }
    });
  }

  /** Spawns a custom 3D voxel prop that travels from `from` to `to` over `duration` seconds */
  spawnPropTravel(propType, from, to, duration = 0.6) {
    const prop = this._buildProp(propType);
    prop.position.copy(from);
    prop.lookAt(to);
    this.scene.add(prop);

    this.activeEffects.push({
      type: 'travel',
      mesh: prop,
      from: from.clone(),
      to: to.clone(),
      spin: propType === 'meteor' || propType === 'nuke' || propType === 'taiji',
      age: 0,
      life: duration,
      dispose: () => {
        this.scene.remove(prop);
        prop.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }
    });
  }

  _buildProp(propType) {
    const g = new THREE.Group();
    const mk = (w, h, d, color, em = color) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color, emissive: em, emissiveIntensity: 0.55 })
      );
      m.castShadow = true;
      return m;
    };

    switch (propType) {
      case 'tesla_car': {
        const chassis = mk(1.3, 0.55, 2.4, '#dc2626', '#7f1d1d');
        const cabin = mk(1.1, 0.45, 1.15, '#18181b', '#000000');
        cabin.position.set(0, 0.45, -0.1);
        const headL = mk(0.24, 0.14, 0.1, '#ffffff', '#ffffff');
        const headR = headL.clone();
        headL.position.set(-0.42, 0.05, 1.22);
        headR.position.set(0.42, 0.05, 1.22);
        g.add(chassis, cabin, headL, headR);
        break;
      }
      case 'meteor': {
        const core = mk(1.5, 1.5, 1.5, '#18181b', '#ea580c');
        const crust = mk(1.8, 1.1, 1.2, '#f97316', '#f97316');
        crust.rotation.set(0.5, 0.7, 0.3);
        g.add(core, crust);
        break;
      }
      case 'nuke': {
        const body = mk(0.95, 0.95, 1.6, '#22c55e', '#16a34a');
        const tip = mk(0.7, 0.7, 0.6, '#ef4444', '#ef4444');
        tip.position.z = 1.0;
        g.add(body, tip);
        break;
      }
      case 'matcha_wave': {
        const wave = mk(2.6, 0.9, 0.7, '#22c55e', '#4ade80');
        g.add(wave);
        break;
      }
      case 'taiji': {
        const b = mk(0.75, 1.3, 1.3, '#09090b', '#000000');
        b.position.x = -0.38;
        const w = mk(0.75, 1.3, 1.3, '#ffffff', '#facc15');
        w.position.x = 0.38;
        g.add(b, w);
        break;
      }
      case 'ice_spike': {
        const spike = mk(0.45, 0.45, 2.2, '#38bdf8', '#00e5ff');
        g.add(spike);
        break;
      }
      case 'bsod_cube': {
        const cube = mk(1.2, 1.2, 1.2, '#2563eb', '#3b82f6');
        g.add(cube);
        break;
      }
      default: {
        const orb = mk(0.7, 0.7, 0.7, '#ffe600', '#ffe600');
        g.add(orb);
        break;
      }
    }
    return g;
  }

  update(dt) {
    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const fx = this.activeEffects[i];
      fx.age += dt;
      const t = Math.min(1, fx.age / fx.life);

      if (fx.type === 'burst') {
        fx.particles.forEach((p) => {
          p.vel.y -= 9.5 * dt;
          p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.rotation.x += 5 * dt;
          p.mesh.rotation.y += 4 * dt;
          p.mesh.scale.setScalar(Math.max(0.01, 1 - t));
        });
      } else if (fx.type === 'ring') {
        const s = 0.5 + fx.maxScale * t;
        fx.mesh.scale.setScalar(s);
        fx.mesh.material.opacity = Math.max(0, 1 - t);
      } else if (fx.type === 'beam') {
        fx.mesh.material.opacity = Math.max(0, 1 - t);
      } else if (fx.type === 'travel') {
        fx.mesh.position.lerpVectors(fx.from, fx.to, t);
        if (fx.spin) {
          fx.mesh.rotation.x += 6 * dt;
          fx.mesh.rotation.y += 5 * dt;
        }
      }

      if (fx.age >= fx.life) {
        fx.dispose();
        this.activeEffects.splice(i, 1);
      }
    }
  }

  fastForwardAll() {
    while (this.activeEffects.length > 0) {
      const fx = this.activeEffects.pop();
      fx.dispose();
    }
  }
}
