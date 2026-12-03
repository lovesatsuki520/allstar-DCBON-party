import {
  HERO_POOL,
  FUSED_HERO_TEMPLATE,
  FINAL_BOSS_TEMPLATE,
  MONSTER_POOL,
  MID_BOSS_POOL,
  GATE_STAGES,
  getTemplateById
} from '../data/gameData.js';
import { MAX_STAGE, MAX_STARS } from './GameState.js';

export function waitCancellable(ms, signal, speedMult = 1) {
  return new Promise((resolve) => {
    if (signal?.aborted) { resolve(false); return; }
    const scaledMs = Math.max(20, Math.round(ms / Math.max(0.5, speedMult)));
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, scaledMs);
    const onAbort = () => { clearTimeout(timer); resolve(false); };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function getActiveSynergies(roster) {
  const counts = {};
  roster.forEach((u) => {
    (u.traits || []).forEach((t) => {
      const weight = (u.traitWeight && u.traitWeight[t]) ? u.traitWeight[t] : 1;
      counts[t] = (counts[t] || 0) + weight;
    });
  });
  return counts;
}

export function getStageConfig(stage) {
  return GATE_STAGES[Math.max(0, Math.min(GATE_STAGES.length - 1, stage - 1))];
}

export function syncBaemonTransformation(state) {
  const hasBaemon = state.playerAugments.some((a) => a.id === 'aug_baemon');
  state.playerRoster.forEach((u) => {
    if (u.id === 'stock_opp') {
      if (hasBaemon) {
        u.traits = ['狂熱信仰'];
        u.icon = '👾';
        u.skillTarget = 'all_allies';
        u.skillName = '寶怪應援・SHEESH打Call';
        u.skillDesc = '【寶怪回歸轉職】捨棄華爾街空頭，化身為狂熱寶怪粉絲！揮舞手燈為我方全體回復 145 點生命值、附加 100 護盾並使全體隊友攻速 (SPD) 提升 +18！';
      } else {
        u.traits = ['華爾街空頭'];
        u.icon = '📈';
        u.skillTarget = 'single_enemy';
        u.skillName = '百倍槓桿爆倉';
        u.skillDesc = '投下金融核彈！隨機觸發【牛市暴漲】(全隊攻擊+25% 並轟炸敵方全體) 或【割韭菜】(吸取敵方最高血量者 165% 傷害轉為自身生命)。';
      }
    }
  });
}

export function generateEnemyTeam(state, stage) {
  const stageCfg = getStageConfig(stage);
  const scale = stageCfg.scale || 1.0;

  state.enemyRoster = stageCfg.enemies.map((enemyId, idx) => {
    const tpl = getTemplateById(enemyId) || MONSTER_POOL.goblin_leek;
    const isFinalBoss = tpl.id === 'boss_yeung';
    const hp = isFinalBoss ? tpl.hp : Math.round(tpl.hp * scale);
    const atk = isFinalBoss ? tpl.atk : Math.round(tpl.atk * scale);
    const shield = tpl.shield ? Math.round(tpl.shield * (isFinalBoss ? 1 : scale)) : 0;

    return {
      ...tpl,
      traits: [...(tpl.traits || [])],
      stars: tpl.stars || (stage >= 6 ? 2 : 1),
      baseHp: hp,
      baseAtk: atk,
      maxHp: hp,
      hp,
      ghostHp: hp,
      shield,
      initialShield: shield,
      atk,
      spd: tpl.spd,
      curSpd: tpl.spd,
      mp: 0,
      maxMp: tpl.noMpHero ? 0 : (tpl.lockedMaxMp || tpl.maxMp || 80),
      atb: idx * 8, // Slight stagger for clean ATB turn order
      isAlly: false,
      isBoss: Boolean(tpl.isBoss),
      isMidBoss: Boolean(tpl.isMidBoss),
      phase2Triggered: false,
      inRitual: false,
      ritualCount: 0,
      sisMarks: 0,
      basicAtkCount: 0,
      hadTeammatesAtStart: stageCfg.enemies.length > 1,
      initialBattleAtk: atk,
      initialBattleSpd: tpl.spd,
      stats: { dmgDealt: 0, dmgTaken: 0, healed: 0 }
    };
  });

  return stageCfg;
}

export function resetCurrentEnemyStage(state) {
  state.enemyRoster.forEach((e, idx) => {
    e.hp = e.maxHp;
    e.ghostHp = e.maxHp;
    e.shield = e.initialShield || 0;
    e.atk = e.initialBattleAtk || e.atk;
    e.curSpd = e.initialBattleSpd || e.spd;
    e.mp = 0;
    e.atb = idx * 8;
    e.phase2Triggered = false;
    e.sisMarks = 0;
    e.vulnerableBonus = 0;
    e.spdDebuffTurns = 0;
    e.freetedSlowTurns = 0;
    e.stats = { dmgDealt: 0, dmgTaken: 0, healed: 0 };
  });
}

export function prepareUnitsForStage(state) {
  syncBaemonTransformation(state);
  const syn = getActiveSynergies(state.playerRoster);
  const hasAug = (id) => state.playerAugments.some((a) => a.id === id);
  const hasAwakenedDcTesla = state.playerRoster.some((u) => u.id === 'dc_tesla' && u.stars >= 3);
  const hasAwakenedFused = state.playerRoster.some((u) => u.id === 'andy_opp_fused' && u.stars >= 3);

  state.playerRoster.forEach((u, idx) => {
    let maxHp = u.baseHp;
    let atk = u.baseAtk;
    let spd = u.spd;
    let startMp = 0;
    let startShield = 0;

    if ((syn['S.I.S'] || 0) >= 3 && u.traits.includes('S.I.S')) {
      maxHp = Math.round(maxHp * 1.25);
      atk = Math.round(atk * 1.25);
    }
    if ((syn['3幻神'] || 0) >= 2) { atk = Math.round(atk * 1.15); spd += 12; }
    if ((syn['3幻神'] || 0) >= 3) { maxHp = Math.round(maxHp * 1.2); atk = Math.round(atk * 1.25); }
    if ((syn['華爾街空頭'] || 0) >= 2) { atk = Math.round(atk * 1.2); }
    if ((syn['科技代碼'] || 0) >= 2) { startMp += 30; }
    if ((syn['狂熱信仰'] || 0) >= 2) { maxHp = Math.round(maxHp * 1.2); }

    const bigBossCount = syn['大佬時代'] || 0;
    if (bigBossCount >= 3) maxHp = Math.round(maxHp * 1.20);
    else if (bigBossCount === 2 && u.traits.includes('大佬時代')) maxHp = Math.round(maxHp * 1.15);
    else if (bigBossCount === 1 && u.traits.includes('大佬時代')) maxHp = Math.round(maxHp * 1.10);

    const petSingleBar = (syn['貓狗領導'] || 0) >= 2 && u.traits.includes('貓狗領導');
    if (u.id === 'st_sis') spd += 15;
    if (u.id === 'icy_sis') atk = Math.round(atk * 1.25);
    if (u.id === 'freeted' && u.stars >= 3) spd = Math.round(spd * 1.25);
    if (hasAwakenedDcTesla) atk = Math.round(atk * 1.35);
    if (u.id === 'dvp' && u.stars >= 3) startShield += 350;
    if (hasAwakenedFused) startShield += 250;

    if (hasAug('aug_3god')) {
      maxHp += 150;
      if (u.traits.includes('3幻神')) startMp += 40;
    }
    if (hasAug('aug_youth')) {
      spd += 25;
      atk = Math.round(atk * 1.18);
    }
    if (hasAug('aug_shield') && idx === 0) {
      maxHp += 350;
      startShield += 250;
    }
    if (hasAug('aug_leverage') && idx > 0) {
      startMp += 30;
      maxHp = Math.round(maxHp * 0.75);
    }

    const fatherCount = syn['父親大人'] || 0;
    if (fatherCount >= 2 && u.traits.includes('父親大人')) startShield += Math.round(maxHp * 0.20);
    else if (fatherCount === 1 && u.traits.includes('父親大人')) startShield += Math.round(maxHp * 0.10);

    const unitMaxMp = u.noMpHero ? 0 : (u.lockedMaxMp || u.maxMp);

    u.maxHp = maxHp;
    u.hp = maxHp;
    u.ghostHp = maxHp;
    u.shield = startShield;
    u.atk = atk;
    u.curSpd = spd;
    u.maxMp = unitMaxMp;
    u.mp = u.noMpHero ? 0 : Math.min(unitMaxMp, startMp);
    u.atb = 15 + idx * 5;
    u.isAlly = true;
    u.inRitual = (u.id === 'andy' && state.playerRoster.length > 1);
    u.ritualCount = (u.id === 'andy') ? (hasAug('aug_oil') ? 1 : 0) : 0;
    u.sisMarks = 0;
    u.vulnerableBonus = 0;
    u.petSingleBar = petSingleBar;
    u.isWeakened = false;
    u.isDemonized = false;
    u.immuneDebuff = false;
    u.basicAtkCount = 0;
    u.dcMode = (u.id === 'dc_tesla' && u.stars >= 3) ? 'BOTH' : null;
    u.dcCritBonus = (u.id === 'dc_tesla' && u.stars >= 3) ? 0.25 : 0;
    u.bDogTransferActive = false;
    u.hadTeammatesAtStart = state.playerRoster.length > 1;
    u.initialBattleAtk = atk;
    u.initialBattleSpd = spd;
    u.stats = { dmgDealt: 0, dmgTaken: 0, healed: 0 };
  });
}

export class BattleEngine {
  constructor(state, { sceneCtrl, hud, onBattleEnd, onNemesisEvent, playUltimateFn = null }) {
    this.state = state;
    this.sceneCtrl = sceneCtrl;
    this.hud = hud;
    this.onBattleEnd = onBattleEnd;
    this.onNemesisEvent = onNemesisEvent;
    this.playUltimateFn = playUltimateFn;

    // Phase: 'IDLE' | 'GAUGE_FILLING' | 'WAITING_PLAYER_INPUT' | 'EXECUTING_ACTION' | 'PAUSED_FOR_EVENT'
    this.phase = 'IDLE';
    this.activeActor = null;
    this.selectedTarget = null;
    this.currentAbortController = null;
    this.playerActionResolver = null;
  }

  startBattle() {
    const s = this.state;
    if (s.isBattling || s.playerRoster.length === 0) return;

    s.isBattling = true;
    s.isPausedForEvent = false;
    s.battleComboLogs = [];
    s.bankruptAvailable = s.playerAugments.some((a) => a.id === 'aug_bankrupt');
    s.overdriveActive = false;
    s.totalActionsCount = 0;
    s.battleStartTime = Date.now();

    prepareUnitsForStage(s);
    resetCurrentEnemyStage(s);

    const stageCfg = getStageConfig(s.currentStage);
    this.hud.addLog(`🔔 <strong>=== STAGE ${s.currentStage} / ${MAX_STAGE}【${stageCfg.rank}・${stageCfg.name}】開戰！ ===</strong>`);

    if (s.playerAugments.some((a) => a.id === 'aug_glitch')) {
      this.hud.addLog(`💻 <span class="tag-nerf">🔴 Glitch 觸發</span> 敵方全體扣除 20% 現有生命與護盾，並減速 15 點！`);
      s.enemyRoster.forEach((e) => {
        e.hp = Math.max(1, Math.round(e.hp * 0.8));
        e.ghostHp = e.hp;
        e.shield = Math.round((e.shield || 0) * 0.8);
        if (!e.immuneDebuff) e.curSpd = Math.max(50, (e.curSpd || e.spd) - 15);
      });
    }

    this.phase = 'GAUGE_FILLING';
    this.activeActor = null;
    this.selectedTarget = this.getDefaultTarget(s.enemyRoster);
    this.sceneCtrl?.syncRosters(s.playerRoster, s.enemyRoster);
    this.hud.updateAll();

    // Stage 5 fixed Nemesis Event check right at battle start!
    if (stageCfg.hasFixedNemesisEvent && !s.nemesisEventCompleted) {
      s.nemesisEventCompleted = true;
      s.isPausedForEvent = true;
      this.phase = 'PAUSED_FOR_EVENT';
      this.hud.addLog(`🚨 <span class="tag-event">第 5 關固定宿敵事件</span> 華爾街赤字裂縫引發時空震盪！股票奧本海默與 Andy安迪正面碰頭！`);
      this.onNemesisEvent?.();
    }
  }

  resumeFromEvent() {
    this.state.isPausedForEvent = false;
    if (this.state.isBattling) {
      this.phase = 'GAUGE_FILLING';
      this.sceneCtrl?.syncRosters(this.state.playerRoster, this.state.enemyRoster);
      this.hud.updateAll();
    }
  }

  /** Called every animation frame with delta seconds */
  tick(dt) {
    const s = this.state;
    if (!s.isBattling || s.isPaused || s.isPausedForEvent) return;
    if (this.phase !== 'GAUGE_FILLING') return;

    const aliveAllies = s.playerRoster.filter((u) => u.hp > 0);
    const aliveEnemies = s.enemyRoster.filter((u) => u.hp > 0);

    if (aliveAllies.length === 0 || aliveEnemies.length === 0) {
      this.finishBattle(aliveAllies.length > 0);
      return;
    }

    // Overdrive check
    const elapsedSec = (Date.now() - s.battleStartTime) / 1000;
    if (!s.overdriveActive && s.playerAugments.some((a) => a.id === 'aug_overdrive') && (s.totalActionsCount >= 12 || elapsedSec >= 15)) {
      s.overdriveActive = true;
      s.battleComboLogs.push('🔥 觸發【伺服器過載 / 死線戰神】：全隊爆肝最終傷害 +50%');
      this.hud.addLog(`🔥 <span class="tag-buff">🟢 死線戰神・爆肝啟動</span> 全隊最終傷害永久提升 <strong>+50%</strong>！`);
    }

    // Advance ATB gauges proportional to curSpd
    const allAlive = [...aliveAllies, ...aliveEnemies];
    const fillRate = 0.28 * s.battleSpeedMult;
    let readyUnit = null;

    for (const u of allAlive) {
      u.atb = (u.atb || 0) + (u.curSpd || u.spd) * dt * fillRate;
      if (u.atb >= 100 && (!readyUnit || u.atb > readyUnit.atb)) {
        readyUnit = u;
      }
    }

    if (readyUnit) {
      readyUnit.atb = 0;
      this.beginUnitTurn(readyUnit);
    }
  }

  async beginUnitTurn(actor) {
    const s = this.state;
    this.activeActor = actor;
    this.phase = 'EXECUTING_ACTION';

    // Handle speed debuff recovery
    if (actor.spdDebuffTurns > 0) {
      actor.spdDebuffTurns--;
      if (actor.spdDebuffTurns === 0) actor.curSpd = (actor.curSpd || actor.spd) + 20;
    }
    if (actor.freetedSlowTurns > 0) {
      actor.freetedSlowTurns--;
      if (actor.freetedSlowTurns === 0) actor.curSpd = actor.initialBattleSpd || actor.spd;
    }

    // Andy ritual state
    if (actor.inRitual) {
      const teamAlive = (actor.isAlly ? s.playerRoster : s.enemyRoster).filter((u) => u.hp > 0);
      if (teamAlive.length <= 1) {
        actor.inRitual = false;
        this.hud.addLog(`🕯️ <strong>${actor.name}</strong> 因隊友全滅被迫提早現身參戰！`);
        await this.sceneCtrl?.syncRosters(s.playerRoster, s.enemyRoster);
      } else {
        const reqRitual = actor.stars >= 3 ? 2 : 3;
        this.hud.addLog(`🔮 <strong>${actor.name}</strong> 正在場外進行柏克末日儀式 (${actor.ritualCount}/${reqRitual})...`);
        this.phase = 'GAUGE_FILLING';
        return;
      }
    }

    const allies = actor.isAlly ? s.playerRoster : s.enemyRoster;
    const opponents = actor.isAlly ? s.enemyRoster : s.playerRoster;

    // DC齊發達 turn start Schrodinger form roll
    if (actor.id === 'dc_tesla' && actor.hp > 0) {
      this.processDcTeslaTurnStart(actor, allies);
    }

    // Ensure valid default target
    if (!this.selectedTarget || this.selectedTarget.hp <= 0 || this.selectedTarget.isAlly === actor.isAlly) {
      this.selectedTarget = this.getDefaultTarget(opponents);
    }

    let actionType = 'basic';
    let target = this.getDefaultTarget(opponents);

    if (actor.isAlly && !s.autoBattle) {
      // Pause ATB & wait for player manual choice (Attack / Ultimate / Target / toggle Auto)
      this.phase = 'WAITING_PLAYER_INPUT';
      this.sceneCtrl?.setHighlights(actor, this.selectedTarget);
      if (this.sceneCtrl) {
        this.sceneCtrl.cameraDirector.focusActor(this.sceneCtrl.getUnitWorldPos(actor), true);
      }
      this.hud.showCommandMenu(actor, this.selectedTarget);

      const choice = await new Promise((resolve) => {
        this.playerActionResolver = resolve;
      });
      this.playerActionResolver = null;
      this.hud.hideCommandMenu();

      actionType = choice.type;
      target = choice.target && choice.target.hp > 0 ? choice.target : this.getDefaultTarget(opponents);
    } else {
      // Auto mode or Enemy AI
      const canUlt = !actor.noMpHero && actor.mp >= actor.maxMp;
      actionType = canUlt ? 'ultimate' : 'basic';
      target = this.getDefaultTarget(opponents);
    }

    if (!target || !s.isBattling) {
      this.phase = 'GAUGE_FILLING';
      return;
    }

    this.phase = 'EXECUTING_ACTION';
    s.totalActionsCount++;
    await this.executeAction(actor, actionType, target, allies, opponents);

    this.checkAllFreeTedDemonize();
    await this.sceneCtrl?.syncRosters(s.playerRoster, s.enemyRoster);
    this.sceneCtrl?.setHighlights(null, null);
    this.hud.updateAll();

    // Check battle victory/defeat immediately after action
    const aliveAllies = s.playerRoster.filter((u) => u.hp > 0);
    const aliveEnemies = s.enemyRoster.filter((u) => u.hp > 0);
    if (aliveAllies.length === 0 || aliveEnemies.length === 0) {
      this.finishBattle(aliveAllies.length > 0);
      return;
    }

    this.activeActor = null;
    if (!s.isPausedForEvent) {
      this.phase = 'GAUGE_FILLING';
    }
  }

  submitPlayerAction(type) {
    if (this.phase !== 'WAITING_PLAYER_INPUT' || !this.playerActionResolver) return;
    if (type === 'ultimate' && (this.activeActor.noMpHero || this.activeActor.mp < this.activeActor.maxMp)) {
      return;
    }
    this.playerActionResolver({ type, target: this.selectedTarget });
  }

  selectTarget(unit) {
    if (!unit || unit.hp <= 0 || unit.isAlly) return;
    this.selectedTarget = unit;
    if (this.phase === 'WAITING_PLAYER_INPUT') {
      this.sceneCtrl?.setHighlights(this.activeActor, this.selectedTarget);
      this.hud.showCommandMenu(this.activeActor, this.selectedTarget);
    }
  }

  toggleAutoBattle() {
    this.state.autoBattle = !this.state.autoBattle;
    this.hud.updateControls();
    if (this.state.autoBattle && this.phase === 'WAITING_PLAYER_INPUT' && this.activeActor) {
      const canUlt = !this.activeActor.noMpHero && this.activeActor.mp >= this.activeActor.maxMp;
      this.submitPlayerAction(canUlt ? 'ultimate' : 'basic');
    }
  }

  skipCurrentUltimate() {
    if (this.currentAbortController) {
      this.currentAbortController.abort();
    }
  }

  async executeAction(actor, actionType, target, allies, opponents) {
    const s = this.state;
    const syn = getActiveSynergies(allies);
    const extraMp = (actor.isAlly && s.playerAugments.some((a) => a.id === 'aug_battery')) ? 15 : 0;

    if (actionType === 'ultimate' && !actor.noMpHero && actor.mp >= actor.maxMp) {
      actor.mp = 0;
      const aliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
      const aliveAllies = allies.filter((u) => u.hp > 0);

      // Check auto-skip seen ultimates
      const ultKey = `${actor.id}_${actor.skillName}`;
      const shouldAutoSkip = s.autoSkipSeenUlts && s.seenUlts.has(ultKey);
      s.seenUlts.add(ultKey);

      if (this.sceneCtrl && this.playUltimateFn && !shouldAutoSkip) {
        this.currentAbortController = new AbortController();
        this.hud.setSkipButtonVisible(true);
        try {
          await this.playUltimateFn({
            actor,
            targets: actor.skillTarget === 'single_enemy' ? [target] : aliveOpps,
            allies: aliveAllies,
            sceneCtrl: this.sceneCtrl,
            hud: this.hud,
            signal: this.currentAbortController.signal,
            speedMult: s.battleSpeedMult
          });
        } finally {
          this.hud.setSkipButtonVisible(false);
          this.currentAbortController = null;
        }
      }

      // Resolve skill damage/buffs/heals (always guaranteed even when skipped!)
      this.castSkillNumbers(actor, allies, opponents, target);

      if (actor.isAlly && s.playerAugments.some((a) => a.id === 'aug_key_echo')) {
        const curAliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
        if (curAliveOpps.length > 0) {
          const lowestEnemy = [...curAliveOpps].sort((a, b) => a.hp - b.hp)[0];
          const echoDmg = this.dealDamage(actor, lowestEnemy, 110, true);
          s.battleComboLogs.push('⌨️ 觸發【機械鍵盤的回音】真實傷害打擊');
          this.hud.addLog(`⌨️ <span class="tag-event">鍵盤回音</span> 對殘血 <strong>${lowestEnemy.name}</strong> 追加 <span class="tag-dmg">⚔️ -${echoDmg} 真實傷害</span>！`);
        }
      }

      if ((syn['S.I.S'] || 0) >= 3 && actor.traits.includes('S.I.S')) {
        const sisTarget = this.getDefaultTarget(opponents);
        if (sisTarget) {
          const sisDmg = this.dealDamage(actor, sisTarget, actor.atk * 0.75);
          sisTarget.sisMarks = (sisTarget.sisMarks || 0) + 1;
          s.battleComboLogs.push(`💅 ${actor.name} 觸發【獨立自主】印記追擊 (${sisTarget.sisMarks}層)`);
          this.hud.addLog(`💅 <strong>${actor.name}</strong> 追加<strong>【獨立自主】</strong> ➔ ${sisTarget.name} <span class="tag-dmg">⚔️ -${sisDmg}</span>`);
        }
      }

      if (actor.isAlly && s.playerAugments.some((a) => a.id === 'aug_idol')) {
        allies.filter((u) => u.hp > 0).forEach((u) => {
          this.recordHeal(actor, u, 65);
          this.addShield(actor, u, 45);
        });
        this.hud.addLog(`💖 <span class="tag-heal">💚 偶像應援 全隊+65 HP & 🛡️+45 護盾</span>`);
      }

      await this.checkAndyRitual(allies, opponents);
      this.checkThreeGodsCombo(actor, allies, opponents);
    } else {
      // Basic Attack 3D animation
      if (this.sceneCtrl) {
        const aPos = this.sceneCtrl.getUnitWorldPos(actor);
        const tPos = this.sceneCtrl.getUnitWorldPos(target);
        this.sceneCtrl.cameraDirector.focusAction(aPos, tPos);
        this.sceneCtrl.playUnitAnim(actor, 'Attack');
        await waitCancellable(240, null, s.battleSpeedMult);
        this.sceneCtrl.vfx.spawnBurst(tPos.clone().add({ x: 0, y: 1, z: 0 }), actor.isAlly ? '#ffe600' : '#ff0033', 12, 4.5, 0.42);
        this.sceneCtrl.playUnitAnim(target, 'Hit');
        this.sceneCtrl.cameraDirector.shake(0.18, 0.16);
      }

      if (actor.noMpHero) {
        actor.basicAtkCount = (actor.basicAtkCount || 0) + 1;
        const dmg = this.dealDamage(actor, target, actor.atk);
        const lightningReq = actor.stars >= 3 ? 3 : 5;
        this.hud.addLog(`${actor.isAlly ? '🟢' : '🔴'} <strong>${actor.name}</strong> ${actor.isDemonized ? '【鬼化重擊】' : '普攻'} <strong>${target.name}</strong> <span class="tag-dmg">⚔️ -${dmg}</span> (${actor.basicAtkCount}/${lightningReq})`);

        if (actor.hp > 0 && actor.basicAtkCount % lightningReq === 0) {
          const aliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
          let totalSplash = 0;
          aliveOpps.forEach((e) => {
            totalSplash += this.dealDamage(actor, e, actor.atk * 0.50);
          });
          [2, 3].forEach((posIdx) => {
            const backUnit = opponents[posIdx];
            if (backUnit && backUnit.hp > 0 && !backUnit.immuneDebuff) {
              backUnit.curSpd = Math.max(40, Math.round((backUnit.initialBattleSpd || backUnit.spd) * 0.60));
              backUnit.freetedSlowTurns = 2;
            }
          });
          s.battleComboLogs.push(`⚡ ${actor.name} 觸發【擴散閃電】降敵方後排 40% 攻速`);
          this.hud.addLog(`⚡ <span class="tag-event">擴散閃電</span> <strong>${actor.name}</strong> 釋放雷霆連鎖 <span class="tag-dmg">⚔️ 全體共-${totalSplash}</span>！`);
        }
      } else if (actor.id === 'andy_opp_fused') {
        const aliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
        aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk));
        actor.mp = Math.min(actor.maxMp, actor.mp + 30 + extraMp);
        this.hud.addLog(`☯️ <strong>${actor.name}</strong> 普攻橫掃敵方全體 <span class="tag-dmg">⚔️ 全體金融風暴</span>！`);
      } else {
        const dmg = this.dealDamage(actor, target, actor.atk);
        actor.mp = Math.min(actor.maxMp, actor.mp + 30 + extraMp);
        this.hud.addLog(`${actor.isAlly ? '🟢' : '🔴'} <strong>${actor.name}</strong> 普攻 <strong>${target.name}</strong> <span class="tag-dmg">⚔️ -${dmg}</span>`);
      }

      if (this.sceneCtrl) {
        await waitCancellable(240, null, s.battleSpeedMult);
        this.sceneCtrl.cameraDirector.setOverview(false);
      }
    }

    // Loki Mobius follow-up passive
    if (actor.id === 'loki' && actor.hp > 0 && !s.isPausedForEvent) {
      const aliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
      const targets = actor.stars >= 3 ? aliveOpps.slice(0, 2) : (this.getDefaultTarget(opponents) ? [this.getDefaultTarget(opponents)] : []);
      targets.forEach((mobiusTarget) => {
        const mDmg = this.dealDamage(actor, mobiusTarget, actor.atk * 0.55);
        if (actor.stars >= 3 && !mobiusTarget.noMpHero) {
          const stolen = Math.min(10, mobiusTarget.mp || 0);
          mobiusTarget.mp -= stolen;
          actor.mp = Math.min(actor.maxMp, actor.mp + stolen);
        }
        this.hud.addLog(`🕵️‍♂️ <strong>背後靈【Mobius】</strong> 電擊 <strong>${mobiusTarget.name}</strong> <span class="tag-dmg">⚔️ -${mDmg}</span>`);
      });
    }
  }

  getDefaultTarget(opponents) {
    const targetable = opponents.filter((u) => u.hp > 0 && !u.inRitual);
    if (targetable.length > 0) return targetable[0];
    const fallback = opponents.filter((u) => u.hp > 0);
    if (fallback.length > 0) {
      fallback[0].inRitual = false;
      return fallback[0];
    }
    return null;
  }

  addShield(provider, target, amount) {
    const shieldAmt = Math.round(amount);
    if (shieldAmt <= 0 || target.hp <= 0) return;
    target.shield = (target.shield || 0) + shieldAmt;
    if (provider?.stats) provider.stats.healed += shieldAmt;
    this.hud.spawnFloatingText(target, `🛡️+${shieldAmt}`, 'shield');
  }

  recordHeal(healer, target, amount) {
    if (target.hp <= 0) return;
    const healAmt = Math.round(amount);
    const actual = Math.min(target.maxHp - target.hp, healAmt);
    target.hp = Math.min(target.maxHp, target.hp + healAmt);
    target.ghostHp = target.hp;
    if (healer?.stats && actual > 0) healer.stats.healed += actual;
    if (actual > 0) this.hud.spawnFloatingText(target, `+${actual}`, 'heal');
    this.updateDualHealthState(target);
  }

  updateDualHealthState(unit) {
    if (!unit.dualHpPet || unit.hp <= 0) return;
    if (unit.petSingleBar) {
      unit.isWeakened = false;
      return;
    }
    const ratio = unit.hp / unit.maxHp;
    if (ratio < 0.5 && !unit.isWeakened) {
      unit.isWeakened = true;
      unit.atk = Math.max(20, Math.round(unit.atk * 0.8));
      unit.curSpd = Math.max(60, unit.curSpd - 20);
      this.hud.addLog(`⚠️ <strong>${unit.name}</strong> 跌破50%血量！<span class="tag-nerf">🔴 弱化: 攻-20% 速-20</span>`);
    } else if (ratio >= 0.5 && unit.isWeakened) {
      unit.isWeakened = false;
      unit.atk = Math.round(unit.atk * 1.25);
      unit.curSpd += 20;
      this.hud.addLog(`✨ <strong>${unit.name}</strong> 恢復至50%血量以上！<span class="tag-buff">🟢 重啟${unit.dualHpPet}強化</span>`);
    }
  }

  dealDamage(attacker, target, rawDmg, isTrueDamage = false, ignoreShield = false, isTransferred = false) {
    if (!target || target.hp <= 0) return 0;
    const s = this.state;

    // 1. DC齊發達 passive 35% dodge + steal 15 MP
    if (target.id === 'dc_tesla' && !isTransferred && Math.random() < 0.35) {
      if (attacker && !attacker.noMpHero) {
        const stolen = Math.min(15, attacker.mp || 0);
        attacker.mp = Math.max(0, (attacker.mp || 0) - stolen);
      }
      target.mp = Math.min(target.maxMp, target.mp + 15);
      this.hud.spawnFloatingText(target, '🚗走數免傷! +15MP', 'shield');
      this.hud.addLog(`🚗 <strong>${target.name}</strong> 觸發【FSD走數被動】！<span class="tag-buff">🟢 免傷並偷 15 MP</span>！`);
      return 0;
    }

    let dmg = Math.round(rawDmg);
    let isCrit = false;

    if (!isTrueDamage) {
      if (attacker?.traits?.includes('S.I.S') && (target.sisMarks || 0) > 0) {
        dmg = Math.round(dmg * (1 + 0.05 * target.sisMarks));
      }
      if (target.vulnerableBonus) dmg = Math.round(dmg * (1 + target.vulnerableBonus));

      if (attacker?.isAlly) {
        if (s.playerAugments.some((a) => a.id === 'aug_leverage') && s.playerRoster.indexOf(attacker) > 0) {
          dmg = Math.round(dmg * 1.35);
        }
        if (s.overdriveActive) dmg = Math.round(dmg * 1.50);

        const shortAug = s.playerAugments.some((a) => a.id === 'aug_short');
        const icyUnit = s.playerRoster.find((u) => u.id === 'icy_sis' && u.hp > 0 && !u.isWeakened);
        const critChance = (shortAug ? 0.35 : 0) + (icyUnit ? 0.20 : 0) + (attacker.dcCritBonus || 0);
        if (critChance > 0 && Math.random() < critChance) {
          const critMult = (icyUnit && icyUnit.stars >= 3) ? 1.9 : 1.6;
          dmg = Math.round(dmg * critMult);
          isCrit = true;
        }
      } else if (target.isAlly) {
        if (s.playerAugments.some((a) => a.id === 'aug_shield') && s.playerRoster.indexOf(target) === 0) {
          dmg = Math.round(dmg * 0.8);
        }
        if (s.playerAugments.some((a) => a.id === 'aug_leverage') && s.playerRoster.indexOf(target) > 0) {
          dmg = Math.round(dmg * 1.15);
        }
      }

      if (target.isDemonized) dmg = Math.max(1, Math.round(dmg * 0.5));
    }

    // 2. DC B-Dog 50% damage transfer
    if (target.bDogTransferActive && !isTransferred) {
      const team = target.isAlly ? s.playerRoster : s.enemyRoster;
      const otherAllies = team.filter((u) => u !== target && u.hp > 0 && !u.inRitual);
      if (otherAllies.length > 0) {
        const highestAlly = [...otherAllies].sort((a, b) => b.hp - a.hp)[0];
        const transferAmt = Math.floor(dmg * 0.5);
        if (transferAmt > 0) {
          dmg -= transferAmt;
          this.hud.addLog(`💸 <strong>${target.name}</strong>【B狗走數轉嫁】將 ${transferAmt} 傷害推給 <strong>${highestAlly.name}</strong>！`);
          this.dealDamage(attacker, highestAlly, transferAmt, true, false, true);
        }
      }
    }

    const totalDealt = dmg;

    // 3. Shield absorption
    if (!isTrueDamage && !ignoreShield && (target.shield || 0) > 0) {
      if (target.shield >= dmg) {
        target.shield -= dmg;
        if (attacker?.stats) attacker.stats.dmgDealt += dmg;
        if (target.stats) target.stats.dmgTaken += dmg;
        this.hud.spawnFloatingText(target, `🛡️-${dmg}`, 'shield');
        return totalDealt;
      } else {
        const absorbed = target.shield;
        dmg -= absorbed;
        target.shield = 0;
        this.hud.spawnFloatingText(target, `🛡️破盾`, 'shield');
      }
    }

    // 4. Bankruptcy Protection Augment
    if (target.isAlly && s.bankruptAvailable && target.hp - dmg <= 0) {
      s.bankruptAvailable = false;
      target.hp = 1;
      target.shield = (target.shield || 0) + 200;
      target.isWeakened = false;
      if (!target.noMpHero) target.mp = target.maxMp;
      if (attacker?.stats) attacker.stats.dmgDealt += totalDealt;
      if (target.stats) target.stats.dmgTaken += totalDealt;
      this.hud.spawnFloatingText(target, '🛡️鎖血 1 HP!', 'shield');
      s.battleComboLogs.push(`🛡️ ${target.name} 觸發【破產保護令】鎖血 1 HP！`);
      this.hud.addLog(`🛡️ <span class="tag-event">破產保護令觸發</span> <strong>${target.name}</strong> 鎖定 1 HP + 200 護盾並補滿 MP！`);
      return totalDealt;
    }

    target.hp = Math.max(0, target.hp - dmg);
    if (!target.noMpHero) target.mp = Math.min(target.maxMp, target.mp + 15);
    if (attacker?.stats) attacker.stats.dmgDealt += totalDealt;
    if (target.stats) target.stats.dmgTaken += totalDealt;

    this.hud.spawnFloatingText(target, isCrit ? `💥CRIT -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'hit');
    this.updateDualHealthState(target);

    // 5. Stage 8 Final Boss Yang Shou Zheng Phase 2
    if (target.id === 'boss_yeung' && target.hp > 0 && target.hp <= target.maxHp * 0.5 && !target.phase2Triggered) {
      target.phase2Triggered = true;
      target.shield = (target.shield || 0) + 800;
      target.atk = Math.round(target.atk * 1.35);
      target.curSpd = Math.round((target.curSpd || target.spd) * 1.35);
      this.hud.triggerCutIn('👹', '楊守正・深淵終極形態', '「100% 中的 100%！」狂暴二階段覺醒', 'boss');
      s.battleComboLogs.push('👹 第 8 關 Boss 楊守正半血觸發【100% 中的 100%】狂暴二階段！');
      this.hud.addLog(`👹 <span class="tag-nerf">⚠️ 100% 中的 100% 狂暴二階段</span> <strong>楊守正</strong> 半血覺醒！獲得 +800 護盾、攻速 +35% 並震碎全場！`);
      s.playerRoster.filter((u) => u.hp > 0 && !u.inRitual).forEach((ally) => {
        this.dealDamage(target, ally, target.atk * 1.15);
      });
    }

    // 6. Kill check: FreeTed Demonize Revive
    if (target.hp <= 0) {
      if (attacker?.id === 'freeted' && attacker.isDemonized && attacker.hp > 0) {
        const team = attacker.isAlly ? s.playerRoster : s.enemyRoster;
        const deadTeammates = team.filter((u) => u !== attacker && u.hp <= 0);
        if (deadTeammates.length > 0) {
          const revived = deadTeammates[Math.floor(Math.random() * deadTeammates.length)];
          revived.hp = Math.max(1, Math.round(revived.maxHp * 0.25));
          revived.ghostHp = revived.hp;
          revived.shield = 0;
          revived.inRitual = false;
          this.hud.spawnFloatingText(revived, '⚡復活 25% HP!', 'heal');
          s.battleComboLogs.push(`⚡ 無慘大人【鬼化掠奪】擊殺復活隊友 ${revived.name}`);
          this.hud.addLog(`⚡ <span class="tag-heal">💚 無慘鬼化復活</span> <strong>${attacker.name}</strong> 擊殺 ${target.name}，復活隊友 <strong>${revived.name}</strong> 至 25% HP！`);
        }
      }
      this.checkAllFreeTedDemonize();
    }

    return totalDealt;
  }

  checkAllFreeTedDemonize() {
    [this.state.playerRoster, this.state.enemyRoster].forEach((team) => {
      const alive = team.filter((u) => u.hp > 0);
      if (alive.length === 1 && alive[0].id === 'freeted' && !alive[0].isDemonized && alive[0].hadTeammatesAtStart) {
        const freeted = alive[0];
        freeted.isDemonized = true;
        freeted.immuneDebuff = true;
        const idx = team.indexOf(freeted);
        if (idx > 0) {
          team.splice(idx, 1);
          team.unshift(freeted);
        }
        freeted.atk = Math.max(freeted.atk, freeted.initialBattleAtk || freeted.atk);
        freeted.curSpd = Math.max(freeted.curSpd || freeted.spd, freeted.initialBattleSpd || freeted.spd);
        this.addShield(freeted, freeted, Math.round(freeted.maxHp * 0.25));
        this.hud.triggerCutIn('⚡', `${freeted.name}・無慘大人`, '「在座各位都係垃圾！」全面鬼化覺醒', 'awakening');
        this.state.battleComboLogs.push(`⚡ ${freeted.name} 觸發【在座各位都係垃圾】全面鬼化！`);
        this.hud.addLog(`⚡ <span class="tag-event">全面鬼化覺醒</span> <strong>${freeted.name}</strong> 移至 1 號位、常駐減傷 50%、免疫控場，擊殺敵人將隨機復活隊友！`);
      }
    });
  }

  processDcTeslaTurnStart(actor, allies) {
    const aliveAllies = allies.filter((u) => u.hp > 0);
    const otherAllies = aliveAllies.filter((u) => u !== actor && !u.inRitual);

    if (actor.stars >= 3) {
      actor.dcMode = 'BOTH';
      actor.dcCritBonus = 0.25;
      aliveAllies.forEach((a) => { a.atk = Math.round(a.atk * 1.15); });
      actor.atk = Math.round(actor.atk * 1.25);
      if (otherAllies.length > 0) {
        const victim = otherAllies[Math.floor(Math.random() * otherAllies.length)];
        const drainHp = Math.min(Math.max(0, victim.hp - 1), Math.round(victim.maxHp * 0.15));
        const drainMp = victim.noMpHero ? 0 : Math.min(victim.mp, 20);
        if (drainHp > 0) { victim.hp -= drainHp; this.recordHeal(actor, actor, drainHp); }
        if (drainMp > 0) { victim.mp -= drainMp; actor.mp = Math.min(actor.maxMp, actor.mp + drainMp); }
      }
      return;
    }

    if (Math.random() < 0.5) {
      actor.dcMode = 'B_KEE';
      actor.dcCritBonus = 0.25;
      aliveAllies.forEach((a) => { a.atk = Math.round(a.atk * 1.30); });
      this.hud.addLog(`🚗 <strong>${actor.name}</strong> 薛丁格抽籤 ➔ <span class="tag-buff">🟢【B記】</span> 全隊攻+30%、自身暴擊+25%！`);
    } else {
      actor.dcMode = 'B_DOG';
      actor.dcCritBonus = 0;
      actor.atk = Math.round(actor.atk * 1.50);
      if (otherAllies.length > 0) {
        const victim = otherAllies[Math.floor(Math.random() * otherAllies.length)];
        const drainHp = Math.min(Math.max(0, victim.hp - 1), Math.round(victim.maxHp * 0.15));
        const drainMp = victim.noMpHero ? 0 : Math.min(victim.mp, 20);
        if (drainHp > 0) { victim.hp -= drainHp; this.recordHeal(actor, actor, drainHp); }
        if (drainMp > 0) { victim.mp -= drainMp; actor.mp = Math.min(actor.maxMp, actor.mp + drainMp); }
        this.hud.addLog(`🚗 <strong>${actor.name}</strong> 薛丁格抽籤 ➔ <span class="tag-nerf">🔴【B狗】</span> 自攻+50%，吸取 ${victim.name} ${drainHp} HP & ${drainMp} MP！`);
      }
    }
  }

  castSkillNumbers(actor, allies, opponents, mainTarget) {
    const s = this.state;
    const skillBoost = (actor.isAlly && s.playerAugments.some((a) => a.id === 'aug_oil')) ? 1.2 : 1;
    const aliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
    const aliveAllies = allies.filter((u) => u.hp > 0);
    const isStar3 = (actor.stars || 1) >= 3;

    switch (actor.id) {
      case 'boss_yeung': {
        let total = 0;
        aliveOpps.forEach((e) => { total += this.dealDamage(actor, e, actor.atk * 1.65); });
        this.addShield(actor, actor, 300);
        this.hud.addLog(`👹 <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體 -${total} & +300 護盾！`);
        break;
      }
      case 'boss_shura': {
        let total = 0;
        aliveOpps.forEach((e) => { total += this.dealDamage(actor, e, actor.atk * 1.35); });
        actor.atk = Math.round(actor.atk * 1.15);
        this.hud.addLog(`⚔️ <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體斬擊 -${total}，自身攻擊 +15%！`);
        break;
      }
      case 'boss_leverage_dragon': {
        let total = 0;
        aliveOpps.forEach((e) => {
          total += this.dealDamage(actor, e, actor.atk * 1.45);
          if (!e.noMpHero) e.mp = Math.max(0, e.mp - 15);
        });
        this.hud.addLog(`🐉 <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體 -${total} 並抽乾 15 MP！`);
        break;
      }
      case 'boss_bsod': {
        let total = 0;
        aliveOpps.forEach((e) => {
          total += this.dealDamage(actor, e, actor.atk * 1.40);
          if (!e.noMpHero) e.mp = Math.max(0, e.mp - 30);
          if (!e.immuneDebuff) { e.curSpd = Math.max(45, (e.curSpd || e.spd) - 15); e.spdDebuffTurns = 1; }
        });
        this.hud.addLog(`🟦 <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體藍屏當機 -${total} & 扣 30 MP！`);
        break;
      }
      case 'boss_frost_knight': {
        let total = 0;
        aliveOpps.forEach((e) => {
          total += this.dealDamage(actor, e, actor.atk * 1.55);
          if (!e.immuneDebuff) { e.curSpd = Math.max(45, (e.curSpd || e.spd) - 15); e.spdDebuffTurns = 1; }
        });
        this.addShield(actor, actor, 320);
        this.hud.addLog(`❄️ <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體冰封 -${total} & 獲得 320 護盾！`);
        break;
      }
      case 'obsidian_gargoyle': {
        this.addShield(actor, actor, 220);
        const boss = aliveAllies.find((a) => a.isBoss);
        if (boss) this.addShield(actor, boss, 220);
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.6);
        this.hud.addLog(`🗿 <strong>${actor.name}</strong> 重砸 ${mainTarget.name} -${dmg} 並為王座展開護盾！`);
        break;
      }
      case 'void_priest': {
        aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * 1.2));
        aliveAllies.forEach((a) => this.recordHeal(actor, a, 200));
        this.hud.addLog(`🧙 <strong>${actor.name}</strong> 詠唱末日預言，全體虛空轟炸並為敵軍回血 +200！`);
        break;
      }
      case 'dc_tesla': {
        const isDouble = Math.random() < 0.30;
        const totalMult = ((isDouble ? 3.60 : 1.80) + (isStar3 ? 1.50 : 0)) * skillBoost;
        let totalDmg = 0;
        aliveOpps.forEach((e) => {
          totalDmg += this.dealDamage(actor, e, actor.atk * totalMult);
          if (isStar3 && !e.immuneDebuff) { e.curSpd = Math.max(40, (e.curSpd || e.spd) - 20); e.spdDebuffTurns = 1; }
        });
        aliveAllies.forEach((a) => { if (!a.noMpHero) a.mp = Math.min(a.maxMp, a.mp + 25); });
        if (actor.dcMode === 'B_KEE' || actor.dcMode === 'BOTH' || isStar3) {
          aliveAllies.forEach((a) => { a.atk = Math.round(a.atk * 1.20); });
        }
        if (actor.dcMode === 'B_DOG' || actor.dcMode === 'BOTH' || isStar3) {
          actor.bDogTransferActive = true;
        }
        this.hud.addLog(`🚗 <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！${isDouble ? '⚡雙倍暴衝!' : ''} 全體共 -${totalDmg} & 全隊 +25 MP！`);
        break;
      }
      case 'andy_opp_fused': {
        aliveOpps.forEach((e) => {
          this.dealDamage(actor, e, actor.atk * 2.0 * skillBoost);
          if (isStar3) { e.vulnerableBonus = 0.20; if (!e.noMpHero) e.mp = Math.max(0, e.mp - 20); }
        });
        aliveAllies.forEach((a) => {
          this.recordHeal(actor, a, Math.round(150 * skillBoost));
          a.atk = Math.round(a.atk * 1.25);
        });
        this.hud.addLog(`☯️ <strong>${actor.name}</strong> 施放<strong>【${actor.skillName}】</strong>！全體 200% 毀滅風暴 + 全隊回血加攻！`);
        break;
      }
      case 'mouse_sis': {
        const mpGain = isStar3 ? 55 : 40;
        aliveAllies.filter((a) => a !== actor && !a.noMpHero).forEach((a) => { a.mp = Math.min(a.maxMp, a.mp + mpGain); });
        aliveAllies.forEach((a) => {
          this.recordHeal(actor, a, Math.round(90 * skillBoost));
          if (isStar3) this.addShield(actor, a, Math.round(120 * skillBoost));
          a.atk = Math.round(a.atk * 1.15);
        });
        if (aliveAllies.length === 1 && mainTarget) {
          this.dealDamage(actor, mainTarget, actor.atk * 1.6 * skillBoost);
        }
        this.hud.addLog(`🍵 <strong>${actor.name}</strong> 施放【${actor.skillName}】！隊友 +${mpGain} MP & 全隊 +90 HP！`);
        break;
      }
      case 'st_sis': {
        const healAmt = Math.round(150 * (!actor.isWeakened ? 1.3 : 1) * (isStar3 ? 1.35 : 1) * skillBoost);
        aliveAllies.forEach((a) => {
          this.recordHeal(actor, a, healAmt);
          if (isStar3) this.addShield(actor, a, Math.round(healAmt * 0.4));
        });
        this.hud.addLog(`🐶 <strong>${actor.name}</strong> 施放【${actor.skillName}】！全隊 +${healAmt} HP！`);
        break;
      }
      case 'icy_sis': {
        const healAmt = Math.round(115 * skillBoost);
        aliveAllies.forEach((a) => {
          this.recordHeal(actor, a, healAmt);
          a.atk = Math.round(a.atk * 1.20);
        });
        if (isStar3) aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * 1.30 * skillBoost));
        this.hud.addLog(`🐱 <strong>${actor.name}</strong> 施放【${actor.skillName}】！全隊 +${healAmt} HP & 攻 +20%！`);
        break;
      }
      case 'shijie_sis': {
        const mult = isStar3 ? 2.80 : 2.15;
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * mult * skillBoost, false, isStar3);
        if (isStar3 && mainTarget.hp <= 0) actor.mp = Math.min(actor.maxMp, actor.mp + 50);
        this.hud.addLog(`🔫 <strong>${actor.name}</strong> 施放【${actor.skillName}】➔ ${mainTarget.name} -${dmg}！`);
        const dvAlly = aliveAllies.find((a) => a.id === 'dv');
        if (dvAlly && mainTarget.hp > 0) {
          const dvDmg = this.dealDamage(dvAlly, mainTarget, dvAlly.atk * 1.2);
          actor.atk = Math.round(actor.atk * 1.2);
          dvAlly.atk = Math.round(dvAlly.atk * 1.2);
          s.battleComboLogs.push('💢 師姐 sis + DV 觸發【老婆分靈體】狂暴合擊');
          this.hud.addLog(`💢 <span class="tag-event">分靈體聯動</span> DV 追擊 ${mainTarget.name} -${dvDmg}！`);
        }
        break;
      }
      case 'stock_opp': {
        if (actor.isAlly && s.playerAugments.some((a) => a.id === 'aug_baemon')) {
          const healAmt = Math.round(145 * skillBoost);
          aliveAllies.forEach((a) => {
            this.recordHeal(actor, a, healAmt);
            this.addShield(actor, a, Math.round(100 * skillBoost));
            a.curSpd = (a.curSpd || a.spd) + 18;
          });
          this.hud.addLog(`👾 <strong>${actor.name}</strong> 發動【寶怪應援・SHEESH打Call】！全隊回血護盾 + 加速！`);
        } else {
          const triggerBull = isStar3 || Math.random() < 0.55;
          const triggerReap = isStar3 || !triggerBull;
          if (triggerBull) {
            aliveAllies.forEach((a) => { a.atk = Math.round(a.atk * 1.25); });
            aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * 1.15 * skillBoost));
            this.hud.addLog(`📈 <strong>${actor.name}</strong> 開出【牛市暴漲】！全隊攻+25% & 全體轟炸！`);
          }
          if (triggerReap && mainTarget && mainTarget.hp > 0) {
            const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.65 * skillBoost);
            this.recordHeal(actor, actor, dmg);
            this.hud.addLog(`📉 <strong>${actor.name}</strong> 發動【割韭菜】➔ ${mainTarget.name} -${dmg} 並等額吸血！`);
          }
        }
        break;
      }
      case 'satsuki': {
        aliveAllies.forEach((a) => {
          this.recordHeal(actor, a, Math.round(130 * skillBoost));
          a.atk = Math.round(a.atk * 1.15);
          if (isStar3) { this.addShield(actor, a, Math.round(150 * skillBoost)); a.curSpd = (a.curSpd || a.spd) + 15; }
        });
        if (mainTarget && !mainTarget.immuneDebuff) mainTarget.atk = Math.max(20, Math.round(mainTarget.atk * 0.85));
        this.hud.addLog(`🎤 <strong>${actor.name}</strong> 施放【${actor.skillName}】！全隊回血 +130 & 加攻！`);
        break;
      }
      case 'loki': {
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.7 * skillBoost);
        aliveAllies.forEach((a) => { if (a !== actor && !a.noMpHero) a.mp = Math.min(a.maxMp, a.mp + 30); });
        this.hud.addLog(`🦊 <strong>${actor.name}</strong> 施放【時間線收割】➔ ${mainTarget.name} -${dmg} & 隊友 +30 MP！`);
        break;
      }
      case 'andy': {
        const mult = isStar3 ? 2.40 : 1.85;
        aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * mult * skillBoost));
        if (isStar3) this.addShield(actor, actor, 250);
        this.hud.addLog(`🛢️ <strong>${actor.name}</strong> 引爆【負油價末日震波】全體 ${Math.round(mult * 100)}% 轟炸！`);
        break;
      }
      case 'aming': {
        const targets = isStar3 ? aliveOpps : aliveOpps.slice(0, 2);
        const mpDrain = isStar3 ? 50 : 40;
        targets.forEach((t) => {
          if (isStar3 && (t.shield || 0) > 0) t.shield = Math.round(t.shield * 0.5);
          this.dealDamage(actor, t, actor.atk * 1.45 * skillBoost);
          if (!t.noMpHero) t.mp = Math.max(0, t.mp - mpDrain);
        });
        this.hud.addLog(`💻 <strong>${actor.name}</strong> 執行【rm -rf /*】！造成傷害並扣魔 -${mpDrain} MP！`);
        break;
      }
      case 'dashen': {
        const hasPartner = aliveAllies.some((a) => a.id === 'loki' || a.id === 'hugo');
        const mult = (hasPartner ? 1.7 : 1.25) + (isStar3 ? 0.45 : 0);
        aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * mult * skillBoost));
        if (isStar3) aliveAllies.forEach((a) => this.addShield(actor, a, 140));
        this.hud.addLog(`👑 <strong>${actor.name}</strong> 降下【神諭裁決】全體 ${Math.round(mult * 100)}% 轟炸！`);
        break;
      }
      case 'hugo': {
        const weakest = [...aliveOpps].sort((a, b) => a.hp - b.hp)[0] || mainTarget;
        const mult = isStar3 ? 2.75 : 2.10;
        const dmg = this.dealDamage(actor, weakest, actor.atk * mult * skillBoost);
        if (aliveAllies.some((a) => a.id === 'loki' || a.id === 'dashen')) {
          aliveAllies.forEach((a) => this.recordHeal(actor, a, 90));
        }
        this.hud.addLog(`🌌 <strong>${actor.name}</strong> 施放【次元共鳴斬】➔ ${weakest.name} -${dmg}！`);
        if (isStar3 && weakest.hp <= 0) {
          const nextWeak = opponents.filter((u) => u.hp > 0 && !u.inRitual).sort((a, b) => a.hp - b.hp)[0];
          if (nextWeak) this.dealDamage(actor, nextWeak, actor.atk * 1.50 * skillBoost);
        }
        break;
      }
      case 'dv': {
        const missingHpRatio = 1 + ((actor.maxHp - actor.hp) / actor.maxHp);
        const hits = isStar3 ? 4 : 3;
        let total = 0;
        for (let i = 0; i < hits; i++) {
          const curAliveOpps = opponents.filter((u) => u.hp > 0 && !u.inRitual);
          if (curAliveOpps.length === 0) break;
          const t = curAliveOpps[Math.floor(Math.random() * curAliveOpps.length)];
          total += this.dealDamage(actor, t, actor.atk * 0.85 * missingHpRatio * skillBoost);
        }
        if (isStar3) {
          this.addShield(actor, actor, Math.round(actor.maxHp * 0.20));
          this.recordHeal(actor, actor, Math.round(total * 0.25));
        }
        this.hud.addLog(`💢 <strong>${actor.name}</strong> 躁狂 ${hits} 連擊共 -${total}！`);
        break;
      }
      case 'dvp': {
        this.recordHeal(actor, actor, Math.round(200 * skillBoost));
        const shieldAmt = Math.round((isStar3 ? 400 : 220) * skillBoost);
        this.addShield(actor, actor, shieldAmt);
        if (isStar3) aliveAllies.filter((a) => a !== actor).forEach((a) => this.addShield(actor, a, 150));
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.5 * skillBoost);
        this.hud.addLog(`🛡️ <strong>${actor.name}</strong> 施放【共同富裕】！回血護盾並反震 -${dmg}！`);
        break;
      }
      case 'ansir': {
        this.recordHeal(actor, actor, 180);
        this.addShield(actor, actor, 120);
        const spdGain = isStar3 ? 30 : 15;
        actor.curSpd = (actor.curSpd || actor.spd) + spdGain;
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.5 * skillBoost);
        if (isStar3 && mainTarget.hp > 0) {
          const spdDiff = Math.max(0, (actor.curSpd || actor.spd) - (mainTarget.curSpd || mainTarget.spd));
          if (spdDiff > 0) this.dealDamage(actor, mainTarget, spdDiff * 1.5, true);
        }
        this.hud.addLog(`🏃 <strong>${actor.name}</strong> 施放【${actor.skillName}】！速度 +${spdGain} & 攻擊 -${dmg}！`);
        break;
      }
      case 'lg': {
        const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.65 * skillBoost);
        if (isStar3) {
          aliveAllies.forEach((a) => { this.recordHeal(actor, a, Math.round(160 * skillBoost)); this.addShield(actor, a, Math.round(120 * skillBoost)); });
        } else {
          const lowestAlly = [...aliveAllies].sort((a, b) => a.hp - b.hp)[0];
          if (lowestAlly) { this.recordHeal(actor, lowestAlly, Math.round(180 * skillBoost)); this.addShield(actor, lowestAlly, Math.round(100 * skillBoost)); }
        }
        this.hud.addLog(`✝️ <strong>${actor.name}</strong> 審判 ${mainTarget.name} -${dmg} 並降下神聖治療！`);
        break;
      }
      default: {
        // Generic monster skill resolution
        if (actor.id === 'slime_matcha') {
          aliveOpps.forEach((e) => this.dealDamage(actor, e, actor.atk * 0.85));
          this.hud.addLog(`🟢 <strong>${actor.name}</strong> 噴射變質抹茶全體攻擊！`);
        } else if (actor.id === 'zombie_ot') {
          const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.3);
          this.recordHeal(actor, actor, 80);
          this.hud.addLog(`🧟 <strong>${actor.name}</strong> 無償加班啃咬 -${dmg} 並回血 +80！`);
        } else if (actor.id === 'bug_crawler') {
          const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.4);
          if (!mainTarget.noMpHero) mainTarget.mp = Math.max(0, mainTarget.mp - 20);
          this.hud.addLog(`🐛 <strong>${actor.name}</strong> 記憶體洩漏咬噬 -${dmg} & 扣 20 MP！`);
        } else if (actor.id === 'margin_imp') {
          const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.6);
          this.addShield(actor, actor, 120);
          this.hud.addLog(`📉 <strong>${actor.name}</strong> 強制平倉 -${dmg} & 自盾 +120！`);
        } else {
          const dmg = this.dealDamage(actor, mainTarget, actor.atk * 1.45);
          this.hud.addLog(`${actor.icon} <strong>${actor.name}</strong> 施放【${actor.skillName}】➔ ${mainTarget.name} -${dmg}！`);
        }
        break;
      }
    }
  }

  async checkAndyRitual(allies, opponents) {
    const andy = allies.find((u) => u.id === 'andy' && u.hp > 0 && u.inRitual);
    if (!andy) return;
    andy.ritualCount += 1;
    const reqRitual = andy.stars >= 3 ? 2 : 3;
    this.hud.addLog(`🕯️ <strong>${andy.name}</strong> 完成第 <strong>${andy.ritualCount} / ${reqRitual}</strong> 個柏克末日儀式！`);

    if (andy.ritualCount >= reqRitual) {
      andy.inRitual = false;
      const mult = andy.stars >= 3 ? 3.0 : 2.2;
      if (andy.stars >= 3) this.addShield(andy, andy, 300);
      this.hud.triggerCutIn('🛢️', andy.name, '柏克末日・負油價隕石降臨！', 'awakening');
      this.state.battleComboLogs.push('☄️ Andy安迪 完成儀式攜帶【負油價隕石】降臨');
      this.hud.addLog(`☄️ <span class="tag-event">末日降臨</span> <strong>Andy安迪</strong> 攜帶負油價隕石轟炸全場 ${Math.round(mult * 100)}%！`);
      opponents.filter((u) => u.hp > 0 && !u.inRitual).forEach((e) => {
        this.dealDamage(andy, e, andy.atk * mult);
      });
    }
  }

  checkThreeGodsCombo(actor, allies, opponents) {
    if (!['loki', 'dashen', 'hugo'].includes(actor.id)) return;
    const aliveGods = allies.filter((u) => ['loki', 'dashen', 'hugo'].includes(u.id) && u.hp > 0);
    if (aliveGods.length >= 3) {
      const target = this.getDefaultTarget(opponents);
      if (target) {
        const comboDmg = this.dealDamage(actor, target, actor.atk * 0.9);
        this.state.battleComboLogs.push('🌟 【3幻神】觸發三位一體追擊');
        this.hud.addLog(`🌟 <span class="tag-event">3幻神共鳴</span> 三位一體追擊 ${target.name} -${comboDmg}！`);
      }
    }
  }

  finishBattle(isWin) {
    this.state.isBattling = false;
    this.phase = 'IDLE';
    this.activeActor = null;
    this.hud.hideCommandMenu();
    this.hud.setSkipButtonVisible(false);
    this.sceneCtrl?.setCinematicDim(false);
    this.sceneCtrl?.cameraDirector.setOverview(false);

    if (!isWin) {
      this.state.playerLives = Math.max(0, this.state.playerLives - 1);
      this.hud.addLog(`💔 <span class="tag-nerf">戰鬥敗北！扣除 1 命</span>（剩餘：${this.state.playerLives}）`);
    }
    this.hud.updateAll();
    this.onBattleEnd?.(isWin);
  }
}
