// The Xian mark assembled from blocks. Blocks fly in and settle into the
// monogram, a commit wave periodically sweeps through them in seal red, and
// blocks near the pointer step aside and spring back.

export const COLUMNS = 46;  // grid resolution across the canvas
const INSET = 0.13;         // matches .hero-mark in CSS
const SETTLE = 1000;        // ms each block takes to fly home
const WAVE_EVERY = 4200;    // ms between commit waves

// One block for every grid cell whose centre lies inside the mark.
export function placeBlocks(size, inside, random = Math.random) {
  const cell = size / COLUMNS;
  const blocks = [];
  for (let row = 0; row < COLUMNS; row++) {
    for (let col = 0; col < COLUMNS; col++) {
      const tx = (col + 0.5) * cell;
      const ty = (row + 0.5) * cell;
      if (inside(tx, ty)) blocks.push(block(tx, ty, size, (col + COLUMNS - row) / (2 * COLUMNS), random));
    }
  }
  return blocks;
}

// A block starts somewhere around the mark; `order` runs 0..1 from the bottom left.
function block(tx, ty, size, order, random) {
  const angle = random() * Math.PI * 2;
  const reach = size * (0.45 + random() * 0.5);
  return {
    tx, ty,
    sx: size / 2 + Math.cos(angle) * reach,
    sy: size / 2 + Math.sin(angle) * reach,
    dx: 0, dy: 0, vx: 0, vy: 0,
    delay: order * 700 + random() * 260,
    phase: random() * Math.PI * 2,
    lit: 0,
  };
}

// How far a block has flown home, 0..1, eased.
export function progress(b, t, still) {
  if (still) return 1;
  const linear = Math.min(1, Math.max(0, (t - b.delay) / SETTLE));
  return 1 - Math.pow(1 - linear, 4);
}

// The pointer pushes blocks within `radius` away; a damped spring brings them home.
export function push(b, pointer, radius) {
  const px = b.tx + b.dx - pointer.x;
  const py = b.ty + b.dy - pointer.y;
  const distance = Math.hypot(px, py);
  if (distance < radius) {
    const force = (1 - distance / radius) * 2.2;
    b.vx += (px / (distance || 1)) * force;
    b.vy += (py / (distance || 1)) * force;
  }
  b.vx = (b.vx - b.dx * 0.08) * 0.82;
  b.vy = (b.vy - b.dy * 0.08) * 0.82;
  b.dx += b.vx;
  b.dy += b.vy;
}

// Where a block is drawn at time t. The commit wave travels diagonally from
// the bottom left and leaves a glow on the block that fades frame by frame.
export function pose(b, t, { size, cell, still }) {
  const p = progress(b, t, still);
  const front = ((t % WAVE_EVERY) / WAVE_EVERY) * 2.6 - 0.4;
  const along = (b.tx + (size - b.ty)) / (2 * size);
  const hit = still ? 0 : Math.max(0, 1 - Math.abs(along - front) * 9);
  b.lit = Math.max(hit, b.lit * 0.94);
  const bob = still ? 0 : Math.sin(t / 900 + b.phase) * cell * 0.04;
  return {
    x: b.sx + (b.tx - b.sx) * p + b.dx,
    y: b.sy + (b.ty - b.sy) * p + b.dy + bob,
    side: cell * 0.84 * (0.35 + 0.65 * p) * (1 + b.lit * 0.12),
    alpha: p,
    sealed: b.lit > 0.35,
  };
}

function paint(ctx, { x, y, side, alpha, sealed }, colors) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = sealed ? colors.seal : colors.ink;
  ctx.beginPath();
  ctx.roundRect(x - side / 2, y - side / 2, side, side, side * 0.22);
  ctx.fill();
}

export function startBlocks(art, still) {
  const canvas = art.querySelector("canvas");
  const outline = art.querySelector(".hero-mark");
  const ctx = canvas.getContext("2d");
  const [, , vw, vh] = outline.getAttribute("viewBox").split(" ").map(Number);
  const shape = new Path2D(outline.querySelector("path").getAttribute("d"));
  const pointer = { x: -1e4, y: -1e4 };
  let blocks = [], scene, colors, frame, start, visible = true;

  function readColors() {
    const style = getComputedStyle(art);
    colors = { ink: style.color, seal: style.getPropertyValue("--seal").trim() };
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = art.clientWidth;
    const scale = (size * (1 - 2 * INSET)) / Math.max(vw, vh);
    const left = (size - vw * scale) / 2;
    const top = (size - vh * scale) / 2;
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0); // test points in the mark's own coordinates
    blocks = placeBlocks(size, (x, y) => ctx.isPointInPath(shape, (x - left) / scale, (y - top) / scale));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene = { size, cell: size / COLUMNS, still };
  }

  function draw(now) {
    start ??= now;
    const t = now - start;
    ctx.clearRect(0, 0, scene.size, scene.size);
    for (const b of blocks) {
      push(b, pointer, progress(b, t, still) === 1 ? scene.cell * 3.2 : 0);
      paint(ctx, pose(b, t, scene), colors);
    }
    ctx.globalAlpha = 1;
    if (!still && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function resume() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  readColors();
  layout();
  resume();
  art.classList.add("ready");

  const stopWatching = watch(art, {
    resized: () => { if (Math.abs(art.clientWidth - scene.size) > 1) { layout(); resume(); } },
    themed: () => { readColors(); resume(); },
    shown: isVisible => { visible = isVisible; if (visible) resume(); },
    woke: resume,
    pointed: (x, y) => { pointer.x = x; pointer.y = y; },
  });
  return () => {
    cancelAnimationFrame(frame);
    stopWatching();
  };
}

// Observers and listeners the animation reacts to; returns their teardown.
function watch(art, { resized, themed, shown, woke, pointed }) {
  const resize = new ResizeObserver(resized);
  const theme = new MutationObserver(themed);
  const seen = new IntersectionObserver(([entry]) => shown(entry.isIntersecting));
  const move = event => {
    const box = art.getBoundingClientRect();
    pointed(event.clientX - box.left, event.clientY - box.top);
  };
  const leave = () => pointed(-1e4, -1e4);
  const wake = () => document.hidden || woke();
  resize.observe(art);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  seen.observe(art);
  art.addEventListener("pointermove", move);
  art.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", wake);
  return () => {
    resize.disconnect();
    theme.disconnect();
    seen.disconnect();
    art.removeEventListener("pointermove", move);
    art.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", wake);
  };
}
