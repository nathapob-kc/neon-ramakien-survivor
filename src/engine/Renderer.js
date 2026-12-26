import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export const VIEW_HEIGHT = 900;
const GRID_SPACING = 80;

export class Renderer {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070510);

    const aspect = window.innerWidth / window.innerHeight;
    const halfH = VIEW_HEIGHT / 2;
    const halfW = halfH * aspect;

    this.camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 200);
    this.camera.position.set(0, 0, 100);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.1,
      0.35,
      0.22
    );
    this.composer.addPass(this.bloomPass);

    this.shakeTime = 0;
    this.shakeStrength = 0;
    this.camPos = { x: 0, y: 0 };

    this.grid = this._createCyberThaiGrid();
    this.scene.add(this.grid);

    this.particles = [];
    this._particleGeo = new THREE.PlaneGeometry(6, 6);

    window.addEventListener('resize', () => this.onResize());
  }

  _createCyberThaiGrid() {
    const positions = [];
    const extent = 1600;
    for (let i = -extent; i <= extent; i += GRID_SPACING) {
      positions.push(i, -extent, -5, i, extent, -5);
      positions.push(-extent, i, -5, extent, i, -5);
    }

    // Subtle Lai-Rod-Nam diamond accents at every 2nd grid intersection
    const diamond = 8;
    for (let x = -extent; x <= extent; x += GRID_SPACING * 2) {
      for (let y = -extent; y <= extent; y += GRID_SPACING * 2) {
        positions.push(x, y + diamond, -4.8, x + diamond, y, -4.8);
        positions.push(x + diamond, y, -4.8, x, y - diamond, -4.8);
        positions.push(x, y - diamond, -4.8, x - diamond, y, -4.8);
        positions.push(x - diamond, y, -4.8, x, y + diamond, -4.8);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x332412,
      transparent: true,
      opacity: 0.6,
    });
    return new THREE.LineSegments(geo, mat);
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
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  addShake(strength = 8, duration = 0.14) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnParticles(x, y, colorHex, count = 8, speed = 220) {
    const glowColor = new THREE.Color(colorHex).multiplyScalar(2.0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: glowColor,
        transparent: true,
        opacity: 1,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(this._particleGeo, mat);
      mesh.position.set(x, y, 4);
      mesh.rotation.z = Math.random() * Math.PI;
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.28 + Math.random() * 0.22,
        maxLife: 0.5,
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

    const snap = GRID_SPACING * 2;
    this.grid.position.x = Math.floor(this.camPos.x / snap) * snap;
    this.grid.position.y = Math.floor(this.camPos.y / snap) * snap;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const ratio = p.life / p.maxLife;
      p.mesh.material.opacity = Math.min(1, ratio * 1.4);
      p.mesh.scale.setScalar(Math.max(0.2, ratio));
    }
  }

  render() {
    this.composer.render();
  }
}

export function createNeonPolygon(points, neonHex, fillHex = 0x0a0718, glowScale = 2.0, z = 1) {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const fillGeo = new THREE.ShapeGeometry(shape);
  const fillMat = new THREE.MeshBasicMaterial({ color: fillHex, transparent: true, opacity: 0.95 });
  const fillMesh = new THREE.Mesh(fillGeo, fillMat);
  group.add(fillMesh);

  const linePts = points.map(([x, y]) => new THREE.Vector3(x, y, 0.25));
  linePts.push(new THREE.Vector3(points[0][0], points[0][1], 0.25));
  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(neonHex).multiplyScalar(glowScale),
    toneMapped: false,
    transparent: true,
    opacity: 1,
  });
  const outline = new THREE.Line(lineGeo, lineMat);
  group.add(outline);

  group.position.z = z;
  group.userData = { fillMat, lineMat, baseColor: new THREE.Color(neonHex).multiplyScalar(glowScale) };
  return group;
}

export function createRegularPolygonPoints(sides, radius, rotationOffset = 0) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + rotationOffset;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
  }
  return pts;
}

export function createStarPoints(spikes, outerR, innerR) {
  const pts = [];
  const total = spikes * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / total) * Math.PI * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}
