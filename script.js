const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

// Intro
(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const seen = (() => { try { return sessionStorage.getItem('intro'); } catch { return null; } })();
  if (still || seen) { intro.remove(); return; }
  document.body.classList.add('locked');
  const done = () => {
    intro.classList.add('out');
    document.body.classList.remove('locked');
    setTimeout(() => intro.remove(), 1000);
    try { sessionStorage.setItem('intro', '1'); } catch {}
  };
  setTimeout(done, 1900);
  intro.addEventListener('click', done, { once: true });
})();

// Split hero headline into words
document.querySelectorAll('.split').forEach((el) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(part);
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
  el.querySelectorAll('.w').forEach((w, i) => (w.style.transitionDelay = `${0.15 + i * 0.07}s`));
});

// Particles (soft blue dust)
(() => {
  const c = document.getElementById('particles');
  const ctx = c.getContext('2d');
  let pts = [], w, h;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => {
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
    pts = Array.from({ length: Math.round(innerWidth / 14) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: (0.6 + Math.random() * 1.8) * dpr,
      vx: (Math.random() - 0.5) * 0.15 * dpr, vy: (-0.1 - Math.random() * 0.25) * dpr, t: Math.random() * 6.28,
    }));
  };
  let mx = -9999, my = -9999;
  addEventListener('pointermove', (e) => { mx = e.clientX * dpr; my = e.clientY * dpr; });
  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.t += 0.02; p.x += p.vx; p.y += p.vy;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d < 120 * dpr) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      ctx.globalAlpha = 0.35 + Math.sin(p.t) * 0.25;
      ctx.fillStyle = p.r > 1.8 * dpr ? '#2f6bff' : '#8fbaf0';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  addEventListener('resize', resize); resize();
  if (!still) tick();
})();

// Cursor glow
(() => {
  const g = document.getElementById('glow');
  if (!fine || still) { g.remove(); return; }
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
  const loop = () => { x += (tx - x) * 0.12; y += (ty - y) * 0.12; g.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); };
  loop();
})();

// Scroll progress + active nav + beam parallax
(() => {
  const bar = document.getElementById('progress');
  const links = [...document.querySelectorAll('.nav-links a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
  const beams = document.querySelectorAll('.beam');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
    if (!still) beams.forEach((b, i) => (b.style.translate = `0 ${scrollY * (i ? 0.25 : 0.4)}px`));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// Count up
const countUp = (el) => {
  const end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  if (still) { el.textContent = pre + (el.dataset.format === 'comma' ? end.toLocaleString('en-US') : end) + suf; return; }
  const start = pre ? 30 : 0, t0 = performance.now(), dur = 1800;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    const v = Math.round(start + (end - start) * e);
    el.textContent = pre + (el.dataset.format === 'comma' ? v.toLocaleString('en-US') : v) + suf;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// Reveal on scroll
(() => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      if (e.target.matches('[data-count]')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal, .stat').forEach((el, i) => {
    const sibs = el.parentElement.querySelectorAll(':scope > .reveal');
    const idx = [...sibs].indexOf(el);
    if (idx > 0) el.style.transitionDelay = `${Math.min(idx, 5) * 0.08}s`;
    io.observe(el);
  });
})();

// 3D tilt on hover
if (fine && !still) {
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.style.transition = 'transform .25s ease-out';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1200px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  });

  // Magnetic buttons
  document.querySelectorAll('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });
}

// Experience tabs
(() => {
  const tabs = [...document.querySelectorAll('.exp .tab[data-tab]')];
  const activate = (t) => {
    tabs.forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    document.querySelectorAll('.exp-panel').forEach((p) => p.classList.toggle('on', p.id === t.dataset.tab));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        activate(n); n.focus();
      }
    });
  });
})();

// Lightbox
(() => {
  const lb = document.getElementById('lightbox');
  const img = lb.querySelector('img');
  const close = () => { lb.hidden = true; document.body.classList.remove('locked'); };
  document.querySelectorAll('[data-full]').forEach((b) => b.addEventListener('click', () => {
    img.src = b.dataset.full; img.alt = b.querySelector('img')?.alt || '';
    lb.hidden = false; document.body.classList.add('locked'); lb.querySelector('.lb-close').focus();
  }));
  lb.addEventListener('click', (e) => { if (e.target !== img) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
