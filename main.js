const $ = (s) => document.querySelector(s),
  b = document.body,
  intro = $('#intro');
const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let done = false;
function start() {
  if (done) return;
  done = true;
  intro.classList.add('out');
  b.classList.remove('lock');
  b.classList.add('go');
  setTimeout(() => intro.remove(), 1000);
}
$('#skip').onclick = start;
setTimeout(start, rm ? 200 : 4600);
// aparición al hacer scroll
const io = new IntersectionObserver(
  (e) =>
    e.forEach((x) => {
      if (x.isIntersecting) {
        x.target.classList.add('in');
        io.unobserve(x.target);
      }
    }),
  { threshold: 0.15 },
);
document.querySelectorAll('.rv').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 80 + 'ms';
  io.observe(el);
});
if (!rm && matchMedia('(hover:hover)').matches) {
  const cur = $('#cur');
  let x = 0,
    y = 0;
  addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    cur.style.transform = `translate(${x - 7}px,${y - 7}px)`;
  });
  // foto con inclinación 3D
  const ph = $('#photo');
  $('.ph').addEventListener('mousemove', (e) => {
    const r = ph.getBoundingClientRect();
    ph.style.transform = `perspective(800px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 14}deg)`;
  });
  $('.ph').addEventListener('mouseleave', () => (ph.style.transform = ''));
}

// proyectos: vistas previas en vivo (funcionan en táctil)
const P = [
  ['Mercapty', 'https://mercapty.com/', 'App · Marca propia'],
  [
    'AlertFlash',
    'https://alertflash.alertaspty.workers.dev/',
    'Alertas · Cloudflare',
  ],
  ['DenariFit Shop', 'https://denarifit-shop.vercel.app/', 'Tienda online'],
  ['KB Seguridad', 'https://kbseguridad.vercel.app/', 'Seguridad · Panamá'],
  [
    'Servicios Eben-Ezer',
    'https://serviciosebenezer.vercel.app/',
    'Fumigadora',
  ],
  ['Bell Aroma', 'https://bellaromapty.vercel.app/', 'Perfumería'],
  [
    'El Rey de las Llantas',
    'https://elreydelasllantas.vercel.app/',
    'Catálogo · 3D',
  ],
];
const grid = $('#grid');
grid.innerHTML = P.map(
  (p) =>
    `<a class="card rv" href="${p[1]}" target="_blank" rel="noopener" aria-label="Abrir ${p[0]}"><div class="view"><div class="dev"><iframe data-src="${p[1]}" tabindex="-1" title="Vista previa de ${p[0]}"></iframe></div></div><div class="meta"><b>${p[0]}</b><span>${p[2]}</span><i>↗</i></div></a>`,
).join('');
grid.querySelectorAll('.rv').forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 90 + 'ms';
  io.observe(el);
});
function fit() {
  const m = grid.dataset.mode === 'm',
    w = m ? 390 : 1280,
    h = m ? 780 : 800;
  grid.querySelectorAll('.dev').forEach((d) => {
    const f = d.firstChild;
    f.style.width = w + 'px';
    f.style.height = h + 'px';
    f.style.transform = `scale(${d.clientWidth / w})`;
  });
}
const lz = new IntersectionObserver(
  (e) =>
    e.forEach((t) => {
      if (t.isIntersecting) {
        const f = t.target;
        f.src = f.dataset.src;
        lz.unobserve(f);
      }
    }),
  { rootMargin: '300px' },
);
grid.querySelectorAll('iframe').forEach((f) => lz.observe(f));
document.querySelectorAll('.tog button').forEach(
  (btn) =>
    (btn.onclick = () => {
      document
        .querySelectorAll('.tog button')
        .forEach((o) => o.classList.toggle('on', o === btn));
      grid.dataset.mode = btn.dataset.m;
      fit();
    }),
);
if (innerWidth < 800) {
  grid.dataset.mode = 'm';
  document
    .querySelectorAll('.tog button')
    .forEach((o) => o.classList.toggle('on', o.dataset.m === 'm'));
}
fit();
addEventListener('resize', fit);

