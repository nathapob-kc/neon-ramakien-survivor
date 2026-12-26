import * as THREE from 'three';
import { createCartoonSprite } from '../engine/CartoonSprites.js';
import { SpatialGrid } from '../engine/SpatialGrid.js';

let nextEnemyId = 1;

export class EnemyManager {
  constructor(scene, renderer, player, sound, onKill, onBossAlert) {
    this.scene = scene;
    this.renderer = renderer;
    this.player = player;
    this.sound = sound;
    this.onKill = onKill;
    this.onBossAlert = onBossAlert;

    this.enemies = [];
    this.enemyProjectiles = [];
    this.xpGems = [];
    this.grid = new SpatialGrid(120);

    this.spawnTimer = 0.4;
    this.indrajitSpawned = false;
    this.thotsakanSpawned = false;
  }

  _createBossHpBar(width) {
    const group = new THREE.Group();
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 4, 10),
      new THREE.MeshBasicMaterial({ color: 0x1a1225 })
    );
    const fill = new THREE.Mesh(
      new THREE.PlaneGeometry(width, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2a55 })
    );
    fill.position.z = 0.1;
    group.add(bg, fill);
    group.userData = { fill, fullWidth: width };
    return group;
  }

  spawnEnemy(kind, elapsedSec) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 540 + Math.random() * 140;
    const x = this.player.x + Math.cos(angle) * dist;
    const y = this.player.y + Math.sin(angle) * dist;

    const scale = 1 + elapsedSec / 95;
    let hp = 24 * scale;
    let speed = 95;
    let radius = 18;
    let spriteSize = 56;
    let damage = 10;
    let xpValue = 4;
    let isBoss = false;

    if (kind === 'tank') {
      hp = 72 * scale;
      speed = 62;
      radius = 26;
      spriteSize = 78;
      damage = 18;
      xpValue = 12;
    } else if (kind === 'swarm') {
      hp = 13 * scale;
      speed = 145;
      radius = 15;
      spriteSize = 48;
      damage = 8;
      xpValue = 3;
    } else if (kind === 'indrajit') {
      hp = 480 * scale;
      speed = 92;
      radius = 38;
      spriteSize = 108;
      damage = 22;
      xpValue = 65;
      isBoss = true;
    } else if (kind === 'thotsakan') {
      hp = 1600 * scale;
      speed = 76;
      radius = 52;
      spriteSize = 136;
      damage = 30;
      xpValue = 180;
      isBoss = true;
    }

    const mesh = createCartoonSprite(kind, spriteSize, spriteSize, isBoss ? 3.2 : 2.2, true);
    mesh.position.set(x, y, isBoss ? 3.2 : 2.2);

    let hpBar = null;
    if (isBoss) {
      hpBar = this._createBossHpBar(spriteSize * 0.85);
      hpBar.position.set(0, spriteSize * 0.58, 0.5);
      mesh.add(hpBar);
    }

    this.scene.add(mesh);

    this.enemies.push({
      id: nextEnemyId++,
      kind,
      mesh,
      hpBar,
      x,
      y,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      speed,
      radius,
      damage,
      xpValue,
      isBoss,
      dead: false,
      flashTimer: 0,
      shootTimer: 2.2,
      walkPhase: Math.random() * Math.PI * 2,
    });
  }

  damageEnemy(enemy, amount, knockX = 0, knockY = 0) {
    if (enemy.dead) return;
    enemy.hp -= amount;
    enemy.flashTimer = 0.08;
    if (enemy.mesh.userData.mat) {
      enemy.mesh.userData.mat.color.setHex(0xff5555);
    }

    const kbResist = enemy.isBoss ? 0.1 : 1;
    enemy.vx += knockX * kbResist;
    enemy.vy += knockY * kbResist;

    if (enemy.hpBar) {
      const ratio = Math.max(0, enemy.hp / enemy.maxHp);
      enemy.hpBar.userData.fill.scale.x = Math.max(0.001, ratio);
      enemy.hpBar.userData.fill.position.x = -((1 - ratio) * enemy.hpBar.userData.fullWidth) / 2;
    }

    if (enemy.hp <= 0) {
      enemy.dead = true;
      this.scene.remove(enemy.mesh);
      const color = enemy.isBoss ? 0xffd23f : enemy.kind === 'tank' ? 0xf48c06 : 0xffffff;
      this.renderer.spawnParticles(enemy.x, enemy.y, color, enemy.isBoss ? 24 : 7, enemy.isBoss ? 320 : 190);
      this.sound.playKill(enemy.isBoss);
      if (enemy.isBoss) {
        this.renderer.addShake(14, 0.35);
      }
      this._spawnXpGem(enemy.x, enemy.y, enemy.xpValue);
      this.onKill(enemy);
    } else {
      this.sound.playHit();
    }
  }

  _spawnXpGem(x, y, value) {
    const isGold = value >= 12;
    const size = isGold ? 26 : 20;
    const mesh = createCartoonSprite(isGold ? 'xp_gold' : 'xp_blue', size, size, 1.5, false);
    mesh.position.set(x, y, 1.5);
    this.scene.add(mesh);
    this.xpGems.push({ mesh, x, y, value, bobPhase: Math.random() * Math.PI * 2 });
  }

  _spawnBossShot(x, y, angle) {
    const mesh = createCartoonSprite('boss_shot', 24, 24, 4.6, false);
    mesh.position.set(x, y, 4.6);
    this.scene.add(mesh);
    const speed = 260;
    this.enemyProjectiles.push({
      mesh,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 10,
      damage: 14,
      life: 3.2,
    });
  }

  findNearest(x, y, count = 1, maxDist = 700) {
    const maxDistSq = maxDist * maxDist;
    const scored = [];
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead) continue;
      const dx = e.x - x;
      const dy = e.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= maxDistSq) {
        scored.push({ e, d2 });
      }
    }
    scored.sort((a, b) => a.d2 - b.d2);
    return scored.slice(0, count).map((s) => s.e);
  }

  update(dt, elapsedSec) {
    if (!this.indrajitSpawned && elapsedSec >= 60) {
      this.indrajitSpawned = true;
      this.spawnEnemy('indrajit', elapsedSec);
      this.sound.playBossSpawn();
      this.onBossAlert('อินทรชิต ปรากฏตัว!');
    }
    if (!this.thotsakanSpawned && elapsedSec >= 150) {
      this.thotsakanSpawned = true;
      this.spawnEnemy('thotsakan', elapsedSec);
      this.sound.playBossSpawn();
      this.onBossAlert('ทศกัณฐ์ 10 เศียร ปรากฏตัว!');
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 220) {
      const batch = Math.min(6, 1 + Math.floor(elapsedSec / 25));
      for (let i = 0; i < batch; i++) {
        const r = Math.random();
        let kind = 'grunt';
        if (elapsedSec > 20 && r < 0.25) kind = 'swarm';
        else if (elapsedSec > 35 && r < 0.4) kind = 'tank';
        this.spawnEnemy(kind, elapsedSec);
      }
      this.spawnTimer = Math.max(0.28, 1.05 - elapsedSec * 0.004);
    }

    this.grid.clear();
    const px = this.player.x;
    const py = this.player.y;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead) {
        this.enemies.splice(i, 1);
        continue;
      }

      const dx = px - e.x;
      const dy = py - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      e.x += (nx * e.speed + e.vx) * dt;
      e.y += (ny * e.speed + e.vy) * dt;
      e.vx *= 0.86;
      e.vy *= 0.86;

      e.mesh.position.set(e.x, e.y, e.isBoss ? 3.2 : 2.2);

      // Cartoon facing + waddle bounce
      const sprite = e.mesh.userData.sprite;
      const face = nx >= 0 ? 1 : -1;
      e.walkPhase += dt * (e.kind === 'swarm' ? 16 : e.kind === 'tank' ? 8 : 12);
      const hop = Math.abs(Math.sin(e.walkPhase)) * (e.kind === 'swarm' ? 9 : 5);
      sprite.position.y = hop;
      sprite.scale.set(face, 1, 1);
      sprite.rotation.z = Math.sin(e.walkPhase) * 0.08;

      if (e.isBoss) {
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          const baseA = Math.atan2(ny, nx);
          if (e.kind === 'indrajit') {
            for (let s = -1; s <= 1; s++) {
              this._spawnBossShot(e.x, e.y, baseA + s * 0.28);
            }
            e.shootTimer = 2.6;
          } else {
            for (let s = 0; s < 10; s++) {
              this._spawnBossShot(e.x, e.y, baseA + (s / 10) * Math.PI * 2);
            }
            e.shootTimer = 3.0;
          }
        }
      }

      if (e.flashTimer > 0) {
        e.flashTimer -= dt;
        if (e.flashTimer <= 0 && e.mesh.userData.mat) {
          e.mesh.userData.mat.color.setHex(0xffffff);
        }
      }

      const hitDist = e.radius + this.player.radius;
      if (dist < hitDist) {
        if (this.player.takeDamage(e.damage)) {
          this.sound.playPlayerHit();
          this.renderer.addShake(9, 0.16);
          this.renderer.spawnParticles(px, py, 0xff3b5c, 8, 180);
        }
      }

      this.grid.insert(e);
    }

    // Soft enemy separation
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      const neighbors = this.grid.queryRadius(a.x, a.y, a.radius * 2);
      for (let j = 0; j < neighbors.length; j++) {
        const b = neighbors[j];
        if (b.id <= a.id) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minD = a.radius + b.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < minD * minD) {
          const d = Math.sqrt(d2);
          const push = (minD - d) * 0.35;
          const ox = (dx / d) * push;
          const oy = (dy / d) * push;
          a.x -= ox;
          a.y -= oy;
          b.x += ox;
          b.y += oy;
        }
      }
    }

    // Enemy projectiles
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const p = this.enemyProjectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.mesh.position.set(p.x, p.y, 4.6);
      p.mesh.rotation.z += dt * 8;

      const dist = Math.hypot(p.x - px, p.y - py);
      if (dist < p.radius + this.player.radius) {
        if (this.player.takeDamage(p.damage)) {
          this.sound.playPlayerHit();
          this.renderer.addShake(8, 0.14);
        }
        p.life = 0;
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.enemyProjectiles.splice(i, 1);
      }
    }

    // XP Gems
    let leveledUp = false;
    const magnetR = this.player.magnetRadius;
    for (let i = this.xpGems.length - 1; i >= 0; i--) {
      const g = this.xpGems[i];
      const dx = px - g.x;
      const dy = py - g.y;
      const dist = Math.hypot(dx, dy);

      g.bobPhase += dt * 6;
      if (dist < magnetR) {
        const pull = 460 * dt;
        g.x += (dx / (dist || 1)) * pull;
        g.y += (dy / (dist || 1)) * pull;
      }
      g.mesh.position.set(g.x, g.y + Math.sin(g.bobPhase) * 3, 1.5);

      if (dist < this.player.radius + 14) {
        this.scene.remove(g.mesh);
        this.xpGems.splice(i, 1);
        this.sound.playXpPickup();
        if (this.player.gainXp(g.value)) {
          leveledUp = true;
        }
      }
    }

    return leveledUp;
  }

  destroy() {
    for (const e of this.enemies) this.scene.remove(e.mesh);
    for (const p of this.enemyProjectiles) this.scene.remove(p.mesh);
    for (const g of this.xpGems) this.scene.remove(g.mesh);
    this.enemies = [];
    this.enemyProjectiles = [];
    this.xpGems = [];
  }
}
