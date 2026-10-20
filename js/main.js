// Q-CORE by Ferren: 3D outfit ring, signed collection grid, viewer, the After Dark walk through the night
// (gate, horror outfits, weather, optional night sounds), animated mist and embers.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // 25 outfits from the #outfit channel, prepared by tools/prepare.py
  const SKINS = Array.from({ length: 25 }, (_, i) => `skin-${String(i + 1).padStart(2, '0')}`);
  const thumb = (id) => `img/skins/thumb/${id}.jpg`;
  const full = (id) => `img/skins/full/${id}.jpg`;
  const RING = ['skin-01', 'skin-02', 'skin-06', 'skin-07', 'skin-10', 'skin-13', 'skin-14', 'skin-16', 'skin-17', 'skin-21', 'skin-22', 'skin-23'];

  $('#year').textContent = String(new Date().getFullYear());
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });

  // ---------- header ----------
  const top = $('.top');
  const onScroll = () => top.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- viewer ----------
  const viewer = $('#viewer');
  const vImg = $('#v-img');
  let current = 0;
  function show(i) {
    current = (i + SKINS.length) % SKINS.length;
    vImg.src = full(SKINS[current]);
    vImg.alt = `Q-CORE outfit by Ferren, ${current + 1} of ${SKINS.length}`;
  }
  function open(id) {
    show(SKINS.indexOf(id));
    if (!viewer.open) viewer.showModal();
  }
  $('.v-close').addEventListener('click', () => viewer.close());
  $('.v-prev').addEventListener('click', () => show(current - 1));
  $('.v-next').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  document.addEventListener('keydown', (e) => {
    if (!viewer.open) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  let sx = null;
  viewer.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    sx = null;
  });

  // ---------- 3D ring ----------
  const stage = $('#ring-stage');
  const ring = $('#ring');
  const cardW = () => Math.min(200, Math.max(130, window.innerWidth * 0.15));
  let angle = 0;
  let velocity = reduce ? 0 : 0.12;
  let dragging = false;
  let moved = 0;
  let lastX = 0;

  function layoutRing() {
    const w = cardW();
    const h = w * 1.6;
    const step = 360 / RING.length;
    const radius = Math.round((w / 2) / Math.tan(Math.PI / RING.length) * 1.18);
    ring.style.setProperty('--w', `${w}px`);
    ring.style.setProperty('--h', `${h}px`);
    [...ring.children].forEach((card, k) => {
      card.style.transform = `rotateY(${k * step}deg) translateZ(${radius}px)`;
    });
    ring.dataset.radius = radius;
  }
  RING.forEach((id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ring-card';
    b.setAttribute('aria-label', 'Open this outfit');
    b.innerHTML = `<img src="${thumb(id)}" alt="Q-CORE outfit by Ferren"><span class="signature" aria-hidden="true">Ferren</span>`;
    b.addEventListener('click', () => { if (moved < 6) open(id); });
    ring.append(b);
  });
  layoutRing();
  window.addEventListener('resize', layoutRing);

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    stage.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    angle += dx * 0.3;
    velocity = dx * 0.3;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    stage.classList.remove('is-dragging');
  });
  (function spin() {
    if (!dragging) {
      angle += velocity;
      const rest = reduce ? 0 : 0.12;
      velocity += (rest * Math.sign(velocity || 1) - velocity) * 0.03;
    }
    ring.style.transform = `translateZ(-${ring.dataset.radius}px) rotateX(-6deg) rotateY(${angle}deg)`;
    requestAnimationFrame(spin);
  }());

  // ---------- collection grid ----------
  const grid = $('#grid');
  SKINS.forEach((id) => {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'tile';
    t.setAttribute('aria-label', 'Open this outfit full size');
    t.innerHTML = `<img src="${thumb(id)}" alt="Q-CORE outfit by Ferren" loading="lazy" decoding="async"><span class="signature" aria-hidden="true">Ferren</span>`;
    t.addEventListener('click', () => open(id));
    if (fine && !reduce) {
      t.addEventListener('pointermove', (e) => {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        t.style.transform = `rotateY(${(px - 0.5) * 12}deg) rotateX(${(0.5 - py) * 10}deg) translateY(-6px)`;
        t.style.setProperty('--mx', `${px * 100}%`);
        t.style.setProperty('--my', `${py * 100}%`);
      });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    }
    grid.append(t);
  });
  // tiles below the fold rise a little as they scroll in (they are visible from the start)
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.style.animationDelay = `${(Number(en.target.dataset.k) % 5) * 70}ms`;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }
  }), { rootMargin: '0px 0px -8% 0px' });
  [...grid.children].forEach((t, k) => {
    t.dataset.k = k;
    if (t.getBoundingClientRect().top > window.innerHeight) io.observe(t);
  });

  // ---------- After Dark: a walk through the night ----------
  // The section is several screens tall and its stage stays pinned. Scrolling opens the gate and walks the
  // camera through it; each horror outfit then steps out of the fog, Ferren signs it, and a wall of mist
  // carries the visitor into the next scene. Every scene has its own weather drawn on a canvas.
  const NIGHT = [
    { bg: 'img/scenes/fog-road.jpg', skin: 'img/horror/duo.webp', at: 'center', fx: ['ash'] },
    { bg: 'img/scenes/carnival.jpg', skin: 'img/horror/jester.webp', at: 'right', fx: ['embers'] },
    { bg: 'img/scenes/cathedral.jpg', skin: 'img/horror/bandaged.webp', at: 'left', fx: ['rain'], storm: true },
    { bg: 'img/scenes/haunted.jpg', skin: 'img/horror/crawler.webp', at: 'right', fx: ['bats', 'embers'] },
    { bg: 'img/scenes/pumpkins.webp', skin: 'img/horror/duo-alt.webp', at: 'left', fx: ['fireflies'] },
  ];
  const GATE_SCREENS = 1.2;   // scrolling spent opening the gate
  const SCENE_SCREENS = 1.15; // scrolling spent in each scene
  const PG = GATE_SCREENS / (GATE_SCREENS + NIGHT.length * SCENE_SCREENS); // share of the walk taken by the gate
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const night = $('#after-dark');
  const nightStage = $('#night-stage');
  const gateEl = $('#gate');
  const gateCopy = $('.gate-copy', gateEl);
  const gateBtn = $('#gate-open');
  const doorL = $('.gate-left', gateEl);
  const doorR = $('.gate-right', gateEl);
  const veil = $('.n-veil', nightStage);
  const flashEl = $('.n-flash', nightStage);
  const hint = $('.n-hint', nightStage);
  const bar = $('.n-progress span', nightStage);
  night.style.setProperty('--screens', String(1 + GATE_SCREENS + NIGHT.length * SCENE_SCREENS));

  const scenes = NIGHT.map((n) => {
    const el = document.createElement('div');
    el.className = 'n-scene';
    el.innerHTML = `
      <div class="n-bg" style="background-image:url('${n.bg}')"></div>
      <div class="n-fog back"></div>
      <div class="n-moon at-${n.at}"></div>
      <figure class="n-figure at-${n.at}">
        <span class="n-ground"></span>
        <img src="${n.skin}" alt="Q-CORE horror outfit by Ferren" loading="lazy" decoding="async">
        <span class="signature" aria-hidden="true">Ferren</span>
      </figure>
      <div class="n-fog front"></div>`;
    $('#n-scenes').append(el);
    return { ...n, el, bg: $('.n-bg', el), back: $('.back', el), front: $('.front', el), moon: $('.n-moon', el), fig: $('.n-figure', el), sign: $('.signature', el) };
  });

  // where the walk is: 0 = gate shut at the top of the section, 1 = last scene at its end
  const walkSpan = () => night.offsetHeight - nightStage.offsetHeight;
  const walkTop = () => night.getBoundingClientRect().top + window.scrollY;
  const progress = () => Math.min(1, Math.max(0, -night.getBoundingClientRect().top / walkSpan()));

  let here = -1;
  function render(p, time) {
    const g = Math.min(1, p / PG);
    const s = p <= PG ? 0 : ((p - PG) / (1 - PG)) * NIGHT.length;

    // the gate swings open, then the camera passes through it
    const open = smooth(0.06, 0.72, g);
    doorL.style.transform = `rotateY(${(-86 * open).toFixed(2)}deg)`;
    doorR.style.transform = `rotateY(${(86 * open).toFixed(2)}deg)`;
    gateCopy.style.opacity = String(1 - smooth(0.02, 0.28, g));
    gateEl.style.transform = `scale(${(1 + 0.5 * smooth(0.5, 1, g)).toFixed(4)})`;
    gateEl.style.opacity = String(1 - smooth(0.76, 1, g));
    gateEl.style.visibility = g >= 1 ? 'hidden' : 'visible';
    gateBtn.tabIndex = g > 0.25 ? -1 : 0;

    const last = NIGHT.length - 1;
    let mist = 0.45 * Math.max(0, 1 - Math.abs(g - 0.9) / 0.14) * (p < PG + 0.02 ? 1 : 0);
    scenes.forEach((sc, k) => {
      // d: -0.45 far behind the shut gate, 0 arriving, ~0.45 face to face, 1 leaving
      const d = p < PG ? (k === 0 ? -0.45 * (1 - g) : -9) : s - k;
      const shown = (k === 0 ? 1 : smooth(-0.14, 0.06, d)) * (k === last || d < 1.12 ? 1 : 0);
      sc.el.style.opacity = shown.toFixed(3);
      sc.el.style.visibility = shown > 0.002 ? 'visible' : 'hidden';
      if (shown <= 0.002) return;
      if (k > 0) mist = Math.max(mist, 0.9 * Math.max(0, 1 - Math.abs(d) / 0.16));

      const sway = reduce ? 0 : Math.sin(time / 4200 + k) * 0.5;
      sc.bg.style.transform = `translate(${sway.toFixed(3)}%, ${(sway * 0.6).toFixed(3)}%) scale(${(1.16 - 0.12 * smooth(-0.45, 1.05, d)).toFixed(4)})`;

      const near = smooth(k === 0 ? -0.45 : -0.1, 0.42, d);  // the outfit walks out of the fog
      const pass = k === last ? 0 : smooth(0.84, 1.08, d);   // and past the camera
      const size = (0.42 + 0.58 * near) * (1 + 0.9 * pass);
      sc.fig.style.transform = `translate(-50%, ${((1 - near) * -15 + pass * 18).toFixed(2)}vh) scale(${size.toFixed(4)})`;
      sc.fig.style.opacity = (smooth(k === 0 ? -0.45 : -0.12, k === 0 ? -0.3 : 0.05, d) * (1 - pass)).toFixed(3);
      sc.fig.style.filter = `blur(${((1 - near) * 6 + pass * 10).toFixed(2)}px) brightness(${(0.55 + 0.45 * near).toFixed(3)})`;
      sc.sign.style.clipPath = `inset(0 ${(100 - 100 * smooth(0.2, 0.42, d)).toFixed(1)}% 0 0)`;
      sc.moon.style.opacity = (0.25 + 0.75 * near).toFixed(3);
      sc.back.style.transform = `translateX(${(-d * 14).toFixed(2)}%)`;
      sc.back.style.opacity = (0.9 - 0.45 * near).toFixed(3);
      sc.front.style.transform = `translateX(${(d * 26).toFixed(2)}%)`;
      sc.front.style.opacity = Math.min(1, 0.95 - 0.6 * near + 0.7 * pass).toFixed(3);
    });
    veil.style.opacity = mist.toFixed(3);
    bar.style.transform = `scaleY(${p.toFixed(4)})`;
    hint.style.opacity = String(1 - smooth(PG * 0.35, PG * 0.7, p));

    const now = p < PG ? 0 : Math.min(last, Math.floor(s + 0.06));
    if (now !== here) {
      here = now;
      fx.weather(NIGHT[now].fx);
      if (NIGHT[now].storm) setTimeout(strike, 500);
    }
  }

  // lightning in the storm scene, with thunder when the night sounds are on
  let nextStrike = 0;
  function strike() {
    if (reduce || !NIGHT[here] || !NIGHT[here].storm) return;
    flashEl.classList.remove('is-on');
    void flashEl.offsetWidth;
    flashEl.classList.add('is-on');
    sounds.thunder();
  }

  // weather drawn on a canvas: ash, embers, rain, fireflies and bats
  const fx = (() => {
    const canvas = $('#n-fx');
    const ctx = canvas.getContext('2d');
    const WANT = { ash: 70, embers: 46, rain: 150, fireflies: 34, bats: 6 };
    let w = 0;
    let h = 0;
    let kinds = [];
    let parts = [];
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = nightStage.clientWidth;
      h = nightStage.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(kind, anywhere) {
      const p = { kind, fade: 0, gone: false, x: Math.random() * w, seed: Math.random() * 1000 };
      if (kind === 'ash') Object.assign(p, { y: anywhere ? Math.random() * h : -10, vx: 6 + Math.random() * 14, vy: 16 + Math.random() * 26, r: 0.8 + Math.random() * 2.2 });
      if (kind === 'embers') Object.assign(p, { y: anywhere ? Math.random() * h : h + 10, vx: -6 + Math.random() * 12, vy: -(22 + Math.random() * 44), r: 0.8 + Math.random() * 2 });
      if (kind === 'rain') Object.assign(p, { y: anywhere ? Math.random() * h : -30, vx: -150, vy: 950 + Math.random() * 400, len: 12 + Math.random() * 18 });
      if (kind === 'fireflies') Object.assign(p, { y: h * 0.35 + Math.random() * h * 0.6, vx: 0, vy: 0, r: 1.2 + Math.random() * 1.8 });
      if (kind === 'bats') {
        const fromLeft = Math.random() < 0.5;
        Object.assign(p, { x: fromLeft ? -40 : w + 40, y: h * (0.08 + Math.random() * 0.34), vx: (fromLeft ? 1 : -1) * (90 + Math.random() * 90), vy: -12 + Math.random() * 24, s: 0.7 + Math.random() * 0.9 });
      }
      parts.push(p);
    }
    function bat(x, y, s, flap) {
      const wy = flap * 6 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 6 * s, y - 4 * s + wy, x - 15 * s, y - 2 * s + wy);
      ctx.quadraticCurveTo(x - 10 * s, y + s, x - 7 * s, y + 3 * s + wy * 0.3);
      ctx.quadraticCurveTo(x - 3 * s, y + s, x, y + 3 * s);
      ctx.quadraticCurveTo(x + 3 * s, y + s, x + 7 * s, y + 3 * s + wy * 0.3);
      ctx.quadraticCurveTo(x + 10 * s, y + s, x + 15 * s, y - 2 * s + wy);
      ctx.quadraticCurveTo(x + 6 * s, y - 4 * s + wy, x, y);
      ctx.fill();
    }
    let last = 0;
    function frame(t) {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const scale = w < 640 ? 0.55 : 1;
      kinds.forEach((kind) => {
        const live = parts.filter((p) => p.kind === kind && !p.gone).length;
        let add = Math.min(Math.round(WANT[kind] * scale) - live, kind === 'rain' ? 14 : 2);
        if (kind === 'bats' && Math.random() > 0.03) add = Math.min(add, 0); // bats come now and then
        while (add-- > 0) spawn(kind, false);
      });
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => {
        p.fade = p.gone ? p.fade - dt * 1.6 : Math.min(1, p.fade + dt * 1.4);
        if (p.fade <= 0) return false;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = p.fade;
        if (p.kind === 'ash') {
          p.x += Math.sin(t / 900 + p.seed) * 0.3;
          ctx.fillStyle = `rgba(228, 222, 216, ${0.55 * a})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          return p.y < h + 10;
        }
        if (p.kind === 'embers') {
          p.x += Math.sin(t / 700 + p.seed) * 0.4;
          const f = 0.55 + Math.sin(t / 120 + p.seed) * 0.25;
          ctx.fillStyle = `rgba(255, ${150 + Math.round(f * 60)}, 110, ${0.75 * a * f})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(230, 90, 70, ${0.12 * a})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
          return p.y > -10;
        }
        if (p.kind === 'rain') {
          ctx.strokeStyle = `rgba(214, 218, 236, ${0.3 * a})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + (p.vx / p.vy) * p.len, p.y + p.len); ctx.stroke();
          return p.y < h + 30;
        }
        if (p.kind === 'fireflies') {
          p.x += Math.sin(t / 1300 + p.seed) * 22 * dt;
          p.y += Math.cos(t / 1700 + p.seed) * 16 * dt;
          const glow = (0.5 + 0.5 * Math.sin(t / 600 + p.seed)) * a;
          ctx.fillStyle = `rgba(255, 222, 150, ${0.9 * glow})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255, 200, 120, ${0.14 * glow})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2); ctx.fill();
          return true;
        }
        // bats
        p.y += Math.sin(t / 300 + p.seed) * 0.6;
        ctx.fillStyle = `rgba(13, 13, 29, ${0.85 * a})`;
        bat(p.x, p.y, p.s, Math.sin(t / 70 + p.seed));
        return p.x > -60 && p.x < w + 60;
      });
    }
    size();
    window.addEventListener('resize', size);
    return {
      frame,
      weather(next) {
        parts.forEach((p) => { if (!next.includes(p.kind)) p.gone = true; });
        next.filter((k) => !kinds.includes(k)).forEach((k) => {
          if (k !== 'bats') for (let i = 0; i < WANT[k] * (w < 640 ? 0.33 : 0.6); i++) spawn(k, true);
        });
        kinds = next;
      },
      clear() { parts = []; ctx.clearRect(0, 0, w, h); },
    };
  })();

  // night sounds: wind, a low drone and thunder, all made in the browser (nothing to download); off until asked
  const sounds = (() => {
    let ac = null;
    let master = null;
    let noise = null;
    let on = false;
    let near = false;
    function build() {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = 0;
      master.connect(ac.destination);
      const len = ac.sampleRate * 3;
      noise = ac.createBuffer(1, len, ac.sampleRate);
      const data = noise.getChannelData(0);
      let b = 0;
      for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = b * 3.5; }
      const wind = ac.createBufferSource();
      wind.buffer = noise;
      wind.loop = true;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      const gust = ac.createOscillator();
      gust.frequency.value = 0.07;
      const depth = ac.createGain();
      depth.gain.value = 300;
      gust.connect(depth).connect(lp.frequency);
      const windGain = ac.createGain();
      windGain.gain.value = 0.55;
      wind.connect(lp).connect(windGain).connect(master);
      [55, 55.6, 82.4].forEach((f) => {
        const o = ac.createOscillator();
        o.frequency.value = f;
        const g = ac.createGain();
        g.gain.value = 0.02;
        o.connect(g).connect(master);
        o.start();
      });
      wind.start();
      gust.start();
    }
    function level() {
      if (!ac) return;
      const t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(on && near && !document.hidden ? 0.7 : 0, t + 1.2);
    }
    document.addEventListener('visibilitychange', level);
    return {
      toggle() {
        on = !on;
        if (on && !ac) build();
        if (on) ac.resume();
        level();
        return on;
      },
      near(v) { near = v; level(); },
      thunder() {
        if (!on || !ac) return;
        const t = ac.currentTime + 0.3 + Math.random() * 0.7;
        const src = ac.createBufferSource();
        src.buffer = noise;
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(700, t);
        lp.frequency.exponentialRampToValueAtTime(70, t + 2.8);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(2.2, t + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
        src.connect(lp).connect(g).connect(master);
        src.start(t, Math.random() * 1.2);
        src.stop(t + 3.6);
      },
    };
  })();
  const soundBtn = $('#n-sound');
  soundBtn.addEventListener('click', () => soundBtn.setAttribute('aria-pressed', String(sounds.toggle())));

  // the button walks the visitor through the gate
  const toGate = (p) => window.scrollTo({ top: walkTop() + walkSpan() * p, behavior: reduce ? 'auto' : 'smooth' });
  gateBtn.addEventListener('click', () => toGate(PG * 1.02));
  document.querySelectorAll('a[href="#after-dark"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    toGate(0);
    try { history.replaceState(null, '', '#after-dark'); } catch { /* some embedded previews refuse it */ }
  }));

  // runs only while the walk is on screen; the scroll position is eased a little for a smoother camera
  let shown = progress();
  let running = false;
  function tick(t) {
    if (!running) return;
    const target = progress();
    shown = reduce ? target : shown + (target - shown) * 0.14;
    if (Math.abs(target - shown) < 0.0002) shown = target;
    render(shown, t);
    if (!reduce) {
      fx.frame(t);
      if (NIGHT[here] && NIGHT[here].storm && t > nextStrike) {
        if (nextStrike) strike();
        nextStrike = t + 5000 + Math.random() * 7000;
      }
    }
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([en]) => {
    sounds.near(en.isIntersecting);
    if (en.isIntersecting && !running) {
      running = true;
      shown = progress();
      requestAnimationFrame(tick);
    } else if (!en.isIntersecting) {
      running = false;
      fx.clear();
    }
  }, { rootMargin: '200px 0px' }).observe(night);
  render(shown, 0);

  // a link like ...#after-dark lands on its section even though the grid and scenes are built above by script
  if (location.hash.length > 1) {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target) requestAnimationFrame(() => (id === 'after-dark' ? window.scrollTo(0, walkTop()) : target.scrollIntoView({ behavior: 'instant' })));
  }

  // ---------- mist and embers ----------
  (function mist() {
    const canvas = $('#mist');
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const blobs = Array.from({ length: 7 }, (_, i) => ({
      x: Math.random(), y: 0.2 + Math.random() * 0.8, r: 0.25 + Math.random() * 0.3,
      s: 0.00004 + Math.random() * 0.00006, hue: i % 2 ? '124, 47, 54' : '142, 140, 137', a: i % 2 ? 0.16 : 0.07,
    }));
    const embers = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), v: 0.0004 + Math.random() * 0.0009, r: 0.6 + Math.random() * 1.8, p: Math.random() * 6 }));
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      blobs.forEach((b) => {
        const x = ((b.x + t * b.s) % 1.4 - 0.2) * w;
        const y = b.y * h + Math.sin(t * 0.0002 + b.r * 9) * 30;
        const g = ctx.createRadialGradient(x, y, 0, x, y, b.r * Math.max(w, h));
        g.addColorStop(0, `rgba(${b.hue}, ${b.a})`);
        g.addColorStop(1, `rgba(${b.hue}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      embers.forEach((e) => {
        e.y -= e.v;
        if (e.y < -0.05) { e.y = 1.05; e.x = Math.random(); }
        const x = (e.x + Math.sin(t * 0.001 + e.p) * 0.01) * w;
        ctx.fillStyle = `rgba(192, 108, 116, ${0.35 + Math.sin(t * 0.003 + e.p) * 0.25})`;
        ctx.beginPath();
        ctx.arc(x, e.y * h, e.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    let last = 0;
    function loop(t) {
      if (t - last > 33) { frame(t); last = t; }
      requestAnimationFrame(loop);
    }
    size();
    window.addEventListener('resize', () => { size(); if (reduce) frame(0); });
    if (reduce) frame(0); else requestAnimationFrame(loop);
  }());
})();
