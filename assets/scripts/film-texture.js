(() => {
  const welcome = document.getElementById('welcomeScreen');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const random = Math.random;
  const between = (min, max) => min + random() * (max - min);

  function canvas(size) {
    const layer = document.createElement('canvas');
    layer.width = layer.height = size;
    return layer;
  }

  function grainTile() {
    const tile = canvas(384);
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(384, 384);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = random() < .5 ? 255 : 0;
      pixels.data[i + 3] = random() ** 2 * 13;
    }
    ctx.putImageData(pixels, 0, 0);
    return tile.toDataURL();
  }

  // Combine several scales of noise and clip the peaks into broken islands.
  function wornPatch() {
    const patch = canvas(192);
    const ctx = patch.getContext('2d', { willReadFrequently: true });
    for (const size of [6, 16, 44, 96, 192]) {
      const noise = canvas(size);
      const source = noise.getContext('2d');
      const field = source.createImageData(size, size);
      for (let i = 0; i < field.data.length; i += 4) {
        field.data[i] = random() * 255;
        field.data[i + 3] = 255;
      }
      source.putImageData(field, 0, 0);
      ctx.globalAlpha = size === 6 ? 1 : .27;
      ctx.drawImage(noise, 0, 0, 192, 192);
    }
    const image = ctx.getImageData(0, 0, 192, 192);
    const tone = random() < .75 ? 234 : 0;
    for (let i = 0; i < image.data.length; i += 4) {
      const x = (i / 4 % 192 - 96) / 96;
      const y = (Math.floor(i / 768) - 96) / 96;
      const wear = image.data[i] - 128 - 95 * (x * x + y * y);
      image.data[i] = image.data[i + 1] = image.data[i + 2] = tone;
      image.data[i + 3] = wear * 7;
    }
    ctx.putImageData(image, 0, 0);
    return patch;
  }

  function start() {
    const film = canvas(1);
    film.setAttribute('aria-hidden', 'true');
    film.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998';
    const grain = 'url(' + grainTile() + ')';
    document.body.append(film);
    film.style.backgroundImage = grain;
    const ctx = film.getContext('2d');
    const patches = Array.from({ length: 8 }, wornPatch);
    const marks = [];
    let nextPatch = 0;
    let nextFiber = 0;
    let timer;

    function addPatch(now) {
      const vertical = random() < .5;
      const edge = random() < .5 ? between(-.04, .13) : between(.87, 1.04);
      const size = Math.min(innerWidth, innerHeight) * between(.18, .48);
      const patch = patches[Math.floor(random() * patches.length)];
      marks.push({
        start: now, life: between(850, 2100), opacity: between(.045, .085),
        x: innerWidth * (vertical ? edge : random()),
        y: innerHeight * (vertical ? random() : edge),
        angle: (vertical ? Math.PI / 2 : 0) + between(-.5, .5),
        draw() {
          ctx.drawImage(patch, -size / 2, -size / 4, size, size / 2);
        }
      });
    }

    function addFiber(now) {
      const scratch = random() < .4;
      const length = scratch ? between(50, 160) : between(9, 38);
      const bend = scratch ? between(-2, 2) : between(-12, 12);
      marks.push({
        start: now, life: between(250, 600), opacity: between(.09, .18),
        x: random() * innerWidth, y: random() * innerHeight,
        angle: scratch ? between(1.4, 1.75) : random() * Math.PI,
        draw() {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(length * .4, bend, length, 0);
          ctx.lineWidth = .65;
          ctx.strokeStyle = '#eee8da';
          ctx.stroke();
        }
      });
    }

    function frame() {
      const now = performance.now();
      film.style.backgroundPosition = Math.floor(random() * 384) + 'px ' + Math.floor(random() * 384) + 'px';
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (now >= nextPatch) {
        addPatch(now);
        nextPatch = now + between(600, 1900);
      }
      if (now >= nextFiber) {
        addFiber(now);
        nextFiber = now + between(1400, 4500);
      }
      const count = Math.min(45, Math.ceil(innerWidth * innerHeight / 90000));
      for (let i = 0; i < count; i++) {
        const radius = between(.35, 1.15);
        marks.push({
          start: now, life: between(130, 480), opacity: between(.08, .24),
          x: random() * innerWidth, y: random() * innerHeight, angle: random() * Math.PI,
          draw() {
            ctx.beginPath();
            ctx.ellipse(0, 0, radius, radius * .65, 0, 0, 2 * Math.PI);
            ctx.fillStyle = '#fff9eb';
            ctx.fill();
          }
        });
      }
      for (let i = marks.length - 1; i >= 0; i--) {
        const mark = marks[i];
        const age = (now - mark.start) / mark.life;
        if (age >= 1) {
          marks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(mark.x, mark.y);
        ctx.rotate(mark.angle);
        ctx.globalAlpha = mark.opacity * Math.sin(Math.PI * age);
        mark.draw();
        ctx.restore();
      }
      timer = setTimeout(frame, innerWidth < 768 ? 110 : 80);
    }

    function refresh() {
      clearTimeout(timer);
      film.width = innerWidth;
      film.height = innerHeight;
      film.hidden = motion.matches;
      marks.length = 0;
      if (!film.hidden && !document.hidden) frame();
    }
    let resizeFrame;
    window.addEventListener('resize', () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        if (film.width !== innerWidth || film.height !== innerHeight) refresh();
      });
    });
    document.addEventListener('visibilitychange', refresh);
    motion.addEventListener('change', refresh);
    refresh();
  }

  const observer = new MutationObserver(() => {
    if (welcome.style.display !== 'none') return;
    observer.disconnect();
    start();
  });
  observer.observe(welcome, { attributes: true, attributeFilter: ['style'] });
})();
