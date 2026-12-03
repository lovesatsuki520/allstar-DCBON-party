import * as THREE from 'three';

function box(w, h, d, color, emissive = null, emissiveIntensity = 0.25) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.12,
    ...(emissive ? { emissive, emissiveIntensity } : {})
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildWeapon(type, accentColor) {
  const g = new THREE.Group();
  switch (type) {
    case 'steering_wheel': {
      const ring = box(0.45, 0.45, 0.08, '#18181b');
      const hub = box(0.18, 0.18, 0.12, '#dc2626', '#ef4444', 0.5);
      g.add(ring, hub);
      break;
    }
    case 'lightning_blade': {
      const hilt = box(0.1, 0.24, 0.1, '#1e1b4b');
      const blade = box(0.12, 0.95, 0.06, '#facc15', '#facc15', 0.7);
      blade.position.y = 0.55;
      g.add(hilt, blade);
      break;
    }
    case 'sniper_rifle': {
      const body = box(0.12, 0.16, 0.75, '#27272a');
      const barrel = box(0.06, 0.06, 0.65, '#f43f5e', '#f43f5e', 0.4);
      barrel.position.z = 0.62;
      const scope = box(0.08, 0.1, 0.22, '#00e5ff', '#00e5ff', 0.5);
      scope.position.y = 0.13;
      g.add(body, barrel, scope);
      break;
    }
    case 'matcha_cup': {
      const cup = box(0.28, 0.36, 0.28, '#22c55e', '#4ade80', 0.3);
      const lid = box(0.32, 0.06, 0.32, '#f8fafc');
      lid.position.y = 0.2;
      const straw = box(0.05, 0.28, 0.05, '#15803d');
      straw.position.set(0.05, 0.32, 0);
      g.add(cup, lid, straw);
      break;
    }
    case 'medkit': {
      const caseBox = box(0.38, 0.28, 0.16, '#f8fafc');
      const crossH = box(0.2, 0.07, 0.18, '#ef4444', '#ef4444', 0.4);
      const crossV = box(0.07, 0.2, 0.18, '#ef4444', '#ef4444', 0.4);
      g.add(caseBox, crossH, crossV);
      break;
    }
    case 'ice_wand': {
      const stick = box(0.08, 0.72, 0.08, '#bae6fd');
      const gem = box(0.22, 0.22, 0.22, '#38bdf8', '#00e5ff', 0.7);
      gem.position.y = 0.44;
      gem.rotation.set(0.5, 0.5, 0);
      g.add(stick, gem);
      break;
    }
    case 'nuke_briefcase': {
      const bag = box(0.42, 0.32, 0.16, '#1e293b');
      const chart = box(0.28, 0.12, 0.18, '#22c55e', '#22c55e', 0.6);
      g.add(bag, chart);
      break;
    }
    case 'glowsticks': {
      const s1 = box(0.08, 0.48, 0.08, '#f472b6', '#f472b6', 0.9);
      const s2 = box(0.08, 0.48, 0.08, '#c084fc', '#c084fc', 0.9);
      s1.position.x = -0.08;
      s2.position.x = 0.08;
      s1.rotation.z = 0.2;
      s2.rotation.z = -0.2;
      g.add(s1, s2);
      break;
    }
    case 'time_scepter':
    case 'divine_staff': {
      const rod = box(0.08, 1.05, 0.08, '#eab308');
      const orb = box(0.24, 0.24, 0.24, accentColor, accentColor, 0.8);
      orb.position.y = 0.58;
      g.add(rod, orb);
      break;
    }
    case 'oil_barrel': {
      const barrel = box(0.38, 0.5, 0.38, '#18181b');
      const stripe = box(0.4, 0.12, 0.4, '#f97316', '#f97316', 0.5);
      g.add(barrel, stripe);
      break;
    }
    case 'laptop':
    case 'keyboard': {
      const base = box(0.44, 0.06, 0.32, '#1e293b');
      const screen = box(0.44, 0.3, 0.05, '#06b6d4', '#00e5ff', 0.7);
      screen.position.set(0, 0.16, -0.14);
      g.add(base, screen);
      break;
    }
    case 'void_katana': {
      const hilt = box(0.08, 0.24, 0.08, '#18181b');
      const blade = box(0.07, 1.08, 0.12, '#c084fc', '#a855f7', 0.75);
      blade.position.y = 0.62;
      g.add(hilt, blade);
      break;
    }
    case 'tower_shield': {
      const shield = box(0.62, 0.88, 0.14, '#b91c1c');
      const star = box(0.24, 0.24, 0.18, '#facc15', '#facc15', 0.5);
      g.add(shield, star);
      break;
    }
    case 'holy_cross': {
      const v = box(0.12, 0.95, 0.12, '#facc15', '#facc15', 0.6);
      const h = box(0.55, 0.12, 0.12, '#facc15', '#facc15', 0.6);
      h.position.y = 0.2;
      g.add(v, h);
      break;
    }
    case 'abyss_greatsword': {
      const hilt = box(0.14, 0.32, 0.14, '#18181b');
      const guard = box(0.48, 0.1, 0.18, '#facc15');
      guard.position.y = 0.16;
      const blade = box(0.24, 1.35, 0.1, '#dc2626', '#ef4444', 0.8);
      blade.position.y = 0.85;
      g.add(hilt, guard, blade);
      break;
    }
    case 'taiji_orb': {
      const bHalf = box(0.22, 0.38, 0.38, '#111827');
      bHalf.position.x = -0.11;
      const wHalf = box(0.22, 0.38, 0.38, '#f8fafc', '#facc15', 0.45);
      wHalf.position.x = 0.11;
      g.add(bHalf, wHalf);
      break;
    }
    case 'club':
    case 'straw_lance':
    case 'speed_baton': {
      const baton = box(0.14, 0.85, 0.14, accentColor, accentColor, 0.35);
      baton.position.y = 0.3;
      g.add(baton);
      break;
    }
    case 'glitch_claw':
    case 'glitch_orb': {
      const orb = box(0.28, 0.28, 0.28, accentColor, accentColor, 0.85);
      orb.rotation.set(0.4, 0.4, 0);
      g.add(orb);
      break;
    }
    default: {
      const fist = box(0.22, 0.22, 0.22, accentColor, accentColor, 0.4);
      g.add(fist);
      break;
    }
  }
  return g;
}

