const EASE = 'cubic-bezier(.2,.8,.2,1)';
const DPR_CAP = 1.5;

interface Streak {
  x: number; // 0..1 normalized
  len: number;
  w: number;
  v: number;
  phase: number;
  alpha: number;
  sprite: 0 | 1;
}

interface FallState {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  kind: 'ghost' | 'lava';
  speed: number;
  hasBody: boolean;
  w: number;
  h: number;
  dpr: number;
  streaks: Streak[];
  sprites: [HTMLCanvasElement, HTMLCanvasElement];
}

interface Particle {
  u: number;
  v: number;
  r: number;
  phase: number;
  speed: number;
}

interface DustState {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  kind: 'wisp' | 'mote' | 'spray' | 'bubble' | 'shimmer';
  bx: number;
  by: number;
  bw: number;
  bh: number;
  w: number;
  h: number;
  dpr: number;
  particles: Particle[];
}

interface GhostState {
  el: HTMLElement;
  art: HTMLElement;
  anchorX: number; // %
  anchorY: number; // %
  phase: number;
  ox: number;
  oy: number;
}

interface BatState {
  el: HTMLElement;
  art: HTMLElement;
  y0: number; // %
  amp: number; // %
  dur: number; // s
  offset: number;
  flapHz: number;
  down: boolean;
}

function makeStreakSprite(stops: Array<[number, string]>): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 160);
    for (const [offset, color] of stops) {
      g.addColorStop(offset, color);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 160);
  }
  return c;
}

// Seeded-ish pseudo-random helper for deterministic still frames under reduced motion
function rand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createStreaks(kind: 'ghost' | 'lava', width: number, height: number, rng: () => number): Streak[] {
  const count =
    kind === 'ghost'
      ? Math.max(8, Math.round(width / 2.2) * 2)
      : Math.max(6, Math.round(width / 3) * 3);
  const streaks: Streak[] = [];
  for (let i = 0; i < count; i++) {
    const len = kind === 'ghost' ? 60 + rng() * 220 : 30 + rng() * 70;
    const w = kind === 'ghost' ? 0.8 + rng() * 3.2 : 1 + rng() * 2.2;
    const v = kind === 'ghost' ? 420 + rng() * 340 : 195 + rng() * 155;
    const x = kind === 'ghost' ? rng() : 0.25 + rng() * 0.5;
    const alpha = 0.18 + rng() * 0.55;
    const phase = rng() * (height + len);
    const sprite: 0 | 1 = rng() < 0.45 ? 0 : 1;
    streaks.push({ x, len, w, v, phase, alpha, sprite });
  }
  return streaks;
}

function createParticles(
  kind: DustState['kind'],
  count: number,
  rng: () => number
): Particle[] {
  const arr: Particle[] = [];
  for (let i = 0; i < count; i++) {
    if (kind === 'wisp') {
      arr.push({
        u: 0.2 + rng() * 0.6,
        v: 0.35 + rng() * 0.63,
        r: rng(),
        phase: rng() * Math.PI * 2,
        speed: 0.4 + rng() * 0.8,
      });
    } else if (kind === 'spray') {
      arr.push({
        u: 0.25 + rng() * 0.5,
        v: rng(),
        r: rng(),
        phase: rng(),
        speed: 0.4 + rng() * 0.8,
      });
    } else if (kind === 'bubble') {
      arr.push({
        u: 0.08 + rng() * 0.84,
        v: rng(),
        r: rng(),
        phase: rng(),
        speed: 0.4 + rng() * 0.8,
      });
    } else {
      arr.push({
        u: rng(),
        v: rng(),
        r: rng(),
        phase: rng() * Math.PI * 2,
        speed: 0.4 + rng() * 0.8,
      });
    }
  }
  return arr;
}

