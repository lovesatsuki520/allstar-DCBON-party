import * as THREE from 'three';

/**
 * Cancellable sleep helper bound to AbortSignal.
 * Resolves immediately with `false` if skipped/aborted, `true` if completed naturally.
 */
export function waitCancellable(ms, signal, speedMult = 1) {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve(false);
      return;
    }
    const scaledMs = Math.max(30, Math.round(ms / Math.max(0.5, speedMult)));
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, scaledMs);

    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

const ULTIMATE_THEMES = {
  dc_tesla: { color: '#ef4444', prop: 'tesla_car', style: 'charge', cutStyle: 'ult' },
  freeted: { color: '#facc15', prop: 'lightning', style: 'lightning_storm', cutStyle: 'awakening' },
  dv: { color: '#f97316', prop: 'slash', style: 'multi_slash', cutStyle: 'ult' },
  mouse_sis: { color: '#22c55e', prop: 'matcha_wave', style: 'ally_wave', cutStyle: 'ult' },
  st_sis: { color: '#4ade80', prop: 'heal_ring', style: 'ally_heal', cutStyle: 'ult' },
  icy_sis: { color: '#38bdf8', prop: 'ice_spike', style: 'ice_rain', cutStyle: 'ult' },
  shijie_sis: { color: '#f43f5e', prop: 'sniper', style: 'sniper_shot', cutStyle: 'ult' },
  stock_opp: { color: '#22c55e', prop: 'nuke', style: 'sky_drop', cutStyle: 'ult' },
  satsuki: { color: '#f472b6', prop: 'idol_stage', style: 'ally_heal', cutStyle: 'ult' },
  loki: { color: '#10b981', prop: 'lightning', style: 'beam_strike', cutStyle: 'ult' },
  andy: { color: '#f97316', prop: 'meteor', style: 'sky_drop', cutStyle: 'awakening' },
  aming: { color: '#06b6d4', prop: 'bsod_cube', style: 'sky_drop', cutStyle: 'ult' },
  dashen: { color: '#facc15', prop: 'divine_pillar', style: 'sky_pillars', cutStyle: 'awakening' },
  hugo: { color: '#c084fc', prop: 'slash', style: 'multi_slash', cutStyle: 'ult' },
  dvp: { color: '#ef4444', prop: 'shield_dome', style: 'ally_wave', cutStyle: 'ult' },
  ansir: { color: '#38bdf8', prop: 'slash', style: 'charge', cutStyle: 'ult' },
  lg: { color: '#fde047', prop: 'divine_pillar', style: 'sky_pillars', cutStyle: 'ult' },
  andy_opp_fused: { color: '#facc15', prop: 'taiji', style: 'sky_drop', cutStyle: 'awakening' },
  boss_yeung: { color: '#ff0022', prop: 'meteor', style: 'abyss_cataclysm', cutStyle: 'boss' },
  boss_shura: { color: '#f43f5e', prop: 'slash', style: 'multi_slash', cutStyle: 'boss' },
  boss_leverage_dragon: { color: '#22c55e', prop: 'nuke', style: 'sky_drop', cutStyle: 'boss' },
  boss_bsod: { color: '#2563eb', prop: 'bsod_cube', style: 'sky_drop', cutStyle: 'boss' },
  boss_frost_knight: { color: '#38bdf8', prop: 'ice_spike', style: 'ice_rain', cutStyle: 'boss' }
};

/**
 * Plays the dramatic 3D cinematic ultimate animation for any hero or boss.
 * Completely cancellable at any millisecond via AbortSignal.
 */
