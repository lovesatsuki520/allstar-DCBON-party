import {
  HERO_POOL,
  FUSED_HERO_TEMPLATE,
  FINAL_BOSS_TEMPLATE,
  MONSTER_POOL,
  MID_BOSS_POOL,
  GATE_STAGES,
  TRAIT_INFO,
  AUGMENT_POOL
} from '../data/gameData.js';
import { MAX_STARS, MAX_STAGE, MAX_LIVES } from '../core/GameState.js';
import { syncBaemonTransformation } from '../core/BattleEngine.js';

function getRandomItems(arr, count) {
  return [...arr].sort(() => 0.5 - Math.random()).slice(0, count);
}

export class ModalManager {
  constructor(state, hud, callbacks) {
    this.state = state;
    this.hud = hud;
    this.callbacks = callbacks;
    this.duelState = { round: 1, oppWins: 0, andyWins: 0, rolling: false };
  }

  /** Minimalist 2~3 line Solo Leveling pre/post-battle dialogue box with one-click skip */
  showDialogue(lines, onComplete) {
    if (!lines || lines.length === 0) {
      onComplete?.();
      return;
    }
    const overlay = document.getElementById('dialogueOverlay');
    const speakerEl = document.getElementById('dialogueSpeaker');
    const textEl = document.getElementById('dialogueText');
    const nextBtn = document.getElementById('dialogueNextBtn');
    const skipBtn = document.getElementById('dialogueSkipBtn');
    if (!overlay) { onComplete?.(); return; }

    let idx = 0;
    const renderLine = () => {
      const line = lines[idx];
      speakerEl.innerHTML = `<span>${line.icon} ${line.speaker}</span><span style="font-size:0.75rem;color:#a1a1aa;">(${idx + 1}/${lines.length})</span>`;
      textEl.innerText = line.text;
      nextBtn.innerText = idx >= lines.length - 1 ? '⚔️ 繼續' : '下一句 ▶';
    };

    const finish = () => {
      overlay.classList.add('hidden');
      onComplete?.();
    };

    nextBtn.onclick = () => {
      idx++;
      if (idx >= lines.length) finish();
      else renderLine();
    };
    skipBtn.onclick = finish;

    renderLine();
    overlay.classList.remove('hidden');
  }

  getEligibleHeroPool() {
    const s = this.state;
    return HERO_POOL.filter((h) => {
      if (h.minStage && s.currentStage < h.minStage) return false;
      const existing = s.playerRoster.find((u) => u.id === h.id);
      if (existing && existing.stars >= MAX_STARS) return false;
      return true;
    });
  }

  upgradeUnitStar(unit, sourceLabel = '招募升星') {
    if (unit.stars >= MAX_STARS) return;
    unit.stars += 1;
    unit.baseHp = Math.round(unit.baseHp * 1.35);
    unit.baseAtk = Math.round(unit.baseAtk * 1.35);
    if (unit.stars >= MAX_STARS) {
      this.hud.triggerCutIn(unit.icon, unit.name, unit.awakeningName || '★3 終極覺醒極意解鎖！', 'awakening');
      this.hud.addLog(`🌟 <strong>${unit.icon} ${unit.name}</strong> 達成 <span class="tag-crit">★3 終極覺醒</span>！`);
    } else {
      this.hud.addLog(`⭐ <strong>${unit.icon} ${unit.name}</strong> (${sourceLabel}) 升星 ★${unit.stars}！`);
    }
  }

