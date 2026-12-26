import * as THREE from 'three';
import { createNeonPolygon, createRegularPolygonPoints } from '../engine/Renderer.js';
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
    this.whiteColor = new THREE.Color(0xffffff).multiplyScalar(2.6);
  }

  _createEnemyMesh(kind) {
    if (kind === 'grunt') {
      const g = createNeonPolygon(
        [
          [15, 0],
          [0, 13],
          [-15, 0],
          [0, -13],
        ],
        0xff1e42,
        0x1d060c,
        2.0,
        2
      );
      const tuskPts = [
        new THREE.Vector3(9, 5, 0.3),
        new THREE.Vector3(17, 9, 0.3),
        new THREE.Vector3(9, -5, 0.3),
        new THREE.Vector3(17, -9, 0.3),
      ];
      const tGeo = new THREE.BufferGeometry().setFromPoints(tuskPts);
      const tMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(0xffd700).multiplyScalar(2.0),
        toneMapped: false,
      });
      g.add(new THREE.LineSegments(tGeo, tMat));
      return g;
    }

    if (kind === 'tank') {
      const outer = createNeonPolygon(createRegularPolygonPoints(6, 22), 0xff6b00, 0x220d04, 2.0, 2);
      const inner = createNeonPolygon(createRegularPolygonPoints(6, 12, Math.PI / 6), 0xff1e42, 0x160509, 1.8, 0.2);
      outer.add(inner);
      return outer;
    }

    if (kind === 'swarm') {
      return createNeonPolygon(
        [
          [14, 0],
          [-10, 12],
          [-5, 0],
          [-10, -12],
        ],
        0xc77dff,
        0x190826,
        2.1,
        2
      );
    }

    if (kind === 'indrajit') {
      const outer = createNeonPolygon(createRegularPolygonPoints(5, 32), 0xb5179e, 0x1e0620, 2.4, 2.5);
      const inner = createNeonPolygon(createRegularPolygonPoints(5, 16, Math.PI), 0x00ff88, 0x061910, 2.2, 0.2);
      outer.add(inner);
      return outer;
    }

    const boss = createNeonPolygon(createRegularPolygonPoints(10, 44), 0x00ff66, 0x071e0d, 2.5, 2.8);
    const crown = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const head = createNeonPolygon(createRegularPolygonPoints(3, 8, a), 0xffd700, 0x261a00, 2.3, 0.3);
      head.position.set(Math.cos(a) * 56, Math.sin(a) * 56, 0.3);
      crown.add(head);
    }
    boss.add(crown);
    boss.userData.crown = crown;
    return boss;
  }

  spawnEnemy(kind, elapsedSec) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 540 + Math.random() * 140;
    const x = this.player.x + Math.cos(angle) * dist;
    const y = this.player.y + Math.sin(angle) * dist;

    const scale = 1 + elapsedSec / 95;
    let hp = 24 * scale;
    let speed = 95;
    let radius = 14;
    let damage = 10;
    let xpValue = 4;
    let isBoss = false;

    if (kind === 'tank') {
      hp = 72 * scale;
      speed = 62;
      radius = 22;
      damage = 18;
      xpValue = 12;
    } else if (kind === 'swarm') {
      hp = 13 * scale;
      speed = 145;
      radius = 12;
      damage = 8;
      xpValue = 3;
    } else if (kind === 'indrajit') {
      hp = 480 * scale;
      speed = 92;
      radius = 32;
      damage = 22;
      xpValue = 65;
      isBoss = true;
    } else if (kind === 'thotsakan') {
      hp = 1600 * scale;
      speed = 76;
      radius = 48;
      damage = 30;
      xpValue = 180;
      isBoss = true;
    }

    const mesh = this._createEnemyMesh(kind);
    mesh.position.set(x, y, 2);
    this.scene.add(mesh);

    this.enemies.push({
      id: nextEnemyId++,
      kind,
      mesh,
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
    });
  }

  damageEnemy(enemy, amount, knockX = 0, knockY = 0) {
    if (enemy.dead) return;
    enemy.hp -= amount;
    enemy.flashTimer = 0.06;
    if (enemy.mesh.userData.lineMat) {
      enemy.mesh.userData.lineMat.color.copy(this.whiteColor);
    }

    const kbResist = enemy.isBoss ? 0.1 : 1;
    enemy.vx += knockX * kbResist;
    enemy.vy += knockY * kbResist;

    if (enemy.hp <= 0) {
      enemy.dead = true;
      this.scene.remove(enemy.mesh);
      const color = enemy.isBoss ? 0xffd700 : enemy.kind === 'tank' ? 0xff6b00 : 0xff1e42;
      this.renderer.spawnParticles(enemy.x, enemy.y, color, enemy.isBoss ? 28 : 7, enemy.isBoss ? 340 : 200);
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
    const size = isGold ? 9 : 6;
    const mesh = createNeonPolygon(
      [
        [0, size],
        [size * 0.7, 0],
        [0, -size],
        [-size * 0.7, 0],
      ],
      isGold ? 0xffd700 : 0x00f3ff,
      0x081520,
      2.2,
      1.5
    );
    mesh.position.set(x, y, 1.5);
    this.scene.add(mesh);
    this.xpGems.push({ mesh, x, y, value });
  }

  _spawnBossShot(x, y, angle, colorHex = 0xb5179e) {
    const mesh = createNeonPolygon(createRegularPolygonPoints(4, 7), colorHex, 0x1a0418, 2.5, 4);
    mesh.position.set(x, y, 4);
    this.scene.add(mesh);
    const speed = 260;
    this.enemyProjectiles.push({
      mesh,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 8,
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

      e.mesh.position.set(e.x, e.y, 2);
      if (e.kind === 'tank') {
        e.mesh.rotation.z += dt * 1.4;
      } else if (e.kind === 'thotsakan') {
        e.mesh.rotation.z += dt * 0.6;
        if (e.mesh.userData.crown) e.mesh.userData.crown.rotation.z -= dt * 1.8;
      } else {
        e.mesh.rotation.z = Math.atan2(ny, nx);
      }

      if (e.isBoss) {
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          const baseA = Math.atan2(ny, nx);
          if (e.kind === 'indrajit') {
            for (let s = -1; s <= 1; s++) {
              this._spawnBossShot(e.x, e.y, baseA + s * 0.28, 0xc77dff);
            }
            e.shootTimer = 2.6;
          } else {
            for (let s = 0; s < 10; s++) {
              this._spawnBossShot(e.x, e.y, baseA + (s / 10) * Math.PI * 2, 0xffd700);
            }
            e.shootTimer = 3.0;
          }
        }
      }

      if (e.flashTimer > 0) {
        e.flashTimer -= dt;
        if (e.flashTimer <= 0 && e.mesh.userData.lineMat) {
          e.mesh.userData.lineMat.color.copy(e.mesh.userData.baseColor);
        }
      }

      const hitDist = e.radius + this.player.radius;
      if (dist < hitDist) {
        if (this.player.takeDamage(e.damage)) {
          this.sound.playPlayerHit();
          this.renderer.addShake(9, 0.16);
          this.renderer.spawnParticles(px, py, 0xff1e42, 8, 180);
        }
      }

      this.grid.insert(e);
    }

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

    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const p = this.enemyProjectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.mesh.position.set(p.x, p.y, 4);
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

    let leveledUp = false;
    const magnetR = this.player.magnetRadius;
    for (let i = this.xpGems.length - 1; i >= 0; i--) {
      const g = this.xpGems[i];
      const dx = px - g.x;
      const dy = py - g.y;
      const dist = Math.hypot(dx, dy);

      if (dist < magnetR) {
        const pull = 460 * dt;
        g.x += (dx / (dist || 1)) * pull;
        g.y += (dy / (dist || 1)) * pull;
        g.mesh.position.set(g.x, g.y, 1.5);
      }

      if (dist < this.player.radius + 12) {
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
