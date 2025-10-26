
const enterBtn = document.getElementById('enterBtn');
const introScreen = document.querySelector('.intro-screen');
const mainContent = document.querySelector('.main-content');
const countBtn = document.getElementById('countBtn');
const counterDisplay = document.getElementById('counterDisplay');
const cupBtn = document.getElementById('cupBtn');
const messageBox = document.getElementById('messageBox');
const phraseList = document.getElementById('phraseList');
const hoverReveal = document.querySelector('.hover-reveal');
const hiddenMessage = document.querySelector('.hidden-message');
const sections = document.querySelectorAll('.section-hidden');


const phrases = [
  "How you keep going?",
  "DANGER",
  "this place WILL hurt you",
  "try to hide.",
  "???....",
  "there's nobody but you.",
  "It watches you.",
  "You were warned."
];

const COUNTER_KEY = 'site_header_counter_v1';

function randomInitialCount() {
  return Math.floor(Math.random() * 950) + 50;
}

let headerCount = (() => {
  try {
    const stored = localStorage.getItem(COUNTER_KEY);
    if (stored !== null) return parseInt(stored, 10);
  } catch (e) {}
  return randomInitialCount();
})();

function saveHeaderCount() {
  try { localStorage.setItem(COUNTER_KEY, String(headerCount)); } catch (e) {}
}

function updateHeaderDisplay(anim = true) {
  if (!counterDisplay) return;
  counterDisplay.textContent = headerCount.toLocaleString();
  if (anim && countBtn) {
    countBtn.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' }
    ], { duration: 220, easing: 'ease-out' });
  }
}

if (countBtn) {
  countBtn.addEventListener('click', () => {
    headerCount += 1;
    updateHeaderDisplay(true);
    saveHeaderCount();
  });
}

let autoIncTimer = null;
function scheduleAutoIncrement() {
  const next = Math.floor(Math.random() * 5000) + 1000;
  autoIncTimer = setTimeout(() => {
    const r = Math.random();
    let delta = 0;
    if (r < 0.65) delta = 1;
    else if (r < 0.9) delta = 2 + Math.floor(Math.random() * 3);
    else delta = 5 + Math.floor(Math.random() * 10);
    headerCount += delta;
    updateHeaderDisplay(false);
    saveHeaderCount();
    scheduleAutoIncrement();
  }, next);
}

updateHeaderDisplay(false);
scheduleAutoIncrement();

function stopHeaderAuto() { if (autoIncTimer) clearTimeout(autoIncTimer); }

const GLITCH_CHARS = '!@#$%&*~=+<>/|\\^°•▓▒░█▌▐';
let isGlitching = false;
let glitchTimer = null;

function triggerGlitchJump() {
  if (isGlitching) return;
  isGlitching = true;

  const r = Math.random();
  let delta = 1;
  if (r < 0.65) delta = 1 + Math.floor(Math.random() * 3);
  else if (r < 0.9) delta = 3 + Math.floor(Math.random() * 10);
  else delta = 20 + Math.floor(Math.random() * 80);

  const newCount = headerCount + delta;
  const targetStr = String(newCount);

  const duration = Math.floor(Math.random() * 900) + 600;
  const interval = 45;
  const frames = Math.max(6, Math.floor(duration / interval));

  let frame = 0;
  glitchTimer = setInterval(() => {
    frame++;
    const len = Math.max(1, Math.floor(Math.random() * targetStr.length) + 1);
    let s = '';
    for (let i = 0; i < len; i++) s += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
    if (Math.random() < 0.25) {
      const pos = Math.floor(Math.random() * len);
      s = s.substr(0, pos) + String(Math.floor(Math.random() * 10)) + s.substr(pos + 1);
    }
    if (counterDisplay) counterDisplay.textContent = s;

    if (frame >= frames) {
      clearInterval(glitchTimer);
      glitchTimer = null;

      const finalStr = String(newCount);
      let revealIndex = 0;
      const settleInterval = setInterval(() => {
        revealIndex++;
        const part = finalStr.substr(0, revealIndex);
        if (counterDisplay) counterDisplay.textContent = part + ''.padEnd(finalStr.length - revealIndex, GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]);
        if (revealIndex >= finalStr.length) {
          clearInterval(settleInterval);
          headerCount = newCount;
          saveHeaderCount();
          updateHeaderDisplay(true);
          isGlitching = false;
        }
      }, 60);
    }
  }, interval);
}

let glitchScheduler = null;
function scheduleGlitchJump() {
  const next = Math.floor(Math.random() * 27000) + 8000;
  glitchScheduler = setTimeout(() => {
    if (Math.random() < 0.85) triggerGlitchJump();
    scheduleGlitchJump();
  }, next);
}

