import * as THREE from 'three';

const textureCache = new Map();

function svgToCanvasTexture(key, svgString, size = 256) {
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  textureCache.set(key, texture);

  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    texture.needsUpdate = true;
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

  return texture;
}

// ======================== CARTOON SVG ARTWORK ========================

export const HANUMAN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Curling monkey tail -->
  <path d="M 38 92 C 12 94, 8 60, 26 52 C 36 48, 38 62, 28 65" fill="none" stroke="#1a1225" stroke-width="11" stroke-linecap="round"/>
  <path d="M 38 92 C 12 94, 8 60, 26 52 C 36 48, 38 62, 28 65" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>
  <!-- Legs -->
  <ellipse cx="52" cy="112" rx="9" ry="7" fill="#f2f6fa" stroke="#1a1225" stroke-width="4"/>
  <ellipse cx="76" cy="112" rx="9" ry="7" fill="#f2f6fa" stroke="#1a1225" stroke-width="4"/>
  <!-- Body & Red Chong Kraben -->
  <path d="M 44 74 Q 64 68 84 74 L 88 104 Q 64 112 40 104 Z" fill="#ffffff" stroke="#1a1225" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M 41 90 Q 64 96 87 90 L 89 106 Q 64 114 39 106 Z" fill="#e62e3d" stroke="#1a1225" stroke-width="4"/>
  <!-- Gold belt & Sangwan (Thai sash) -->
  <rect x="42" y="86" width="44" height="7" rx="3" fill="#ffd23f" stroke="#1a1225" stroke-width="3"/>
  <path d="M 47 74 L 80 90" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>
  <path d="M 47 74 L 80 90" stroke="#1a1225" stroke-width="1.5" stroke-dasharray="4 4"/>
  <!-- Arms -->
  <ellipse cx="38" cy="84" rx="8" ry="10" transform="rotate(20 38 84)" fill="#ffffff" stroke="#1a1225" stroke-width="4"/>
  <ellipse cx="90" cy="82" rx="8" ry="10" transform="rotate(-25 90 82)" fill="#ffffff" stroke="#1a1225" stroke-width="4"/>
  <!-- Trident (Triphet) in right hand -->
  <line x1="94" y1="96" x2="108" y2="38" stroke="#1a1225" stroke-width="7" stroke-linecap="round"/>
  <line x1="94" y1="96" x2="108" y2="38" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>
  <path d="M 98 44 L 104 24 L 108 38 L 116 20 L 114 40 L 122 30 L 112 48 Z" fill="#38e8ff" stroke="#1a1225" stroke-width="3" stroke-linejoin="round"/>
  <!-- Monkey Ears -->
  <circle cx="30" cy="52" r="11" fill="#ffffff" stroke="#1a1225" stroke-width="4"/>
  <circle cx="31" cy="52" r="5" fill="#ffb3c1"/>
  <circle cx="96" cy="52" r="11" fill="#ffffff" stroke="#1a1225" stroke-width="4"/>
  <circle cx="95" cy="52" r="5" fill="#ffb3c1"/>
  <!-- Head -->
  <ellipse cx="63" cy="50" rx="31" ry="28" fill="#ffffff" stroke="#1a1225" stroke-width="4.5"/>
  <!-- Khon Forehead Gold/Red Ornament (ลายขดหัวโขน) -->
  <path d="M 44 30 Q 63 14 82 30 Q 63 36 44 30 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5"/>
  <path d="M 55 24 L 63 11 L 71 24 Z" fill="#ff9f1c" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="63" cy="27" r="4" fill="#e62e3d" stroke="#1a1225" stroke-width="2"/>
  <!-- Cheeks & Snout -->
  <ellipse cx="63" cy="61" rx="20" ry="13" fill="#fff0f3" stroke="#1a1225" stroke-width="3"/>
  <!-- Big Cartoon Eyes -->
  <circle cx="51" cy="48" r="7.5" fill="#1a1225"/>
  <circle cx="53" cy="45.5" r="2.8" fill="#ffffff"/>
  <circle cx="75" cy="48" r="7.5" fill="#1a1225"/>
  <circle cx="77" cy="45.5" r="2.8" fill="#ffffff"/>
  <!-- Eyebrows -->
  <path d="M 43 38 Q 51 34 57 39" fill="none" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M 69 39 Q 75 34 83 38" fill="none" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Playful Open Mouth + Fangs -->
  <path d="M 51 60 Q 63 72 75 60 Z" fill="#d90429" stroke="#1a1225" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="54,60 58,60 56,66" fill="#ffffff" stroke="#1a1225" stroke-width="1.5"/>
  <polygon points="68,60 72,60 70,66" fill="#ffffff" stroke="#1a1225" stroke-width="1.5"/>