  showHeroDraft(title, subtitle, skipAugmentAfter = false) {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').innerText = title;
    document.getElementById('modalSub').innerText = subtitle;
    const grid = document.getElementById('choicesGrid');
    grid.innerHTML = '';

    const pool = this.getEligibleHeroPool();
    const choices = getRandomItems(pool, Math.min(3, pool.length));
    if (choices.length === 0) {
      this.finishDraftStep(skipAugmentAfter);
      return;
    }

    choices.forEach((hero) => {
      const existing = this.state.playerRoster.find((h) => h.id === hero.id);
      const nextStar = existing ? existing.stars + 1 : 1;
      const card = document.createElement('div');
      card.className = 'choice-card';
      card.innerHTML = `
        <div>
          <h4>
            <span>${hero.icon} ${hero.name}</span>
            ${existing ? `<span class="upgrade-tag">${nextStar === 3 ? '🔥 升★3極意!' : `升★${nextStar}`}</span>` : ''}
          </h4>
          <div style="font-size:0.74rem;color:#fde047;margin-bottom:5px;font-weight:bold;">${hero.title || ''}</div>
          <div style="margin-bottom:6px;">${hero.traits.map((t) => `<span class="trait-pill">${t}</span>`).join('')}</div>
          <div class="choice-desc">
            <strong>【${hero.skillName}】</strong><br>${hero.skillDesc}
            ${hero.awakeningName ? `<div class="awakening-box"><strong>⚡ ${hero.awakeningName}：</strong>${hero.awakeningDesc}</div>` : ''}
          </div>
        </div>
        <div class="choice-stats">❤️ HP: ${hero.hp} | ⚔️ ATK: ${hero.atk} | ⚡ SPD: ${hero.spd} | 💧 MP: ${hero.noMpHero ? '無魔力' : hero.maxMp}</div>
      `;
      card.onclick = () => this.selectHero(hero, skipAugmentAfter);
      grid.appendChild(card);
    });
    overlay.classList.remove('hidden');
  }

  selectHero(heroTemplate, skipAugmentAfter) {
    const s = this.state;
    const existing = s.playerRoster.find((h) => h.id === heroTemplate.id);
    if (existing) {
      this.upgradeUnitStar(existing, '招募合成');
      this.finishDraftStep(skipAugmentAfter);
    } else if (s.playerRoster.length < 4) {
      s.playerRoster.push({
        ...heroTemplate,
        traits: [...heroTemplate.traits],
        stars: 1,
        baseHp: heroTemplate.hp,
        baseAtk: heroTemplate.atk
      });
      syncBaemonTransformation(s);
      this.hud.addLog(`🎉 招募獵人：<strong>${heroTemplate.icon} ${heroTemplate.name}</strong>！`);
      this.finishDraftStep(skipAugmentAfter);
    } else {
      this.showReplaceModal(heroTemplate, skipAugmentAfter);
    }
  }

  showReplaceModal(newHero, skipAugmentAfter) {
    document.getElementById('modalTitle').innerText = '隊伍已滿 (4/4)！選擇要替換的隊員';
    document.getElementById('modalSub').innerText = `點擊替換為【${newHero.icon} ${newHero.name}】，或選擇略過`;
    const grid = document.getElementById('choicesGrid');
    grid.innerHTML = '';

    this.state.playerRoster.forEach((ally, idx) => {
      const card = document.createElement('div');
      card.className = 'choice-card';
      card.innerHTML = `
        <div><h4><span>替換：${ally.icon} ${ally.name} (★${ally.stars})</span></h4>
        <div class="choice-desc">換成 <strong>${newHero.icon} ${newHero.name} (★1)</strong></div></div>
        <div class="choice-stats">❤️ ${ally.baseHp} | ⚔️ ${ally.baseAtk}</div>
      `;
      card.onclick = () => {
        this.state.playerRoster[idx] = { ...newHero, traits: [...newHero.traits], stars: 1, baseHp: newHero.hp, baseAtk: newHero.atk };
        syncBaemonTransformation(this.state);
        this.finishDraftStep(skipAugmentAfter);
      };
      grid.appendChild(card);
    });

    const skipCard = document.createElement('div');
    skipCard.className = 'choice-card';
    skipCard.innerHTML = '<h4>🚫 維持原陣容</h4><div class="choice-desc">不替換任何隊員</div><div class="choice-stats">繼續</div>';
    skipCard.onclick = () => this.finishDraftStep(skipAugmentAfter);
    grid.appendChild(skipCard);
  }

