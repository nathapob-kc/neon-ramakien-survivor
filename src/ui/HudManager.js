import { WEAPONS, PASSIVES } from '../game/upgrades.js';

export class HudManager {
  constructor() {
    this.hud = document.getElementById('hud');
    this.startScreen = document.getElementById('start-screen');
    this.levelupScreen = document.getElementById('levelup-screen');
    this.gameoverScreen = document.getElementById('gameover-screen');

    this.xpFill = document.getElementById('xp-bar-fill');
    this.levelBadge = document.getElementById('level-badge');
    this.timerVal = document.getElementById('timer-val');
    this.killsVal = document.getElementById('kills-val');
    this.heroNameHud = document.getElementById('hero-name-hud');
    this.hpText = document.getElementById('hp-text');
    this.hpFill = document.getElementById('hp-bar-fill');
    this.weaponSlots = document.getElementById('weapon-slots');
    this.passiveSlots = document.getElementById('passive-slots');
    this.upgradeCards = document.getElementById('upgrade-cards');

    this.bossBanner = document.getElementById('boss-banner');
    this.bossBannerText = document.getElementById('boss-banner-text');
    this.bossBannerTimeout = null;
  }

  formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  showHud(heroName) {
    this.startScreen.classList.add('hidden');
    this.gameoverScreen.classList.add('hidden');
    this.levelupScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
    this.heroNameHud.textContent = heroName;
  }

  showBossAlert(text) {
    this.bossBannerText.textContent = text;
    this.bossBanner.classList.remove('hidden');
    clearTimeout(this.bossBannerTimeout);
    this.bossBannerTimeout = setTimeout(() => {
      this.bossBanner.classList.add('hidden');
    }, 4500);
  }

  update(player, weaponSystem, elapsedSec, kills) {
    const xpPct = Math.min(100, (player.xp / player.xpToNext) * 100);
    this.xpFill.style.width = `${xpPct}%`;
    this.levelBadge.textContent = `LV. ${player.level}`;
    this.timerVal.textContent = this.formatTime(elapsedSec);
    this.killsVal.textContent = kills;

    const hpPct = Math.max(0, (player.hp / player.maxHp) * 100);
    this.hpFill.style.width = `${hpPct}%`;
    this.hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

    this.weaponSlots.innerHTML = Object.entries(weaponSystem.owned)
      .map(
        ([id, lv]) =>
          `<div class="inv-slot" title="${WEAPONS[id].name}">${WEAPONS[id].icon}<span class="slot-lv">${lv}</span></div>`
      )
      .join('');

    this.passiveSlots.innerHTML = Object.entries(player.passives)
      .map(
        ([id, lv]) =>
          `<div class="inv-slot passive" title="${PASSIVES[id].name}">${PASSIVES[id].icon}<span class="slot-lv">${lv}</span></div>`
      )
      .join('');
  }

  showLevelUp(options, onSelect) {
    this.upgradeCards.innerHTML = '';
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = `upgrade-option ${opt.type === 'passive' ? 'passive-card' : ''}`;
      const tag = opt.currentLevel === 0 ? 'ใหม่!' : `LV. ${opt.currentLevel} → ${opt.currentLevel + 1}`;
      btn.innerHTML = `
        <span class="key-badge">${idx + 1}</span>
        <div class="upgrade-top">
          <span class="upgrade-icon">${opt.icon}</span>
          <span class="upgrade-name">${opt.name}</span>
        </div>
        <span class="upgrade-tag">${tag}</span>
        <p class="upgrade-desc">${opt.description}</p>
      `;
      btn.addEventListener('click', () => onSelect(opt));
      this.upgradeCards.appendChild(btn);
    });
    this.levelupScreen.classList.remove('hidden');
  }

  hideLevelUp() {
    this.levelupScreen.classList.add('hidden');
  }

  showGameOver(elapsedSec, level, kills) {
    document.getElementById('final-time').textContent = this.formatTime(elapsedSec);
    document.getElementById('final-level').textContent = level;
    document.getElementById('final-kills').textContent = kills;
    this.gameoverScreen.classList.remove('hidden');
  }
}