</svg>`;

export const RAMA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Golden Bow behind/side -->
  <path d="M 96 24 C 118 46, 118 82, 96 104" fill="none" stroke="#1a1225" stroke-width="10" stroke-linecap="round"/>
  <path d="M 96 24 C 118 46, 118 82, 96 104" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>
  <line x1="96" y1="24" x2="96" y2="104" stroke="#fff7d6" stroke-width="2.2"/>
  <!-- Feet -->
  <ellipse cx="52" cy="112" rx="9" ry="7" fill="#2ec46b" stroke="#1a1225" stroke-width="4"/>
  <ellipse cx="76" cy="112" rx="9" ry="7" fill="#2ec46b" stroke="#1a1225" stroke-width="4"/>
  <!-- Royal Armor Body -->
  <path d="M 43 74 Q 64 68 85 74 L 88 106 Q 64 114 40 106 Z" fill="#1b9e52" stroke="#1a1225" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M 45 75 L 64 90 L 83 75 L 85 88 L 64 98 L 43 88 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3" stroke-linejoin="round"/>
  <path d="M 42 94 Q 64 100 86 94 L 88 106 Q 64 114 40 106 Z" fill="#c9184a" stroke="#1a1225" stroke-width="3.5"/>
  <!-- Shoulder Epaulets (อินทรธนู) -->
  <path d="M 32 76 Q 40 66 50 74 L 46 84 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 96 76 Q 88 66 78 74 L 82 84 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Head (Emerald Green) -->
  <ellipse cx="64" cy="54" rx="27" ry="24" fill="#32d275" stroke="#1a1225" stroke-width="4.5"/>
  <!-- Golden Chada Crown (ชฎา) -->
  <path d="M 38 42 Q 64 34 90 42 L 82 28 L 72 28 L 64 4 L 56 28 L 46 28 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <line x1="45" y1="36" x2="83" y2="36" stroke="#ff9f1c" stroke-width="3"/>
  <circle cx="64" cy="34" r="4" fill="#ff3b5c" stroke="#1a1225" stroke-width="2"/>
  <!-- Heroic Cartoon Eyes -->
  <circle cx="53" cy="54" r="6.5" fill="#1a1225"/>
  <circle cx="55" cy="52" r="2.5" fill="#ffffff"/>
  <circle cx="75" cy="54" r="6.5" fill="#1a1225"/>
  <circle cx="77" cy="52" r="2.5" fill="#ffffff"/>
  <!-- Eyebrows -->
  <path d="M 45 45 L 58 47" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M 83 45 L 70 47" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Confident Smile -->
  <path d="M 56 66 Q 64 72 72 66" fill="none" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

const GRUNT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Club -->
  <path d="M 94 94 L 112 40 L 122 44 L 104 98 Z" fill="#8d5524" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <!-- Body -->
  <rect x="40" y="72" width="48" height="40" rx="14" fill="#d62839" stroke="#1a1225" stroke-width="4.5"/>
  <rect x="40" y="88" width="48" height="10" fill="#ffd23f" stroke="#1a1225" stroke-width="3"/>
  <!-- Head -->
  <ellipse cx="64" cy="52" rx="30" ry="26" fill="#ef233c" stroke="#1a1225" stroke-width="4.5"/>
  <!-- Small Yaksha Crown -->
  <path d="M 42 32 L 50 18 L 64 26 L 78 18 L 86 32 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Bulging Yaksha Eyes -->
  <circle cx="51" cy="49" r="8" fill="#ffffff" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="52" cy="49" r="3.5" fill="#1a1225"/>
  <circle cx="77" cy="49" r="8" fill="#ffffff" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="76" cy="49" r="3.5" fill="#1a1225"/>
  <!-- Angry brows -->
  <path d="M 41 39 L 58 43" stroke="#1a1225" stroke-width="4" stroke-linecap="round"/>
  <path d="M 87 39 L 70 43" stroke="#1a1225" stroke-width="4" stroke-linecap="round"/>
  <!-- Mouth + Curved Fangs -->
  <rect x="47" y="61" width="34" height="10" rx="4" fill="#3a0710" stroke="#1a1225" stroke-width="3"/>
  <path d="M 51 70 L 47 54 L 56 64 Z" fill="#ffffff" stroke="#1a1225" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M 77 70 L 81 54 L 72 64 Z" fill="#ffffff" stroke="#1a1225" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

const TANK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Heavy Spiked Mace -->
  <line x1="98" y1="100" x2="112" y2="34" stroke="#1a1225" stroke-width="9" stroke-linecap="round"/>
  <circle cx="112" cy="34" r="14" fill="#525266" stroke="#1a1225" stroke-width="4"/>
  <!-- Wide Armored Body -->
  <rect x="28" y="66" width="72" height="48" rx="18" fill="#e85d04" stroke="#1a1225" stroke-width="5"/>
  <path d="M 32 76 L 64 92 L 96 76 L 96 90 L 64 104 L 32 90 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5"/>
  <!-- Giant Head -->
  <ellipse cx="64" cy="48" rx="34" ry="27" fill="#f48c06" stroke="#1a1225" stroke-width="5"/>
  <!-- Horned Crown -->
  <path d="M 34 32 L 42 12 L 56 26 L 64 10 L 72 26 L 86 12 L 94 32 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <!-- Fierce Eyes -->
  <circle cx="50" cy="47" r="8.5" fill="#fff3b0" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="51" cy="47" r="4" fill="#9d0208"/>
  <circle cx="78" cy="47" r="8.5" fill="#fff3b0" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="77" cy="47" r="4" fill="#9d0208"/>
  <!-- Big Fangs -->
  <path d="M 46 62 L 82 62" stroke="#1a1225" stroke-width="5" stroke-linecap="round"/>
  <polygon points="48,62 56,62 50,49" fill="#ffffff" stroke="#1a1225" stroke-width="2.5"/>
  <polygon points="80,62 72,62 78,49" fill="#ffffff" stroke="#1a1225" stroke-width="2.5"/>
</svg>`;