scheduleGlitchJump();



function rangerAssembleText(element, finalText, options = {}) {
  const {
    glitchChars = '▓▒░█@#%&$*+=<>/|\\~!?^°•√∆≡≠',
    glitchSpeed = 20,
    settleDelay = 920,
    pulseFrames = 90
  } = options;

  const textArray = finalText.split('');
  const displayArray = Array(textArray.length).fill(' ');
  const settled = Array(textArray.length).fill(false);

  element.textContent = displayArray.join('');

  function pulseChar(index) {
    let frame = 0;
    const pulse = setInterval(() => {
      displayArray[index] = glitchChars[Math.floor(Math.random() * glitchChars.length)];
      element.textContent = displayArray.join('');
      frame++;
      if (frame >= pulseFrames) {
        clearInterval(pulse);
        displayArray[index] = textArray[index];
        settled[index] = true;
        element.textContent = displayArray.join('');
      }
    }, glitchSpeed);
  }

  // Поочерёдная сборка в случайном порядке
  const indices = [...textArray.keys()];
  const shuffled = indices.sort(() => Math.random() - 0.5);

  shuffled.forEach((i, step) => {
    setTimeout(() => {
      pulseChar(i);
    }, step * settleDelay);
  });
}


enterBtn.addEventListener('click', () => {
  introScreen.classList.add('fade-out');
  // Hide snow when entering: fade then stop the animation loop
  if (typeof stopSnow === 'function') stopSnow(true);

  setTimeout(() => {
    introScreen.style.display = 'none';
    mainContent.classList.add('visible');


    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.8) {
          entry.target.classList.add('section-visible');
          entry.target.classList.remove('section-hidden');


          const heading = entry.target.querySelector('h2, h3');
          const paragraph = entry.target.querySelector('p');

        
         if (heading) rangerAssembleText(heading, heading.textContent.trim(), { settleDelay: 40 });
         if (paragraph) rangerAssembleText(paragraph, paragraph.textContent.trim(), { settleDelay: 35 });

          if (entry.target.classList.contains('phrases')) {
            showPhrases();
          }

          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: [0.8]
    });

    sections.forEach(section => {
      observer.observe(section);
    });

  }, 1000); 
});


cupBtn.addEventListener('click', () => {
  // show the message box
  messageBox.classList.remove('hidden');
  // slight delay to allow CSS transitions if any
  setTimeout(() => {
    messageBox.style.opacity = 1;
  }, 100);

  // Spawn a waterfall of coffee cups across the background
  spawnCoffeeCups(60);

  // After a short delay, replace ████ with 'Mobious' with a small fade
  setTimeout(() => {
    // gentle fade out text
    messageBox.style.transition = 'opacity 0.35s ease';
    messageBox.style.opacity = 0;
    setTimeout(() => {
      // replace the placeholder block with Mobious
      if (messageBox.textContent.includes('████')) {
        messageBox.textContent = messageBox.textContent.replace('████', 'Mobious');
      } else {
        // fallback: append
        messageBox.textContent = 'A Cup of Mobious might help...';
      }
      // fade back in
      messageBox.style.opacity = 1;
    }, 380);
  }, 1200);
});


function showPhrases() {
  phrases.forEach((text, index) => {
    const li = document.createElement('li');
    li.style.opacity = 0;

    // Random font size between min and max (px)
    const minSize = 14;
    const maxSize = 36;
    const size = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
    li.style.fontSize = size + 'px';

    // Randomly assign an effect: tear (~15%), shake (~30%), or none
    const r = Math.random();
    if (r < 0.15) {
      // tear: split into two halves so they can animate independently
      li.classList.add('tear');
      const top = document.createElement('span');
      top.className = 'part top';
      top.textContent = text;
      const bottom = document.createElement('span');
      bottom.className = 'part bottom';
      bottom.textContent = text;
      li.appendChild(top);
      li.appendChild(bottom);
    } else if (r < 0.45) {
      // shake
      li.classList.add('shake');
      li.textContent = text;
    } else {
      // normal
      li.textContent = text;
    }

    phraseList.appendChild(li);
    setTimeout(() => {
      li.style.opacity = 1;
      // small entrance transform for feel
      li.style.transform = 'translateY(0)';
    }, index * 500);
  });
}


hoverReveal.addEventListener('mouseover', () => {
  hiddenMessage.style.display = 'block';
});


const chessOverlay = document.querySelector('.chess-overlay');