  finishDraftStep(skipAugmentAfter) {
    if (skipAugmentAfter) {
      document.getElementById('modalOverlay').classList.add('hidden');
      this.callbacks.onDraftComplete?.();
    } else {
      this.showAugmentDraft(false);
    }
  }

  showAugmentDraft(isBonus = false) {
    const s = this.state;
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').innerText = isBonus
      ? '🏆 【宿敵死鬥獎勵】額外海克斯增幅 3 選 1！'
      : `⚡ 海克斯覺醒增幅 3 選 1 (STAGE ${s.currentStage}/${MAX_STAGE})`;
    document.getElementById('modalSub').innerText = '選擇 1 項永久強化（不重複抽取）';
    const grid = document.getElementById('choicesGrid');
    grid.innerHTML = '';

    const eligible = AUGMENT_POOL.filter((aug) => {
      if (s.playerAugments.some((a) => a.id === aug.id)) return false;
      if (aug.reqHero && !s.playerRoster.some((u) => u.id === aug.reqHero)) return false;
      if (aug.id === 'aug_lettuce' && !s.playerRoster.some((u) => u.stars < MAX_STARS)) return false;
      return true;
    });

    const choices = getRandomItems(eligible, Math.min(3, eligible.length));
    if (choices.length === 0) {
      this.finishAugmentStep();
      return;
    }

    choices.forEach((aug) => {
      const card = document.createElement('div');
      card.className = 'choice-card';
      card.innerHTML = `
        <div><h4><span>${aug.name}</span></h4><div class="choice-desc">${aug.desc}</div></div>
        <div class="choice-stats">${aug.id === 'aug_lettuce' ? '🥬 指定升星' : '永久生效'}</div>
      `;
      card.onclick = () => {
        s.playerAugments.push(aug);
        syncBaemonTransformation(s);
        this.hud.addLog(`⚡ 獲得海克斯：<span class="tag-event">${aug.name}</span>！`);
        if (aug.id === 'aug_lettuce') this.showLettuceUpgradeModal();
        else this.finishAugmentStep();
      };
      grid.appendChild(card);
    });
    overlay.classList.remove('hidden');
  }

  showLettuceUpgradeModal() {
    document.getElementById('modalTitle').innerText = '🥬 【大力生菜】指定 1 名隊員升 1 星';
    document.getElementById('modalSub').innerText = '基礎 HP 與 ATK +35%，達 ★3 立即解鎖極意！';
    const grid = document.getElementById('choicesGrid');
    grid.innerHTML = '';

    const upgradable = this.state.playerRoster.filter((u) => u.stars < MAX_STARS);
    if (upgradable.length === 0) { this.finishAugmentStep(); return; }

    upgradable.forEach((ally) => {
      const card = document.createElement('div');
      card.className = 'choice-card';
      card.innerHTML = `
        <div><h4><span>${ally.icon} ${ally.name}</span><span class="upgrade-tag">★${ally.stars} ➔ ★${ally.stars + 1}</span></h4>
        <div class="choice-desc">${ally.stars + 1 === 3 ? `解鎖 ${ally.awakeningName || '★3極意'}` : '基礎屬性 +35%'}</div></div>
        <div class="choice-stats">點擊餵食大力生菜</div>
      `;
      card.onclick = () => {
        this.upgradeUnitStar(ally, '🥬大力生菜');
        this.finishAugmentStep();
      };
      grid.appendChild(card);
    });
  }

  finishAugmentStep() {
    if (this.state.bonusAugmentPending > 0) {
      this.state.bonusAugmentPending--;
      this.showAugmentDraft(true);
    } else {
      document.getElementById('modalOverlay').classList.add('hidden');
      this.callbacks.onDraftComplete?.();
    }
  }

