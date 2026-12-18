const canvas = document.getElementById('matrix');
const ctx = canvas ? canvas.getContext('2d') : null;

const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
const fontSize = 16;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let drops = [];
let animId = null;
let gradient = null;
let lastFrame = 0;

function isDark() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function buildGradient() {
  if (!ctx) return;
  gradient = ctx.createLinearGradient(0, -fontSize, 0, 0);
  gradient.addColorStop(0, '#39ff75');
  gradient.addColorStop(0.5, isDark() ? '#2bff6e' : '#008f11');
  gradient.addColorStop(1, isDark() ? '#00c853' : '#007f4f');
}

function trailColor() {
  return isDark() ? 'rgba(14, 17, 15, 0.07)' : 'rgba(244, 246, 245, 0.055)';
}

function sizeCanvas() {
  const previous = drops;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const columns = Math.max(1, Math.ceil(window.innerWidth / fontSize));
  drops = Array.from({ length: columns }, (_, i) =>
    i < previous.length ? previous[i] : Math.random() * (window.innerHeight / fontSize)
  );
}

function draw(timestamp) {
  animId = requestAnimationFrame(draw);

  // Techo de framerate: 30fps en escritorio, 24fps en pantallas chicas.
  // El efecto visual no cambia apreciablemente y ahorra batería/CPU en móvil.
  const interval = 1000 / (window.innerWidth < 768 ? 24 : 30);
  if (timestamp - lastFrame < interval) return;
  lastFrame = timestamp;

  ctx.fillStyle = trailColor();
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  ctx.fillStyle = gradient;
  ctx.font = `${fontSize}px monospace`;

  for (let i = 0; i < drops.length; i++) {
    const char = chars[Math.floor(Math.random() * chars.length)];
    const x = i * fontSize;
    const y = drops[i] * fontSize;

    ctx.fillText(char, x, y);
    drops[i] += 0.35 + Math.random() * 0.35;

    if (drops[i] * fontSize > window.innerHeight && Math.random() > 0.976) {
      drops[i] = 0;
    }
  }
}

function stop() {
  if (animId) {
    cancelAnimationFrame(animId);
    animId = null;
  }
  if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function start() {
  if (reduceMotion.matches) {
    stop();
    return;
  }
  if (!animId) {
    lastFrame = 0;
    animId = requestAnimationFrame(draw);
  }
}

if (canvas) {
  sizeCanvas();
  buildGradient();
  start();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      sizeCanvas();
      buildGradient();
      if (reduceMotion.matches) stop();
    }, 150);
  });

  new MutationObserver(() => {
    buildGradient();
    if (reduceMotion.matches) stop();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) stop();
      else start();
    });
  }
}