const SWARM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Cartoon Bat/Demon Wings -->
  <path d="M 42 56 C 12 30, 4 58, 16 74 C 24 66, 32 72, 42 68 Z" fill="#7209b7" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <path d="M 86 56 C 116 30, 124 58, 112 74 C 104 66, 96 72, 86 68 Z" fill="#7209b7" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <!-- Round Imp Body -->
  <circle cx="64" cy="64" r="28" fill="#b5179e" stroke="#1a1225" stroke-width="4.5"/>
  <!-- Little Horns -->
  <polygon points="46,42 38,22 56,37" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <polygon points="82,42 90,22 72,37" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Glowing Cartoon Eyes -->
  <circle cx="54" cy="60" r="7" fill="#ffea00" stroke="#1a1225" stroke-width="3"/>
  <circle cx="55" cy="60" r="3" fill="#1a1225"/>
  <circle cx="74" cy="60" r="7" fill="#ffea00" stroke="#1a1225" stroke-width="3"/>
  <circle cx="73" cy="60" r="3" fill="#1a1225"/>
  <!-- Mischievous Grin -->
  <path d="M 52 74 Q 64 83 76 74" fill="none" stroke="#1a1225" stroke-width="3.5" stroke-linecap="round"/>
  <polygon points="56,75 60,76 58,82" fill="#ffffff" stroke="#1a1225" stroke-width="1.5"/>
  <polygon points="72,75 68,76 70,82" fill="#ffffff" stroke="#1a1225" stroke-width="1.5"/>
