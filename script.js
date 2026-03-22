'use strict';

/* ══════════════════════════════════════
   GIRASOL PANTALLA 1 — pétalos uno a uno
══════════════════════════════════════ */
(function () {
  const g = document.getElementById('pet-ini');
  if (!g) return;
  [0,40,80,120,160,200,240,280,320].forEach((deg, i) => {
    const rad = deg * Math.PI / 180;
    const cx  = +(60 + 36 * Math.sin(rad)).toFixed(1);
    const cy  = +(60 - 36 * Math.cos(rad)).toFixed(1);
    const el  = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    el.setAttribute('cx', cx);
    el.setAttribute('cy', cy);
    el.setAttribute('rx', '10');
    el.setAttribute('ry', '17');
    el.setAttribute('fill', '#FFD700');
    el.setAttribute('stroke', '#E8A000');
    el.setAttribute('stroke-width', '1');
    el.setAttribute('transform', `rotate(${deg},${cx},${cy})`);
    el.style.animationDelay = (i * 0.11) + 's';
    g.appendChild(el);
  });
})();

/* ══════════════════════════════════════
   AUDIO + PANEL MÚSICA
══════════════════════════════════════ */
const audio  = document.getElementById('audio');
let   blobUrl = null;

const tryPlay = () => audio.src ? audio.play().catch(() => {}) : Promise.resolve();

// Música por defecto
audio.src = 'musica.mp3'; audio.loop = true; audio.load();

/* ══════════════════════════════════════
   TRANSICIÓN P1 → P2
══════════════════════════════════════ */
const p1    = document.getElementById('p1');
const p2    = document.getElementById('p2');
const btnIni = document.getElementById('btn-ini');
let   going  = false;

function start() {
  if (going) return; going = true;
  tryPlay();
  p1.classList.add('hide');
  p2.classList.add('show');
  setTimeout(growTree, 300);
}
btnIni.addEventListener('click',      start);
btnIni.addEventListener('touchstart', start, { passive: true });
btnIni.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(); });

/* ══════════════════════════════════════
   SECUENCIA NACIMIENTO ÁRBOL
══════════════════════════════════════ */
function growTree() {
  document.getElementById('roots').classList.add('show');
  setTimeout(() => document.getElementById('trunk').classList.add('grow'), 150);
  setTimeout(() => document.getElementById('col-txt').classList.add('show'), 1100);
  setTimeout(buildHeart, 1400);
}

/* ══════════════════════════════════════
   SVG GIRASOL (flores del corazón)
══════════════════════════════════════ */
function makeSVG(px) {
  const petals = [0,45,90,135,180,225,270,315].map(deg => {
    const rad = deg * Math.PI / 180;
    const cx  = +(50 + 30 * Math.sin(rad)).toFixed(1);
    const cy  = +(50 - 30 * Math.cos(rad)).toFixed(1);
    return `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="15"
      fill="#FFD700" stroke="#D4900A" stroke-width="1.2"
      transform="rotate(${deg},${cx},${cy})"/>`;
  }).join('');
  const dots = [0,60,120,180,240,300].map(deg => {
    const rad = deg * Math.PI / 180;
    return `<circle cx="${+(50+6*Math.sin(rad)).toFixed(1)}"
      cy="${+(50-6*Math.cos(rad)).toFixed(1)}" r="2" fill="#FFE566" opacity=".85"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}">
    ${petals}
    <circle cx="50" cy="50" r="17" fill="#6B3A00"/>
    <circle cx="50" cy="50" r="11" fill="#3D1F00"/>
    ${dots}
  </svg>`;
}

/* ══════════════════════════════════════
   ECUACIÓN IMPLÍCITA DEL CORAZÓN
   (x²+y²−1)³ − x²y³ ≤ 0
══════════════════════════════════════ */
function inHeart(nx, ny) {
  const y = -ny;
  const a = nx*nx + y*y - 1;
  return a*a*a - nx*nx * y*y*y <= 0.01;
}

/* ══════════════════════════════════════
   CONSTRUIR CORAZÓN RELLENO
   Flores brotan de abajo hacia arriba
══════════════════════════════════════ */
function buildHeart() {
  const copa = document.getElementById('copa');
  const mob  = window.innerWidth < 600;
  const SIZE = mob ? Math.min(window.innerWidth - 28, 260) : Math.min(window.innerWidth * 0.40, 320);

  copa.style.width  = SIZE + 'px';
  copa.style.height = SIZE + 'px';

  const FS    = mob ? 19 : 24;
  const STEP  = mob ? 20 : 25;
  const RANGE = 1.22;
  const scale = SIZE / (2 * RANGE);
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  const pts = [];
  for (let py = 0; py <= SIZE; py += STEP)
    for (let px = 0; px <= SIZE; px += STEP)
      if (inHeart((px - cx) / scale, (py - cy) / scale))
        pts.push({ px, py });

  // De abajo hacia arriba → efecto crecimiento
  pts.sort((a, b) => b.py - a.py);

  copa.innerHTML = '';
  const frag   = document.createDocumentFragment();
  const flores = [];

  pts.forEach((pt, i) => {
    const div = document.createElement('div');
    div.className = 'flor';
    div.style.left = pt.px + 'px';
    div.style.top  = pt.py + 'px';
    div.style.setProperty('--d', (i * 0.052) + 's');
    // flores del borde más pequeñas, centro más grandes
    const dx = (pt.px - cx) / scale;
    const dy = (pt.py - cy) / scale;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const sc = 0.78 + 0.44 * Math.max(0, 1 - dist / 1.4);
    div.style.setProperty('--sc', sc.toFixed(2));
    div.innerHTML = makeSVG(FS);
    frag.appendChild(div);
    flores.push(div);
  });

  copa.appendChild(frag);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    flores.forEach(f => f.classList.add('pop'));
  }));

  const buildMs = pts.length * 52 + 600;
  setTimeout(() => onComplete(copa, flores), buildMs);
  setTimeout(startWind, 700);
}