export function initHollowmere(): () => void {
  const scroller = document.getElementById('scroller');
  const nav = document.querySelector<HTMLElement>('.nav');
  const lamp = document.querySelector<HTMLElement>('.lamp');
  const heroScene = document.querySelector<HTMLElement>('.scene.hero');
  const heroArt = heroScene?.querySelector<HTMLElement>('.art') ?? null;
  const heroCopy = heroScene?.querySelector<HTMLElement>('.hero-copy') ?? null;
  const heroTitle = heroCopy?.querySelector<HTMLElement>('h1') ?? null;
  const heroLetters = heroTitle ? Array.from(heroTitle.querySelectorAll<HTMLElement>('span')) : [];
  const heroSub = heroCopy?.querySelector<HTMLElement>('.sub') ?? null;

  if (!scroller) return () => {};

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');
  let reduced = reducedQuery.matches;

  // Pre-render streak sprites (8 x 160 offscreen canvases)
  const ghostSprites: [HTMLCanvasElement, HTMLCanvasElement] = [
    makeStreakSprite([
      [0, 'rgba(190,240,255,0)'],
      [0.35, 'rgba(210,248,255,.95)'],
      [1, 'rgba(120,200,255,0)'],
    ]),
    makeStreakSprite([
      [0, 'rgba(120,190,255,0)'],
      [0.5, 'rgba(140,215,255,.8)'],
      [1, 'rgba(90,150,255,0)'],
    ]),
  ];

  const lavaSprites: [HTMLCanvasElement, HTMLCanvasElement] = [
    makeStreakSprite([
      [0, 'rgba(255,190,80,0)'],
      [0.4, 'rgba(255,236,150,1)'],
      [1, 'rgba(255,120,30,0)'],
    ]),
    makeStreakSprite([
      [0, 'rgba(255,120,30,0)'],
      [0.5, 'rgba(255,150,50,.9)'],
      [1, 'rgba(255,80,20,0)'],
    ]),
  ];

  const rng = rand(20261031);

  // Gather fall canvases
  const fallStates: FallState[] = [];
  document.querySelectorAll<HTMLCanvasElement>('canvas.fall').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const kind = canvas.dataset.kind === 'lava' ? 'lava' : 'ghost';
    const speed = parseFloat(canvas.dataset.speed || '1');
    const hasBody = canvas.dataset.body === '1';
    fallStates.push({
      canvas,
      ctx,
      kind,
      speed,
      hasBody,
      w: 0,
      h: 0,
      dpr: 1,
      streaks: [],
      sprites: kind === 'lava' ? lavaSprites : ghostSprites,
    });
  });

  // Gather dust canvases
  const dustStates: DustState[] = [];
  document.querySelectorAll<HTMLCanvasElement>('canvas.dust').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const kind = (canvas.dataset.kind || 'mote') as DustState['kind'];
    const count = parseInt(canvas.dataset.count || '40', 10);
    const bx = parseFloat(canvas.dataset.x || '0') / 100;
    const by = parseFloat(canvas.dataset.y || '0') / 100;
    const bw = parseFloat(canvas.dataset.w || '100') / 100;
    const bh = parseFloat(canvas.dataset.h || '100') / 100;
    dustStates.push({
      canvas,
      ctx,
      kind,
      bx,
      by,
      bw,
      bh,
      w: 0,
      h: 0,
      dpr: 1,
      particles: createParticles(kind, count, rng),
    });
  });

  // Gather ghost sprites
  const ghosts: GhostState[] = [];
  document.querySelectorAll<HTMLElement>('.sprite.ghost').forEach((el) => {
    const art = el.closest<HTMLElement>('.art');
    if (!art) return;
    ghosts.push({
      el,
      art,
      anchorX: parseFloat(el.dataset.x || '50'),
      anchorY: parseFloat(el.dataset.y || '50'),
      phase: parseFloat(el.dataset.phase || '0'),
      ox: 0,
      oy: 0,
    });
  });

  // Gather bat sprites
  const bats: BatState[] = [];
  document.querySelectorAll<HTMLElement>('.sprite.bat').forEach((el) => {
    const art = el.closest<HTMLElement>('.art');
    if (!art) return;
    const minY = parseFloat(el.dataset.minY || '10');
    const maxY = parseFloat(el.dataset.maxY || '35');
    const size = 1.6 + rng() * 1.6;
    el.style.width = `${size.toFixed(3)}%`;
    bats.push({
      el,
      art,
      y0: minY + rng() * (maxY - minY),
      amp: 1 + rng() * 3,
      dur: 9 + rng() * 7,
      offset: rng(),
      flapHz: 8 + rng() * 4,
      down: false,
    });
  });

  // Gather reveal blocks
  interface RevealBlock {
    el: HTMLElement;
    lines: HTMLElement[];
    rule: HTMLElement | null;
    revealed: boolean;
  }

  const revealBlocks: RevealBlock[] = [];
  document.querySelectorAll<HTMLElement>('.copy').forEach((el) => {
    const lines = Array.from(el.querySelectorAll<HTMLElement>('.ln > span'));
    const rule = el.querySelector<HTMLElement>('.rule');
    revealBlocks.push({ el, lines, rule, revealed: false });
  });

  // Measure and resize canvases & body height
  function sizeAll() {
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);

    // Body height mirrors scroller height for native scrollbar
    const scrollerHeight = scroller!.offsetHeight;
    document.body.style.height = `${scrollerHeight}px`;

    for (const f of fallStates) {
      const w = f.canvas.offsetWidth;
      const h = f.canvas.offsetHeight;
      if (w < 1 || h < 1) continue;
      if (f.w !== w || f.h !== h || f.dpr !== dpr) {
        f.w = w;
        f.h = h;
        f.dpr = dpr;
        f.canvas.width = Math.round(w * dpr);
        f.canvas.height = Math.round(h * dpr);
        f.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        f.streaks = createStreaks(f.kind, w, h, rand(Math.round(w * 31 + h * 17)));
      }
    }

    for (const d of dustStates) {
      const w = d.canvas.offsetWidth;
      const h = d.canvas.offsetHeight;
      if (w < 1 || h < 1) continue;
      if (d.w !== w || d.h !== h || d.dpr !== dpr) {
        d.w = w;
        d.h = h;
        d.dpr = dpr;
        d.canvas.width = Math.round(w * dpr);
        d.canvas.height = Math.round(h * dpr);
        d.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
  }

  // Smooth scroll & cursor state
  let cur = window.scrollY;
  let targetY = window.scrollY;
  let mouseX = -9999;
  let mouseY = -9999;
  let lampX = -9999;
  let lampY = -9999;
  let hasMovedPointer = false;

  const activeAnimations: Animation[] = [];

  function drawFall(f: FallState, t: number, force = false) {
    if (f.w < 1 || f.h < 1) return;
    if (!force) {
      const rect = f.canvas.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;
    }

    const { ctx, w, h, kind, speed, hasBody, streaks, sprites } = f;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    if (hasBody) {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(80,150,255,0)');
      g.addColorStop(0.18, 'rgba(90,175,255,.7)');
      g.addColorStop(0.5, 'rgba(175,238,255,.96)');
      g.addColorStop(0.82, 'rgba(90,175,255,.7)');
      g.addColorStop(1, 'rgba(80,150,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      const span = h + s.len;
      const y = ((t * s.v * speed + s.phase) % span) - s.len;
      const x = s.x * w - s.w * 0.5;
      let a = s.alpha;
      if (kind === 'ghost') {
        const norm = Math.abs(s.x - 0.5) * 2;
        a *= Math.max(0, 1 - norm * norm * 0.6);
      }
      ctx.globalAlpha = a;
      const img = sprites[s.sprite];
      ctx.drawImage(img, x, y, s.w, s.len);
      ctx.drawImage(img, x, y - span, s.w, s.len);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawDust(d: DustState, t: number, dt: number, force = false) {
    if (d.w < 1 || d.h < 1) return;
    if (!force) {
      const rect = d.canvas.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;
    }

    const { ctx, w, h, kind, particles } = d;
    const bx = d.bx * w;
    const by = d.by * h;
    const bw = d.bw * w;
    const bh = d.bh * h;
    const scale = w / 1440;

    ctx.clearRect(0, 0, w, h);

    if (kind === 'wisp') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduced) {
          p.v -= 0.02 * p.speed * dt;
          if (p.v < 0.35) {
            p.v = 0.98;
            p.u = 0.2 + ((p.r * 7.3 + t * 0.37) % 1) * 0.6;
          }
        }
        const progress = Math.max(0, Math.min(1, (0.98 - p.v) / (0.98 - 0.35)));
        const fadeIn = Math.min(1, progress / 0.25);
        const pulse = Math.abs(Math.sin(2 * t + p.phase));
        const alpha = fadeIn * pulse * 0.85;
        if (alpha <= 0.01) continue;

        const sway = Math.sin(t * 1.1 + p.phase) * 0.012 * w;
        const x = p.u * w + sway;
        const y = p.v * h;
        const radius = (0.8 + p.r * 1.8) * Math.max(0.75, scale);

        ctx.fillStyle = `rgba(190,240,255,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (kind === 'mote') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const v = (((p.v - t * 0.008 * p.speed) % 1) + 1) % 1;
        const sway = Math.sin(t * 0.7 + p.phase) * 0.02 * w;
        const x = p.u * w + sway;
        const y = v * h;
        const radius = (0.6 + p.r * 1.4) * Math.max(0.75, scale);
        const alpha = 0.25 + p.r * 0.5;

        ctx.fillStyle = `rgba(170,225,255,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (kind === 'spray') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const life = (t * p.speed * 0.8 + p.phase) % 1;
        const x = bx + bw * (p.u + (p.r - 0.5) * 0.6 * life);
        const y = by + bh * (life * life * 0.9);
        const radius = (0.7 + p.r * 1.6) * Math.max(0.75, scale);
        const alpha = 1 - life;

        ctx.fillStyle = `rgba(200,245,255,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (kind === 'bubble') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const life = (t * p.speed * 0.16 + p.phase) % 1;
        const a = Math.sin(life * Math.PI) * 0.9;
        if (a <= 0.01) continue;

        const wobble = Math.sin(1.4 * t + p.phase) * 0.03 * bw;
        const x = bx + bw * p.u + wobble;
        const y = by + bh * (1 - life);
        const rad = (2 + p.r * 7) * Math.max(0.6, scale);

        const g = ctx.createRadialGradient(
          x - rad * 0.3,
          y - rad * 0.3,
          rad * 0.08,
          x,
          y,
          rad
        );
        g.addColorStop(0, `rgba(255,240,180,${a.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(255,170,70,${(a * 0.55).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,140,40,0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (kind === 'shimmer') {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = Math.max(0, Math.sin(t * (1.2 + 2 * p.r) + p.phase)) * 0.8;
        if (a <= 0.01) continue;

        const spread = 0.3 + p.v * 0.7;
        const x = bx + bw * (0.5 + (p.u - 0.5) * spread);
        const y = by + bh * p.v;
        const len = (12 + p.r * 20) * Math.max(0.65, scale);
        const heightPx = 1.2 * Math.max(0.85, scale);

        ctx.fillStyle = `rgba(255,240,205,${a.toFixed(3)})`;
        ctx.fillRect(x - len * 0.5, y - heightPx * 0.5, len, heightPx);
      }
    }
  }

  function updateSprites(t: number, dt: number, still: boolean) {
    const pushEase = still ? 1 : 1 - Math.exp(-3 * dt);

    for (const g of ghosts) {
      const aw = g.art.offsetWidth;
      const ah = g.art.offsetHeight;
      if (aw < 1 || ah < 1) continue;

      const ax = (g.anchorX / 100) * aw;
      const ay = (g.anchorY / 100) * ah;
      const wx = still ? 0 : Math.sin(0.35 * t + g.phase) * 0.012 * aw;
      const wy = still ? 0 : Math.sin(0.9 * t + g.phase) * 0.014 * ah;

      let tx = 0;
      let ty = 0;
      if (!still && hasMovedPointer && finePointerQuery.matches) {
        const rect = g.art.getBoundingClientRect();
        const gx = rect.left + ax + wx;
        const gy = rect.top + ay + wy;
        const dx = gx - mouseX;
        const dy = gy - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 0.01) {
          const mag = Math.pow(1 - dist / 260, 1.5) * 90;
          tx = (dx / dist) * mag;
          ty = (dy / dist) * mag;
        }
      }

      g.ox += (tx - g.ox) * pushEase;
      g.oy += (ty - g.oy) * pushEase;
      if (Math.abs(g.ox) < 0.02 && tx === 0) g.ox = 0;
      if (Math.abs(g.oy) < 0.02 && ty === 0) g.oy = 0;

      const rot = (still ? 0 : Math.sin(0.7 * t + g.phase) * 6) + g.ox * 0.05;
      g.el.style.transform = `translate3d(${(ax + wx + g.ox).toFixed(2)}px, ${(ay + wy + g.oy).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`;
    }

    for (const b of bats) {
      const aw = b.art.offsetWidth;
      const ah = b.art.offsetHeight;
      if (aw < 1 || ah < 1) continue;

      const p = ((t / b.dur + b.offset) % 1 + 1) % 1;
      const xPct = -8 + p * 116;
      const yPct = b.y0 + Math.sin(p * 9 + b.offset * 6) * b.amp;
      const x = (xPct / 100) * aw;
      const y = (yPct / 100) * ah;

      const shouldDown = Math.floor(t * b.flapHz) % 2 === 1;
      if (shouldDown !== b.down) {
        b.down = shouldDown;
        b.el.classList.toggle('down', shouldDown);
      }

      b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  function applyScrollTransforms() {
    scroller!.style.transform = `translate3d(0, ${(-cur).toFixed(2)}px, 0)`;

    if (heroScene && heroArt && heroCopy && heroTitle) {
      const heroH = heroScene.offsetHeight || 1;
      const hp = Math.max(0, Math.min(1, cur / heroH));
      heroArt.style.transform = `translate3d(0, ${(cur * 0.32).toFixed(2)}px, 0)`;
      heroCopy.style.transform = `translate3d(0, ${(cur * 0.55).toFixed(2)}px, 0)`;
      heroTitle.style.setProperty('--lsx', `${(hp * 0.18).toFixed(4)}em`);
    }
  }

  function checkReveals() {
    const threshold = window.innerHeight * 0.8;
    for (const block of revealBlocks) {
      if (block.revealed) continue;
      if (reduced) {
        block.revealed = true;
        for (const ln of block.lines) {
          ln.style.transform = 'none';
        }
        if (block.rule) {
          block.rule.style.transform = 'scaleX(1)';
        }
        continue;
      }

      const rect = block.el.getBoundingClientRect();
      if (rect.top <= threshold) {
        block.revealed = true;
        block.lines.forEach((ln, idx) => {
          const anim = ln.animate(
            [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
            {
              duration: 1000,
              delay: idx * 80,
              easing: EASE,
              fill: 'forwards',
            }
          );
          activeAnimations.push(anim);
        });
        if (block.rule) {
          const anim = block.rule.animate(
            [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            {
              duration: 1100,
              delay: 160,
              easing: EASE,
              fill: 'forwards',
            }
          );
          activeAnimations.push(anim);
        }
      }
    }
  }

  function runIntro() {
    if (reduced) {
      for (const letter of heroLetters) letter.style.transform = 'none';
      if (heroSub) {
        heroSub.style.clipPath = 'inset(0)';
        heroSub.style.transform = 'none';
      }
      if (nav) nav.style.transform = 'none';
      checkReveals();
      return;
    }

    // Letters: rise translateY(110%) -> 0 over 1200ms, starting at 250ms, 70ms apart
    heroLetters.forEach((letter, i) => {
      const anim = letter.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
        {
          duration: 1200,
          delay: 250 + i * 70,
          easing: EASE,
          fill: 'both',
        }
      );
      activeAnimations.push(anim);
    });

    // Subtitle: 1600ms from 900ms, opens from center outwards
    if (heroSub) {
      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      const endTracking = isMobile ? '0.42em' : '0.62em';
      const anim = heroSub.animate(
        [
          {
            letterSpacing: '1.4em',
            paddingLeft: '1.4em',
            transform: 'translateY(14px)',
            clipPath: 'inset(0 50% 0 50%)',
          },
          {
            letterSpacing: endTracking,
            paddingLeft: endTracking,
            transform: 'translateY(0)',
            clipPath: 'inset(0 0% 0 0%)',
          },
        ],
        {
          duration: 1600,
          delay: 900,
          easing: EASE,
          fill: 'both',
        }
      );
      activeAnimations.push(anim);
    }

    // Hero art: scale(1.09) -> 1 over 2600ms, composited with 'add' so it stacks on parallax
    if (heroArt) {
      const anim = heroArt.animate(
        [{ transform: 'scale(1.09)' }, { transform: 'scale(1)' }],
        {
          duration: 2600,
          easing: EASE,
          composite: 'add',
          fill: 'both',
        }
      );
      activeAnimations.push(anim);
    }

    // Nav: slides down from translateY(-100%) over 900ms with 500ms delay
    if (nav) {
      const anim = nav.animate(
        [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }],
        {
          duration: 900,
          delay: 500,
          easing: EASE,
          fill: 'both',
        }
      );
      activeAnimations.push(anim);
    }
  }

  // Event handlers
  const onScroll = () => {
    targetY = window.scrollY;
    if (reduced) {
      cur = targetY;
      applyScrollTransforms();
      checkReveals();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && !finePointerQuery.matches) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!hasMovedPointer) {
      lampX = mouseX;
      lampY = mouseY;
      hasMovedPointer = true;
    }
  };

  const onAnchorClick = (e: Event) => {
    const anchor = (e.currentTarget as HTMLAnchorElement);
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    const id = href.slice(1);
    const targetEl = id === 'top' ? scroller : document.getElementById(id);
    if (!targetEl) return;
    e.preventDefault();
    const destY = id === 'top' ? 0 : targetEl.offsetTop;
    window.scrollTo({ top: destY, behavior: 'auto' });
    targetY = destY;
    if (reduced) {
      cur = targetY;
      applyScrollTransforms();
      checkReveals();
    }
  };

  const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  anchors.forEach((a) => a.addEventListener('click', onAnchorClick));

  const onResize = () => {
    sizeAll();
    if (reduced) {
      for (const f of fallStates) drawFall(f, 0, true);
      for (const d of dustStates) drawDust(d, 0, 0, true);
      updateSprites(0, 0, true);
    }
  };

  const onReducedChange = () => {
    reduced = reducedQuery.matches;
    if (reduced) {
      cancelAnimationFrame(rafId);
      cur = window.scrollY;
      applyScrollTransforms();
      for (const f of fallStates) drawFall(f, 0, true);
      for (const d of dustStates) drawDust(d, 0, 0, true);
      updateSprites(0, 0, true);
      checkReveals();
    } else {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  reducedQuery.addEventListener('change', onReducedChange);

  // Observe scroller height changes (e.g., fonts or images settling)
  const resizeObserver = new ResizeObserver(() => {
    sizeAll();
    if (reduced) {
      for (const f of fallStates) drawFall(f, 0, true);
      for (const d of dustStates) drawDust(d, 0, 0, true);
      updateSprites(0, 0, true);
    }
  });
  resizeObserver.observe(scroller);

  // Initial layout & first frame
  sizeAll();
  applyScrollTransforms();
  for (const f of fallStates) drawFall(f, 0, true);
  for (const d of dustStates) drawDust(d, 0, 0, true);
  updateSprites(0, 0, true);
  runIntro();

  let rafId = 0;
  let lastNow = performance.now();
  const startNow = lastNow;

  function tick(now: number) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const t = (now - startNow) / 1000;

    // Smooth scroll
    const diff = targetY - cur;
    if (Math.abs(diff) < 0.05) {
      cur = targetY;
    } else {
      cur += diff * (1 - Math.exp(-7.5 * dt));
    }

    applyScrollTransforms();
    checkReveals();

    // Cursor lantern glow
    if (lamp && hasMovedPointer && finePointerQuery.matches) {
      const k = 1 - Math.exp(-10 * dt);
      lampX += (mouseX - lampX) * k;
      lampY += (mouseY - lampY) * k;
      lamp.style.transform = `translate3d(${lampX.toFixed(1)}px, ${lampY.toFixed(1)}px, 0)`;
    }

    // Falls & particles (culled outside viewport + 50px)
    for (const f of fallStates) drawFall(f, t);
    for (const d of dustStates) drawDust(d, t, dt);

    // Sprites
    updateSprites(t, dt, false);

    rafId = requestAnimationFrame(tick);
  }

  if (!reduced) {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    reducedQuery.removeEventListener('change', onReducedChange);
    anchors.forEach((a) => a.removeEventListener('click', onAnchorClick));
    resizeObserver.disconnect();
    for (const anim of activeAnimations) {
      try {
        anim.cancel();
      } catch {
        // ignore
      }
    }
    document.body.style.height = '';
  };
}