export async function playUltimateCinematic({
  actor,
  targets,
  allies,
  sceneCtrl,
  hud,
  signal,
  speedMult = 1
}) {
  const theme = ULTIMATE_THEMES[actor.id] || {
    color: '#ffe600',
    prop: 'orb',
    style: 'beam_strike',
    cutStyle: actor.isBoss || actor.isMidBoss ? 'boss' : 'ult'
  };

  const actorPos = sceneCtrl.getUnitWorldPos(actor);
  const centerEnemyPos = targets.length > 0
    ? sceneCtrl.getUnitWorldPos(targets[0])
    : new THREE.Vector3(actor.isAlly ? 4 : -4, 0, 0);
  const centerAllyPos = allies.length > 0
    ? sceneCtrl.getUnitWorldPos(allies[0])
    : actorPos.clone();

  const isStar3 = (actor.stars || 1) >= 3;
  const cutStyle = actor.isBoss || actor.isMidBoss ? 'boss' : (isStar3 ? 'awakening' : theme.cutStyle);
  const subTitle = isStar3 && actor.awakeningName
    ? `${actor.awakeningName}・${actor.skillName}`
    : actor.skillName;

  // Step 1: Darken arena + dramatic close-up + P5 Cut-in Banner + Ultimate pose
  sceneCtrl.setCinematicDim(true, theme.color);
  sceneCtrl.playUnitAnim(actor, 'Ultimate');
  sceneCtrl.cameraDirector.focusCloseUp(actorPos, actor.isAlly);
  hud.triggerCutIn(actor.icon, actor.name, subTitle, cutStyle);
  sceneCtrl.vfx.spawnRingWave(actorPos, theme.color, 3.6, 0.7);

  if (!(await waitCancellable(680, signal, speedMult))) {
    sceneCtrl.setCinematicDim(false);
    sceneCtrl.vfx.fastForwardAll();
    sceneCtrl.cameraDirector.setOverview(true);
    return;
  }

  // Step 2: Signature 3D Skill Showcase
  sceneCtrl.cameraDirector.focusImpact(theme.style.startsWith('ally') ? centerAllyPos : centerEnemyPos);

  switch (theme.style) {
    case 'charge': {
      const start = actorPos.clone().add(new THREE.Vector3(actor.isAlly ? -4 : 4, 0.6, 0));
      const end = centerEnemyPos.clone().add(new THREE.Vector3(actor.isAlly ? 2.5 : -2.5, 0.6, 0));
      sceneCtrl.vfx.spawnPropTravel(theme.prop, start, end, 0.55 / speedMult);
      if (!(await waitCancellable(450, signal, speedMult))) break;
      sceneCtrl.cameraDirector.shake(0.42, 0.35);
      targets.forEach((t) => {
        const p = sceneCtrl.getUnitWorldPos(t).add(new THREE.Vector3(0, 1, 0));
        sceneCtrl.vfx.spawnBurst(p, theme.color, 22, 6.5, 0.65);
        sceneCtrl.playUnitAnim(t, 'Hit');
      });
      break;
    }
    case 'sky_drop':
    case 'abyss_cataclysm': {
      const skyOrigin = centerEnemyPos.clone().add(new THREE.Vector3(0, 10.5, 0));
      const impactPt = centerEnemyPos.clone().add(new THREE.Vector3(0, 0.5, 0));
      sceneCtrl.vfx.spawnPropTravel(theme.prop, skyOrigin, impactPt, 0.58 / speedMult);
      if (!(await waitCancellable(520, signal, speedMult))) break;
      sceneCtrl.cameraDirector.shake(theme.style === 'abyss_cataclysm' ? 0.6 : 0.45, 0.45);
      sceneCtrl.vfx.spawnRingWave(centerEnemyPos, theme.color, 7.2, 0.75);
      targets.forEach((t) => {
        const p = sceneCtrl.getUnitWorldPos(t).add(new THREE.Vector3(0, 1, 0));
        sceneCtrl.vfx.spawnBurst(p, theme.color, 26, 7.2, 0.7);
        sceneCtrl.playUnitAnim(t, 'Hit');
      });
      break;
    }
    case 'sniper_shot': {
      const muzzle = actorPos.clone().add(new THREE.Vector3(0, 1.35, 0));
      const targetPt = centerEnemyPos.clone().add(new THREE.Vector3(0, 1.2, 0));
      sceneCtrl.vfx.spawnBeam(muzzle, targetPt, '#ff0044', 0.42, 0.16);
      sceneCtrl.cameraDirector.shake(0.35, 0.25);
      sceneCtrl.vfx.spawnBurst(targetPt, '#ffe600', 26, 7.5, 0.6);
      if (targets[0]) sceneCtrl.playUnitAnim(targets[0], 'Hit');
      break;
    }
    case 'multi_slash': {
      for (let i = 0; i < 3; i++) {
        const t = targets[i % Math.max(1, targets.length)];
        if (!t) break;
        const p = sceneCtrl.getUnitWorldPos(t).add(new THREE.Vector3(0, 1.1, 0));
        sceneCtrl.vfx.spawnBeam(
          p.clone().add(new THREE.Vector3(-1.4, 1.2, 0.4)),
          p.clone().add(new THREE.Vector3(1.4, -0.8, -0.4)),
          theme.color,
          0.25,
          0.18
        );
        sceneCtrl.vfx.spawnBurst(p, theme.color, 14, 5.5, 0.45);
        sceneCtrl.playUnitAnim(t, 'Hit');
        sceneCtrl.cameraDirector.shake(0.24, 0.18);
        if (!(await waitCancellable(190, signal, speedMult))) break;
      }
      break;
    }
    case 'ice_rain':
    case 'sky_pillars':
    case 'lightning_storm': {
      targets.forEach((t) => {
        const p = sceneCtrl.getUnitWorldPos(t);
        const top = p.clone().add(new THREE.Vector3(0, 9, 0));
        sceneCtrl.vfx.spawnBeam(top, p, theme.color, 0.55, 0.32);
        sceneCtrl.vfx.spawnBurst(p.clone().add(new THREE.Vector3(0, 1, 0)), theme.color, 18, 6.0, 0.6);
        sceneCtrl.playUnitAnim(t, 'Hit');
      });
      sceneCtrl.cameraDirector.shake(0.38, 0.3);
      break;
    }
    case 'ally_wave':
    case 'ally_heal': {
      allies.forEach((a) => {
        const p = sceneCtrl.getUnitWorldPos(a);
        sceneCtrl.vfx.spawnRingWave(p, theme.color, 3.0, 0.65);
        sceneCtrl.vfx.spawnBurst(p.clone().add(new THREE.Vector3(0, 1.1, 0)), theme.color, 14, 4.0, 0.6);
      });
      break;
    }
    default: {
      const from = actorPos.clone().add(new THREE.Vector3(0, 1.3, 0));
      const to = centerEnemyPos.clone().add(new THREE.Vector3(0, 1.1, 0));
      sceneCtrl.vfx.spawnBeam(from, to, theme.color, 0.45, 0.24);
      sceneCtrl.vfx.spawnBurst(to, theme.color, 20, 6.0, 0.6);
      sceneCtrl.cameraDirector.shake(0.3, 0.25);
      if (targets[0]) sceneCtrl.playUnitAnim(targets[0], 'Hit');
      break;
    }
  }

  await waitCancellable(480, signal, speedMult);

  // Clean up cinematic state
  sceneCtrl.setCinematicDim(false);
  if (signal?.aborted) {
    sceneCtrl.vfx.fastForwardAll();
  }
  sceneCtrl.cameraDirector.setOverview(signal?.aborted);
}