// lluvia de logos del stack
(() => {
  const cv = $('#rain'),
    g = cv.getContext('2d');
  const L = [
    ['vercel', 'ffffff'],
    ['github', 'ffffff'],
    ['react', '61DAFB'],
    ['nextdotjs', 'ffffff'],
    ['expo', 'ffffff'],
    ['html5', 'E34F26'],
    ['javascript', 'F7DF1E'],
    ['supabase', '3FCF8E'],
    ['mysql', '4479A1'],
    ['sqlite', '5BB4E5'],
  ];
  const imgs = L.map((l) => {
    const i = new Image();
    i.src = `https://cdn.simpleicons.org/${l[0]}/${l[1]}`;
    return i;
  });
  let W,
    H,
    R,
    items = [],
    t0 = 0,
    live = false,
    mx = -999,
    my = -999;
  function size() {
    const r = cv.getBoundingClientRect(),
      d = devicePixelRatio || 1;
    W = r.width;
    H = r.height;
    cv.width = W * d;
    cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    R = Math.max(26, Math.min(40, W / 16));
  }
  function spawn() {
    items = [];
    t0 = performance.now();
    for (let k = 0; k < 20; k++)
      items.push({
        i: k % 10,
        x: R + Math.random() * (W - 2 * R),
        y: -R * 2,
        vx: (Math.random() - 0.5) * 3,
        vy: 0,
        a: Math.random() * 6,
        s: (Math.random() - 0.5) * 0.08,
        at: k * 160,
      });
    if (rm)
      items.forEach((o, k) => {
        o.at = 0;
        o.x = R + ((k % 10) + 0.5) * ((W - 2 * R) / 10);
        o.y = H - R - (k < 10 ? 0 : R * 2);
        o.vx = 0;
        o.s = 0;
        o.a = 0;
      });
  }
  function step(now) {
    const e = now - t0;
    items.forEach((o) => {
      if (e < o.at) return;
      o.on = 1;
      if (rm) return;
      o.vy += 0.45;
      o.x += o.vx;
      o.y += o.vy;
      o.a += o.s;
      if (o.x < R) {
        o.x = R;
        o.vx *= -0.6;
      }
      if (o.x > W - R) {
        o.x = W - R;
        o.vx *= -0.6;
      }
      if (o.y > H - R) {
        o.y = H - R;
        o.vy *= -0.4;
        o.vx *= 0.92;
        o.s *= 0.9;
      }
      const dx = o.x - mx,
        dy = o.y - my,
        d = Math.hypot(dx, dy);
      if (d < R + 50) {
        o.vx += (dx / d) * 1.4;
        o.vy += (dy / d) * 1.4;
      }
    });
    if (rm) return;
    for (let a = 0; a < items.length; a++)
      for (let b = a + 1; b < items.length; b++) {
        const p = items[a],
          q = items[b];
        if (!p.on || !q.on) continue;
        let dx = q.x - p.x,
          dy = q.y - p.y,
          d = Math.hypot(dx, dy) || 1;
        if (d < 2 * R) {
          const n = (2 * R - d) / 2;
          dx /= d;
          dy /= d;
          p.x -= dx * n;
          p.y -= dy * n;
          q.x += dx * n;
          q.y += dy * n;
          const v = (p.vx - q.vx) * dx + (p.vy - q.vy) * dy;
          if (v > 0) {
            p.vx -= v * dx * 0.6;
            p.vy -= v * dy * 0.6;
            q.vx += v * dx * 0.6;
            q.vy += v * dy * 0.6;
          }
        }
      }
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    items.forEach((o) => {
      if (!o.on) return;
      g.save();
      g.translate(o.x, o.y);
      g.rotate(o.a);
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.fillStyle = '#ffffff14';
      g.fill();
      g.strokeStyle = '#ffffff2e';
      g.stroke();
      const im = imgs[o.i];
      if (im.complete && im.naturalWidth)
        g.drawImage(im, -R * 0.5, -R * 0.5, R, R);
      g.restore();
    });
  }
  function loop(now) {
    if (!live) return;
    step(now);
    draw();
    requestAnimationFrame(loop);
  }
  new IntersectionObserver(
    (e) => {
      const v = e[0].isIntersecting;
      if (v && !live) {
        live = true;
        if (!items.length || items.every((o) => !o.on)) spawn();
        requestAnimationFrame(loop);
      }
      if (!v) live = false;
    },
    { threshold: 0.3 },
  ).observe(cv);
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  });
  cv.addEventListener('pointerleave', () => {
    mx = my = -999;
  });
  $('#drop').onclick = spawn;
  size();
  addEventListener('resize', () => {
    size();
    spawn();
  });
})();
