import * as THREE from 'three';

export class CameraDirector {
  constructor(camera) {
    this.camera = camera;
    this.overviewPos = new THREE.Vector3(0, 7.6, 12.2);
    this.overviewLook = new THREE.Vector3(0, 1.1, 0);

    this.targetPos = this.overviewPos.clone();
    this.targetLook = this.overviewLook.clone();
    this.currentLook = this.overviewLook.clone();
    this.lerpSpeed = 5.5;

    this.shakeIntensity = 0;
    this.shakeDuration = 0;
  }

  setOverview(instant = false) {
    this.targetPos.copy(this.overviewPos);
    this.targetLook.copy(this.overviewLook);
    this.lerpSpeed = 5.5;
    if (instant) {
      this.camera.position.copy(this.overviewPos);
      this.currentLook.copy(this.overviewLook);
      this.camera.lookAt(this.currentLook);
      this.shakeIntensity = 0;
      this.shakeDuration = 0;
    }
  }

  /** Persona 5 style over-the-shoulder angle when player chooses action */
  focusActor(worldPos, isAlly = true) {
    const dir = isAlly ? -1 : 1;
    this.targetPos.set(worldPos.x + dir * 3.8, worldPos.y + 2.6, worldPos.z + 4.4);
    this.targetLook.set(worldPos.x - dir * 2.4, worldPos.y + 1.2, worldPos.z - 0.8);
    this.lerpSpeed = 6.5;
  }

  /** Dynamic shot tracking attacker towards target */
  focusAction(attackerPos, targetPos) {
    const midX = (attackerPos.x + targetPos.x) * 0.5;
    const midZ = (attackerPos.z + targetPos.z) * 0.5;
    this.targetPos.set(midX, 4.6, midZ + 7.2);
    this.targetLook.set(midX, 1.15, midZ);
    this.lerpSpeed = 7.5;
  }

  /** Close-up dramatic shot for Ultimates */
  focusCloseUp(worldPos, isAlly = true) {
    const dir = isAlly ? 1 : -1;
    this.targetPos.set(worldPos.x + dir * 2.5, worldPos.y + 2.1, worldPos.z + 3.2);
    this.targetLook.set(worldPos.x, worldPos.y + 1.35, worldPos.z);
    this.lerpSpeed = 9.0;
  }

  /** High dramatic overview for AOE explosions */
  focusImpact(centerPos) {
    this.targetPos.set(centerPos.x * 0.4, 6.2, 9.6);
    this.targetLook.set(centerPos.x, 1.0, centerPos.z);
    this.lerpSpeed = 7.0;
  }

  shake(intensity = 0.25, duration = 0.28) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  update(dt) {
    const alpha = Math.min(1, dt * this.lerpSpeed);
    this.camera.position.lerp(this.targetPos, alpha);
    this.currentLook.lerp(this.targetLook, alpha);

    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      if (this.shakeDuration <= 0) {
        this.shakeIntensity = 0;
      }
    }

    this.camera.lookAt(this.currentLook);
  }
}
