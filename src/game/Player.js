import * as THREE from 'three';
import { createNeonPolygon } from '../engine/Renderer.js';

export class Player {
  constructor(scene, heroConfig) {
    this.scene = scene;
    this.hero = heroConfig;
    this.x = 0;
    this.y = 0;
    this.radius = 15;
    this.angle = Math.PI / 2;

    this.maxHp = heroConfig.maxHp;
    this.hp = heroConfig.maxHp;
    this.baseSpeed = heroConfig.speed;
    this.baseMagnet = heroConfig.magnet;

    this.level = 1;
    this.xp = 0;
    this.xpToNext = 12;

    this.invulnTimer = 0;
    this.passives = {};

    this.mesh = this._buildMesh(heroConfig);
    this.scene.add(this.mesh);
  }

  _buildMesh(hero) {
    const group = new THREE.Group();

    if (hero.id === 'rama') {
      const body = createNeonPolygon(
        [
          [20, 0],
          [-14, 13],
          [-8, 0],
          [-14, -13],
        ],
        hero.primaryColor,
        0x071a12,
        2.1,
        3
      );
      group.add(body);

      const bowPts = [];
      for (let i = -5; i <= 5; i++) {
        const t = (i / 5) * (Math.PI * 0.42);
        bowPts.push(new THREE.Vector3(Math.cos(t) * 22 + 2, Math.sin(t) * 22, 3.4));
      }
      const bowGeo = new THREE.BufferGeometry().setFromPoints(bowPts);
      const bowMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(hero.accentColor).multiplyScalar(2.4),
        toneMapped: false,
      });
      group.add(new THREE.Line(bowGeo, bowMat));
    } else {
      const body = createNeonPolygon(
        [
          [22, 0],
          [0, 14],
          [-16, 0],
          [0, -14],
        ],
        hero.primaryColor,
        0x0a1824,
        2.2,
        3
      );
      group.add(body);

      const tailPts = [
        new THREE.Vector3(-16, 0, 3.3),
        new THREE.Vector3(-26, 6, 3.3),
        new THREE.Vector3(-34, -4, 3.3),
      ];
      const tailGeo = new THREE.BufferGeometry().setFromPoints(tailPts);
      const tailMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(hero.accentColor).multiplyScalar(2.4),
        toneMapped: false,
      });
      group.add(new THREE.Line(tailGeo, tailMat));
    }

    return group;
  }

  get moveSpeed() {
    const lv = this.passives.wind || 0;
    return this.baseSpeed * (1 + lv * 0.12);
  }

  get magnetRadius() {
    const lv = this.passives.magnet || 0;
    return this.baseMagnet * (1 + lv * 0.35);
  }

  get cooldownMultiplier() {
    const lv = this.passives.mantra || 0;
    return Math.max(0.45, 1 - lv * 0.1);
  }

  addPassive(id) {
    this.passives[id] = (this.passives[id] || 0) + 1;
    if (id === 'armor') {
      this.maxHp += 25;
      this.hp = Math.min(this.maxHp, this.hp + 25);
    }
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.45;
    return true;
  }

  gainXp(amount) {
    this.xp += amount;
    if (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.floor(12 + this.level * 9 + this.level * this.level * 1.4);
      return true;
    }
    return false;
  }

  update(dt, inputX, inputY) {
    if (inputX !== 0 || inputY !== 0) {
      const len = Math.hypot(inputX, inputY);
      const nx = inputX / len;
      const ny = inputY / len;
      this.x += nx * this.moveSpeed * dt;
      this.y += ny * this.moveSpeed * dt;

      const targetAngle = Math.atan2(ny, nx);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 14);
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
      this.mesh.visible = Math.floor(this.invulnTimer * 24) % 2 === 0;
    } else {
      this.mesh.visible = true;
    }

    this.mesh.position.set(this.x, this.y, 0);
    this.mesh.rotation.z = this.angle;
  }

  destroy() {
    this.scene.remove(this.mesh);
  }
}
