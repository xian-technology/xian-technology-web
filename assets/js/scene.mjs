const tau = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));

function lighting(canvas, redraw) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const cube = new Image();
  cube.onload = redraw;
  cube.src = "/brand/cube.webp";
  const stars = Array.from({ length: 95 }, () => [Math.random(), Math.random() * .69, Math.random()]);
  const orbits = [
    { tilt: -.13, radius: .34, positions: [.85, 2.86, 4.04] },
    { tilt: .13, radius: .30, positions: [3.96, 6.40, .80] },
  ];

  let width, height;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  resize();
  return function paint(time, dark) {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "white";
    for (const [x, y, intensity] of stars) {
      ctx.globalAlpha = (.55 + .4 * Math.sin(time * .65 + x * 75)) * intensity;
      ctx.beginPath();
      ctx.arc(x * width, y * height, .5 + intensity, 0, tau);
      ctx.fill();
    }
    const size = Math.min(height * 1.78, width * (width < 740 ? 1.3 : 1));
    ctx.save();
    ctx.translate(width / 2, canvas.parentElement.querySelector(".artifact").offsetTop);
    for (const [index, { tilt, radius, positions }] of orbits.entries()) {
      const rx = size * radius;
      const ry = size * .058;
      ctx.save();
      ctx.rotate(tilt);
      ctx.globalAlpha = dark ? .55 : .8;
      ctx.lineWidth = .85;
      ctx.strokeStyle = "white";
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, tau);
      ctx.stroke();
      for (const [i, angle] of positions.entries()) {
        const a = angle + .085 * Math.sin(time * .18 + index * 3);
        const x = Math.cos(a) * rx;
        const y = Math.sin(a) * ry;
        const side = Math.max(16, size * [.04, .03, .019][i]);
        ctx.globalAlpha = 1;
        if (cube.naturalWidth) ctx.drawImage(cube, x - side/2, y - side/2, side, side);
      }
      ctx.shadowColor = "#e4dcff";
      ctx.shadowBlur = 9;
      for (let n = 0; n < 6; n++) {
        const a = n * tau / 6 + time * .095 * (index ? 1 : -1);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, n % 2 ? 3 : 1.7, 0, tau);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    const water = height * .89;
    for (let i = 0; i < 38; i++) {
      const wave = Math.sin(i * 42 + time);
      ctx.globalAlpha = .32 * Math.abs(wave) * (1 - i/38);
      ctx.fillRect(width/2 + size * (.039 * wave - .022), water + i * height * .0028,
        size * (.025 + .02 * Math.sin(17*i)), 1.3);
    }
    ctx.globalAlpha = 1;
  };
}

// A quiet, slowly beating open chord. Audio is created only on a user gesture.
function ambience(button, signal) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) {
    button.hidden = true;
    return;
  }
  const audio = new Audio();
  const volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(audio.destination);
  for (const frequency of [146.83, 147, 220, 293.66, 369.99, 440.13]) {
    const tone = audio.createOscillator();
    tone.frequency.value = frequency;
    tone.connect(volume);
    tone.start();
  }
  let on = true;
  function update() {
    volume.gain.setTargetAtTime(on && !document.hidden ? .019 : 0, audio.currentTime, .35);
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  }
  button.addEventListener("click", () => { on = !on; update(); }, { signal });
  document.addEventListener("visibilitychange", update, { signal });
  signal.addEventListener("abort", () => audio.close());
  update();
}

export function startScene(root) {
  const controller = new AbortController();
  const { signal } = controller;
  const header = document.querySelector(".site-header");
  const landscape = root.querySelector(".landscape");
  const paint = lighting(root.querySelector("canvas"), animate);
  const button = root.querySelector(".motion");
  const sound = root.querySelector(".sound");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false, frame, last, elapsed = 0, visible = true;

  function tick(now) {
    if (!visible || paused || reduced.matches || document.hidden) return;
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    elapsed += Math.min(50, now - last || 0) / 1000;
    last = now;
    paint(elapsed, !!root.closest(".dark"));
  }

  function update() {
    const y = -root.getBoundingClientRect().top;
    const fraction = clamp(y / landscape.offsetHeight);
    header.classList.toggle("scrolled", y > 24);
    root.style.setProperty("--progress", fraction);
    const show = fraction < .96;
    if (visible !== show) {
      visible = show;
      animate();
    }
  }

  function animate() {
    cancelAnimationFrame(frame);
    root.classList.toggle("paused", paused);
    button.setAttribute("aria-pressed", String(paused));
    button.ariaLabel = button.title = paused ? "Resume animation" : "Pause animation";
    if (visible) paint(elapsed, !!root.closest(".dark"));
    if (visible) frame = requestAnimationFrame(tick);
  }

  sound.addEventListener("click", () => ambience(sound, signal), { once: true, signal });
  button.addEventListener("click", () => { paused = !paused; animate(); }, { signal });
  window.addEventListener("scroll", update, { passive: true, signal });
  window.addEventListener("resize", () => { update(); animate(); }, { signal });
  document.addEventListener("visibilitychange", animate, { signal });
  reduced.addEventListener("change", animate, { signal });
  signal.addEventListener("abort", () => { visible = false; });
  update();
  animate();
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    header.classList.remove("scrolled");
  };
}
