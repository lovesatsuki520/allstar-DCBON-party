import './styles/p5.css';
import { createInitialGameState, MAX_STAGE } from './core/GameState.js';
import {
  BattleEngine,
  generateEnemyTeam,
  prepareUnitsForStage,
  resetCurrentEnemyStage,
  getStageConfig
} from './core/BattleEngine.js';
import { BattleScene } from './three/BattleScene.js';
import { playUltimateCinematic } from './three/UltimatesRegistry.js';
import { HudManager } from './ui/HudManager.js';
import { ModalManager } from './ui/ModalManager.js';

const state = createInitialGameState();

const canvasContainer = document.getElementById('threeCanvasContainer');
let engine = null;

const sceneCtrl = new BattleScene(canvasContainer, (clickedUnit) => {
  if (engine && !clickedUnit.isAlly) {
    engine.selectTarget(clickedUnit);
  }
});

const hud = new HudManager(state, sceneCtrl, {
  onMoveUnit: (idx, dir) => {
    if (state.isBattling) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= state.playerRoster.length) return;
    const tmp = state.playerRoster[idx];
    state.playerRoster[idx] = state.playerRoster[targetIdx];
    state.playerRoster[targetIdx] = tmp;
    prepareUnitsForStage(state);
    sceneCtrl.syncRosters(state.playerRoster, state.enemyRoster);
    hud.updateAll();
  }
});

const modals = new ModalManager(state, hud, {
  onDraftComplete: () => {
    enterStagePrep(state.currentStage, true);
  },
  onNemesisResolved: () => {
    engine.resumeFromEvent();
  },
  onReportProceed: (isWin) => {
    if (!isWin && state.playerLives <= 0) {
      initNewGame();
      return;
    }
    if (isWin) {
      const finishedCfg = getStageConfig(state.currentStage);
      modals.showDialogue(finishedCfg.postDialogue, () => {
        if (state.currentStage >= MAX_STAGE) {
          initNewGame();
        } else {
          state.currentStage++;
          modals.showHeroDraft(
            `🎉 關閉第 ${state.currentStage - 1} 關傳送門！招募或升星獵人`,
            `選擇完畢後將獲得海克斯增幅 3 選 1 ${state.bonusAugmentPending > 0 ? '(含宿敵死鬥額外獎勵!)' : ''}`,
            false
          );
        }
      });
    } else {
      prepareUnitsForStage(state);
      resetCurrentEnemyStage(state);
      sceneCtrl.syncRosters(state.playerRoster, state.enemyRoster);
      hud.updateAll();
      hud.addLog(`🔄 <strong>敵方已滿血重置，請調整站位後再次挑戰 STAGE ${state.currentStage}！</strong>`);
    }
  }
});

engine = new BattleEngine(state, {
  sceneCtrl,
  hud,
  playUltimateFn: playUltimateCinematic,
  onBattleEnd: (isWin) => modals.showBattleReportModal(isWin),
  onNemesisEvent: () => modals.showNemesisChoiceModal()
});

function enterStagePrep(stage, showPreDialogue = true) {
  const stageCfg = generateEnemyTeam(state, stage);
  prepareUnitsForStage(state);
  sceneCtrl.applyStageTheme(stageCfg);
  sceneCtrl.syncRosters(state.playerRoster, state.enemyRoster);
  hud.updateAll();

  if (showPreDialogue && stageCfg.preDialogue) {
    modals.showDialogue(stageCfg.preDialogue);
  }
}

function initNewGame() {
  Object.assign(state, createInitialGameState());
  const logBox = document.getElementById('battleLog');
  if (logBox) {
    logBox.innerHTML = '<div class="log-entry">🌌 <strong>《DC BON 全明星戰棋》V5 3D 體素大改版【柏克預言・異界傳送門】</strong>啟動！支援 ATB 半即時手動選招、3D 體素必殺技與 Space 一鍵略過！</div>';
  }
  const stageCfg = generateEnemyTeam(state, 1);
  sceneCtrl.applyStageTheme(stageCfg);
  sceneCtrl.syncRosters(state.playerRoster, state.enemyRoster);
  hud.updateAll();

  modals.showDialogue(stageCfg.preDialogue, () => {
    modals.showHeroDraft(
      '選擇你的覺醒初始獵人 (STAGE 1 / 8)',
      '挑選 1 位 DC BON 成員迎戰柏克佬預言引發的 E 級傳送門魔物！',
      true
    );
  });
}

// Wire DOM Controls
document.getElementById('startBattleBtn').onclick = () => engine.startBattle();
document.getElementById('autoBtn').onclick = () => engine.toggleAutoBattle();
document.getElementById('speedBtn').onclick = () => {
  state.battleSpeedMult = state.battleSpeedMult === 1 ? 2 : 1;
  hud.updateControls();
};
document.getElementById('resetBtn').onclick = () => {
  document.getElementById('confirmResetModal').classList.remove('hidden');
};
document.getElementById('confirmResetYes').onclick = () => {
  document.getElementById('confirmResetModal').classList.add('hidden');
  initNewGame();
};
document.getElementById('confirmResetNo').onclick = () => {
  document.getElementById('confirmResetModal').classList.add('hidden');
};

document.getElementById('cmdBasicBtn').onclick = () => engine.submitPlayerAction('basic');
document.getElementById('cmdUltBtn').onclick = () => engine.submitPlayerAction('ultimate');
document.getElementById('skipUltBtn').onclick = () => engine.skipCurrentUltimate();

const autoSkipCheckbox = document.getElementById('autoSkipSeenCheckbox');
if (autoSkipCheckbox) {
  autoSkipCheckbox.onchange = (e) => {
    state.autoSkipSeenUlts = e.target.checked;
  };
}

document.getElementById('codexBtn').onclick = () => modals.openCodex();
document.getElementById('codexCloseBtn').onclick = () => modals.closeCodex();
['heroes', 'monsters', 'traits', 'augments'].forEach((tab) => {
  const btn = document.getElementById(`tab_${tab}`);
  if (btn) btn.onclick = () => modals.renderCodexTab(tab);
});

// Keyboard shortcuts: Space to skip ultimate animation, 1/2 for manual actions
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    const skipBtn = document.getElementById('skipUltBtn');
    if (skipBtn && !skipBtn.classList.contains('hidden')) {
      e.preventDefault();
      engine.skipCurrentUltimate();
    }
  } else if (e.key === '1') {
    engine.submitPlayerAction('basic');
  } else if (e.key === '2') {
    engine.submitPlayerAction('ultimate');
  }
});

// Main 60fps Game & Three.js Loop
let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  engine.tick(dt);
  sceneCtrl.update(dt, state.battleSpeedMult);
  hud.sync3DUnitOverlays(engine.activeActor);
  if (state.isBattling) {
    hud.updateAtbBar(engine.activeActor);
  }
}

initNewGame();
requestAnimationFrame(animate);
