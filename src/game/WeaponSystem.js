import * as THREE from 'three';
import { createNeonPolygon, createStarPoints } from '../engine/Renderer.js';
import { WEAPONS } from './upgrades.js';

export class WeaponSystem {
  constructor(scene, renderer, player, sound) {
    this.scene = scene;
    this.renderer = renderer;
    this.player = player;
    this.sound = sound;

    this.owned = {};
    this.timers = {};
    this.projectiles = [];
    this.rings = [];
    this.effects = [];
    this.orbitBlades = [];
    this.orbitAngle = 0;
  }

  addOrUpgrade(weaponId) {
    const nextLv = (this.owned[weaponId] || 0) + 1;
    this.owned[weaponId] = Math.min(WEAPONS[weaponId].maxLevel, nextLv);
    if (this.timers[weaponId] === undefined) {
      this.timers[weaponId] = 0.05;
    }
    if (weaponId === 'chakra') {
      this._rebuildChakras();
    }
  }

  _rebuildChakras() {
    for (const b of this.orbitBlades) {
      this.scene.remove(b.mesh);
    }
    this.orbitBlades = [];

    const lv = this.owned.chakra || 0;
    const count = lv === 1 ? 1 : lv <= 3 ? 2 : lv === 4 ? 3 : 4;
    const starPts = createStarPoints(8, 15, 7);

    for (let i = 0; i < count; i++) {
      const mesh = createNeonPolygon(starPts, 0xffd700, 0x221600, 2.3, 4);
      this.scene.add(mesh);
      this.orbitBlades.push({ mesh, hitCooldowns: new Map() });
    }
  }

  update(dt, enemyManager) {
    const cdMult = this.player.cooldownMultiplier;

    for (const [id, lv] of Object.entries(this.owned)) {
      if (id === 'chakra') continue;
      this.timers[id] -= dt;
      if (this.timers[id] <= 0) {
        this._fireWeapon(id, lv, enemyManager);
        this.timers[id] = this._getCooldown(id, lv) * cdMult;
      }
    }

    this._updateChakras(dt, enemyManager);
    this._updateProjectiles(dt, enemyManager);
    this._updateRings(dt, enemyManager);
    this._updateEffects(dt);
  }

  _getCooldown(id, lv) {
    switch (id) {
      case 'brahmastra':
        return Math.max(0.42, 0.95 - (lv - 1) * 0.12);
      case 'triphet':
        return Math.max(0.75, 1.45 - (lv - 1) * 0.16);
      case 'agni':
        return Math.max(1.2, 2.2 - (lv - 1) * 0.22);
      case 'vajra':
        return Math.max(0.85, 1.75 - (lv - 1) * 0.2);
      case 'starfall':
        return Math.max(1.3, 2.4 - (lv - 1) * 0.24);
      default:
        return 1.2;
    }
  }

