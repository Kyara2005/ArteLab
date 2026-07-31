const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    nav?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

/* Soft parallax on hero blobs for desktop */
const heroArt = document.querySelector('.hero-art');
if (heroArt && window.matchMedia('(pointer: fine)').matches) {
  heroArt.addEventListener('pointermove', (e) => {
    const rect = heroArt.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroArt.querySelectorAll('.blob').forEach((blob, i) => {
      const depth = (i + 1) * 8;
      blob.style.translate = `${x * depth}px ${y * depth}px`;
    });
  });
}

/* ========== Hero paint trail ========== */
(() => {
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('paint-trail');
  if (!hero || !canvas) return;

  const ctx = canvas.getContext('2d');
  const colors = ['#ff5a36', '#ffd83d', '#eb6dae', '#00a89e', '#2775ee', '#e91e8c'];
  const shapes = ['blob', 'star', 'dot', 'scribble'];
  let last = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = hero.getBoundingClientRect();
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  const drawShape = (x, y) => {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const size = 8 + Math.random() * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.globalAlpha = 0.55 + Math.random() * 0.35;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    if (shape === 'dot') {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? size : size * 0.4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'scribble') {
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.quadraticCurveTo(0, -size, size, size * 0.2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.7, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  hero.addEventListener('pointermove', (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const now = performance.now();
    if (now - last < 28) return;
    last = now;
    const rect = hero.getBoundingClientRect();
    drawShape(e.clientX - rect.left, e.clientY - rect.top);
  });

  setInterval(() => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, 120);
})();

/* ========== Soft interactive page background ========== */
(() => {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = [
    'rgba(255, 90, 54, 0.16)',
    'rgba(255, 216, 61, 0.18)',
    'rgba(235, 109, 174, 0.16)',
    'rgba(0, 168, 158, 0.14)',
    'rgba(39, 117, 238, 0.12)',
    'rgba(233, 30, 140, 0.12)',
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let mouse = { x: 0.5, y: 0.5 };
  let target = { x: 0.5, y: 0.5 };

  const blobs = Array.from({ length: reduced ? 5 : 10 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 60 + Math.random() * 120,
    vx: (Math.random() - 0.5) * 0.00025,
    vy: (Math.random() - 0.5) * 0.00025,
    color: colors[i % colors.length],
    phase: Math.random() * Math.PI * 2,
  }));

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  window.addEventListener(
    'pointermove',
    (e) => {
      target.x = e.clientX / width;
      target.y = e.clientY / height;
    },
    { passive: true }
  );

  const draw = (t) => {
    mouse.x += (target.x - mouse.x) * 0.04;
    mouse.y += (target.y - mouse.y) * 0.04;

    ctx.clearRect(0, 0, width, height);

    blobs.forEach((b, i) => {
      if (!reduced) {
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < -0.1 || b.x > 1.1) b.vx *= -1;
        if (b.y < -0.1 || b.y > 1.1) b.vy *= -1;
      }

      const pullX = (mouse.x - b.x) * 0.08;
      const pullY = (mouse.y - b.y) * 0.08;
      const pulse = 1 + Math.sin(t * 0.001 + b.phase) * 0.08;
      const x = (b.x + pullX) * width;
      const y = (b.y + pullY) * height;
      const r = b.r * pulse;

      ctx.beginPath();
      ctx.fillStyle = b.color;
      if (i % 3 === 0) {
        ctx.ellipse(x, y, r, r * 0.72, b.phase, 0, Math.PI * 2);
      } else if (i % 3 === 1) {
        const s = r * 0.55;
        for (let p = 0; p < 5; p++) {
          const a = (p * 4 * Math.PI) / 5 - Math.PI / 2 + b.phase;
          const rr = p % 2 === 0 ? s : s * 0.4;
          const px = x + Math.cos(a) * rr;
          const py = y + Math.sin(a) * rr;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
      }
      ctx.fill();
    });

    requestAnimationFrame(draw);
  };

  requestAnimationFrame(draw);
})();
