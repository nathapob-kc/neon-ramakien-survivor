import { Renderer } from './engine/Renderer.js';
import { SoundManager } from './engine/SoundManager.js';
import { HANUMAN_SVG, RAMA_SVG } from './engine/CartoonSprites.js';
import { Player } from './game/Player.js';
import { WeaponSystem } from './game/WeaponSystem.js';
import { EnemyManager } from './game/EnemyManager.js';
import { HEROES, WEAPONS, PASSIVES } from './game/upgrades.js';
import { HudManager } from './ui/HudManager.js';

// Render cartoon portraits on character select screen
document.getElementById('portrait-hanuman').innerHTML = HANUMAN_SVG;
document.getElementById('portrait-rama').innerHTML = RAMA_SVG;

const container = document.getElementById('game-container');
const renderer = new Renderer(container);
const sound = new SoundManager();
const hud = new HudManager();

let state = 'menu';
let selectedHeroId = 'hanuman';
let player = null;
let weaponSystem = null;
let enemyManager = null;
let elapsedSec = 0;
let kills = 0;
let currentChoices = [];

// Audio buttons UI sync
const btnSfx = document.getElementById('btn-sfx');
const btnBgm = document.getElementById('btn-bgm');

function syncAudioButtons() {
  btnSfx.textContent = sound.sfxMuted ? '🔇 SFX' : '🔊 SFX';
  btnSfx.classList.toggle('muted', sound.sfxMuted);
  btnBgm.textContent = sound.bgmMuted ? '🔇 BGM' : '🎵 BGM';
  btnBgm.classList.toggle('muted', sound.bgmMuted);
}
syncAudioButtons();

btnSfx.addEventListener('click', () => {
  sound.toggleSfx();
  syncAudioButtons();
  if (!sound.sfxMuted) sound.playUiClick();
});

btnBgm.addEventListener('click', () => {
  sound.toggleBgm();
  syncAudioButtons();
  sound.playUiClick();
});

const keys = new Set();
let pointerActive = false;
let pointerStart = { x: 0, y: 0 };
let pointerVec = { x: 0, y: 0 };

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);

  if (k === 'm') {
    sound.toggleMuteAll();
    syncAudioButtons();
    return;
  }

  if (state === 'levelup') {
    if (k === '1' && currentChoices[0]) applyUpgrade(currentChoices[0]);
    if (k === '2' && currentChoices[1]) applyUpgrade(currentChoices[1]);
    if (k === '3' && currentChoices[2]) applyUpgrade(currentChoices[2]);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

container.addEventListener('pointerdown', (e) => {
  if (state !== 'playing') return;
  pointerActive = true;
  pointerStart = { x: e.clientX, y: e.clientY };
  pointerVec = { x: 0, y: 0 };
});

window.addEventListener('pointermove', (e) => {
  if (!pointerActive) return;
  const dx = e.clientX - pointerStart.x;
  const dy = -(e.clientY - pointerStart.y);
  if (Math.hypot(dx, dy) > 8) {
    pointerVec = { x: dx, y: dy };
  }
});

window.addEventListener('pointerup', () => {
  pointerActive = false;
  pointerVec = { x: 0, y: 0 };
});

document.querySelectorAll('.hero-card').forEach((card) => {
  card.addEventListener('click', () => {
    sound.unlock();
    sound.playUiClick();
    document.querySelectorAll('.hero-card').forEach((c) => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedHeroId = card.dataset.hero;
  });
});

document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-restart').addEventListener('click', startGame);

function startGame() {
  sound.unlock();
  sound.playUiClick();
  sound.startBgm();
  sound.setBgmDuck(false);

  if (player) player.destroy();
  if (weaponSystem) weaponSystem.destroy();
  if (enemyManager) enemyManager.destroy();

  const hero = HEROES[selectedHeroId];
  player = new Player(renderer.scene, hero);
  weaponSystem = new WeaponSystem(renderer.scene, renderer, player, sound);
  weaponSystem.addOrUpgrade(hero.startWeapon);

  elapsedSec = 0;
  kills = 0;
  enemyManager = new EnemyManager(
    renderer.scene,
    renderer,
    player,
    sound,
    () => {
      kills += 1;
    },
    (msg) => hud.showBossAlert(msg)
  );

  hud.showHud(hero.name);
  hud.update(player, weaponSystem, elapsedSec, kills);
  state = 'playing';
}

function getUpgradeChoices() {
  const pool = [];

  for (const w of Object.values(WEAPONS)) {
    const lv = weaponSystem.owned[w.id] || 0;
    if (lv < w.maxLevel) {
      pool.push({
        id: w.id,
        type: 'weapon',
        name: w.name,
        icon: w.icon,
        currentLevel: lv,
        description: w.desc[lv],
      });
    }
  }

  for (const p of Object.values(PASSIVES)) {
    const lv = player.passives[p.id] || 0;
    if (lv < p.maxLevel) {
      pool.push({
        id: p.id,
        type: 'passive',
        name: p.name,
        icon: p.icon,
        currentLevel: lv,
        description: p.desc,
      });
    }
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function triggerLevelUp() {
  const choices = getUpgradeChoices();
  if (choices.length === 0) {
    player.hp = Math.min(player.maxHp, player.hp + 30);
    return;
  }
  currentChoices = choices;
  state = 'levelup';
  sound.setBgmDuck(true);
  sound.playLevelUp();
  hud.showLevelUp(choices, applyUpgrade);
}

function applyUpgrade(choice) {
  sound.playUiClick();
  if (choice.type === 'weapon') {
    weaponSystem.addOrUpgrade(choice.id);
  } else {
    player.addPassive(choice.id);
  }
  hud.hideLevelUp();
  sound.setBgmDuck(false);
  state = 'playing';
}

let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state === 'playing' && player) {
    elapsedSec += dt;

    let ix = 0;
    let iy = 0;
    if (keys.has('w') || keys.has('arrowup')) iy += 1;
    if (keys.has('s') || keys.has('arrowdown')) iy -= 1;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;

    if (ix === 0 && iy === 0 && pointerActive) {
      ix = pointerVec.x;
      iy = pointerVec.y;
    }

    player.update(dt, ix, iy);
    weaponSystem.update(dt, enemyManager);
    const leveledUp = enemyManager.update(dt, elapsedSec);

    renderer.updateCamera(player.x, player.y, dt);
    hud.update(player, weaponSystem, elapsedSec, kills);

    if (player.hp <= 0) {
      state = 'gameover';
      sound.stopBgm();
      sound.playGameOver();
      hud.showGameOver(elapsedSec, player.level, kills);
    } else if (leveledUp) {
      triggerLevelUp();
    }
  } else if (state === 'menu') {
    renderer.updateCamera(Math.cos(now * 0.0002) * 120, Math.sin(now * 0.0002) * 120, dt);
  }

  renderer.render();
}

requestAnimationFrame(animate);