function buildHat(hatType, accentColor, hairColor) {
  const g = new THREE.Group();
  if (!hatType || hatType === 'none') return g;
  switch (hatType) {
    case 'demon_horns':
    case 'loki_horns':
    case 'dragon_horns': {
      const hornColor = hatType === 'loki_horns' ? '#eab308' : '#ef4444';
      const l = box(0.12, 0.38, 0.12, hornColor, hornColor, 0.4);
      const r = box(0.12, 0.38, 0.12, hornColor, hornColor, 0.4);
      l.position.set(-0.24, 0.44, 0.05);
      r.position.set(0.24, 0.44, 0.05);
      l.rotation.z = 0.35;
      r.rotation.z = -0.35;
      g.add(l, r);
      break;
    }
    case 'crown':
    case 'halo': {
      const crown = box(0.68, 0.18, 0.68, '#facc15', '#facc15', 0.65);
      crown.position.y = 0.4;
      g.add(crown);
      break;
    }
    case 'mouse_ears':
    case 'cat_ears':
    case 'wolf_ears':
    case 'goblin_ears': {
      const earColor = hatType === 'goblin_ears' ? '#22c55e' : hairColor;
      const l = box(0.22, 0.22, 0.1, earColor);
      const r = box(0.22, 0.22, 0.1, earColor);
      l.position.set(-0.3, 0.36, 0);
      r.position.set(0.3, 0.36, 0);
      g.add(l, r);
      break;
    }
    case 'fedora':
    case 'samurai_helm':
    case 'knight_helm':
    case 'helmet': {
      const brim = box(0.84, 0.08, 0.84, accentColor);
      brim.position.y = 0.32;
      const top = box(0.58, 0.24, 0.58, hairColor);
      top.position.y = 0.46;
      g.add(brim, top);
      break;
    }
    case 'bsod_screen': {
      const screen = box(0.76, 0.68, 0.72, '#1d4ed8', '#3b82f6', 0.75);
      const sadFace = box(0.4, 0.14, 0.74, '#ffffff', '#ffffff', 0.8);
      sadFace.position.y = 0.06;
      g.add(screen, sadFace);
      break;
    }
    case 'nurse_cap': {
      const cap = box(0.52, 0.2, 0.24, '#ffffff');
      cap.position.y = 0.38;
      const cross = box(0.14, 0.14, 0.26, '#ef4444');
      cross.position.y = 0.38;
      g.add(cap, cross);
      break;
    }
    case 'visor':
    case 'sunglasses':
    case 'glasses': {
      const glass = box(0.64, 0.16, 0.14, '#00e5ff', '#00e5ff', 0.65);
      glass.position.set(0, 0.04, 0.3);
      g.add(glass);
      break;
    }
    default: {
      const band = box(0.66, 0.14, 0.66, accentColor, accentColor, 0.35);
      band.position.y = 0.28;
      g.add(band);
      break;
    }
  }
  return g;
}