</svg>`;

const INDRAJIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Mystic Bow -->
  <path d="M 96 18 C 122 44, 122 84, 96 110" fill="none" stroke="#1a1225" stroke-width="10" stroke-linecap="round"/>
  <path d="M 96 18 C 122 44, 122 84, 96 110" fill="none" stroke="#c77dff" stroke-width="5" stroke-linecap="round"/>
  <!-- Armored Torso -->
  <path d="M 36 72 Q 64 64 92 72 L 96 110 Q 64 120 32 110 Z" fill="#5a189a" stroke="#1a1225" stroke-width="4.5"/>
  <path d="M 40 74 L 64 92 L 88 74 L 90 88 L 64 102 L 38 88 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3"/>
  <!-- Head (Dark Emerald) -->
  <ellipse cx="64" cy="52" rx="30" ry="25" fill="#2d936c" stroke="#1a1225" stroke-width="4.5"/>
  <!-- Tall Prince Demon Crown -->
  <path d="M 36 38 L 46 22 L 56 26 L 64 4 L 72 26 L 82 22 L 92 38 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="64" cy="30" r="5" fill="#c77dff" stroke="#1a1225" stroke-width="2.5"/>
  <!-- Eyes -->
  <circle cx="52" cy="50" r="7.5" fill="#ffea00" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="53" cy="50" r="3.5" fill="#1a1225"/>
  <circle cx="76" cy="50" r="7.5" fill="#ffea00" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="75" cy="50" r="3.5" fill="#1a1225"/>
  <!-- Fangs -->
  <path d="M 50 64 Q 64 70 78 64" fill="none" stroke="#1a1225" stroke-width="4" stroke-linecap="round"/>
  <polygon points="52,65 57,66 53,56" fill="#ffffff" stroke="#1a1225" stroke-width="2"/>
  <polygon points="76,65 71,66 75,56" fill="#ffffff" stroke="#1a1225" stroke-width="2"/>
</svg>`;

const THOTSAKAN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <!-- Flanking Mini-Heads (10-headed motif) -->
  <circle cx="24" cy="56" r="14" fill="#1b8a4b" stroke="#1a1225" stroke-width="4"/>
  <circle cx="22" cy="54" r="3.5" fill="#ffea00"/>
  <circle cx="104" cy="56" r="14" fill="#1b8a4b" stroke="#1a1225" stroke-width="4"/>
  <circle cx="106" cy="54" r="3.5" fill="#ffea00"/>
  <circle cx="38" cy="32" r="12" fill="#22a85b" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="90" cy="32" r="12" fill="#22a85b" stroke="#1a1225" stroke-width="3.5"/>
  <!-- Royal Demon Body -->
  <path d="M 28 74 Q 64 64 100 74 L 106 116 Q 64 124 22 116 Z" fill="#146b3a" stroke="#1a1225" stroke-width="5"/>
  <path d="M 32 76 L 64 98 L 96 76 L 98 94 L 64 110 L 30 94 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="3.5"/>
  <!-- Main Thotsakan Head -->
  <ellipse cx="64" cy="58" rx="34" ry="27" fill="#24b362" stroke="#1a1225" stroke-width="5"/>
  <!-- Tiered Golden Crown + Top Brahma Head -->
  <path d="M 34 40 L 44 22 L 54 24 L 64 4 L 74 24 L 84 22 L 94 40 Z" fill="#ffd23f" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="64" cy="18" r="6" fill="#24b362" stroke="#1a1225" stroke-width="2.5"/>
  <circle cx="64" cy="34" r="5" fill="#e62e3d" stroke="#1a1225" stroke-width="2.5"/>
  <!-- Giant Fierce Eyes -->
  <circle cx="50" cy="55" r="9" fill="#ffffff" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="51" cy="55" r="4.5" fill="#d90429"/>
  <circle cx="78" cy="55" r="9" fill="#ffffff" stroke="#1a1225" stroke-width="3.5"/>
  <circle cx="77" cy="55" r="4.5" fill="#d90429"/>
  <!-- Heavy Brows -->
  <path d="M 39 44 L 58 49" stroke="#1a1225" stroke-width="5" stroke-linecap="round"/>
  <path d="M 89 44 L 70 49" stroke="#1a1225" stroke-width="5" stroke-linecap="round"/>
  <!-- Huge Fangs -->
  <rect x="44" y="68" width="40" height="11" rx="4" fill="#3a0710" stroke="#1a1225" stroke-width="3.5"/>
  <path d="M 48 78 L 43 60 L 55 71 Z" fill="#ffffff" stroke="#1a1225" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M 80 78 L 85 60 L 73 71 Z" fill="#ffffff" stroke="#1a1225" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

