// Q-CORE by Ferren: 3D outfit ring, signed collection grid, viewer, the After Dark walk through the night
// (gate, horror outfits, weather, optional night sounds) and the embers behind the page.
// Nothing here writes HTML from text: every element is built with el(), as the security policy requires.
(() => {
  'use strict';

  // ====================== EDIT HERE ======================
  // 25 outfits from the #outfit channel, prepared by tools/prepare.py
  const SKINS = Array.from({ length: 25 }, (_, i) => `skin-${String(i + 1).padStart(2, '0')}`);
  // the ones in the 3D ring, in order; the first one faces the visitor
  const RING = ['skin-01', 'skin-02', 'skin-06', 'skin-07', 'skin-10', 'skin-13', 'skin-14', 'skin-16', 'skin-17', 'skin-21', 'skin-22', 'skin-23'];
  // the ones shown large in the collection (5 of them fill the grid with no gaps); phones enlarge only the first
  const FEATURED = ['skin-02', 'skin-06', 'skin-14', 'skin-17', 'skin-22'];
  // After Dark, scene by scene. fx: ash, embers, rain, bats, fireflies. storm: lightning
  const NIGHT = [
    { bg: 'img/scenes/fog-road.jpg', skin: 'img/horror/duo.webp', at: 'center', fx: ['ash'] },
    { bg: 'img/scenes/carnival.jpg', skin: 'img/horror/jester.webp', at: 'right', fx: ['embers'] },
    { bg: 'img/scenes/cathedral.jpg', skin: 'img/horror/bandaged.webp', at: 'left', fx: ['rain'], storm: true },
    { bg: 'img/scenes/haunted.jpg', skin: 'img/horror/crawler.webp', at: 'right', fx: ['bats', 'embers'] },
    { bg: 'img/scenes/pumpkins.webp', skin: 'img/horror/duo-alt.webp', at: 'left', fx: ['fireflies'] },
  ];
  // =======================================================

  const $ = (s, root = document) => root.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lite = !fine || window.innerWidth <= 680; // phones and tablets: fewer layers, no blur
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const thumb = (id) => `img/skins/thumb/${id}.jpg`;
  const full = (id) => `img/skins/full/${id}.jpg`;
  const label = (id) => `Q-CORE outfit by Ferren, ${SKINS.indexOf(id) + 1} of ${SKINS.length}`;

  function el(tag, className, props = {}, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(props).forEach(([k, v]) => (k in node ? (node[k] = v) : node.setAttribute(k, v)));
    node.append(...children);
    return node;
  }
  const signature = () => el('span', 'signature', { 'aria-hidden': 'true' }, 'Ferren');

  // a phone's address bar sliding away also fires "resize", and resizing a canvas wipes it (that was the flicker):
  // on touch screens only a change of width counts
  function onResize(run) {
    let w = window.innerWidth;
    window.addEventListener('resize', () => {
      if (!fine && window.innerWidth === w) return;
      w = window.innerWidth;
      run();
    });
  }

  $('#year').textContent = String(new Date().getFullYear());
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });

  // ---------- header ----------
  const top = $('.top');
  const onScroll = () => top.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const menu = $('#menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a') && menu.hidePopover) menu.hidePopover(); });

  // ---------- viewer ----------
  const viewer = $('#viewer');
  const vFigure = $('.v-figure');
  const vFrame = $('#v-frame');
  const vImg = $('#v-img');
  const vCount = $('#v-count');
  let current = 0;
  // the frame takes the exact shape of each picture, so no outfit is ever cropped
  vImg.addEventListener('load', () => vFrame.style.setProperty('--ratio', String(vImg.naturalWidth / vImg.naturalHeight)));
  // the small picture shows at once, the big one replaces it when it is ready
  function show(i) {
    current = (i + SKINS.length) % SKINS.length;
    const id = SKINS[current];
    vImg.src = thumb(id);
    vImg.alt = label(id);
    vCount.textContent = `Outfit ${current + 1} of ${SKINS.length}`;
    const big = new Image();
    big.src = full(id);
    big.decode().then(() => { if (SKINS[current] === id) vImg.src = big.src; }, () => {});
    [1, -1].forEach((d) => { new Image().src = full(SKINS[(current + d + SKINS.length) % SKINS.length]); });
  }
  function open(id) {
    show(SKINS.indexOf(id));
    if (!viewer.open) viewer.showModal();
  }
  // slides in from the side the visitor is heading to; the arrow keys change outfits with no motion at all
  let slide = null;
  function step(d, travel = 16) {
    show(current + d);
    if (slide) slide.cancel();
    slide = vFrame.animate(
      [{ opacity: 0.4, transform: reduce ? 'none' : `translateX(${d * travel}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    );
  }
  $('.v-close').addEventListener('click', () => viewer.close());
  $('.v-prev').addEventListener('click', () => step(-1));
  $('.v-next').addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  // swipe: the picture follows the finger; a flick or a third of the way turns the page
  let swipe = null;
  let swiped = false;
  viewer.addEventListener('pointerdown', () => { swiped = false; }, true);
  viewer.addEventListener('click', (e) => { if (!swiped && (e.target === viewer || e.target === vFigure)) viewer.close(); });
  vFigure.addEventListener('pointerdown', (e) => {
    if (swipe || !e.isPrimary || e.button) return;
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, v: 0, t: e.timeStamp, on: false };
  });
  vFigure.addEventListener('pointermove', (e) => {
    if (!swipe || e.pointerId !== swipe.id) return;
    if (!swipe.on) {
      const ax = Math.abs(e.clientX - swipe.x);
      if (ax < 6 || ax < Math.abs(e.clientY - swipe.y)) return;
      swipe.on = swiped = true;
      swipe.x = e.clientX;
      vFigure.setPointerCapture(e.pointerId);
      if (slide) slide.cancel();
    }
    const dx = e.clientX - swipe.x;
    swipe.v = (dx - swipe.dx) / Math.max(e.timeStamp - swipe.t, 8);
    swipe.t = e.timeStamp;
    swipe.dx = dx;
    vFrame.style.transform = `translateX(${dx}px)`;
  });
  function endSwipe(e) {
    if (!swipe || e.pointerId !== swipe.id) return;
    const { dx, on, t } = swipe;
    const v = e.timeStamp - t > 50 ? 0 : swipe.v;
    swipe = null;
    if (!on) return;
    vFrame.style.transform = '';
    const back = Math.abs(v) > 0.11 && Math.sign(v) !== Math.sign(dx);
    const go = e.type === 'pointerup' && !back && (Math.abs(v) > 0.11 || Math.abs(dx) > vFrame.offsetWidth / 3);
    if (go) step(dx < 0 ? 1 : -1, 90);
    else slide = vFrame.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: reduce ? 0 : 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  }
  vFigure.addEventListener('pointerup', endSwipe);
  vFigure.addEventListener('pointercancel', endSwipe);

  // ---------- 3D ring ----------
  // Angles in degrees, speeds in degrees per second, so it turns the same on 60 and 120 Hz screens.
  // While held, the front card stays under the finger; let go, and a spring carries the throw to the nearest outfit.
  (function ringOfOutfits() {
    const stage = $('#ring-stage');
    const ring = $('#ring');
    const pauseBtn = $('#ring-pause');
    const STEP = 360 / RING.length;
    const TILT = -5;
    const DRIFT = 5;          // idle turning speed
    const REST = 5000;        // how long it stands still after being touched
    let radius = 0;
    let angle = 0;
    let speed = 0;
    let target = 0;           // where the spring is heading; null while drifting or held
    let tilt = TILT;
    let tiltTo = TILT;
    let quietUntil = 0;
    let paused = reduce;
    let inside = false;       // pointer over the ring: it waits
    let drag = null;
    let dragged = false;
    let front = -1;

    const cards = RING.map((id, k) => {
      const shade = el('span', 'ring-shade');
      const face = el('button', 'ring-face', { type: 'button', 'aria-label': `Open outfit ${SKINS.indexOf(id) + 1} of ${SKINS.length}`, tabIndex: -1 },
        el('img', '', { src: thumb(id), alt: '', width: 486, height: 760, draggable: false }), signature(), shade);
      // after a real drag the click that follows is not a choice; Enter and Space (detail 0) always are
      face.addEventListener('click', (e) => { if (!dragged || e.detail === 0) open(id); });
      const card = el('div', 'ring-card', {}, face);
      if (!lite) {
        card.append(el('div', 'ring-back', { 'aria-hidden': 'true' }, 'Q'),
          el('div', 'ring-mirror', { 'aria-hidden': 'true' }, el('img', '', { src: thumb(id), alt: '', width: 486, height: 760 })));
      }
      ring.append(card);
      return { card, face, shade, k, lit: -1 };
    });

    function layout() {
      const w = cards[0].card.offsetWidth;
      radius = Math.round((w / 2) / Math.tan(Math.PI / RING.length) * (lite ? 1.16 : 1.42));
      cards.forEach((c) => { c.card.style.transform = `rotateY(${c.k * STEP}deg) translateZ(${radius}px)`; });
    }
    const nearest = (a) => Math.round(a / STEP) * STEP;
    const frontOf = (a) => ((Math.round(-a / STEP) % RING.length) + RING.length) % RING.length;
    const touch = () => { quietUntil = performance.now() + REST; };

    let drawn = '';
    function draw() {
      const turn = `translateZ(${-radius}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${angle.toFixed(3)}deg)`;
      if (turn === drawn) return;
      drawn = turn;
      ring.style.transform = turn;
      cards.forEach((c) => {
        const facing = Math.cos(((c.k * STEP + angle) * Math.PI) / 180);
        const lit = Math.round(clamp((1 - facing) * 0.8, 0, 0.85) * 100) / 100;
        if (lit !== c.lit) { c.lit = lit; c.shade.style.opacity = String(lit); }
      });
      const f = frontOf(angle);
      if (f !== front && !stage.contains(document.activeElement)) setFront(f);
    }
    // only the outfit in front can be reached with Tab; the arrow keys bring the others there
    function setFront(f) {
      if (front >= 0) cards[front].face.tabIndex = -1;
      front = f;
      cards[f].face.tabIndex = 0;
    }

    // one outfit to the left or right; from the keyboard it is immediate
    function turn(d, now) {
      target = nearest(target === null ? angle : target) - d * STEP;
      touch();
      if (now || reduce) { angle = target; speed = 0; draw(); }
    }
    $('#ring-prev').addEventListener('click', () => turn(-1));
    $('#ring-next').addEventListener('click', () => turn(1));
    pauseBtn.hidden = reduce;
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      if (paused) target = nearest(angle); else quietUntil = 0;
    });
    stage.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      turn(d, true);
      setFront(frontOf(angle));
      cards[front].face.focus({ preventScroll: true });
    });

    stage.addEventListener('pointerdown', (e) => {
      if (drag || !e.isPrimary || e.button) return;
      dragged = false;
      target = null;
      speed = 0;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, on: false };
    });
    stage.addEventListener('pointermove', (e) => {
      if (fine) tiltTo = TILT - ((e.clientY - stage.getBoundingClientRect().top) / stage.offsetHeight - 0.5) * 5;
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        const ax = Math.abs(e.clientX - drag.x);
        if (ax < 6 || ax < Math.abs(e.clientY - drag.y)) return;
        drag.on = dragged = true;
        drag.x = e.clientX;
        drag.t = e.timeStamp;
        stage.setPointerCapture(e.pointerId); // only now: capturing on press would swallow the click on a card
        stage.classList.add('is-dragging');
        return;
      }
      const by = ((e.clientX - drag.x) / radius) * (180 / Math.PI);
      angle += by;
      drag.v = (by / Math.max(e.timeStamp - drag.t, 8)) * 1000;
      drag.x = e.clientX;
      drag.t = e.timeStamp;
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const thrown = drag.on && e.type === 'pointerup' && e.timeStamp - drag.t < 50; // a finger that rested has no speed
      speed = thrown && !reduce ? clamp(drag.v, -420, 420) : 0;
      drag = null;
      stage.classList.remove('is-dragging');
      target = nearest(angle + speed * 0.45);
      if (reduce) angle = target;
      touch();
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    if (fine) {
      stage.addEventListener('pointerenter', () => { inside = true; });
      stage.addEventListener('pointerleave', () => { inside = false; tiltTo = TILT; });
    }

    let running = false;
    let last = 0;
    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!viewer.open) {
        if (!drag) {
          if (target !== null) {
            for (let i = 0; i < 4; i++) { // spring, in small steps so a slow frame cannot make it explode
              speed += (-38 * (angle - target) - 11 * speed) * (dt / 4);
              angle += speed * (dt / 4);
            }
            if (Math.abs(angle - target) < 0.02 && Math.abs(speed) < 0.2) { angle = target; speed = 0; }
          }
          const idle = !paused && !inside && t > quietUntil && !stage.contains(document.activeElement);
          if (idle && (target === null || speed === 0)) {
            target = null;
            speed += (-DRIFT - speed) * Math.min(1, dt * 1.5);
            angle += speed * dt;
          } else if (!idle && target === null) target = nearest(angle + speed * 0.45);
        }
        tilt += (tiltTo - tilt) * (1 - Math.exp(-dt * 6));
        draw();
      }
      requestAnimationFrame(frame);
    }

    layout();
    onResize(() => { layout(); drawn = ''; draw(); });
    if (!reduce) angle = 95; // turns into place as the page opens
    quietUntil = performance.now() + 4000;
    draw();
    // it only works while it can be seen
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting === running) return;
      running = en.isIntersecting;
      if (running) { last = performance.now(); requestAnimationFrame(frame); }
    }).observe(stage);
  }());

  // ---------- collection grid ----------
  const grid = $('#grid');
  const DELAYS = [0, 60, 110, 150, 180]; // closer and closer together, so a row arrives as a wave
  SKINS.forEach((id) => {
    const at = FEATURED.indexOf(id);
    const big = at >= 0;
    const img = el('img', '', {
      loading: 'lazy', decoding: 'async', alt: label(id), width: 486, height: 760,
      sizes: big ? '(max-width: 680px) 92vw, (max-width: 1080px) 46vw, 500px' : '(max-width: 680px) 46vw, (max-width: 1080px) 23vw, 250px',
      srcset: `${thumb(id)} 486w, ${full(id)} 960w`,
      src: thumb(id),
    });
    const light = el('span', 'tile-light');
    const tile = el('button', 'tile', { type: 'button', 'aria-label': `Open outfit ${SKINS.indexOf(id) + 1} of ${SKINS.length} full size` }, img, light, signature());
    tile.addEventListener('click', () => open(id));
    if (fine && !reduce) tiltWithPointer(tile, light, big ? 6 : 10);
    const cell = el('div', `cell${big ? ' is-big' : ''}${at === 0 ? ' is-lead' : ''}`, {}, tile);
    cell.dataset.skin = id;
    grid.append(cell);
  });

  // the tile leans towards the pointer and catches up with it softly instead of being glued to it
  function tiltWithPointer(tile, light, most) {
    let x = 0; let y = 0; let toX = 0; let toY = 0;
    let box = null;
    let last = 0;
    let running = false;
    function frame(t) {
      const ease = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000) * 12);
      last = t;
      x += (toX - x) * ease;
      y += (toY - y) * ease;
      if (!box && Math.abs(x) + Math.abs(y) < 0.004) {
        x = y = 0;
        running = false;
        tile.style.transform = tile.style.transition = '';
        return;
      }
      tile.style.transform = `rotateY(${(x * most).toFixed(2)}deg) rotateX(${(-y * most).toFixed(2)}deg)${tile.matches(':active') ? ' scale(0.98)' : ''}`;
      requestAnimationFrame(frame);
    }
    tile.addEventListener('pointerenter', () => {
      box = tile.parentElement.getBoundingClientRect();
      tile.style.transition = 'none';
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
    tile.addEventListener('pointermove', (e) => {
      box = tile.parentElement.getBoundingClientRect();
      const px = e.clientX - box.left;
      const py = e.clientY - box.top;
      toX = px / box.width - 0.5;
      toY = py / box.height - 0.5;
      light.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
    });
    tile.addEventListener('pointerleave', () => { box = null; toX = toY = 0; });
  }

  // tiles below the fold rise into place the first time they are reached
  const io = new IntersectionObserver((entries) => entries.filter((en) => en.isIntersecting).forEach((en, i) => {
    en.target.style.transitionDelay = `${DELAYS[Math.min(i, DELAYS.length - 1)]}ms`;
    en.target.classList.remove('is-waiting');
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  [...grid.children].forEach((cell) => {
    if (cell.getBoundingClientRect().top > window.innerHeight) { cell.classList.add('is-waiting'); io.observe(cell); }
  });

  // the poster leans with the pointer as well
  const poster = $('#poster');
  if (fine && !reduce) {
    poster.addEventListener('pointermove', (e) => {
      const b = poster.getBoundingClientRect();
      poster.style.transform = `perspective(1200px) rotateY(${(((e.clientX - b.left) / b.width - 0.5) * 9).toFixed(2)}deg) rotateX(${((0.5 - (e.clientY - b.top) / b.height) * 6).toFixed(2)}deg)`;
    });
    poster.addEventListener('pointerleave', () => { poster.style.transform = ''; });
  }

  // ---------- After Dark: a walk through the night ----------
  // The section is several screens tall and its stage stays pinned. Scrolling opens the gate and walks the
  // camera through it; each horror outfit then steps out of the fog, Ferren signs it, and a wall of mist
  // carries the visitor into the next scene. Every scene has its own weather drawn on a canvas.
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
    const s = {
      ...n,
      bgEl: el('div', 'n-bg'),
      back: el('div', 'n-fog back'),
      moon: el('div', `n-moon at-${n.at}`),
      sign: signature(),
      front: el('div', 'n-fog front'),
    };
    s.fig = el('figure', `n-figure at-${n.at}`, {}, el('span', 'n-ground'),
      el('img', '', { alt: 'Q-CORE horror outfit by Ferren', loading: 'lazy', decoding: 'async', src: n.skin }), s.sign);
    s.el = el('div', 'n-scene', {}, s.bgEl, s.back, s.moon, s.fig, s.front);
    $('#n-scenes').append(s.el);
    return s;
  });
  // the big backdrops download one scene ahead of the visitor, not all at once with the page
  function load(sc) {
    if (!sc || sc.loaded || !night.classList.contains('is-near')) return;
    sc.loaded = true;
    sc.bgEl.style.backgroundImage = `url("${sc.bg}")`;
  }

  // where the walk is: 0 = gate shut at the top of the section, 1 = last scene at its end
  const walkSpan = () => night.offsetHeight - nightStage.offsetHeight;
  const walkTop = () => night.getBoundingClientRect().top + window.scrollY;
  const progress = () => Math.min(1, Math.max(0, -night.getBoundingClientRect().top / walkSpan()));

  let here = -1;
  function render(p, time) {
    const g = Math.min(1, p / PG);
    const s = p <= PG ? 0 : ((p - PG) / (1 - PG)) * NIGHT.length;

    // the gate swings open, then the camera passes through it
    const open = reduce ? 0 : smooth(0.06, 0.72, g);
    doorL.style.transform = `rotateY(${(-86 * open).toFixed(2)}deg)`;
    doorR.style.transform = `rotateY(${(86 * open).toFixed(2)}deg)`;
    gateCopy.style.opacity = String(1 - smooth(0.02, 0.28, g));
    gateEl.style.transform = reduce ? 'none' : `scale(${(1 + 0.5 * smooth(0.5, 1, g)).toFixed(4)})`;
    gateEl.style.opacity = String(1 - smooth(reduce ? 0.4 : 0.76, 1, g));
    gateEl.style.visibility = g >= 1 ? 'hidden' : 'visible';
    gateBtn.tabIndex = g > 0.25 ? -1 : 0;

    const last = NIGHT.length - 1;
    let mist = reduce ? 0 : 0.45 * Math.max(0, 1 - Math.abs(g - 0.9) / 0.14) * (p < PG + 0.02 ? 1 : 0);
    scenes.forEach((sc, k) => {
      // d: -0.45 far behind the shut gate, 0 arriving, ~0.45 face to face, 1 leaving
      const d = p < PG ? (k === 0 ? -0.45 * (1 - g) : -9) : s - k;
      const shown = (k === 0 ? 1 : smooth(reduce ? -0.03 : -0.14, reduce ? 0.03 : 0.06, d)) * (k === last || d < 1.12 ? 1 : 0);
      sc.el.style.opacity = shown.toFixed(3);
      sc.el.style.visibility = shown > 0.002 ? 'visible' : 'hidden';
      if (shown <= 0.002) return;
      load(sc);
      load(scenes[k + 1]);
      if (reduce) { // the scenes fade into each other, nothing moves
        sc.fig.style.transform = 'translate(-50%, 0)';
        sc.sign.style.clipPath = 'none';
        sc.back.style.opacity = '0.45';
        sc.front.style.opacity = '0.4';
        return;
      }
      if (k > 0) mist = Math.max(mist, 0.9 * Math.max(0, 1 - Math.abs(d) / 0.16));

      const sway = Math.sin(time / 4200 + k) * 0.5;
      sc.bgEl.style.transform = `translate(${sway.toFixed(3)}%, ${(sway * 0.6).toFixed(3)}%) scale(${(1.16 - 0.12 * smooth(-0.45, 1.05, d)).toFixed(4)})`;

      const near = smooth(k === 0 ? -0.45 : -0.1, 0.42, d);  // the outfit walks out of the fog
      const pass = k === last ? 0 : smooth(0.84, 1.08, d);   // and past the camera
      const size = (0.42 + 0.58 * near) * (1 + 0.9 * pass);
      sc.fig.style.transform = `translate(-50%, ${((1 - near) * -15 + pass * 18).toFixed(2)}vh) scale(${size.toFixed(4)})`;
      sc.fig.style.opacity = (smooth(k === 0 ? -0.45 : -0.12, k === 0 ? -0.3 : 0.05, d) * (1 - pass)).toFixed(3);
      if (!lite) sc.fig.style.filter = near === 1 && pass === 0 ? '' : `blur(${((1 - near) * 6 + pass * 8).toFixed(2)}px) brightness(${(0.55 + 0.45 * near).toFixed(3)})`;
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
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2);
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
    onResize(size);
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
  let covered = false; // the pinned stage hides the page's own atmosphere, which then rests
  let lastTick = 0;
  function cover(on) {
    if (on === covered) return;
    covered = on;
    document.body.classList.toggle('is-night', on);
  }
  function tick(t) {
    if (!running) return;
    const dt = Math.min(0.05, (t - lastTick) / 1000);
    lastTick = t;
    const target = progress();
    shown = reduce ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - shown) < 0.0002) shown = target;
    cover(target > 0 && target < 1);
    render(shown, t);
    if (!reduce) {
      if (shown > 0) fx.frame(t);
      if (NIGHT[here] && NIGHT[here].storm && t > nextStrike) {
        if (nextStrike) strike();
        nextStrike = t + 5000 + Math.random() * 7000;
      }
    }
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([en]) => {
    sounds.near(en.isIntersecting);
    if (en.isIntersecting === running) return;
    running = en.isIntersecting;
    if (running) {
      shown = progress();
      lastTick = performance.now();
      requestAnimationFrame(tick);
    } else {
      cover(false);
      fx.clear();
    }
  }).observe(night);
  new IntersectionObserver(([en], self) => {
    if (!en.isIntersecting) return;
    night.classList.add('is-near');
    load(scenes[0]);
    self.disconnect();
  }, { rootMargin: '150% 0px' }).observe(night);
  render(shown, 0);

  // a link like ...#after-dark lands on its section even though the grid and scenes are built above by script
  if (location.hash.length > 1) {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target) requestAnimationFrame(() => (id === 'after-dark' ? window.scrollTo(0, walkTop()) : target.scrollIntoView({ behavior: 'instant' })));
  }

  // ---------- embers ----------
  // only with a mouse: on phones they cost battery and scrolling smoothness for very little
  if (fine && !reduce) {
    const canvas = $('#embers');
    const ctx = canvas.getContext('2d');
    const embers = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), v: 0.012 + Math.random() * 0.027, r: 0.6 + Math.random() * 1.8, p: Math.random() * 6 }));
    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    let last = 0;
    const loop = (t) => {
      requestAnimationFrame(loop);
      if (t - last < 32 || covered || viewer.open) return;
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      embers.forEach((e) => {
        e.y -= e.v * dt;
        if (e.y < -0.05) { e.y = 1.05; e.x = Math.random(); }
        ctx.fillStyle = `rgba(213, 128, 137, ${0.35 + Math.sin(t * 0.003 + e.p) * 0.25})`;
        ctx.beginPath();
        ctx.arc((e.x + Math.sin(t * 0.001 + e.p) * 0.01) * w, e.y * h, e.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    size();
    onResize(size);
    requestAnimationFrame(loop);
  }
})();