  /** Stage 5 Fixed Nemesis Event: 3D6 Dice Duel OR Peace Fusion */
  showNemesisChoiceModal() {
    const modal = document.getElementById('nemesisModal');
    const content = document.getElementById('nemesisContent');
    modal.classList.remove('hidden');

    content.innerHTML = `
      <h2 class="modal-title" style="color:var(--p5-yellow);">🚨 第 5 關固定隱藏事件：【華爾街的終局對決】</h2>
      <p class="modal-sub">華爾街赤字裂縫引發時空交錯，<strong>📈 股票奧本海默</strong> 與 <strong>🛢️ Andy安迪</strong> 在傳送門中央狹路相逢！</p>
      <div class="choices-grid">
        <div class="choice-card" id="nemesisDuelBtn" style="border-color:var(--p5-red);">
          <div>
            <h4><span>🗡️ 選擇一：【3盤2勝 3D6 賭命單挑】</span></h4>
            <div class="choice-desc">
              擲出 3 顆 6 面骰！若我方（股票奧本海默）勝出：全隊攻擊力 +35%、本關直接重創雙頭龍 30% 血量，且過關額外獲得 <strong>+1 次海克斯增幅</strong>！<br>
              若敗北：我方全隊開局扣除 15% 生命作為懲罰。
            </div>
          </div>
          <div class="choice-stats" style="color:#f87171;">🔥 高風險高回報</div>
        </div>
        <div class="choice-card" id="nemesisPeaceBtn" style="border-color:var(--p5-yellow);">
          <div>
            <h4><span>🤝 選擇二：【世紀大和解・兄弟合體】</span></h4>
            <div class="choice-desc">
              兩人握手言和，立刻合體誕生超規格神卡 —— <strong>【☯️ 安迪與奧本海默】</strong> 加入我方 1 號位（若隊伍滿 4 人則自動替換原宿敵或強化全隊並進場）！普攻與大招皆為全體 AOE 金融風暴！
            </div>
          </div>
          <div class="choice-stats" style="color:var(--p5-yellow);">🌟 獲得隱藏神卡</div>
        </div>
      </div>
    `;

    document.getElementById('nemesisDuelBtn').onclick = () => this.startDiceDuel();
    document.getElementById('nemesisPeaceBtn').onclick = () => this.executeNemesisPeace();
  }

  executeNemesisPeace() {
    const s = this.state;
    s.battleComboLogs.push('🤝 第 5 關觸發【宿敵大和解】：誕生神卡「☯️ 安迪與奧本海默」');
    this.hud.addLog(`☯️ <span class="tag-event">世紀大和解</span> <strong>【安迪與奧本海默】</strong> 強勢降臨我方陣營！`);
    this.hud.triggerCutIn('☯️', '安迪與奧本海默', '世紀大和解・最強之兩人合體降臨！', 'awakening');

    const existingOpp = s.playerRoster.find((u) => u.id === 'stock_opp');
    const existingAndy = s.playerRoster.find((u) => u.id === 'andy');
    const fusedStars = Math.max(2, existingOpp?.stars || 1, existingAndy?.stars || 1);
    const starMult = Math.pow(1.35, fusedStars - 1);

    s.playerRoster = s.playerRoster.filter((u) => u.id !== 'stock_opp' && u.id !== 'andy');
    if (s.playerRoster.length >= 4) s.playerRoster.pop();

    const fusedHp = Math.round(FUSED_HERO_TEMPLATE.hp * starMult);
    const fusedAtk = Math.round(FUSED_HERO_TEMPLATE.atk * starMult);
    s.playerRoster.unshift({
      ...FUSED_HERO_TEMPLATE,
      traits: [...FUSED_HERO_TEMPLATE.traits],
      stars: fusedStars,
      baseHp: fusedHp,
      baseAtk: fusedAtk,
      maxHp: fusedHp,
      hp: fusedHp,
      ghostHp: fusedHp,
      shield: 300,
      atk: fusedAtk,
      spd: FUSED_HERO_TEMPLATE.spd,
      curSpd: FUSED_HERO_TEMPLATE.spd,
      mp: 50,
      maxMp: FUSED_HERO_TEMPLATE.maxMp,
      atb: 60,
      isAlly: true,
      inRitual: false,
      sisMarks: 0,
      stats: { dmgDealt: 0, dmgTaken: 0, healed: 0 }
    });

    document.getElementById('nemesisModal').classList.add('hidden');
    this.callbacks.onNemesisResolved?.();
  }

