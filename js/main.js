/* ==========================================================================
   RedFoxDynamics — VULPES//FCS Fire Control
   One shared scheduler. Zero dependencies. Hand-built.
   ========================================================================== */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COARSE = window.matchMedia('(pointer: coarse)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches && !COARSE;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ----- 1. The Engine: one rAF loop, a registry of tickers ----------- */
  const Engine = (() => {
    const tickers = new Set();
    let running = false, last = 0;
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05) || 0;
      last = now;
      tickers.forEach((fn) => {
        try { fn(dt, now); }
        catch (err) { console.error('[VULPES] ticker error, removing:', err); tickers.delete(fn); }
      });
      if (tickers.size && !document.hidden) requestAnimationFrame(frame);
      else running = false;
    }
    function start() {
      if (running || document.hidden) return;
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    return {
      add(fn) { tickers.add(fn); start(); return fn; },
      remove(fn) { tickers.delete(fn); },
    };
  })();

  /* ----- 2. Shared pointer state -------------------------------------- */
  const Pointer = { x: innerWidth / 2, y: innerHeight / 2, sx: 0, sy: 0, speed: 0, down: false, seen: false, lastMove: 0 };
  if (FINE) {
    let px = Pointer.x, py = Pointer.y, lt = performance.now();
    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      const dt = Math.max((now - lt) / 1000, 0.001);
      Pointer.sx = (e.clientX - px) / dt;
      Pointer.sy = (e.clientY - py) / dt;
      Pointer.speed = Math.hypot(Pointer.sx, Pointer.sy);
      px = e.clientX; py = e.clientY; lt = now;
      Pointer.x = e.clientX; Pointer.y = e.clientY; Pointer.seen = true; Pointer.lastMove = now;
    }, { passive: true });
    window.addEventListener('pointerdown', () => (Pointer.down = true));
    window.addEventListener('pointerup', () => (Pointer.down = false));
  }

  /* ----- 3. The Pounce Solver (hero) ---------------------------------- */
  const GLYPH = 'M2 3L34 27L66 3L34 73Z'; // existing brand mark, viewBox 0 0 68 76

  class PounceSolver {
    constructor(canvas) {
      this.cv = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = COARSE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.glyph = new Path2D(GLYPH);
      this.W = 0; this.H = 0;
      this.O = { x: 0, y: 0 };
      this.reticle = { x: 0, y: 0 };
      this.targetPt = { x: 0, y: 0 };
      this.sol = null;
      this.lastSettle = 0; this.locked = false;
      this.fire = null;
      this.flash = 0;
      this.blink = 0; this.nextBlink = 3;
      this.eyeGlow = 0;
      this.auto = !FINE;
      this.autoT = 0;
      this.M_PER_PX = 0.045;
      this.V = 2000; this.g = 2200;
      this.feed = $('#feed-rows');
      this.armed = true;
      this._rectDirty = false;
      this._posterLogged = false;

      this.refs = {
        angle: $('#r-angle'), velocity: $('#r-velocity'), range: $('#r-range'),
        apex: $('#r-apex'), phit: $('#r-phit'), status: $('#r-status'),
      };
      this.resize();
      this.targetPt.x = this.O.x + this.W * 0.36;
      this.targetPt.y = this.O.y - this.H * 0.3;
      this.reticle.x = this.targetPt.x; this.reticle.y = this.targetPt.y;

      this._resizeH = this.debounce(() => { this.resize(); if (REDUCED) this.poster(); }, 160);
      window.addEventListener('resize', this._resizeH);
      addEventListener('scroll', () => { this._rectDirty = true; }, { passive: true });
      this.cv.parentElement.addEventListener('pointerdown', (e) => this.onFire(e));

      if (REDUCED) { this.poster(); return; }

      this.tick = this.tick.bind(this);
      const io = new IntersectionObserver(([en]) => {
        if (en.isIntersecting) Engine.add(this.tick);
        else Engine.remove(this.tick);
      }, { threshold: 0.01 });
      io.observe(this.cv);
      // synchronous first paint so the arc + readouts show before any rAF
      this.tick(0, (typeof performance !== 'undefined' ? performance.now() : 0));
    }

    debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

    resize() {
      const r = this.cv.getBoundingClientRect();
      this.W = r.width; this.H = r.height;
      this.cv.width = Math.round(r.width * this.dpr);
      this.cv.height = Math.round(r.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.O.x = this.W * 0.13; this.O.y = this.H * 0.84;
      this.rectCache = r;
      // cache the static ambient ember gradient (rebuilt only on resize)
      const grad = this.ctx.createRadialGradient(this.O.x, this.O.y, 0, this.O.x, this.O.y, Math.max(this.W, this.H) * 0.5);
      grad.addColorStop(0, 'rgba(234,88,12,0.07)');
      grad.addColorStop(0.4, 'rgba(234,88,12,0.02)');
      grad.addColorStop(1, 'rgba(234,88,12,0)');
      this._grad = grad;
    }

    /* one source of truth: solve O -> T */
    solve(T) {
      const O = this.O, V = this.V, g = this.g;
      const dx = T.x - O.x;
      const sign = dx >= 0 ? 1 : -1;
      const adx = Math.max(Math.abs(dx), 1);
      const dyUp = O.y - T.y;
      const k = (g * adx * adx) / (2 * V * V);
      const disc = adx * adx - 4 * k * (dyUp + k);
      if (disc < 0 || adx < 24) return { valid: false };
      const sq = Math.sqrt(disc);
      const uHigh = (adx + sq) / (2 * k);
      const uLow = (adx - sq) / (2 * k);
      const apexScreenY = (u) => { const vy = V * Math.sin(Math.atan(u)); return this.O.y - (vy * vy) / (2 * g); };
      // prefer the dramatic high arc, fall back to the flat arc if the high
      // one would fly off the top of the canvas (per brief)
      let u = uHigh;
      if (apexScreenY(uHigh) < 8 && uLow > 0) u = uLow;
      const theta = Math.atan(u);
      const cos = Math.cos(theta), sin = Math.sin(theta);
      const vx = V * cos, vy = V * sin;
      const tof = adx / (V * cos);
      const N = 46, pts = [];
      let maxSpeed = 0;
      for (let i = 0; i <= N; i++) {
        const t = (tof * i) / N;
        const lx = vx * t;
        const ly = vy * t - 0.5 * g * t * t;
        const cvy = vy - g * t;
        const sp = Math.hypot(vx, cvy);
        if (sp > maxSpeed) maxSpeed = sp;
        pts.push({ x: O.x + sign * lx, y: O.y - ly, sp });
      }
      const apexPx = (vy * vy) / (2 * g);
      const rangeM = Math.hypot(dx, dyUp) * this.M_PER_PX;
      return { valid: true, theta, tof, points: pts, apexPx, sign, vx, vy, maxSpeed, rangeM };
    }

    onFire(e) {
      if (REDUCED) return;
      if (e && e.target.closest('a, button, .telemetry')) return;
      if (!this.sol || !this.sol.valid || this.fire || !this.armed) return;
      this.fire = { t: 0, dur: 0.5, points: this.sol.points, sign: this.sol.sign, maxSpeed: this.sol.maxSpeed };
      this.armed = false;
    }

    logHit(p) {
      if (!this.feed) return;
      const now = new Date();
      const ts = now.toTimeString().slice(0, 8) + '.' + String(now.getMilliseconds()).padStart(3, '0');
      const row = document.createElement('div');
      row.className = 'feed__line';
      row.innerHTML = `${ts} <b>HIT</b> // P=${p.toFixed(2)}`;
      this.feed.prepend(row);
      while (this.feed.children.length > 3) this.feed.lastChild.remove();
    }

    setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }

    updateReadouts(sol, pHit) {
      const r = this.refs;
      if (!sol || !sol.valid) {
        this.setText(r.angle, '--.-°'); this.setText(r.range, 'OUT OF RANGE');
        this.setText(r.apex, '--.- m'); this.setText(r.phit, '0.00');
        this.setText(r.velocity, (this.V * this.M_PER_PX).toFixed(1) + ' m/s');
        if (r.status) { r.status.textContent = 'NO SOLUTION'; r.status.dataset.state = 'range'; }
        return;
      }
      this.setText(r.angle, (sol.theta * 180 / Math.PI).toFixed(1) + '°');
      this.setText(r.velocity, (this.V * this.M_PER_PX).toFixed(1) + ' m/s');
      this.setText(r.range, (sol.rangeM).toFixed(1) + ' m');
      this.setText(r.apex, (sol.apexPx * this.M_PER_PX).toFixed(1) + ' m');
      this.setText(r.phit, pHit.toFixed(2));
      if (r.status) {
        if (this.locked) { r.status.textContent = 'LOCK'; r.status.dataset.state = 'lock'; }
        else { r.status.textContent = 'SOLVING'; r.status.dataset.state = 'idle'; }
      }
    }

    tick(dt, now) {
      // refresh canvas rect lazily after a scroll (viewport-relative mapping)
      if (this._rectDirty) { this.rectCache = this.cv.getBoundingClientRect(); this._rectDirty = false; }

      if (this.auto || !Pointer.seen) {
        this.autoT += dt;
        const cx = this.O.x + this.W * 0.4, cy = this.H * 0.42;
        this.targetPt.x = cx + Math.cos(this.autoT * 0.7) * this.W * 0.22;
        this.targetPt.y = cy + Math.sin(this.autoT * 1.1) * this.H * 0.18;
      } else {
        const r = this.rectCache;
        this.targetPt.x = clamp(Pointer.x - r.left, 6, this.W - 6);
        this.targetPt.y = clamp(Pointer.y - r.top, 6, this.H - 6);
      }
      this.reticle.x = lerp(this.reticle.x, this.targetPt.x, 0.16);
      this.reticle.y = lerp(this.reticle.y, this.targetPt.y, 0.16);

      // freeze the solution while a shot is in flight so the drawn arc and the
      // flying fox stay consistent (and to skip per-frame work during fire)
      if (!this.fire) this.sol = this.solve(this.reticle);

      const reticleSpeed = Math.hypot(this.targetPt.x - this.reticle.x, this.targetPt.y - this.reticle.y);
      // pointer counts as "still" once no move event has arrived for ~90ms
      const ptrStill = this.auto || (now - Pointer.lastMove) > 90 || Pointer.speed < 60;
      const settledNow = reticleSpeed < 2.4 && ptrStill;
      if (settledNow) this.lastSettle += dt; else this.lastSettle = 0;
      this.locked = this.sol && this.sol.valid && this.lastSettle > 0.22 && !this.fire;
      const pHit = (this.sol && this.sol.valid) ? clamp(0.99 * (1 - clamp(reticleSpeed / 60, 0, 1)), 0, 0.99) : 0;
      this.eyeGlow = lerp(this.eyeGlow, this.locked ? 1 : 0, 0.12);

      this.blink -= dt;
      if (this.blink < -0.12) { this.nextBlink = 6 + Math.random() * 3; this.blink = this.nextBlink; }
      const blinking = this.blink > this.nextBlink - 0.12;

      if (this.fire) {
        this.fire.t += dt;
        if (this.fire.t >= this.fire.dur) {
          this.flash = 1;
          this.logHit(pHit > 0.5 ? pHit : 0.99);
          this.fire = null;
          setTimeout(() => (this.armed = true), 280);
        }
      }
      this.flash = Math.max(0, this.flash - dt * 9);

      this.updateReadouts(this.sol, this.locked ? 0.99 : pHit);
      this.draw(blinking);
    }

    draw(blinking) {
      const c = this.ctx, W = this.W, H = this.H;
      c.clearRect(0, 0, W, H);

      if (this._grad) { c.fillStyle = this._grad; c.fillRect(0, 0, W, H); }

      const hot = this.locked ? 1 : 0;

      if (this.sol && this.sol.valid && !this.fire) {
        const pts = this.sol.points;
        c.save();
        c.setLineDash([2, 6]);
        c.lineWidth = 1;
        c.strokeStyle = hot ? 'rgba(234,88,12,0.55)' : 'rgba(130,138,149,0.5)';
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
        c.stroke();
        c.setLineDash([]);
        let apex = pts[0];
        pts.forEach((p) => { if (p.y < apex.y) apex = p; });
        c.fillStyle = hot ? '#EA580C' : '#828A95';
        c.fillRect(apex.x - 2, apex.y - 2, 4, 4);
        c.restore();
        this.drawReticle(this.reticle.x, this.reticle.y, hot);
      } else if (this.sol && !this.sol.valid && !this.fire) {
        this.drawReticle(this.reticle.x, this.reticle.y, 0, true);
      }

      if (this.fire) this.drawFiringFox();
      else this.drawRestFox(blinking);

      if (this.flash > 0.01) {
        c.save();
        const r = this.reticle;
        c.globalAlpha = this.flash * 0.5;
        c.fillStyle = '#FFE3B3';
        c.beginPath(); c.arc(r.x, r.y, 8 + (1 - this.flash) * 40, 0, Math.PI * 2); c.fill();
        c.globalAlpha = this.flash;
        c.strokeStyle = '#FF8A2B'; c.lineWidth = 1.5;
        c.beginPath(); c.arc(r.x, r.y, 6 + (1 - this.flash) * 46, 0, Math.PI * 2); c.stroke();
        c.restore();
      }
    }

    drawReticle(x, y, hot, oor) {
      const c = this.ctx;
      const s = 9 + hot * 2;
      c.save();
      c.lineWidth = 1.2;
      c.strokeStyle = oor ? 'rgba(130,138,149,0.6)' : hot ? '#EA580C' : 'rgba(201,201,194,0.65)';
      const corner = (dx, dy) => {
        c.beginPath();
        c.moveTo(x + dx * s, y + dy * s - dy * 5);
        c.lineTo(x + dx * s, y + dy * s);
        c.lineTo(x + dx * s - dx * 5, y + dy * s);
        c.stroke();
      };
      corner(-1, -1); corner(1, -1); corner(-1, 1); corner(1, 1);
      c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2);
      c.fillStyle = oor ? '#828A95' : '#EA580C'; c.fill();
      if (hot) {
        c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, s + 4, 0, Math.PI * 2);
        c.strokeStyle = '#EA580C'; c.stroke();
      }
      c.restore();
    }

    glyphTransform(cx, cy, scale, rot) {
      const c = this.ctx;
      c.translate(cx, cy);
      if (rot) c.rotate(rot);
      c.scale(scale, scale);
      c.translate(-34, -38);
    }

    drawRestFox(blinking) {
      const c = this.ctx;
      const scale = 0.5;
      c.save();
      this.glyphTransform(this.O.x, this.O.y, scale, 0);
      c.lineWidth = (this.locked ? 2.2 : 1.6) / scale;
      c.strokeStyle = this.locked ? '#FF8A2B' : 'rgba(201,201,194,0.8)';
      c.lineJoin = 'miter';
      c.stroke(this.glyph);
      const dirx = clamp((this.reticle.x - this.O.x) / 300, -1, 1) * 2;
      const diry = clamp((this.reticle.y - this.O.y) / 300, -1, 1) * 2;
      const eh = blinking ? 0.4 : 2.2;
      const eg = this.eyeGlow;
      c.fillStyle = eg > 0.05 ? `rgba(234,88,12,${0.5 + eg * 0.5})` : 'rgba(201,201,194,0.85)';
      if (eg > 0.3) { c.shadowColor = '#EA580C'; c.shadowBlur = 8; }
      const ex = 34 + dirx / scale, ey = 20 + diry / scale;
      c.beginPath(); c.ellipse(ex - 9, ey, 1.6 / scale, eh / scale, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(ex + 9, ey, 1.6 / scale, eh / scale, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    drawFiringFox() {
      const c = this.ctx;
      const f = this.fire;
      const prog = clamp(f.t / f.dur, 0, 1);
      const eased = 1 - Math.pow(1 - prog, 3);
      const pts = f.points;
      const idx = clamp(Math.floor(eased * (pts.length - 1)), 0, pts.length - 1);
      const p = pts[idx];
      const pn = pts[Math.min(idx + 1, pts.length - 1)];
      const rot = Math.atan2(pn.y - p.y, pn.x - p.x) + Math.PI / 2;
      const heat = clamp(p.sp / (f.maxSpeed || 1), 0, 1);
      const col = heat > 0.85 ? '#FFE3B3' : heat > 0.6 ? '#FF8A2B' : '#EA580C';
      const scale = 0.42;
      c.save();
      c.globalAlpha = 0.3;
      pts.slice(0, idx).filter((_, i) => i % 4 === 0).forEach((tp) => {
        c.fillStyle = 'rgba(234,88,12,0.10)';
        c.fillRect(tp.x - 1, tp.y - 1, 2, 2);
      });
      c.globalAlpha = 1;
      this.glyphTransform(p.x, p.y, scale, rot);
      c.lineWidth = 2 / scale;
      c.strokeStyle = col;
      c.shadowColor = col; c.shadowBlur = heat * 14;
      c.lineJoin = 'miter';
      c.stroke(this.glyph);
      c.restore();
    }

    /* reduced-motion: one fully-solved poster frame */
    poster() {
      this.targetPt.x = this.O.x + this.W * 0.42;
      this.targetPt.y = this.O.y - this.H * 0.36;
      this.reticle.x = this.targetPt.x; this.reticle.y = this.targetPt.y;
      this.sol = this.solve(this.reticle);
      this.locked = true; this.eyeGlow = 1;
      this.updateReadouts(this.sol, 0.99);
      this.draw(false);
      if (this.sol.valid) {
        let apex = this.sol.points[0];
        this.sol.points.forEach((p) => { if (p.y < apex.y) apex = p; });
        const c = this.ctx; const scale = 0.42;
        c.save();
        this.glyphTransform(apex.x, apex.y, scale, 0.4);
        c.lineWidth = 2 / scale; c.strokeStyle = '#FF8A2B'; c.lineJoin = 'miter';
        c.stroke(this.glyph);
        c.restore();
      }
      if (!this._posterLogged) { this.logHit(0.99); this._posterLogged = true; }
    }
  }

  /* ----- 4. H1 cursor-proximity variable weight (gated on visibility) -- */
  function initSplitTitle() {
    const el = $('#hero-title');
    if (!el) return;
    const hero = $('#hero');
    const text = el.textContent.trim();
    el.textContent = '';
    const chars = [];
    const words = text.split(/\s+/);
    words.forEach((word, wi) => {
      const wspan = document.createElement('span');
      wspan.className = 'word';
      for (const ch of word) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch;
        wspan.appendChild(span);
        chars.push(span);
      }
      el.appendChild(wspan);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    if (REDUCED || !FINE) return;

    let centers = [];
    const measure = () => { centers = chars.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, el: s }; }); };
    const weights = chars.map(() => 800);

    // measure once fonts are ready (fallback so centers are never left empty)
    let measured = false;
    const measureOnce = () => { if (!measured) { measured = true; measure(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureOnce);
    setTimeout(measureOnce, 600);
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 160); });

    const tickWeights = () => {
      if (!centers.length) return;
      for (let i = 0; i < centers.length; i++) {
        const cc = centers[i];
        const d = Math.hypot(Pointer.x - cc.x, Pointer.y - cc.y);
        const target = d < 160 ? lerp(900, 500, clamp(d / 160, 0, 1)) : 500;
        if (Math.abs(weights[i] - target) < 0.5) continue; // settled, skip write
        weights[i] = lerp(weights[i], target, 0.18);
        cc.el.style.fontVariationSettings = `'wght' ${Math.round(weights[i])}`;
      }
    };
    // gate the per-frame work + will-change on hero visibility
    const tio = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { hero && hero.classList.add('is-aiming'); Engine.add(tickWeights); }
      else { hero && hero.classList.remove('is-aiming'); Engine.remove(tickWeights); }
    }, { threshold: 0 });
    tio.observe(el);
  }

  /* ----- 5. Reticle cursor + magnetic targets ------------------------- */
  function initReticle() {
    if (REDUCED || !FINE) return;
    const ret = $('#reticle');
    const coord = $('#reticle-coord');
    if (!ret) return;
    document.body.classList.add('reticle-on');
    let rx = Pointer.x, ry = Pointer.y;
    const targets = 'a, button, [data-magnetic], input, textarea, .law, .dossier__row';
    let overTarget = false;
    window.addEventListener('pointerover', (e) => {
      overTarget = !!(e.target.closest && e.target.closest(targets));
      ret.classList.toggle('is-target', overTarget);
    });
    window.addEventListener('pointermove', () => ret.classList.add('is-active'), { passive: true });
    Engine.add(() => {
      rx = lerp(rx, Pointer.x, overTarget ? 0.35 : 0.55);
      ry = lerp(ry, Pointer.y, overTarget ? 0.35 : 0.55);
      const off = ret.classList.contains('is-target') ? 22 : 17;
      ret.style.transform = `translate3d(${rx - off}px, ${ry - off}px, 0)${Pointer.down ? ' scale(0.82)' : ''}`;
      if (overTarget && coord) coord.textContent = `${Math.round(Pointer.x)},${Math.round(Pointer.y)}`;
    });

    // magnetic pull — cache rect on enter, invalidate on scroll/resize (no per-move layout read)
    $$('[data-magnetic]').forEach((btn) => {
      let cx = 0, cy = 0, measured = false;
      const measure = () => { const r = btn.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; measured = true; };
      btn.addEventListener('pointerenter', measure);
      addEventListener('scroll', () => { measured = false; }, { passive: true });
      addEventListener('resize', () => { measured = false; }, { passive: true });
      btn.addEventListener('pointermove', (e) => {
        if (!measured) measure();
        btn.style.transform = `translate(${(e.clientX - cx) * 0.18}px, ${(e.clientY - cy) * 0.28}px)`;
      });
      btn.addEventListener('pointerleave', () => (btn.style.transform = ''));
    });
  }

  /* ----- 6. Header scroll + HUD altitude ------------------------------ */
  function initScrollHUD() {
    const header = $('#header');
    const caret = $('#hud-caret');
    const altEl = $('#hud-altitude');
    const sectorEl = $('#hud-sector');
    const sections = $$('main > section, .footer');
    let offsets = [];
    const measure = () => { offsets = sections.map((s) => s.getBoundingClientRect().top + window.scrollY); };
    measure();
    setTimeout(measure, 400);
    let dirty = true;
    addEventListener('scroll', () => {
      dirty = true;
      // toggle header chrome directly (no rAF dependency, no forced layout)
      header && header.classList.toggle('is-scrolled', window.scrollY > 40);
    }, { passive: true });
    addEventListener('resize', () => { dirty = true; measure(); }, { passive: true });
    header && header.classList.toggle('is-scrolled', window.scrollY > 40);
    Engine.add(() => {
      if (!dirty) return; dirty = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const prog = clamp(y / (max || 1), 0, 1);
      if (caret) caret.style.top = (prog * 100) + '%';
      if (altEl) altEl.textContent = String(Math.round(prog * 999)).padStart(3, '0');
      if (sectorEl) {
        const probe = y + innerHeight * 0.45;
        let idx = 1;
        for (let i = 0; i < offsets.length; i++) { if (offsets[i] < probe) idx = i + 1; }
        sectorEl.textContent = String(idx).padStart(2, '0');
      }
    });
    if (REDUCED && caret) {
      const max = document.documentElement.scrollHeight - innerHeight;
      caret.style.top = clamp(window.scrollY / (max || 1), 0, 1) * 100 + '%';
    }
  }

  /* ----- 7. Reveals (IntersectionObserver) ---------------------------- */
  function initReveals() {
    if (REDUCED) {
      $$('[data-animate]').forEach((el) => el.classList.add('is-shown'));
      $$('.doctrine__line').forEach((el) => el.classList.add('is-shown'));
      $$('.law').forEach((el) => el.classList.add('is-shown', 'is-lit'));
      $('#system') && $('#system').classList.add('is-active');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-shown'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('[data-animate]').forEach((el) => io.observe(el));
    $$('.law').forEach((el) => io.observe(el));

    const dio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-shown'); dio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$('.doctrine__line').forEach((el) => dio.observe(el));

    const sys = $('#system');
    if (sys) {
      const sio = new IntersectionObserver(([en]) => sys.classList.toggle('is-active', en.isIntersecting), { threshold: 0.2 });
      sio.observe(sys);
    }
  }

  /* ----- 8. Leap-line spine (scroll-linked) --------------------------- */
  function initSpine() {
    const path = $('#spine-path');
    const laws = $$('.law');
    if (!path) return;
    const len = path.getTotalLength();
    path.style.setProperty('--spine-len', len);
    if (REDUCED) { path.style.strokeDashoffset = '0'; laws.forEach((l) => l.classList.add('is-lit')); return; }
    let dirty = true;
    addEventListener('scroll', () => (dirty = true), { passive: true });
    const wrap = $('.laws');
    Engine.add(() => {
      if (!dirty || !wrap) return; dirty = false;
      const r = wrap.getBoundingClientRect();
      const total = r.height + innerHeight * 0.5;
      const seen = clamp((innerHeight * 0.85 - r.top) / total, 0, 1);
      path.style.strokeDashoffset = String(len * (1 - seen));
      laws.forEach((l, i) => l.classList.toggle('is-lit', seen > (i + 0.4) / (laws.length + 0.5)));
    });
  }

  /* ----- 9. Law mini-gauges (shared scheduler, paused offscreen) ------ */
  function initGauges() {
    $$('.law').forEach((law) => {
      const cv = law.querySelector('.law__gauge');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = 120 * dpr; cv.height = 44 * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const kind = law.dataset.gauge;
      let intensity = 0.4, t = 0;
      law.addEventListener('pointerenter', () => (intensity = 1));
      law.addEventListener('pointerleave', () => (intensity = 0.4));
      const draw = (dt) => {
        t += dt;
        ctx.clearRect(0, 0, 120, 44);
        ctx.strokeStyle = law.classList.contains('is-lit') ? `rgba(234,88,12,${0.4 + intensity * 0.6})` : `rgba(130,138,149,${0.45 + intensity * 0.4})`;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.lineWidth = 1;
        if (kind === 'arc') {
          ctx.beginPath();
          for (let x = 4; x <= 116; x += 2) {
            const px = (x - 4) / 112;
            const y = 40 - Math.sin(px * Math.PI) * (30 * (0.5 + intensity * 0.5));
            x === 4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
          const mp = (Math.sin(t * 1.5) * 0.5 + 0.5);
          const mx = 4 + mp * 112, my = 40 - Math.sin(mp * Math.PI) * (30 * (0.5 + intensity * 0.5));
          ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        } else if (kind === 'radar') {
          ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(60, 22, 16, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
          const a = t * 2;
          ctx.beginPath(); ctx.moveTo(60, 22); ctx.lineTo(60 + Math.cos(a) * 16, 22 + Math.sin(a) * 16); ctx.stroke();
          const bx = 60 + Math.cos(a * 0.6) * 11, by = 22 + Math.sin(a * 0.6) * 11;
          ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
        } else if (kind === 'bloat') {
          // "stripped of waste": a clean lean fill + a diminishing waste block (no debug text)
          ctx.globalAlpha = 0.35; ctx.strokeRect(4, 16, 112, 12); ctx.globalAlpha = 1;
          const lean = 4 + (Math.sin(t * 1.2) * 0.5 + 0.5) * intensity * 70;
          ctx.fillRect(5, 17, lean, 10);
          ctx.globalAlpha = 0.25;
          const waste = (Math.cos(t) * 0.5 + 0.5) * intensity * 18;
          ctx.fillRect(116 - waste, 17, waste, 10);
          ctx.globalAlpha = 1;
        } else if (kind === 'wave') {
          ctx.beginPath();
          for (let x = 4; x <= 116; x += 2) {
            const y = 22 + Math.sin((x / 10) + t * 4) * (12 * (0.4 + intensity * 0.6)) * Math.sin(x / 40);
            x === 4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      };
      if (REDUCED) { draw(0); return; } // static frame for reduced-motion
      const io = new IntersectionObserver(([en]) => {
        if (en.isIntersecting) Engine.add(draw); else Engine.remove(draw);
      }, { threshold: 0.05 });
      io.observe(cv);
    });
  }

  /* ----- 10. Counters / odometer -------------------------------------- */
  function initCounters() {
    const els = $$('[data-count]');
    const run = (el) => {
      const to = parseFloat(el.dataset.count);
      if (REDUCED) { el.textContent = to; return; }
      const dur = 900, start = performance.now();
      const step = (now) => {
        const p = clamp((now - start) / dur, 0, 1);
        el.textContent = Math.round(lerp(0, to, 1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    els.forEach((el) => io.observe(el));
  }

  /* ----- 11. Uptime clock (off the rAF loop) -------------------------- */
  function initClock() {
    const el = $('#uptime'); if (!el) return;
    const start = performance.now();
    const fmt = (ms) => {
      const t = ms / 1000;
      const h = String(Math.floor(t / 3600)).padStart(2, '0');
      const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
      const s = String(Math.floor(t % 60)).padStart(2, '0');
      const cs = String(Math.floor(ms % 1000)).padStart(3, '0');
      return `${h}:${m}:${s}.${cs}`;
    };
    if (REDUCED) { el.textContent = '00:00:00.000'; return; }
    setInterval(() => { el.textContent = fmt(performance.now() - start); }, 50);
  }

  /* ----- 12. Live Operation telemetry --------------------------------- */
  function initOperation() {
    const START = new Date('2026-06-01T00:00:00');
    const END = new Date('2026-08-31T23:59:59');
    const now = new Date();
    const total = END - START;
    const elapsed = clamp(now - START, 0, total);
    const pct = Math.round((elapsed / total) * 100);
    const tminus = Math.max(0, Math.ceil((END - now) / 86400000));
    const progEl = $('#op-progress'), tEl = $('#op-tminus'), fill = $('#op-fill');
    if (progEl) progEl.textContent = pct + '%';
    if (tEl) tEl.textContent = tminus + ' DAYS';
    if (fill) {
      if (REDUCED) fill.style.width = pct + '%';
      else {
        const io = new IntersectionObserver(([en]) => {
          if (en.isIntersecting) { fill.style.width = pct + '%'; io.disconnect(); }
        }, { threshold: 0.4 });
        io.observe(fill);
      }
    }
  }

  /* ----- 13. Footer readout typeline ---------------------------------- */
  function initTypeline() {
    const el = $('#footer-readout'); if (!el) return;
    if (REDUCED) return;
    const full = el.innerHTML;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      const text = el.textContent;
      el.textContent = '';
      let i = 0;
      const tick = () => {
        el.textContent = text.slice(0, i);
        if (i++ <= text.length) setTimeout(tick, 16);
        else el.innerHTML = full;
      };
      tick();
    }, { threshold: 0.6 });
    io.observe(el);
  }

  /* ----- 14. Mobile nav ----------------------------------------------- */
  function initNav() {
    const toggle = $('#nav-toggle'), nav = $('#nav');
    if (!toggle || !nav) return;
    const close = () => {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    // if the viewport grows past the mobile breakpoint, clear any stale lock/state
    const mq = window.matchMedia('(min-width: 769px)');
    const onChange = (e) => { if (e.matches) close(); };
    mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
  }

  /* ----- 15. Smooth anchor scroll ------------------------------------- */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#' || href.length < 2) return;
        const target = $(href);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - ($('#header')?.offsetHeight || 0);
        window.scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' });
      });
    });
  }

  /* ----- 16. Channel form (with status live region) ------------------- */
  function initForm() {
    const form = $('#contact-form'); if (!form) return;
    const btn = $('#submit-btn');
    const label = btn ? btn.querySelector('.btn__label') : null;
    const status = $('#form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (btn && btn.dataset.busy) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const orig = label ? label.textContent : '';
      if (btn) { btn.dataset.busy = '1'; btn.setAttribute('aria-disabled', 'true'); }
      if (label) label.textContent = 'Establishing Link…';
      if (status) status.textContent = 'Establishing link…';
      setTimeout(() => {
        if (label) label.textContent = 'Signal Acquired';
        if (status) status.textContent = 'Signal acquired — transmission received.';
      }, 1100);
      setTimeout(() => {
        if (label) label.textContent = orig;
        if (btn) { delete btn.dataset.busy; btn.removeAttribute('aria-disabled'); }
        form.reset();
      }, 2600);
    });
  }

  /* ----- 17. Boot sequence -------------------------------------------- */
  function initBoot() {
    const boot = $('#boot'); if (!boot) return;
    if (REDUCED || sessionStorage.getItem('vulpes-booted')) { boot.remove(); return; }
    sessionStorage.setItem('vulpes-booted', '1');
    const lines = $$('[data-boot-line]', boot);
    lines.forEach((ln, i) => setTimeout(() => ln.classList.add('is-shown'), 120 + i * 150));
    setTimeout(() => boot.classList.add('is-done'), 120 + lines.length * 150 + 420);
    setTimeout(() => boot.remove(), 120 + lines.length * 150 + 1000);
  }

  /* ----- init --------------------------------------------------------- */
  function init() {
    initBoot();
    const solverCv = $('#solver');
    if (solverCv) new PounceSolver(solverCv);
    initSplitTitle();
    initReticle();
    initScrollHUD();
    initReveals();
    initSpine();
    initGauges();
    initCounters();
    initClock();
    initOperation();
    initTypeline();
    initNav();
    initSmoothScroll();
    initForm();
    const hint = $('#hero-hint');
    if (hint) {
      if (COARSE) hint.innerHTML = '<span class="hero__hint-pulse"></span> TAP TO FIRE';
      const hide = () => hint.classList.add('is-hidden');
      window.addEventListener('pointerdown', hide, { once: true });
      setTimeout(hide, 6000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
