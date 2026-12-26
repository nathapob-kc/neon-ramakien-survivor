# NEON RAMAKIEN SURVIVOR (ศรนีออน)

Pure 2D Top-Down Bullet Heaven (Vampire Survivors style) built with **Three.js** (`OrthographicCamera` + `UnrealBloomPass`) in a **Cyber Lai-Rod-Nam (ลายรดน้ำไซเบอร์)** neon vector theme.

## Features
- **2 Playable Heroes:** พระราม (Phra Ram) & หนุมาน (Hanuman)
- **6 Ramakien Auto-Fire Weapons:** ศรพรหมาสตร์, จักรสุทัศน์, ตรีเพชร, ศรอัคนีวาต, วชิราวุธ, หาวเป็นดาวเป็นเดือน
- **4 Passive Relics:** วายุบุตร, เกราะเพชร, ดวงแก้วมณี, มนต์มหาจินดา
- **Enemies & Bosses:** พลยักษ์, ยักษ์กระบอง, ยักษ์เหาะ, Mini-Boss อินทรชิต, และ Final Boss ทศกัณฐ์ (10 เศียร)
- **Controls:** `WASD` / `Arrow Keys` (หรือคลิกค้างลากทิศทาง) และกด `1` / `2` / `3` เลือกการ์ดอัปเกรดตอน Level Up

## Run Locally
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages (Zero-Build Ready)
โปรเจกต์นี้รองรับทั้งการรันผ่าน **Vite** และการเปิด **GitHub Pages** จาก Branch `main` โดยตรง (ใช้ ES Module Import Map โหลด Three.js เมื่อเปิดแบบ Static)
1. ไปที่ **Settings → Pages**
2. เลือก **Source: Deploy from a branch** → Branch `main` / `/ (root)` → กด **Save**
