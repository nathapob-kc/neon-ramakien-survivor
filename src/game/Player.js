import { createCartoonSprite } from '../engine/CartoonSprites.js';

export class Player {
  constructor(scene, heroConfig) {
    this.scene = scene;
    this.hero = heroConfig;
    this.x = 0;
    this.y = 0;
    this.radius = 18;
    this.angle = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.walkPhase = 0;

    this.maxHp = heroConfig.maxHp;
    this.hp = heroConfig.maxHp;
    this.baseSpeed = heroConfig.speed;
    this.baseMagnet = heroConfig.magnet;

    this.level = 1;
    this.xp = 0;
    this.xpToNext = 12;

    this.invulnTimer = 0;
    this.passives = {};

    this.mesh = createCartoonSprite(heroConfig.id, 68, 68, 3.5, true);
    this.scene.add(this.mesh);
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
    const moving = inputX !== 0 || inputY !== 0;
    if (moving) {
      const len = Math.hypot(inputX, inputY);
      const nx = inputX / len;
      const ny = inputY / len;
      this.x += nx * this.moveSpeed * dt;
      this.y += ny * this.moveSpeed * dt;
      this.angle = Math.atan2(ny, nx);

      if (Math.abs(nx) > 0.08) {
        this.facing = nx > 0 ? 1 : -1;
      }
      this.walkPhase += dt * 15;
    } else {
      this.walkPhase += dt * 4;
    }

    const sprite = this.mesh.userData.sprite;
    if (moving) {
      // Cartoon bounce & waddle tilt
      const hop = Math.abs(Math.sin(this.walkPhase)) * 7;
      const squash = 1 + Math.sin(this.walkPhase * 2) * 0.07;
      sprite.position.y = hop;
      sprite.scale.set(this.facing * (2 - squash), squash, 1);
      sprite.rotation.z = Math.sin(this.walkPhase) * 0.09;
    } else {
      // Gentle idle breathing
      const breath = 1 + Math.sin(this.walkPhase) * 0.03;
      sprite.position.y = 0;
      sprite.scale.set(this.facing, breath, 1);
      sprite.rotation.z = 0;
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
      this.mesh.visible = Math.floor(this.invulnTimer * 24) % 2 === 0;
      this.mesh.userData.mat.color.setHex(0xff8080);
    } else {
      this.mesh.visible = true;
      this.mesh.userData.mat.color.setHex(0xffffff);
    }

    this.mesh.position.set(this.x, this.y, 3.5);
  }

  destroy() {
    this.scene.remove(this.mesh);
  }
}
