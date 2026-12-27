window.collectionUI = (() => {
  const get = id => document.getElementById(id);
  const grid = get('view-toggle-btn');
  const orbital = get('orbit-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const thumbnail = (sim, small) => './thumbs/' + simulations.indexOf(sim) + '-' + (small ? 144 : 760) + '.jpg';
  const make = (tag, name, text) => {
    const element = document.createElement(tag);
    element.className = name;
    if (text) element.textContent = text;
    return element;
  };

  const sky = get('aurora');
  function startSky() {
    const ctx = sky.getContext('2d');
    const compact = matchMedia('(max-width: 700px)').matches;
    sky.width = compact ? 360 : 840;
    const strip = document.createElement('canvas');
    strip.width = 3;
    strip.height = 160;
    const brush = strip.getContext('2d');
    const tint = brush.createLinearGradient(0,160,0,0);
    tint.addColorStop(0, 'rgba(96,255,217,0)');
    tint.addColorStop(.09, 'rgba(89,255,208,.85)');
    tint.addColorStop(.38, 'rgba(61,199,214,.5)');
    tint.addColorStop(1, 'rgba(133,93,255,0)');
    brush.fillStyle = tint;
    brush.fillRect(0,0,3,160);
    const strands = Array.from({length:sky.width+110},()=>.45+Math.random()*.55);
    let visible = false;
    let frame, last = 0;
    function draw(now) {
      const t = now / 1000;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,sky.width,sky.height);
      const slope = -.12 + .065*Math.sin(t*.72);
      ctx.setTransform(1,0,slope,1,0,0);
      for (let i=0; i<strands.length; i+=2) {
        const u = i/sky.width;
        const fold = Math.sin(u*9 - t*.64);
        const y = 188 + 34*fold + 24*Math.sin(u*17+t*.78) + 7*Math.cos(u*39-t);
        const length = 119 + 44*Math.sin(u*14-t*.83) + 17*Math.cos(u*26+t);
        ctx.globalAlpha = strands[i]*(.7+.28*Math.cos(u*12+t*1.25));
        ctx.drawImage(strip,i,y-length,2.3,length);
      }
      last = now;
    }
    function tick(now) {
      if (now-last >= (compact ? 49 : 39)) draw(now);
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      draw(performance.now());
      sky.classList.add('lit');
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(sky);
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',sync);
  }
  const gate = get('welcomeScreen');
  const watcher = new MutationObserver(() => {
    if (gate.style.display !== 'none') return;
    watcher.disconnect();
    startSky();
  });
  watcher.observe(gate,{attributes:true,attributeFilter:['style']});

  orbital.addEventListener('click', () => {
    viewMode = viewMode === 'orbit' ? 'row' : 'orbit';
    renderSimulations();
    if (viewMode === 'orbit') {
      get('sim-row').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
    }
  });

  function update(row, mode) {
    row.dataset.layout = mode;
    row.scrollLeft = 0;
    grid.title = mode === 'grid' ? 'Return to row' : 'Specimen grid';
    grid.setAttribute('aria-label',grid.title);
    grid.setAttribute('aria-pressed',mode === 'grid');
    get('view-toggle-icon').setAttribute('icon',mode === 'grid' ? 'lucide:list' : 'lucide:grid');
    orbital.title = mode === 'orbit' ? 'Return to row' : 'Orbital view';
    orbital.setAttribute('aria-label',orbital.title);
    orbital.setAttribute('aria-pressed',mode === 'orbit');
  }

  function orbit(row, list) {
    const ring = make('div','orbit-ring');
    const dial = make('div','orbit-dial');
    const step = 360 / list.length;
    let turn = 0;
    let drag = null;
    const centre = make('a','orbit-centre');
    const title = make('strong','font-serif');
    const topic = make('span','orbit-topic');
    centre.append(topic,title,make('span','orbit-launch','Launch ↗'));
    const planets = list.map((sim,i) => {
      const angle = 2*Math.PI*i/list.length;
      const planet = make('button','planet');
      planet.style.left = 50+50*Math.sin(angle)+'%';
      planet.style.top = 50-50*Math.cos(angle)+'%';
      planet.style.animationDelay = (i*22)+'ms';
      const image = new Image();
      image.alt = sim.title;
      image.src = thumbnail(sim,true);
      planet.append(image);
      function choose() {
        if (planet.getAttribute('aria-pressed') === 'true') return;
        planets.forEach(b=>b.setAttribute('aria-pressed',b===planet));
        title.textContent = sim.title;
        topic.textContent = sim.category;
        centre.href = sim.url;
      }
      planet.onclick = planet.onfocus = choose;
      planet.onpointermove = e => {
        if (!drag && e.pointerType === 'mouse' && (e.movementX || e.movementY)) choose();
      };
      return planet;
    });
    function rotate(degrees) {
      turn = degrees;
      dial.style.setProperty('--turn',turn+'deg');
      const position = Math.round(-turn/step);
      const index = (position % planets.length + planets.length) % planets.length;
      planets[index].onclick();
    }

    function angleAt(event) {
      const bounds = ring.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width/2;
      const y = event.clientY - bounds.top - bounds.height/2;
      return Math.atan2(y,x) * 180/Math.PI;
    }

    dial.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || planets.length < 2) return;
      drag = {id:event.pointerId, angle:angleAt(event), distance:0, start:turn};
    };
    dial.onpointermove = event => {
      if (drag?.id !== event.pointerId) return;
      const angle = angleAt(event);
      // Keep the shortest angular displacement when crossing the left edge.
      drag.distance += (angle - drag.angle + 540) % 360 - 180;
      drag.angle = angle;
      if (!dial.classList.contains('dragging')) {
        if (Math.abs(drag.distance) < 4) return;
        dial.setPointerCapture(event.pointerId);
        dial.classList.add('dragging');
      }
      rotate(drag.start + drag.distance);
    };
    function finishDrag(event) {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      if (!dial.classList.contains('dragging')) return;
      dial.classList.remove('dragging');
      rotate(Math.round(turn/step)*step);
    }
    dial.onpointerup = dial.onpointercancel = finishDrag;
    dial.onlostpointercapture = event => {
      if (event.target === dial) finishDrag(event);
    };
    dial.onpointerleave = event => {
      if (!dial.hasPointerCapture(event.pointerId)) finishDrag(event);
    };
    dial.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      rotate(turn + (event.key === 'ArrowLeft' ? step : -step));
      dial.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    dial.append(...planets);
    ring.append(dial,centre);
    row.append(ring);
    planets[0].click();
  }

  const captions = [
    'Cast a spell on a molecule. Read its microwave and infrared lines to unlock the archive.',
    'Trace one equation through a swinging mass, an electric circuit and a quantum system.',
    'Reshape the plates and follow the electric field from textbook capacitors to microscopic devices.',
    'Follow a single ionization as it sets off an avalanche and leaves a pulse on the oscilloscope.',
    'Choose an audio effect with one hand and shape the sound with the other.',
    'Listen for the moment a repeating pattern tips into chaos as the logistic map drives the music.',
    'Start two trajectories a fraction apart and watch their futures diverge.',
    'Trace a path through a vector field. Find the points that draw nearby trajectories in or push them away.',
    'Drop rock and ice into a glacial lake and follow the flood downstream.',
    'Run Euler, Heun and RK4 side by side. See how their errors change with the step size.',
    'Move the starting point and follow each tangent to see which root it finds.',
    'Watch inherited traits shape a flock as generations pass in a digital terrarium.',
    'Fly through a three-dimensional flock and listen to its movement in spatial sound.',
    'Rotate a four-dimensional shape into view and trace paths through curved space.'
  ];
  let touched = null;
  function release() {
    touched?.classList.remove('examining');
    touched = null;
  }
  document.addEventListener('pointerdown', e => {
    if (touched && !touched.contains(e.target)) release();
  },{passive:true});
  function decorate(card,sim) {
    const shell = make('article','sample');
    const image = card.querySelector('img');
    const photo = image.parentElement;
    const notes = make('div','notes',captions[simulations.indexOf(sim)] || sim.subtitle);
    photo.append(notes);
    shell.append(card);
    let pointerType;
    photo.onpointerdown = e => { pointerType = e.pointerType; };
    photo.onclick = e => {
      if (!e.detail || pointerType === 'mouse' || touched === shell) return;
      e.preventDefault();
      release();
      touched = shell;
      shell.classList.add('examining');
    };
    let pending;
    photo.onpointerleave = () => {
      cancelAnimationFrame(pending);
      image.style.removeProperty('transform-origin');
    };
    photo.onpointermove = e => {
      if (reduced.matches || e.pointerType !== 'mouse') return;
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const box = photo.getBoundingClientRect();
        const u = (e.clientX-box.left)/box.width;
        const v = (e.clientY-box.top)/box.height;
        image.style.transformOrigin = u*100+'% '+v*100+'%';
      });
    };
    return shell;
  }

  const dialog = get('thread-panel');
  const tags = get('thread-tags');
  const results = get('thread-results');
  get('threads').onclick = () => {
    get('mobile-menu').classList.add('hidden');
    if (!tags.children.length) {
      const threads = new Map();
      for (const sim of simulations) {
        for (const tag of sim.tags) {
          if (!threads.has(tag)) threads.set(tag,[]);
          threads.get(tag).push(sim);
        }
      }
      for (const [tag,items] of threads) {
        if (items.length < 2) continue;
        const button = make('button','thread',tag+' · '+items.length);
        button.onclick = () => {
          for (const item of tags.children) item.setAttribute('aria-pressed',item===button);
          results.replaceChildren(...items.map(sim=>{
            const link = make('a','thread-link');
            const image = new Image();
            image.alt = '';
            image.src = thumbnail(sim,true);
            link.href = sim.url;
            link.append(image,make('span','font-serif',sim.title),make('span','','↗'));
            return link;
          }));
        };
        tags.append(button);
      }
      tags.firstChild.click();
    }
    dialog.showModal();
  };
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
  };
  return {thumbnail,update,orbit,decorate};
})();