  startDiceDuel() {
    this.duelState = { round: 1, oppWins: 0, andyWins: 0, rolling: false };
    this.renderDiceDuelUI('點擊下方按鈕擲出第 1 盤 3D6 骰子！');
  }

  renderDiceDuelUI(statusMsg, oppDice = ['🎲', '🎲', '🎲'], andyDice = ['🎲', '🎲', '🎲'], oppSum = '-', andySum = '-') {
    const content = document.getElementById('nemesisContent');
    const isFinished = this.duelState.oppWins >= 2 || this.duelState.andyWins >= 2;
    content.innerHTML = `
      <h2 class="modal-title" style="color:var(--p5-red);">🎲 華爾街 3D6 鐵籠死鬥（三盤兩勝）</h2>
      <div style="margin:8px 0;font-weight:900;color:var(--p5-yellow);">📈 奧本海默 【 ${this.duelState.oppWins} : ${this.duelState.andyWins} 】 🛢️ Andy安迪</div>
      <div class="duel-arena">
        <div>
          <h3 style="color:#60a5fa;">📈 股票奧本海默 (我方代表)</h3>
          <div class="dice-row">${oppDice.map((d) => `<div class="die-box">${d}</div>`).join('')}</div>
          <div>點數：<strong style="color:var(--p5-yellow);">${oppSum}</strong></div>
        </div>
        <div style="font-size:1.5rem;font-weight:900;color:var(--p5-red);">VS</div>
        <div>
          <h3 style="color:#c084fc;">🛢️ Andy安迪 (異界宿敵)</h3>
          <div class="dice-row">${andyDice.map((d) => `<div class="die-box">${d}</div>`).join('')}</div>
          <div>點數：<strong style="color:var(--p5-yellow);">${andySum}</strong></div>
        </div>
      </div>
      <div style="background:#09090b;padding:10px;margin-bottom:14px;font-weight:700;">${statusMsg}</div>
      ${!isFinished
        ? `<button class="btn btn-primary" id="rollDuelBtn" ${this.duelState.rolling ? 'disabled' : ''}>🎲 擲出第 ${this.duelState.round} 盤 (3D6)</button>`
        : `<button class="btn btn-ult" id="finishDuelBtn">⚔️ 接受裁決並返回戰場！</button>`}
    `;

    const rollBtn = document.getElementById('rollDuelBtn');
    if (rollBtn) rollBtn.onclick = () => this.rollDuelRound();
    const finBtn = document.getElementById('finishDuelBtn');
    if (finBtn) finBtn.onclick = () => this.finishDiceDuel();
  }

  rollDuelRound() {
    if (this.duelState.rolling) return;
    this.duelState.rolling = true;
    this.renderDiceDuelUI('🎲 骰子旋轉中...');

    setTimeout(() => {
      this.duelState.rolling = false;
      const r3 = () => [1, 2, 3].map(() => Math.floor(Math.random() * 6) + 1);
      const o = r3();
      const a = r3();
      let oSum = o.reduce((x, y) => x + y, 0);
      let aSum = a.reduce((x, y) => x + y, 0);
      if (oSum === aSum) { o[2] = Math.min(6, o[2] + 1); oSum++; }

      let msg = '';
      if (oSum > aSum) {
        this.duelState.oppWins++;
        msg = `🔥 第 ${this.duelState.round} 盤：奧本海默 (${oSum}) 擊敗 Andy (${aSum})！`;
      } else {
        this.duelState.andyWins++;
        msg = `☄️ 第 ${this.duelState.round} 盤：Andy (${aSum}) 擊敗 奧本海默 (${oSum})！`;
      }
      if (this.duelState.oppWins < 2 && this.duelState.andyWins < 2) this.duelState.round++;
      this.renderDiceDuelUI(msg, o, a, oSum, aSum);
    }, 400);
  }