document.addEventListener('mousemove', (e) => {
  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;

  const offsetX = Math.floor(x * 100);
  const offsetY = Math.floor(y * 100);

  chessOverlay.style.backgroundPosition = `
    ${offsetX}px ${offsetY}px,
    ${offsetX + 20}px ${offsetY + 20}px
  `;
});



const snowCanvas = document.getElementById('snowCanvas');
const snowCtx = snowCanvas.getContext('2d');
let snowflakes = [];
let mouseX = window.innerWidth / 2;
let rafId = null; 
const snowFadeDuration = 800; 


function resizeSnowCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  snowCanvas.style.width = w + 'px';
  snowCanvas.style.height = h + 'px';
  snowCanvas.width = Math.floor(w * dpr);
  snowCanvas.height = Math.floor(h * dpr);
  snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeSnowCanvas();
window.addEventListener('resize', resizeSnowCanvas);


document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
});

// Create a snowflake (keeps choice of size and speed)
function createSnowflake() {
  const size = Math.random() * 3 + 2;
  snowflakes.push({
    x: Math.random() * window.innerWidth,
    y: -10,
    size,
    speedY: Math.random() * 1 + 0.5,
    drift: 0,
  });
}


let lastSpawn = performance.now();
const spawnInterval = 100; // ms


function animateSnowflakes(now) {

  if (now - lastSpawn >= spawnInterval) {

    const count = Math.random() < 0.6 ? 1 : 2;
    for (let i = 0; i < count; i++) createSnowflake();
    lastSpawn = now;
  }

  // clear full canvas (fast)
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);


  for (let i = snowflakes.length - 1; i >= 0; i--) {
    const flake = snowflakes[i];
    const wind = (mouseX - flake.x) * 0.0005;
    flake.drift += wind;
    flake.x += flake.drift;
    flake.y += flake.speedY;


    snowCtx.beginPath();
    snowCtx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
    snowCtx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    snowCtx.fill();

    // Remove if out of bounds
    if (flake.y > window.innerHeight + 10 || flake.x < -50 || flake.x > window.innerWidth + 50) {
      snowflakes.splice(i, 1);
    }
  }

  rafId = requestAnimationFrame(animateSnowflakes);
}


rafId = requestAnimationFrame(animateSnowflakes);


function stopSnow(graceful = true) {
  if (graceful) {

    snowCanvas.classList.add('snow-fade');
  
    setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      snowflakes = [];
    }, snowFadeDuration);
  } else {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowflakes = [];
  }
}


function spawnCoffeeCups(total = 40) {

  for (let i = 0; i < total; i++) {

    setTimeout(() => {
      const cup = document.createElement('div');
      cup.className = 'coffee-cup';

    
      const rsize = Math.random();
      if (rsize < 0.12) cup.classList.add('big');
      else if (rsize < 0.35) cup.classList.add('small');


      const startX = Math.floor(Math.random() * window.innerWidth);
      const startY = -60; // start slightly above viewport


      const endY = window.innerHeight + 120;
      const driftX = Math.floor((Math.random() - 0.5) * 200); // -100..100
      const rot = (Math.random() - 0.5) * 30 + 'deg';

      cup.style.left = (startX - 16) + 'px';
      cup.style.top = startY + 'px';
      cup.style.setProperty('--tx', driftX + 'px');
      cup.style.setProperty('--ty', endY + 'px');
      cup.style.setProperty('--rot', rot);

      // inject a simple cup SVG for visual fidelity
      cup.innerHTML = `
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <g>
            <path d="M10 18h34v18a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V18z" fill="#caa37a"/>
            <path d="M44 20h6a6 6 0 0 1 0 12h-6" fill="#a2693a"/>
            <rect x="12" y="12" width="28" height="6" rx="3" fill="#f3e0c3" opacity="0.95"/>
          </g>
        </svg>`;


      const dur = Math.floor(Math.random() * 900) + 1400; // 1400-2300ms
      const delay = Math.floor(Math.random() * 600);
      cup.style.animation = `cup-fall ${dur}ms ease-in ${delay}ms forwards`;

      document.body.appendChild(cup);

      cup.addEventListener('animationend', () => {
        if (cup.parentNode) cup.parentNode.removeChild(cup);
      });
    }, i * 40); // 40ms between spawns gives a waterfall stream
  }
}

