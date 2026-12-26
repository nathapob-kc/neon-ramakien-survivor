import * as THREE from 'three';
import { createCartoonGroundTexture } from './CartoonSprites.js';

export const VIEW_HEIGHT = 900;
const GROUND_SIZE = 4096;
const TILE_REPEAT = 16;

export class Renderer {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x6db35b);

    const aspect = window.innerWidth / window.innerHeight;
    const halfH = VIEW_HEIGHT / 2;
    const halfW = halfH * aspect;

    this.camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 200);
    this.camera.position.set(0, 0, 100);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.shakeTime = 0;
    this.shakeStrength = 0;
    this.camPos = { x: 0, y: 0 };

    // Infinite scrolling cartoon Lanka courtyard ground
    this.groundTex = createCartoonGroundTexture();
    const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE);
    const groundMat = new THREE.MeshBasicMaterial({ map: this.groundTex });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.position.z = -10;
    this.scene.add(this.ground);

    // Comic puff particles (circles with bold dark rim)
    this.particles = [];
    this._puffGeo = new THREE.CircleGeometry(7, 12);
    this._rimGeo = new THREE.RingGeometry(6.5, 9.2, 12);
    this._rimMat = new THREE.MeshBasicMaterial({ color: 0x1a1225, transparent: true, opacity: 0.9 });

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    const aspect = window.innerWidth / window.innerHeight;
    const halfH = VIEW_HEIGHT / 2;
    const halfW = halfH * aspect;
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  addShake(strength = 8, duration = 0.14) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnParticles(x, y, colorHex, count = 8, speed = 220) {
    for (let i = 0; i < count; i++) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 1,
      });
      const fill = new THREE.Mesh(this._puffGeo, mat);
      const rim = new THREE.Mesh(this._rimGeo, this._rimMat);
      rim.position.z = 0.05;
      group.add(fill, rim);
      group.position.set(x, y, 6);
      this.scene.add(group);

      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        group,
        mat,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
      });
    }
  }

  updateCamera(targetX, targetY, dt) {
    const lerp = 1 - Math.exp(-8 * dt);
    this.camPos.x += (targetX - this.camPos.x) * lerp;
    this.camPos.y += (targetY - this.camPos.y) * lerp;

    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      sx = (Math.random() - 0.5) * 2 * this.shakeStrength;
      sy = (Math.random() - 0.5) * 2 * this.shakeStrength;
      if (this.shakeTime <= 0) this.shakeStrength = 0;
    }

    this.camera.position.x = this.camPos.x + sx;
    this.camera.position.y = this.camPos.y + sy;

    // Follow camera seamlessly with infinite UV scroll
    this.ground.position.x = this.camPos.x;
    this.ground.position.y = this.camPos.y;
    const tileWorldSize = GROUND_SIZE / TILE_REPEAT;
    this.groundTex.offset.x = (this.camPos.x / tileWorldSize) % 1;
    this.groundTex.offset.y = (this.camPos.y / tileWorldSize) % 1;

    // Update comic puff particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.group);
        p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.group.position.x += p.vx * dt;
      p.group.position.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      const ratio = p.life / p.maxLife;
      p.mat.opacity = Math.min(1, ratio * 1.4);
      p.group.scale.setScalar(Math.max(0.25, ratio * 1.15));
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