const ARROW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64">
  <polygon points="8,16 32,28 32,36 8,48 18,32" fill="#ff3b5c" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
  <rect x="24" y="27" width="68" height="10" rx="4" fill="#ffd23f" stroke="#1a1225" stroke-width="4"/>
  <polygon points="84,12 122,32 84,52 94,32" fill="#fff3b0" stroke="#1a1225" stroke-width="4.5" stroke-linejoin="round"/>
</svg>`;

const CHAKRA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <path d="M64 6 L78 30 L105 23 L98 50 L122 64 L98 78 L105 105 L78 98 L64 122 L50 98 L23 105 L30 78 L6 64 L30 50 L23 23 L50 30 Z"
        fill="#ffd23f" stroke="#1a1225" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="64" cy="64" r="24" fill="#ff9f1c" stroke="#1a1225" stroke-width="5"/>
  <circle cx="64" cy="64" r="11" fill="#e62e3d" stroke="#1a1225" stroke-width="4"/>
</svg>`;

const TRIPHET_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect x="16" y="57" width="68" height="14" rx="6" fill="#ffd23f" stroke="#1a1225" stroke-width="5"/>
  <path d="M 68 34 L 106 24 L 88 54 L 122 64 L 88 74 L 106 104 L 68 94 L 78 64 Z"
        fill="#38e8ff" stroke="#1a1225" stroke-width="5" stroke-linejoin="round"/>
</svg>`;

const STARFALL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <polygon points="64,6 79,48 122,64 79,80 64,122 49,80 6,64 49,48"
           fill="#ffe066" stroke="#1a1225" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="64,28 73,54 100,64 73,74 64,100 55,74 28,64 55,54"
           fill="#ff9f1c" stroke="#1a1225" stroke-width="4" stroke-linejoin="round"/>
</svg>`;

const XP_BLUE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <polygon points="32,6 54,32 32,58 10,32" fill="#38e8ff" stroke="#1a1225" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="32,14 44,32 32,38 20,32" fill="#c4f9ff"/>
</svg>`;

const XP_GOLD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <polygon points="32,4 56,32 32,60 8,32" fill="#ffd23f" stroke="#1a1225" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="32,12 46,32 32,38 18,32" fill="#fff7d6"/>
</svg>`;

const BOSS_SHOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="22" fill="#c77dff" stroke="#1a1225" stroke-width="5"/>
  <circle cx="32" cy="32" r="10" fill="#ffea00"/>