  finishDiceDuel() {
    const s = this.state;
    if (this.duelState.oppWins >= 2) {
      s.bonusAugmentPending += 1;
      s.playerRoster.forEach((u) => { u.atk = Math.round(u.atk * 1.35); });
      s.enemyRoster.forEach((e) => { e.hp = Math.max(1, Math.round(e.hp * 0.7)); });
      s.battleComboLogs.push('🎲 【宿敵 3D6 死鬥大勝】：全隊攻+35%、敵軍-30%血量、過關多拿 1 海克斯！');
      this.hud.addLog(`🏆 <span class="tag-buff">3D6 死鬥大勝</span> 全隊攻擊 +35%，敵方雙頭龍陣營受創 -30% HP！`);
    } else {
      s.playerRoster.forEach((u) => { u.hp = Math.max(1, Math.round(u.hp * 0.85)); });
      s.battleComboLogs.push('💀 【宿敵 3D6 死鬥落敗】：全隊開局損血 15%');
      this.hud.addLog(`⚠️ <span class="tag-nerf">3D6 死鬥落敗</span> 全隊承受時空衝擊 -15% HP！`);
    }
    document.getElementById('nemesisModal').classList.add('hidden');
    this.callbacks.onNemesisResolved?.();
  }

  showBattleReportModal(isWin) {
    const s = this.state;
    const modal = document.getElementById('reportModal');
    const content = document.getElementById('reportContent');
    modal.classList.remove('hidden');

    const sorted = [...s.playerRoster].sort((a, b) => (b.stats?.dmgDealt || 0) - (a.stats?.dmgDealt || 0));
    const mvp = sorted[0];
    const isGameOver = !isWin && s.playerLives <= 0;

    let title = isWin
      ? (s.currentStage >= MAX_STAGE ? '👑 S級深淵制霸！DC BON 眾人拯救世界！' : `🏆 STAGE ${s.currentStage} 傳送門攻略成功！`)
      : (isGameOver ? '💀 GAME OVER・2 命耗盡' : `💔 STAGE ${s.currentStage} 戰敗扣 1 命（剩 ❤️×${s.playerLives}）`);

    let btnText = isWin
      ? (s.currentStage >= MAX_STAGE ? '🎉 完美通關！開啟新一輪討伐' : '🎁 領取獵人獎勵（下一關）')
      : (isGameOver ? '💀 重新開局' : `🔄 敵方重置・調整站位重戰第 ${s.currentStage} 關`);

    content.innerHTML = `
      <h2 class="modal-title" style="color:${isWin ? 'var(--p5-yellow)' : 'var(--p5-red)'};">${title}</h2>
      <p class="modal-sub">MVP：<strong>${mvp ? `${mvp.icon} ${mvp.name} (${mvp.stats?.dmgDealt || 0} 傷)` : '無'}</strong> | 命數：${'❤️'.repeat(s.playerLives)}${'🖤'.repeat(MAX_LIVES - s.playerLives)}</p>
      <table class="stats-table">
        <thead><tr><th>獵人</th><th>⚔️ 輸出</th><th>🛡️ 坦傷</th><th>💉 治療/護盾</th></tr></thead>
        <tbody>
          ${s.playerRoster.map((u) => `
            <tr>
              <td><strong>${u.icon} ${u.name} (★${u.stars})</strong></td>
              <td style="color:#f87171;">${u.stats?.dmgDealt || 0}</td>
              <td style="color:#60a5fa;">${u.stats?.dmgTaken || 0}</td>
              <td style="color:#4ade80;">${u.stats?.healed || 0}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <button class="btn ${isGameOver ? 'btn-danger' : 'btn-primary'}" id="reportProceedBtn" style="margin-top:12px;">${btnText}</button>
    `;

    document.getElementById('reportProceedBtn').onclick = () => {
      modal.classList.add('hidden');
      this.callbacks.onReportProceed?.(isWin);
    };
  }

  openCodex() {
    document.getElementById('codexModal').classList.remove('hidden');
    this.renderCodexTab('heroes');
  }

  closeCodex() {
    document.getElementById('codexModal').classList.add('hidden');
  }

  renderCodexTab(tab) {
    ['heroes', 'monsters', 'traits', 'augments'].forEach((t) => {
      const btn = document.getElementById(`tab_${t}`);
      if (btn) btn.classList.toggle('active', t === tab);
    });

    const body = document.getElementById('codexBody');
    if (tab === 'heroes') {
      const all = [FUSED_HERO_TEMPLATE, ...HERO_POOL];
      body.innerHTML = `<div class="choices-grid">` + all.map((h) => `
        <div class="choice-card" style="cursor:default;">
          <div>
            <h4><span>${h.icon} ${h.name}</span></h4>
            <div style="font-size:0.74rem;color:#fde047;margin-bottom:4px;">${h.title || ''}</div>
            <div class="choice-desc"><strong>【${h.skillName}】</strong><br>${h.skillDesc}</div>
          </div>
          <div class="choice-stats">❤️ ${h.hp} | ⚔️ ${h.atk} | ⚡ ${h.spd} | 💧 ${h.noMpHero ? '0' : h.maxMp}</div>
        </div>
      `).join('') + `</div>`;
    } else if (tab === 'monsters') {
      const allMonsters = [FINAL_BOSS_TEMPLATE, ...Object.values(MID_BOSS_POOL), ...Object.values(MONSTER_POOL)];
      const gatesHtml = GATE_STAGES.map((g) => `<span class="trait-pill">S${g.stage} ${g.rank}: ${g.name}</span>`).join(' ');
      body.innerHTML = `<div style="margin-bottom:12px;line-height:1.8;">${gatesHtml}</div><div class="choices-grid">` + allMonsters.map((m) => `
        <div class="choice-card" style="cursor:default; ${m.isBoss || m.isMidBoss ? 'border-color:var(--p5-red);' : ''}">
          <div>
            <h4><span>${m.icon} ${m.name}</span>${m.isBoss ? '<span class="upgrade-tag" style="background:var(--p5-red);color:#fff;">終極Boss</span>' : (m.isMidBoss ? '<span class="upgrade-tag">中型Boss</span>' : '')}</h4>
            <div style="font-size:0.72rem;color:#38bdf8;margin-bottom:4px;">${m.title}</div>
            <div class="choice-desc"><strong>【${m.skillName}】</strong><br>${m.skillDesc}<br><em style="color:#a1a1aa;">${m.lore || ''}</em></div>
          </div>
          <div class="choice-stats">❤️ ${m.hp}${m.shield ? ` (+🛡️${m.shield})` : ''} | ⚔️ ${m.atk} | ⚡ ${m.spd}</div>
        </div>
      `).join('') + `</div>`;
    } else if (tab === 'traits') {
      body.innerHTML = `<div class="choices-grid">` + Object.entries(TRAIT_INFO).map(([k, v]) => `
        <div class="choice-card" style="cursor:default;">
          <div><h4><span>🔗 ${k}</span><span class="trait-pill">${v.req}</span></h4><div class="choice-desc">${v.desc}</div></div>
          <div class="choice-stats">${v.lore}</div>
        </div>
      `).join('') + `</div>`;
    } else {
      body.innerHTML = `<div class="choices-grid">` + AUGMENT_POOL.map((a) => `
        <div class="choice-card" style="cursor:default;">
          <div><h4><span>${a.name}</span></h4><div class="choice-desc">${a.desc}</div></div>
          <div class="choice-stats">海克斯增幅</div>
        </div>
      `).join('') + `</div>`;
    }
  }
}