function buildPet(petType) {
  const g = new THREE.Group();
  const isDog = petType === 'bubu_dog';
  const bodyColor = isDog ? '#d6d3d1' : '#94a3b8';
  const body = box(0.36, 0.28, 0.48, bodyColor);
  body.position.y = 0.22;
  const head = box(0.32, 0.3, 0.32, bodyColor);
  head.position.set(0, 0.42, 0.24);
  const earL = box(0.1, 0.14, 0.08, isDog ? '#292524' : '#64748b');
  const earR = earL.clone();
  earL.position.set(-0.12, 0.6, 0.24);
  earR.position.set(0.12, 0.6, 0.24);
  const eyeL = box(0.06, 0.06, 0.04, '#111827');
  const eyeR = eyeL.clone();
  eyeL.position.set(-0.08, 0.44, 0.4);
  eyeR.position.set(0.08, 0.44, 0.4);
  g.add(body, head, earL, earR, eyeL, eyeR);
  return g;
}

/**
 * Builds a complete hierarchical Voxel character / monster model with named pivots
 * and returns { group, clips } ready for Three.js AnimationMixer.
 */
export function buildVoxelCharacter(template) {
  const v = template.voxel || {
    bodyColor: '#e60012',
    accentColor: '#ffe600',
    headColor: '#f5d0a9',
    hairColor: '#18181b',
    weapon: 'none',
    hat: 'none',
    scale: 1.0
  };

  const scale = v.scale || 1.0;
  const root = new THREE.Group();
  root.name = `Voxel_${template.id}`;

  const bodyPivot = new THREE.Group();
  bodyPivot.name = 'BodyPivot';
  bodyPivot.position.y = 0.6;
  root.add(bodyPivot);

  // Special Slime silhouette
  if (v.hat === 'slime') {
    const slimeOuter = box(0.95, 0.72, 0.95, v.bodyColor, v.bodyColor, 0.2);
    slimeOuter.position.y = 0.1;
    const core = box(0.45, 0.35, 0.45, v.accentColor);
    core.position.y = 0.08;
    const eyeL = box(0.12, 0.12, 0.08, '#111827');
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.22, 0.16, 0.48);
    eyeR.position.set(0.22, 0.16, 0.48);
    bodyPivot.add(slimeOuter, core, eyeL, eyeR);
  } else {
    // Torso
    const torso = box(0.68, 0.74, 0.42, v.bodyColor);
    torso.position.y = 0.37;
    bodyPivot.add(torso);

    // Chest Accent Stripe
    const stripe = box(0.46, 0.24, 0.44, v.accentColor, v.accentColor, 0.25);
    stripe.position.y = 0.44;
    bodyPivot.add(stripe);

    // Optional Cape
    if (v.capeColor) {
      const cape = box(0.72, 0.86, 0.08, v.capeColor);
      cape.position.set(0, 0.28, -0.26);
      cape.rotation.x = 0.12;
      bodyPivot.add(cape);
    }

    // Head Pivot
    const headPivot = new THREE.Group();
    headPivot.name = 'HeadPivot';
    headPivot.position.set(0, 1.06, 0);
    bodyPivot.add(headPivot);

    const head = box(0.62, 0.62, 0.62, v.headColor);
    headPivot.add(head);

    // Hair cap
    if (v.hat !== 'bsod_screen') {
      const hairTop = box(0.66, 0.18, 0.66, v.hairColor);
      hairTop.position.y = 0.26;
      const hairBack = box(0.66, 0.48, 0.14, v.hairColor);
      hairBack.position.set(0, 0.08, -0.28);
      headPivot.add(hairTop, hairBack);

      // Eyes
      const eyeColor = template.isBoss || template.isMidBoss ? '#ff0022' : '#111827';
      const eyeL = box(0.11, 0.11, 0.05, eyeColor, template.isBoss ? '#ff0022' : null, 0.9);
      const eyeR = eyeL.clone();
      eyeL.position.set(-0.15, 0.02, 0.31);
      eyeR.position.set(0.15, 0.02, 0.31);
      headPivot.add(eyeL, eyeR);
    }

    const hat = buildHat(v.hat, v.accentColor, v.hairColor);
    headPivot.add(hat);

    // Left Arm
    const armL = new THREE.Group();
    armL.name = 'ArmLPivot';
    armL.position.set(-0.48, 0.66, 0);
    const armLMesh = box(0.24, 0.64, 0.24, v.bodyColor);
    armLMesh.position.y = -0.24;
    armL.add(armLMesh);
    bodyPivot.add(armL);

    // Right Arm + Weapon
    const armR = new THREE.Group();
    armR.name = 'ArmRPivot';
    armR.position.set(0.48, 0.66, 0);
    const armRMesh = box(0.24, 0.64, 0.24, v.bodyColor);
    armRMesh.position.y = -0.24;
    armR.add(armRMesh);

    if (v.weapon && v.weapon !== 'none') {
      const weapon = buildWeapon(v.weapon, v.accentColor);
      weapon.name = 'WeaponPivot';
      weapon.position.set(0, -0.48, 0.24);
      weapon.rotation.x = Math.PI * 0.28;
      armR.add(weapon);
    }
    bodyPivot.add(armR);

    // Legs
    const legL = new THREE.Group();
    legL.name = 'LegLPivot';
    legL.position.set(-0.18, 0.6, 0);
    const legLMesh = box(0.24, 0.6, 0.26, '#18181b');
    legLMesh.position.y = -0.3;
    legL.add(legLMesh);

    const legR = new THREE.Group();
    legR.name = 'LegRPivot';
    legR.position.set(0.18, 0.6, 0);
    const legRMesh = box(0.24, 0.6, 0.26, '#18181b');
    legRMesh.position.y = -0.3;
    legR.add(legRMesh);

    root.add(legL, legR);
  }

  // Optional Pet (BUBU / Udon)
  if (v.pet) {
    const pet = buildPet(v.pet);
    pet.name = 'PetCompanion';
    pet.position.set(-0.92, 0, 0.35);
    root.add(pet);
  }

  // Ground selection / status aura ring
  const ringGeo = new THREE.RingGeometry(0.58, 0.72, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: template.isBoss ? '#ff0022' : '#ffe600',
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.0
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.name = 'AuraRing';
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  root.add(ring);

  root.scale.setScalar(scale);

  const clips = createStandardVoxelClips();
  return { group: root, clips };
}

