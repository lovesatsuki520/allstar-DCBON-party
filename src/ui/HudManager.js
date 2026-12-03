import { getActiveSynergies, getStageConfig } from '../core/BattleEngine.js';
import { MAX_LIVES, MAX_STAGE } from '../core/GameState.js';

export class HudManager {
  constructor(state, sceneCtrl, callbacks) {
    this.state = state;
    this.sceneCtrl = sceneCtrl;
    this.callbacks = callbacks;
    this.unitTagMap = new Map();
    this.cutInTimer = null;
  }

  addLog(html) {
    const box = document.getElementById('battleLog');
    if (!box) return;
    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  triggerCutIn(icon, name, subTitle, styleType = 'ult') {
    const banner = document.getElementById('p5CutInOverlay');
    const speedLines = document.getElementById('p5SpeedLines');
    const content = document.getElementById('p5CutInContent');
    if (!banner || !content) return;

    banner.className = `p5-cutin-overlay active-${styleType}`;
    if (speedLines) speedLines.classList.add('active');
    content.innerHTML = `
      <div class="p5-cutin-slash">
        <div class="p5-cutin-icon">${icon}</div>
        <div>
          <div class="p5-cutin-name p5-font">${name}</div>
          <div class="p5-cutin-sub">${subTitle}</div>
        </div>
      </div>
    `;

    if (this.cutInTimer) clearTimeout(this.cutInTimer);
    this.cutInTimer = setTimeout(() => {
      banner.className = 'p5-cutin-overlay hidden';
      if (speedLines) speedLines.classList.remove('active');
    }, 1050);
  }

  spawnFloatingText(unit, text, cls = 'hit') {
    const layer = document.getElementById('unitHudLayer');
    if (!layer || !this.sceneCtrl) return;
    const pt = this.sceneCtrl.projectUnitHead(unit);
    if (!pt || !pt.visible) return;

    const el = document.createElement('div');
    el.className = `float-3d-num ${cls}`;
    el.innerText = text;
    el.style.left = `${pt.x + (Math.random() - 0.5) * 30}px`;
    el.style.top = `${pt.y - 22}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  setSkipButtonVisible(visible) {
    const btn = document.getElementById('skipUltBtn');
    if (btn) btn.classList.toggle('hidden', !visible);
  }

  showCommandMenu(actor, selectedTarget) {
    const menu = document.getElementById('p5CommandMenu');
    if (!menu) return;
    menu.classList.remove('hidden');

    const header = document.getElementById('cmdActorHeader');
    const targetHint = document.getElementById('cmdTargetHint');
    const ultBtn = document.getElementById('cmdUltBtn');

    if (header) header.innerText = `${actor.icon} ${actor.name} 的行動回合！`;
    if (targetHint) {
      targetHint.innerText = selectedTarget
        ? `🎯 鎖定目標：${selectedTarget.icon} ${selectedTarget.name}（點擊 3D 敵人可切換）`
        : '🎯 請選擇行動';
    }
    if (ultBtn) {
      const canUlt = !actor.noMpHero && actor.mp >= actor.maxMp;
      ultBtn.disabled = !canUlt;
      ultBtn.innerText = actor.noMpHero
        ? '⚡ 無魔力被動'
        : `💥 ${actor.skillName} (${actor.mp}/${actor.maxMp})`;
    }
  }

  hideCommandMenu() {
    const menu = document.getElementById('p5CommandMenu');
    if (menu) menu.classList.add('hidden');
  }

  updateControls() {
    const s = this.state;
    const startBtn = document.getElementById('startBattleBtn');
    if (startBtn) startBtn.disabled = s.isBattling || s.playerRoster.length === 0;

    const autoBtn = document.getElementById('autoBtn');
    if (autoBtn) {
      autoBtn.innerText = s.autoBattle ? '🤖 自動戰鬥: ON' : '🎮 手動指令: ON';
      autoBtn.className = `btn ${s.autoBattle ? 'btn-ult' : 'btn-secondary'}`;
    }

    const speedBtn = document.getElementById('speedBtn');
    if (speedBtn) speedBtn.innerText = `⏩ 速度: ${s.battleSpeedMult}x`;

    const prepBar = document.getElementById('prepRosterBar');
    if (prepBar) prepBar.classList.toggle('hidden', s.isBattling);
  }

  updateAll() {
    const s = this.state;
    const stageCfg = getStageConfig(s.currentStage);

    const gateTitle = document.getElementById('gateBannerTitle');
    const gateSub = document.getElementById('gateBannerSub');
    if (gateTitle) gateTitle.innerText = `STAGE ${s.currentStage}/${MAX_STAGE} | ${stageCfg.rank}：${stageCfg.name}`;
    if (gateSub) gateSub.innerText = '柏克預言・異界傳送門討伐戰';

    const livesEl = document.getElementById('livesDisplay');
    if (livesEl) {
      livesEl.innerText = `${'❤️'.repeat(Math.max(0, s.playerLives))}${'🖤'.repeat(Math.max(0, MAX_LIVES - s.playerLives))} (${s.playerLives}/${MAX_LIVES})`;
    }

    // Synergies & Augments strip
    const syn = getActiveSynergies(s.playerRoster);
    const synEl = document.getElementById('synergyList');
    if (synEl) {
      synEl.innerHTML = Object.keys(syn).length === 0
        ? '<span class="badge">尚未上陣</span>'
        : Object.entries(syn).map(([k, v]) => `<span class="badge active">${k} (${v})</span>`).join('');
    }
    const augEl = document.getElementById('augmentList');
    if (augEl) {
      augEl.innerHTML = s.playerAugments.map((a) => `<span class="badge augment">${a.name}</span>`).join('');
    }

    // Prep formation bar (move 1~4 slots)
    const prepSlots = document.getElementById('prepSlots');
    if (prepSlots) {
      prepSlots.innerHTML = s.playerRoster.map((u, i) => `
        <div class="prep-slot">
          <span>${i === 0 ? '🛡️' : `${i + 1}.`}${u.icon}${u.name} ★${u.stars}</span>
          <button data-move="${i}:-1" ${i === 0 ? 'disabled' : ''}>⬅</button>
          <button data-move="${i}:1" ${i === s.playerRoster.length - 1 ? 'disabled' : ''}>➡</button>
        </div>
      `).join('');
      prepSlots.querySelectorAll('button[data-move]').forEach((btn) => {
        btn.onclick = () => {
          const [idx, dir] = btn.dataset.move.split(':').map(Number);
          this.callbacks.onMoveUnit?.(idx, dir);
        };
      });
    }

    this.updateControls();
    this.updateAtbBar();
  }

  updateAtbBar(activeActor = null) {
    const track = document.getElementById('atbTrack');
    if (!track) return;
    const allAlive = [...this.state.playerRoster, ...this.state.enemyRoster]
      .filter((u) => u.hp > 0)
      .sort((a, b) => (b.atb || 0) - (a.atb || 0));

    track.innerHTML = allAlive.map((u) => {
      const pct = Math.min(100, Math.round(u.atb || 0));
      const isReady = u === activeActor || pct >= 100;
      return `<div class="atb-pill ${u.isAlly ? 'ally' : 'enemy'} ${isReady ? 'ready' : ''}">${u.icon} ${u.name} ${pct}%</div>`;
    }).join('');
  }

  /** Called every frame to keep 2D HP/Shield/MP overlays glued above 3D Voxel heads */
  sync3DUnitOverlays(activeActor = null) {
    const layer = document.getElementById('unitHudLayer');
    if (!layer || !this.sceneCtrl) return;

    const allUnits = [...this.state.playerRoster, ...this.state.enemyRoster];
    const activeSet = new Set(allUnits);

    for (const [u, el] of this.unitTagMap.entries()) {
      if (!activeSet.has(u)) {
        el.remove();
        this.unitTagMap.delete(u);
      }
    }

    for (const u of allUnits) {
      let el = this.unitTagMap.get(u);
      if (!el) {
        el = document.createElement('div');
        layer.appendChild(el);
        this.unitTagMap.set(u, el);
      }

      const pt = this.sceneCtrl.projectUnitHead(u);
      if (!pt || !pt.visible) {
        el.style.display = 'none';
        continue;
      }

      el.style.display = 'block';
      el.style.left = `${pt.x}px`;
      el.style.top = `${pt.y}px`;

      const hpPct = Math.max(0, Math.min(100, (u.hp / Math.max(1, u.maxHp)) * 100));
      const shieldPct = Math.max(0, Math.min(100, ((u.shield || 0) / Math.max(1, u.maxHp)) * 100));
      const mpPct = u.noMpHero ? 100 : Math.max(0, Math.min(100, ((u.mp || 0) / Math.max(1, u.maxMp)) * 100));

      el.className = `unit-3d-tag ${u.isAlly ? 'ally' : 'enemy u3d-tag-enemy'} ${u.isBoss || u.isMidBoss ? 'boss' : ''} ${u === activeActor ? 'active-turn' : ''} ${u.hp <= 0 ? 'dead' : ''}`;
      el.innerHTML = `
        <div class="u3d-head">
          <span>${u.icon} ${u.name}</span>
          <span style="color:#ffe600;">${'★'.repeat(u.stars || 1)}</span>
        </div>
        <div class="u3d-bar">
          <div class="u3d-hp-fill" style="width:${hpPct}%"></div>
          ${(u.shield || 0) > 0 ? `<div class="u3d-shield-fill" style="width:${shieldPct}%"></div>` : ''}
        </div>
        <div class="u3d-bar u3d-mp-bar">
          <div class="u3d-mp-fill ${mpPct >= 100 && !u.noMpHero ? 'full' : ''}" style="width:${mpPct}%"></div>
        </div>
        <div class="u3d-nums">
          <span>❤️${Math.max(0, u.hp)}${u.shield > 0 ? ` 🛡️${u.shield}` : ''}</span>
          <span>${u.noMpHero ? `⚡${u.basicAtkCount || 0}` : `💧${u.mp}/${u.maxMp}`}</span>
        </div>
      `;
    }
  }
}
