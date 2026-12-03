import test from 'node:test';
import assert from 'node:assert/strict';

import {
  HERO_POOL,
  GATE_STAGES,
  MONSTER_POOL,
  MID_BOSS_POOL,
  FINAL_BOSS_TEMPLATE,
  getAllUnitTemplates
} from '../src/data/gameData.js';
import { createInitialGameState } from '../src/core/GameState.js';
import {
  BattleEngine,
  generateEnemyTeam,
  prepareUnitsForStage,
  waitCancellable
} from '../src/core/BattleEngine.js';

function createMockHud() {
  return {
    logs: [],
    cutIns: [],
    skipVisible: false,
    commandMenuOpen: false,
    addLog(msg) { this.logs.push(msg); },
    triggerCutIn(icon, name, sub, style) { this.cutIns.push({ icon, name, sub, style }); },
    spawnFloatingText() {},
    setSkipButtonVisible(v) { this.skipVisible = v; },
    showCommandMenu() { this.commandMenuOpen = true; },
    hideCommandMenu() { this.commandMenuOpen = false; },
    updateControls() {},
    updateAll() {},
    updateAtbBar() {}
  };
}

test('All 8 Gate stages generate original monsters/mid-bosses with no hero mirrors', () => {
  const heroIds = new Set(HERO_POOL.map((h) => h.id));
  assert.equal(GATE_STAGES.length, 8);

  for (let stage = 1; stage <= 8; stage++) {
    const state = createInitialGameState();
    const cfg = generateEnemyTeam(state, stage);
    assert.ok(cfg.preDialogue.length >= 2, `Stage ${stage} should have preDialogue`);
    assert.ok(cfg.postDialogue.length >= 1, `Stage ${stage} should have postDialogue`);
    assert.ok(state.enemyRoster.length >= 2, `Stage ${stage} should have enemies`);

    state.enemyRoster.forEach((enemy) => {
      assert.ok(!heroIds.has(enemy.id), `Stage ${stage} enemy ${enemy.id} must not be a mirror hero`);
      assert.ok(enemy.voxel, `Enemy ${enemy.id} must have a voxel appearance recipe`);
    });

    if (stage >= 4 && stage <= 7) {
      assert.ok(state.enemyRoster.some((e) => e.isMidBoss), `Stage ${stage} should have a Mid-Boss`);
    }
    if (stage === 8) {
      assert.equal(state.enemyRoster[0].id, FINAL_BOSS_TEMPLATE.id);
      assert.equal(state.enemyRoster[0].hp, 3200);
      assert.equal(state.enemyRoster[0].shield, 1000);
    }
  }
});

test('Every unit template has valid voxel configuration', () => {
  const all = getAllUnitTemplates();
  assert.ok(all.length >= 30);
  for (const tpl of all) {
    assert.ok(tpl.voxel && tpl.voxel.bodyColor, `Missing voxel config for ${tpl.id}`);
  }
});

test('Stage 5 triggers fixed Nemesis event automatically on battle start', () => {
  const state = createInitialGameState();
  state.currentStage = 5;
  state.playerRoster.push({ ...HERO_POOL[0], traits: [...HERO_POOL[0].traits], stars: 1, baseHp: 680, baseAtk: 64 });
  generateEnemyTeam(state, 5);

  let nemesisTriggered = false;
  const hud = createMockHud();
  const engine = new BattleEngine(state, {
    sceneCtrl: null,
    hud,
    onNemesisEvent: () => { nemesisTriggered = true; }
  });

  engine.startBattle();
  assert.equal(nemesisTriggered, true);
  assert.equal(engine.phase, 'PAUSED_FOR_EVENT');

  engine.resumeFromEvent();
  assert.equal(engine.phase, 'GAUGE_FILLING');
});

test('ATB fills over time, pauses for manual input, and resolves skippable ultimate cleanly', async () => {
  const state = createInitialGameState();
  const shijie = HERO_POOL.find((h) => h.id === 'shijie_sis');
  state.playerRoster.push({ ...shijie, traits: [...shijie.traits], stars: 1, baseHp: shijie.hp, baseAtk: shijie.atk });
  generateEnemyTeam(state, 1);

  const hud = createMockHud();
  let skipAborted = false;
  const mockScene = {
    syncRosters: async () => {},
    setHighlights: () => {},
    setCinematicDim: () => {},
    playUnitAnim: () => {},
    getUnitWorldPos: () => ({ clone: () => ({ add: () => ({}) }) }),
    cameraDirector: { focusActor: () => {}, focusAction: () => {}, setOverview: () => {}, shake: () => {} },
    vfx: { spawnBurst: () => {}, fastForwardAll: () => {} }
  };

  const engine = new BattleEngine(state, {
    sceneCtrl: mockScene,
    hud,
    playUltimateFn: async ({ signal }) => {
      const completed = await waitCancellable(2000, signal, 1);
      skipAborted = !completed;
    }
  });

  engine.startBattle();
  // Give player full MP so ultimate is ready
  state.playerRoster[0].mp = state.playerRoster[0].maxMp;
  state.playerRoster[0].atb = 98;

  // Tick ATB to reach 100
  engine.tick(0.2);
  assert.equal(engine.phase, 'WAITING_PLAYER_INPUT');
  assert.equal(hud.commandMenuOpen, true);

  const enemyBeforeHp = state.enemyRoster[0].hp;
  // Trigger ultimate manually and immediately skip it
  engine.submitPlayerAction('ultimate');
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(hud.skipVisible, true);

  engine.skipCurrentUltimate();
  await new Promise((r) => setTimeout(r, 40));

  assert.equal(skipAborted, true, 'Ultimate cinematic should abort immediately on skip');
  assert.equal(hud.skipVisible, false, 'Skip button must hide after skip');
  assert.ok(state.enemyRoster[0].hp < enemyBeforeHp, 'Ultimate damage must still resolve after skip');
  assert.ok(state.seenUlts.size === 1, 'Seen ultimate should be recorded for auto-skip');
});

test('Stage 8 Yang Shou Zheng triggers Phase 2 (100% of 100%) below 50% HP', () => {
  const state = createInitialGameState();
  state.currentStage = 8;
  const dv = HERO_POOL.find((h) => h.id === 'dv');
  state.playerRoster.push({ ...dv, traits: [...dv.traits], stars: 3, baseHp: 3000, baseAtk: 200 });
  generateEnemyTeam(state, 8);
  prepareUnitsForStage(state);

  const hud = createMockHud();
  const engine = new BattleEngine(state, { sceneCtrl: null, hud });
  const boss = state.enemyRoster[0];
  const initialAtk = boss.atk;

  // Deal 2800 true damage (bypasses 1000 shield) -> brings 3200 HP down to 400 (<= 50%)
  engine.dealDamage(state.playerRoster[0], boss, 2800, true);
  assert.equal(boss.phase2Triggered, true);
  assert.equal(boss.shield, 1800, 'Boss should gain +800 shield on top of existing 1000');
  assert.ok(boss.atk > initialAtk, 'Boss ATK should increase by 35%');
});
