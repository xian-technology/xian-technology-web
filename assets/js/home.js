(() => {
  // Coordinates use the same orthographic projection as the three rendered layers.
  const paths = [
    [[-10, 240], [160, 150], [400, 276]],
    [[-10, 455], [200, 344], [400, 450], [664, 310], [830, 398]],
    [[40, 345], [245, 453], [344, 401]],
    [[240, 560], [400, 475], [580, 570]],
    [[110, 30], [310, 136], [496, 38], [664, 126], [840, 33]],
    [[496, 38], [496, 180]],
    [[664, 126], [664, 258], [820, 340]],
    [[420, 310], [664, 180], [800, 252]],
    [[440, 338], [640, 444], [840, 338]],
    [[112, 384], [112, 272], [250, 198]],
    [[670, 482], [820, 402]],
    [[230, 315], [105, 249], [0, 305]],
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function trace(context, path, progress) {
    context.beginPath();
    for (const [x, y] of path) context.lineTo(x, y);
    context.globalAlpha = 0.19;
    context.stroke();
    const stage = progress * (path.length - 1);
    const index = Math.floor(stage);
    const [x, y] = path[index];
    const [endX, endY] = path[index + 1];
    context.globalAlpha = 0.85;
    context.beginPath();
    context.arc(x + (endX - x) * (stage - index), y + (endY - y) * (stage - index), 2.6, 0, 2 * Math.PI);
    context.fill();
  }

  function network(canvas) {
    const control = canvas.parentElement.querySelector(".motion");
    const context = canvas.getContext("2d");
    let elapsed = 0, previous = 0, frame;
    let visible = false;

    function draw(time) {
      elapsed += Math.min(time - previous, 50);
      previous = time;
      context.clearRect(0, 0, 800, 600);
      context.strokeStyle = context.fillStyle = getComputedStyle(canvas).getPropertyValue("--beam");
      paths.forEach((path, i) => trace(context, path, (elapsed / (6000 + i * 340) + i * .29) % 1));
      if (visible && !reduced.matches && control.ariaPressed !== "true") {
        frame = requestAnimationFrame(draw);
      }
    }

    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      context.setTransform(canvas.width / 800, 0, 0, canvas.height / 600, 0, 0);
      refresh();
    }
    control.onclick = () => {
      const paused = control.ariaPressed !== "true";
      control.ariaPressed = String(paused);
      control.ariaLabel = paused ? "Resume animation" : "Pause animation";
      refresh();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const sizing = new ResizeObserver(resize);
    observer.observe(canvas);
    sizing.observe(canvas);
    reduced.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      sizing.disconnect();
      observer.disconnect();
      reduced.removeEventListener("change", refresh);
    };
  }

  // Reflex can mount the home route after this script has loaded.
  let active, disconnect;
  const mount = () => {
    const canvas = document.querySelector(".wires");
    if (canvas === active) return;
    disconnect?.();
    active = canvas;
    disconnect = canvas && network(canvas);
  };
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
  mount();

  async function copy(button) {
    const code = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(code);
      button.textContent = "Selected";
    }
    setTimeout(() => { button.replaceChildren(button.icon); }, 1600);
  }

  document.addEventListener("click", event => {
    const button = event.target.closest(".demo button");
    if (!button) return;
    if (button.matches(".copy")) {
      button.icon ??= button.firstElementChild;
      copy(button);
      return;
    }
    const result = button.parentElement.querySelector("output");
    if (!result) return;
    const value = result.value;
    if (button.matches(".reset")) result.value = button.value;
    else if (button.value === "increment") result.value = String(Number(value) + 1);
    else result.value = value === "True" ? "False" : "True";
  });
})();