export function createStandardVoxelClips() {
  const idle = new THREE.AnimationClip('Idle', 1.2, [
    new THREE.VectorKeyframeTrack('BodyPivot.position', [0, 0.6, 1.2], [0, 0.6, 0, 0, 0.67, 0, 0, 0.6, 0]),
    new THREE.NumberKeyframeTrack('ArmRPivot.rotation[x]', [0, 0.6, 1.2], [0, -0.22, 0]),
    new THREE.NumberKeyframeTrack('ArmLPivot.rotation[x]', [0, 0.6, 1.2], [0, 0.18, 0])
  ]);

  const attack = new THREE.AnimationClip('Attack', 0.55, [
    new THREE.VectorKeyframeTrack('BodyPivot.position', [0, 0.22, 0.36, 0.55], [0, 0.6, 0, 0, 0.72, 0.55, 0, 0.64, 0.75, 0, 0.6, 0]),
    new THREE.NumberKeyframeTrack('ArmRPivot.rotation[x]', [0, 0.18, 0.32, 0.55], [0, -1.65, 0.65, 0]),
    new THREE.NumberKeyframeTrack('BodyPivot.rotation[x]', [0, 0.25, 0.55], [0, 0.25, 0])
  ]);

  const ultimate = new THREE.AnimationClip('Ultimate', 1.0, [
    new THREE.VectorKeyframeTrack('BodyPivot.position', [0, 0.35, 0.65, 1.0], [0, 0.6, 0, 0, 1.25, 0, 0, 0.95, 0.4, 0, 0.6, 0]),
    new THREE.NumberKeyframeTrack('ArmRPivot.rotation[x]', [0, 0.35, 0.7, 1.0], [0, -2.6, 0.4, 0]),
    new THREE.NumberKeyframeTrack('ArmLPivot.rotation[x]', [0, 0.35, 0.7, 1.0], [0, -2.6, 0.2, 0])
  ]);

  const hit = new THREE.AnimationClip('Hit', 0.38, [
    new THREE.VectorKeyframeTrack('BodyPivot.position', [0, 0.12, 0.38], [0, 0.6, 0, 0, 0.6, -0.35, 0, 0.6, 0]),
    new THREE.NumberKeyframeTrack('BodyPivot.rotation[x]', [0, 0.14, 0.38], [0, -0.45, 0])
  ]);

  const die = new THREE.AnimationClip('Die', 0.5, [
    new THREE.NumberKeyframeTrack('BodyPivot.rotation[x]', [0, 0.5], [0, -Math.PI / 2]),
    new THREE.VectorKeyframeTrack('BodyPivot.position', [0, 0.5], [0, 0.6, 0, 0, 0.18, -0.4])
  ]);

  return { Idle: idle, Attack: attack, Ultimate: ultimate, Hit: hit, Die: die };
}
