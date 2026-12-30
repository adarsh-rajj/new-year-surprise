const $ = (id) => document.getElementById(id);

// Add a small heart burst wherever the page is tapped.
document.addEventListener('pointerdown', (event) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const heart = document.createElement('span');
  heart.textContent = '♥';
  heart.className = 'tap-heart';
  heart.style.left = `${event.clientX}px`;
  heart.style.top = `${event.clientY}px`;
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 1100);
});

// Reveal each scene gently as it enters the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

// Background music: add your own licensed MP3 at song/our-song.mp3.
const music = $('backgroundMusic');
const musicToggle = $('musicToggle');
const musicLabel = $('musicLabel');
musicToggle.addEventListener('click', async () => {
  if (music.paused) {
    try {
      await music.play();
      musicLabel.textContent = 'Pause our song';
      musicToggle.setAttribute('aria-label', 'Pause background music');
    } catch (error) {
      musicLabel.textContent = 'Add your song';
      alert('Add your MP3 as song/our-song.mp3, then refresh the page.');
    }
  } else {
    music.pause();
    musicLabel.textContent = 'Play our song';
    musicToggle.setAttribute('aria-label', 'Play background music');
  }
});

// Open and close the hidden note.
const secretNote = $('secretNote');
$('envelopeButton').addEventListener('click', () => {
  secretNote.classList.add('open');
  secretNote.setAttribute('aria-hidden', 'false');
  $('envelopeButton').style.display = 'none';
});
$('noteClose').addEventListener('click', () => {
  secretNote.classList.remove('open');
  secretNote.setAttribute('aria-hidden', 'true');
  $('envelopeButton').style.display = 'flex';
});

// New Year countdown uses India Standard Time (UTC+05:30).
const newYear = new Date('2027-01-01T00:00:00+05:30').getTime();
let midnightCelebrated = false;
function updateCountdown() {
  const remaining = newYear - Date.now();
  if (remaining <= 0) {
    document.documentElement.classList.remove('surprise-locked');
  }
  if (remaining > 0) {
    $('unlockDays').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0');
    $('unlockHours').textContent = String(Math.floor((remaining % 86400000) / 3600000)).padStart(2, '0');
    $('unlockMinutes').textContent = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, '0');
    $('unlockSeconds').textContent = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');
  }
  if (remaining <= 0) {
    $('days').textContent = '00'; $('hours').textContent = '00';
    $('minutes').textContent = '00'; $('seconds').textContent = '00';
    $('countdownCaption').textContent = 'Hello, 2027. May it be beautiful. ♡';
    if (!midnightCelebrated) { midnightCelebrated = true; launchFireworks(9); }
    return;
  }
  $('days').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0');
  $('hours').textContent = String(Math.floor((remaining % 86400000) / 3600000)).padStart(2, '0');
  $('minutes').textContent = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, '0');
  $('seconds').textContent = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');
}
// Lightweight canvas fireworks, also replayable with the button.
const canvas = $('fireworks');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrame = null;
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
function burst(x, y) {
  const colors = ['#bd8589', '#d6b28e', '#fff8f1', '#e7b8b8', '#b99a86'];
  const count = 55;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.1 + Math.random() * 3.4;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 55 + Math.random() * 35, maxLife: 90, color: colors[Math.floor(Math.random() * colors.length)], size: 1 + Math.random() * 2.2 });
  }
}
function drawFireworks() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.018; p.vx *= 0.992; p.life--;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
  if (particles.length) animationFrame = requestAnimationFrame(drawFireworks);
  else { cancelAnimationFrame(animationFrame); animationFrame = null; }
}
function launchFireworks(number = 4) {
  if (!canvas || !ctx) return;
  canvas.style.zIndex = '2';
  canvas.style.pointerEvents = 'none';
  resizeCanvas();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  for (let i = 0; i < number; i++) {
    setTimeout(() => {
      const currentWidth = canvas.clientWidth;
      const currentHeight = canvas.clientHeight;
      burst(currentWidth * (0.18 + Math.random() * 0.64), currentHeight * (0.18 + Math.random() * 0.48));
      if (!animationFrame) drawFireworks();
    }, i * 350);
  }
}
$('fireworkButton').addEventListener('click', () => {
  launchFireworks(6);
});

updateCountdown();
setInterval(updateCountdown, 1000);