</svg>`;

const SPRITE_MAP = {
  hanuman: { svg: HANUMAN_SVG, size: 256 },
  rama: { svg: RAMA_SVG, size: 256 },
  grunt: { svg: GRUNT_SVG, size: 192 },
  tank: { svg: TANK_SVG, size: 192 },
  swarm: { svg: SWARM_SVG, size: 192 },
  indrajit: { svg: INDRAJIT_SVG, size: 256 },
  thotsakan: { svg: THOTSAKAN_SVG, size: 256 },
  brahmastra: { svg: ARROW_SVG, size: 128 },
  chakra: { svg: CHAKRA_SVG, size: 128 },
  triphet: { svg: TRIPHET_SVG, size: 128 },
  starfall: { svg: STARFALL_SVG, size: 192 },
  xp_blue: { svg: XP_BLUE_SVG, size: 64 },
  xp_gold: { svg: XP_GOLD_SVG, size: 64 },
  boss_shot: { svg: BOSS_SHOT_SVG, size: 64 },
};

export function getCartoonTexture(name) {
  const entry = SPRITE_MAP[name];
  if (!entry) return null;
  return svgToCanvasTexture(name, entry.svg, entry.size);
}

const shadowGeoCache = new Map();
function getShadowGeo(rx, ry) {
  const key = `${rx}_${ry}`;
  if (shadowGeoCache.has(key)) return shadowGeoCache.get(key);
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  const geo = new THREE.ShapeGeometry(shape, 18);
  shadowGeoCache.set(key, geo);
  return geo;
}

const shadowMat = new THREE.MeshBasicMaterial({
  color: 0x1a1225,
  transparent: true,
  opacity: 0.28,
});

/**
 * Creates a cartoon 2D sprite group with optional drop shadow under feet
 */
export function createCartoonSprite(name, width, height = width, z = 2, withShadow = true) {
  const group = new THREE.Group();
  const texture = getCartoonTexture(name);

  if (withShadow) {
    const shadow = new THREE.Mesh(getShadowGeo(width * 0.34, height * 0.13), shadowMat);
    shadow.position.set(0, -height * 0.42, -0.1);
    group.add(shadow);
  }

  const geo = new THREE.PlaneGeometry(width, height);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.05,
    color: 0xffffff,
  });
  const sprite = new THREE.Mesh(geo, mat);
  group.add(sprite);

  group.position.z = z;
  group.userData = { sprite, mat };
  return group;
}

/**
 * Generates a bright, readable cartoon Lanka stone-and-grass courtyard ground texture
 */
export function createCartoonGroundTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base warm lush cartoon meadow green
  ctx.fillStyle = '#6db35b';
  ctx.fillRect(0, 0, size, size);

  // Subtle checkered grass tone
  ctx.fillStyle = '#65a854';
  ctx.fillRect(0, 0, size / 2, size / 2);
  ctx.fillRect(size / 2, size / 2, size / 2, size / 2);

  // Cartoon temple courtyard stone tiles (soft sandstone)
  ctx.fillStyle = 'rgba(232, 213, 163, 0.24)';
  ctx.strokeStyle = 'rgba(54, 84, 43, 0.28)';
  ctx.lineWidth = 3;

  const tiles = [
    [24, 24, 72, 54],
    [148, 36, 82, 58],
    [40, 152, 86, 62],
    [164, 162, 66, 52],
  ];
  for (const [x, y, w, h] of tiles) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
  }

  // Cute cartoon grass tufts
  ctx.strokeStyle = '#477d3b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const tufts = [
    [118, 92],
    [22, 134],
    [214, 128],
    [136, 224],
    [18, 232],
  ];
  for (const [gx, gy] of tufts) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 6, gy - 9);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 1, gy - 11);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 7, gy - 8);
    ctx.stroke();
  }

  // Tiny decorative lotus petals / pebbles
  ctx.fillStyle = '#f9e596';
  ctx.beginPath();
  ctx.arc(105, 195, 3.5, 0, Math.PI * 2);
  ctx.arc(204, 82, 3, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}