/* ══════════════════════════════════════
   EFECTOS AL COMPLETAR
══════════════════════════════════════ */
function onComplete(copa, flores) {
  const d = document.createElement('div');
  d.className = 'destello';
  copa.appendChild(d);
  setTimeout(() => d.remove(), 800);
  flores.forEach((f, i) => setTimeout(() => f.classList.add('lento'), i * 10));
}

/* ══════════════════════════════════════
   RESIZE
══════════════════════════════════════ */
let rTimer;
window.addEventListener('resize', () => {
  clearTimeout(rTimer);
  rTimer = setTimeout(() => { if (going) buildHeart(); }, 220);
});

/* ══════════════════════════════════════
   GIRASOLES VOLANDO CON VIENTO
══════════════════════════════════════ */
const windEl = document.getElementById('wind');
const dynCSS = document.createElement('style');
document.head.appendChild(dynCSS);
let flyId = 0;

function makeFlySVG(size) {
  const petals = [0,45,90,135,180,225,270,315].map(deg => {
    const rad = deg * Math.PI / 180;
    const cx  = +(50 + 28 * Math.sin(rad)).toFixed(1);
    const cy  = +(50 - 28 * Math.cos(rad)).toFixed(1);
    return `<ellipse cx="${cx}" cy="${cy}" rx="8" ry="14"
      fill="#FFD700" stroke="#D4900A" stroke-width="1"
      transform="rotate(${deg},${cx},${cy})"/>`;
  }).join('');
  const dots = [0,72,144,216,288].map(deg => {
    const rad = deg * Math.PI / 180;
    return `<circle cx="${+(50+5*Math.sin(rad)).toFixed(1)}"
      cy="${+(50-5*Math.cos(rad)).toFixed(1)}" r="1.8" fill="#FFE566" opacity=".8"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">
    ${petals}
    <circle cx="50" cy="50" r="15" fill="#6B3A00"/>
    <circle cx="50" cy="50" r="9"  fill="#3D1F00"/>
    ${dots}
  </svg>`;
}

function spawnFly() {
  const id  = 'f' + (flyId++);
  const mob = window.innerWidth < 600;
  const treeEl = document.getElementById('tree');
  const rect   = treeEl
    ? treeEl.getBoundingClientRect()
    : { left: window.innerWidth * 0.6, top: window.innerHeight * 0.3, width: 100, height: 200 };

  const sx = rect.left + rect.width  * (0.2 + Math.random() * 0.6);
  const sy = rect.top  + rect.height * (0.1 + Math.random() * 0.5);
  const dx = -(120 + Math.random() * 200);
  const dy = 60 + Math.random() * 120;
  const mx = sx + dx * (0.3 + Math.random() * 0.4);
  const my = sy - (30 + Math.random() * 60);
  const ex = sx + dx;
  const ey = sy + dy;
  const dur = 3.5 + Math.random() * 3;
  const sz  = mob ? 22 + Math.random() * 10 : 28 + Math.random() * 14;
  const r0  = Math.random() * 360;
  const r1  = r0 + (Math.random() > .5 ? 1 : -1) * (180 + Math.random() * 360);

  dynCSS.sheet.insertRule(`
    @keyframes ${id} {
      0%  { transform:translate(${sx}px,${sy}px) rotate(${r0}deg) scale(1);    opacity:.9; }
      35% { transform:translate(${mx}px,${my}px) rotate(${r0+(r1-r0)*.35}deg) scale(1.05); opacity:.85; }
      80% { opacity:.65; }
      100%{ transform:translate(${ex}px,${ey}px) rotate(${r1}deg) scale(.8);   opacity:0; }
    }
  `, dynCSS.sheet.cssRules.length);

  const el = document.createElement('div');
  el.className = 'pfly';
  el.style.top  = '0'; el.style.left = '0';
  el.style.animationName           = id;
  el.style.animationDuration       = dur + 's';
  el.style.animationTimingFunction = 'ease-in-out';
  el.style.animationFillMode       = 'forwards';
  el.innerHTML = makeFlySVG(sz);
  windEl.appendChild(el);

  el.addEventListener('animationend', () => {
    el.remove();
    for (let i = 0; i < dynCSS.sheet.cssRules.length; i++) {
      if (dynCSS.sheet.cssRules[i].name === id) {
        dynCSS.sheet.deleteRule(i); break;
      }
    }
  }, { once: true });
}

function startWind() {
  for (let i = 0; i < 6; i++) setTimeout(spawnFly, i * 280);
  setInterval(spawnFly, 650);
}

/* ══════════════════════════════════════
   CONTADOR — fecha: 6 junio 2024
══════════════════════════════════════ */
const START = new Date('2024-06-06T00:00:00');

function tick() {
  const diff = Math.max(0, Date.now() - START);
  document.getElementById('c-d').textContent = String(Math.floor(diff / 86400000)).padStart(3, '0');
  document.getElementById('c-h').textContent = String(Math.floor(diff / 3600000) % 24).padStart(2, '0');
  document.getElementById('c-m').textContent = String(Math.floor(diff / 60000)   % 60).padStart(2, '0');
  document.getElementById('c-s').textContent = String(Math.floor(diff / 1000)    % 60).padStart(2, '0');
}
tick();
setInterval(tick, 1000);