// --- FRACTAL GENERATION & SPAWNING ---
// Generate a Koch-like snowflake path (approximate fractal) centered at 0,0
function makeKochFractal(size = 80, iterations = 1) {
  // base equilateral triangle
  const h = size * Math.sqrt(3) / 2;
  let points = [
    { x: 0, y: -h / 1.05 },
    { x: -size / 2, y: h / 2 },
    { x: size / 2, y: h / 2 },
    { x: 0, y: -h / 1.05 }
  ];

  for (let it = 0; it < iterations; it++) {
    const next = [];
    for (let i = 0; i < points.length - 1; i++) {
      const A = points[i];
      const B = points[i + 1];
      const dx = (B.x - A.x) / 3;
      const dy = (B.y - A.y) / 3;
      const a = { x: A.x + dx, y: A.y + dy };
      const b = { x: A.x + 2 * dx, y: A.y + 2 * dy };
      // peak point: rotate segment by +60deg around point a
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const cos60 = Math.cos(Math.PI / 3);
      const sin60 = Math.sin(Math.PI / 3);
      const px = a.x + (vx * cos60 - vy * sin60);
      const py = a.y + (vx * sin60 + vy * cos60);
      next.push(A, a, { x: px, y: py }, b);
    }
    next.push(points[points.length - 1]);
    points = next;
  }

  // build path string
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) path += ` L ${points[i].x} ${points[i].y}`;
  path += ' Z';
  return path;
}

// Spawn a single fractal with random properties across the background
function spawnFractal() {
  const size = Math.floor(Math.random() * 120) + 24; // 24..144
  const iterations = Math.random() < 0.6 ? 0 : (Math.random() < 0.7 ? 1 : 2);
  const path = makeKochFractal(size, iterations);

  const svgNS = 'http://www.w3.org/2000/svg';
  const wrapper = document.createElement('div');
  wrapper.className = 'fractal';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `${-size} ${-size} ${size * 2} ${size * 2}`);
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);

  const pathEl = document.createElementNS(svgNS, 'path');
  pathEl.setAttribute('d', path);
  pathEl.setAttribute('fill', 'none');
  // color and opacity subtle
  pathEl.setAttribute('stroke', 'rgba(255,255,255,0.9)');
  pathEl.setAttribute('stroke-width', Math.max(0.6, size / 120));
  pathEl.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(pathEl);
  wrapper.appendChild(svg);

  // Choose horizontal direction: left->right or right->left
  const dir = Math.random() < 0.5 ? 'lr' : 'rl';
  const verticalRange = Math.max(80, window.innerHeight - 40);
  const startY = Math.floor(Math.random() * verticalRange);

  let startX, endX;
  if (dir === 'lr') {
    startX = -size - Math.floor(Math.random() * 220) - 40; // offscreen left
    endX = window.innerWidth + size + Math.floor(Math.random() * 220) + 40; // offscreen right
  } else {
    startX = window.innerWidth + size + Math.floor(Math.random() * 220) + 40; // offscreen right
    endX = -size - Math.floor(Math.random() * 220) - 40; // offscreen left
  }

  // small vertical drift during flight
  const driftY = Math.floor((Math.random() - 0.5) * 240); // -120..120

  // compute translation deltas
  const tx = endX - startX; // final translateX relative to start
  const ty = driftY; // small vertical travel

  wrapper.style.left = startX + 'px';
  wrapper.style.top = startY + 'px';
  wrapper.style.setProperty('--tx', tx + 'px');
  wrapper.style.setProperty('--ty', ty + 'px');
  const rot = Math.floor((Math.random() - 0.5) * 90) + 'deg';
  wrapper.style.setProperty('--rot', rot);
  const scale = (Math.random() * 0.9) + 0.6;
  wrapper.style.setProperty('--scale', scale);

  // slower durations for horizontal flight
  const dur = Math.floor(Math.random() * 4000) + 4000; // 4s..8s
  const delay = Math.floor(Math.random() * 800);
  wrapper.style.animation = `fractal-fly ${dur}ms linear ${delay}ms forwards`;
  // random subtle opacity
  wrapper.style.opacity = (Math.random() * 0.28 + 0.08).toFixed(2);

  document.body.appendChild(wrapper);
  wrapper.addEventListener('animationend', () => {
    if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
  });
}

// Continuously spawn fractals with random intervals
let fractalSpawner = null;
function startFractalStream(ratePerSecond = 0.8) {
  // ratePerSecond approximate number of fractals spawned per second
  if (fractalSpawner) return;
  fractalSpawner = setInterval(() => {
    // spawn 0..2 fractals each tick randomly
    const n = Math.random() < 0.6 ? 1 : 0;
    for (let i = 0; i < n; i++) spawnFractal();
  }, 1000 / ratePerSecond);
}

function stopFractalStream() {
  if (fractalSpawner) {
    clearInterval(fractalSpawner);
    fractalSpawner = null;
  }
}

// start by default in background
startFractalStream(0.9); // about ~0.9 spawns per second