  _fireWeapon(id, lv, enemyManager) {
    const px = this.player.x;
    const py = this.player.y;

    if (id === 'brahmastra') {
      const count = lv === 1 ? 1 : lv <= 3 ? 2 : lv === 4 ? 3 : 4;
      const pierce = lv <= 2 ? 1 : lv <= 4 ? 2 : 3;
      const dmg = 18 + (lv - 1) * 8;
      const targets = enemyManager.findNearest(px, py, count, 650);
      if (targets.length === 0) return;

      this.sound.playBrahmastra();

      for (let i = 0; i < count; i++) {
        const target = targets[i % targets.length];
        const baseAngle = Math.atan2(target.y - py, target.x - px);
        const spread = count > 1 ? (i - (count - 1) / 2) * 0.12 : 0;
        const angle = baseAngle + spread;
        const speed = 640 + lv * 35;

        const mesh = createNeonPolygon(
          [
            [16, 0],
            [-10, 4.5],
            [-6, 0],
            [-10, -4.5],
          ],
          0xffd700,
          0x261a00,
          2.4,
          4
        );
        mesh.position.set(px, py, 4);
        mesh.rotation.z = angle;
        this.scene.add(mesh);

        this.projectiles.push({
          kind: 'arrow',
          mesh,
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 10,
          damage: dmg,
          pierce,
          hitIds: new Set(),
          life: 1.5,
        });
      }
    } else if (id === 'triphet') {
      const count = lv === 1 ? 1 : lv <= 3 ? 2 : lv === 4 ? 3 : 4;
      const dmg = 22 + (lv - 1) * 9;
      const targets = enemyManager.findNearest(px, py, count, 580);
      const fallbackAngle = this.player.angle;

      this.sound.playTriphet();

      for (let i = 0; i < count; i++) {
        const angle =
          targets.length > 0
            ? Math.atan2(targets[i % targets.length].y - py, targets[i % targets.length].x - px) +
              (i - (count - 1) / 2) * 0.25
            : fallbackAngle + (i * Math.PI * 2) / count;

        const mesh = createNeonPolygon(
          [
            [16, 0],
            [4, 11],
            [0, 3],
            [-14, 3],
            [-14, -3],
            [0, -3],
            [4, -11],
          ],
          0x00f3ff,
          0x002233,
          2.4,
          4
        );
        mesh.position.set(px, py, 4);
        this.scene.add(mesh);

        const speed = 520 + lv * 25;
        this.projectiles.push({
          kind: 'boomerang',
          mesh,
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          ax: -Math.cos(angle) * (speed * 1.45),
          ay: -Math.sin(angle) * (speed * 1.45),
          radius: 15,
          damage: dmg,
          pierce: 999,
          hitIds: new Set(),
          life: 1.4 + lv * 0.1,
        });
      }
    } else if (id === 'agni') {
      const maxRadius = 115 + (lv - 1) * 28;
      const dmg = 16 + (lv - 1) * 9;
      const geo = new THREE.RingGeometry(0.88, 1.0, 36);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xff6b00).multiplyScalar(2.2),
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(px, py, 2.5);
      mesh.scale.setScalar(16);
      this.scene.add(mesh);

      this.sound.playAgni();

      this.rings.push({
        mesh,
        x: px,
        y: py,
        radius: 16,
        maxRadius,
        damage: dmg,
        knockback: 180 + lv * 35,
        hitIds: new Set(),
      });
    } else if (id === 'vajra') {
      const strikes = lv === 1 ? 1 : lv <= 3 ? 2 : lv === 4 ? 3 : 4;
      const chains = 2 + Math.floor(lv / 2);
      const dmg = 26 + (lv - 1) * 12;
      const initialTargets = enemyManager.findNearest(px, py, strikes, 460);
      if (initialTargets.length === 0) return;

      this.sound.playVajra();

      for (const first of initialTargets) {
        let prevX = px;
        let prevY = py;
        let current = first;
        const visited = new Set();

        for (let c = 0; c < chains && current; c++) {
          visited.add(current.id);
          this._spawnLightningBeam(prevX, prevY, current.x, current.y);
          enemyManager.damageEnemy(current, dmg, 0, 0);

          prevX = current.x;
          prevY = current.y;
          const nextCandidates = enemyManager
            .findNearest(prevX, prevY, 6, 220)
            .filter((e) => !visited.has(e.id));
          current = nextCandidates[0] || null;
        }
      }
    } else if (id === 'starfall') {
      const count = lv === 1 ? 1 : lv <= 3 ? 2 : lv === 4 ? 3 : 4;
      const blastRadius = 72 + (lv - 1) * 14;
      const dmg = 34 + (lv - 1) * 16;
      const targets = enemyManager.findNearest(px, py, 10, 480);

      this.sound.playStarfall();

      for (let i = 0; i < count; i++) {
        let tx = px + (Math.random() - 0.5) * 420;
        let ty = py + (Math.random() - 0.5) * 420;
        if (targets.length > 0) {
          const pick = targets[Math.floor(Math.random() * targets.length)];
          tx = pick.x + (Math.random() - 0.5) * 40;
          ty = pick.y + (Math.random() - 0.5) * 40;
        }

        const starMesh = createNeonPolygon(
          createStarPoints(4, blastRadius * 0.7, blastRadius * 0.25),
          0xe0aaff,
          0x210a33,
          2.4,
          3.5
        );
        starMesh.position.set(tx, ty, 3.5);
        this.scene.add(starMesh);

        this.effects.push({ mesh: starMesh, life: 0.35, maxLife: 0.35, spin: 5 });
        this.renderer.spawnParticles(tx, ty, 0xe0aaff, 10, 240);
        this.renderer.addShake(4, 0.08);

        const nearby = enemyManager.grid.queryRadius(tx, ty, blastRadius + 24);
        for (const enemy of nearby) {
          if (enemy.dead) continue;
          const dist = Math.hypot(enemy.x - tx, enemy.y - ty);
          if (dist <= blastRadius + enemy.radius) {
            enemyManager.damageEnemy(enemy, dmg, 0, 0);
          }
        }
      }
    }
  }

  _spawnLightningBeam(x1, y1, x2, y2) {
    const pts = [];
    const segments = 6;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const jitter = i === 0 || i === segments ? 0 : 18;
      pts.push(
        new THREE.Vector3(
          x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
          y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
          5
        )
      );
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(0x66e0ff).multiplyScalar(2.6),
      transparent: true,
      opacity: 1,
      toneMapped: false,
    });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.effects.push({ mesh: line, life: 0.16, maxLife: 0.16, spin: 0, isLine: true });
  }

  _updateChakras(dt, enemyManager) {
    const lv = this.owned.chakra || 0;
    if (lv === 0 || this.orbitBlades.length === 0) return;

    const orbitRadius = 88 + (lv - 1) * 16;
    const speed = 3.2 + (lv - 1) * 0.55;
    const dmg = 16 + (lv - 1) * 7;
    this.orbitAngle += speed * dt;

    const count = this.orbitBlades.length;
    for (let i = 0; i < count; i++) {
      const blade = this.orbitBlades[i];
      const a = this.orbitAngle + (i * Math.PI * 2) / count;
      const bx = this.player.x + Math.cos(a) * orbitRadius;
      const by = this.player.y + Math.sin(a) * orbitRadius;
      blade.mesh.position.set(bx, by, 4);
      blade.mesh.rotation.z -= dt * 10;

      for (const [eid, cd] of blade.hitCooldowns.entries()) {
        if (cd - dt <= 0) blade.hitCooldowns.delete(eid);
        else blade.hitCooldowns.set(eid, cd - dt);
      }

      const nearby = enemyManager.grid.queryRadius(bx, by, 44);
      for (const enemy of nearby) {
        if (enemy.dead || blade.hitCooldowns.has(enemy.id)) continue;
        const dx = enemy.x - bx;
        const dy = enemy.y - by;
        const rr = 16 + enemy.radius;
        if (dx * dx + dy * dy <= rr * rr) {
          blade.hitCooldowns.set(enemy.id, 0.35);
          this.sound.playChakraHit();
          enemyManager.damageEnemy(enemy, dmg, dx * 2.5, dy * 2.5);
        }
      }
    }
  }

  _updateProjectiles(dt, enemyManager) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      if (p.kind === 'boomerang') {
        p.vx += p.ax * dt;
        p.vy += p.ay * dt;
        p.mesh.rotation.z += dt * 16;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.mesh.position.set(p.x, p.y, 4);

      const nearby = enemyManager.grid.queryRadius(p.x, p.y, p.radius + 36);
      for (const enemy of nearby) {
        if (enemy.dead || p.hitIds.has(enemy.id)) continue;
        const dx = enemy.x - p.x;
        const dy = enemy.y - p.y;
        const rr = p.radius + enemy.radius;
        if (dx * dx + dy * dy <= rr * rr) {
          p.hitIds.add(enemy.id);
          enemyManager.damageEnemy(enemy, p.damage, p.vx * 0.14, p.vy * 0.14);
          p.pierce -= 1;
          if (p.pierce <= 0) {
            p.life = 0;
            break;
          }
        }
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updateRings(dt, enemyManager) {
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.x = this.player.x;
      r.y = this.player.y;
      r.radius += (r.maxRadius * 2.6) * dt;
      r.mesh.position.set(r.x, r.y, 2.5);
      r.mesh.scale.setScalar(r.radius);

      const progress = r.radius / r.maxRadius;
      r.mesh.material.opacity = Math.max(0, 1 - progress);

      const nearby = enemyManager.grid.queryRadius(r.x, r.y, r.radius + 32);
      for (const enemy of nearby) {
        if (enemy.dead || r.hitIds.has(enemy.id)) continue;
        const dx = enemy.x - r.x;
        const dy = enemy.y - r.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= r.radius + enemy.radius) {
          r.hitIds.add(enemy.id);
          const nx = dist > 0 ? dx / dist : 1;
          const ny = dist > 0 ? dy / dist : 0;
          enemyManager.damageEnemy(enemy, r.damage, nx * r.knockback, ny * r.knockback);
        }
      }

      if (r.radius >= r.maxRadius) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
      }
    }
  }

  _updateEffects(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      e.life -= dt;
      if (e.life <= 0) {
        this.scene.remove(e.mesh);
        this.effects.splice(i, 1);
        continue;
      }
      if (e.spin) e.mesh.rotation.z += e.spin * dt;
      const ratio = e.life / e.maxLife;
      if (e.isLine) {
        e.mesh.material.opacity = ratio;
      } else {
        e.mesh.scale.setScalar(0.5 + (1 - ratio) * 0.7);
      }
    }
  }

  destroy() {
    for (const b of this.orbitBlades) this.scene.remove(b.mesh);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    for (const r of this.rings) this.scene.remove(r.mesh);
    for (const e of this.effects) this.scene.remove(e.mesh);
    this.orbitBlades = [];
    this.projectiles = [];
    this.rings = [];
    this.effects = [];
  }
}
