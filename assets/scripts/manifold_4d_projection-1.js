    // --- Canvas Setup ---
    const canvas = document.getElementById('cosmosCanvas');
    const ctx = canvas.getContext('2d');
    const mobileLayout = matchMedia('(max-width: 767px), (max-width: 950px) and (max-height: 500px) and (pointer: coarse)');
    let width = (canvas.width = mobileLayout.matches ? canvas.clientWidth : window.innerWidth);
    let height = (canvas.height = mobileLayout.matches ? canvas.clientHeight : window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = mobileLayout.matches ? canvas.clientWidth : window.innerWidth;
      height = canvas.height = mobileLayout.matches ? canvas.clientHeight : window.innerHeight;
    });

    // --- State Variables ---
    let currentMode = 'tesseract';
    let rotXY = 0, rotXZ = 0, rotXW = 0, rotYZ = 0, rotYW = 0, rotZW = 0;
    let xwSpeed = 1.0;
    let warpFactor = 1.2;
    let timeSpeed = 1.0;
    let time = 0;

    let isMouseDown = false;
    let mouseX = width / 2;
    let mouseY = height / 2;
    let prevMouseX = width / 2;
    let prevMouseY = height / 2;
    let singularityStrength = 0;
    let singularityActive = false;

    // --- Audio Engine (Web Audio Synthesizer with Fixed Routing) ---
    let audioCtx = null;
    let isAudioPlaying = false;
    let masterGain = null;
    let volumeGain = null;
    let sonificationVolume = 1;
    let filter = null;
    let delayNode = null;
    let oscillators = [];
    const harmonicFrequencies = [136.1, 174, 285, 396, 432, 528, 639, 852];

    function initAudio() {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.45, audioCtx.currentTime);

        filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, audioCtx.currentTime);
        filter.Q.setValueAtTime(2.5, audioCtx.currentTime);

        delayNode = audioCtx.createDelay();
        delayNode.delayTime.setValueAtTime(0.35, audioCtx.currentTime);
        const delayFeedback = audioCtx.createGain();
        delayFeedback.gain.setValueAtTime(0.40, audioCtx.currentTime);

        delayNode.connect(delayFeedback);
        delayFeedback.connect(delayNode);
        delayNode.connect(masterGain);

        filter.connect(masterGain);
        filter.connect(delayNode);

        // Warm master compressor to prevent any clipping while keeping volume rich
        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
        compressor.knee.setValueAtTime(10, audioCtx.currentTime);
        compressor.ratio.setValueAtTime(3.5, audioCtx.currentTime);
        compressor.attack.setValueAtTime(0.01, audioCtx.currentTime);
        compressor.release.setValueAtTime(0.25, audioCtx.currentTime);

        masterGain.connect(compressor);
        volumeGain = audioCtx.createGain();
        volumeGain.gain.setValueAtTime(sonificationVolume, audioCtx.currentTime);
        compressor.connect(volumeGain);
        volumeGain.connect(audioCtx.destination);

        const voiceGains = [0.55, 0.42, 0.35, 0.28];
        oscillators = harmonicFrequencies.slice(0, 4).map((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const oscGain = audioCtx.createGain();
          const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          oscGain.gain.setValueAtTime(voiceGains[idx] || 0.3, audioCtx.currentTime);

          osc.connect(oscGain);
          if (panner) {
            panner.pan.setValueAtTime((idx - 1.5) * 0.45, audioCtx.currentTime);
            oscGain.connect(panner);
            panner.connect(filter);
          } else {
            oscGain.connect(filter);
          }

          osc.start();
          return { osc, gain: oscGain, baseFreq: freq };
        });

        isAudioPlaying = true;
        updateAudioUI();
      } catch (err) {
        console.warn('Audio notice:', err);
      }
    }

    function toggleAudio() {
      if (!audioCtx) {
        initAudio();
        return;
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
        isAudioPlaying = true;
      } else if (audioCtx.state === 'running') {
        audioCtx.suspend();
        isAudioPlaying = false;
      }
      updateAudioUI();
    }

    function updateAudioUI() {
      const iconOn = document.getElementById('soundIconOn');
      const iconOff = document.getElementById('soundIconOff');
      const text = document.getElementById('audioText');
      const volumeControl = document.getElementById('sonificationVolumeControl');
      document.getElementById('audioToggleBtn').setAttribute('aria-pressed', String(isAudioPlaying));
      if (isAudioPlaying) {
        volumeControl.classList.remove('hidden');
        iconOn.classList.remove('hidden');
        iconOff.classList.add('hidden');
        text.innerText = 'Sonification: ACTIVE';
        text.classList.add('text-cyan-300');
      } else {
        volumeControl.classList.add('hidden');
        iconOn.classList.add('hidden');
        iconOff.classList.remove('hidden');
        text.innerText = 'Sonification: OFF';
        text.classList.remove('text-cyan-300');
      }
    }

    document.getElementById('sonificationVolume').addEventListener('input', (event) => {
      const value = Number(event.target.value);
      if (!Number.isFinite(value)) return;
      sonificationVolume = Math.max(0, Math.min(100, value)) / 100;
      document.getElementById('sonificationVolumeValue').textContent = Math.round(sonificationVolume * 100) + '%';
      if (volumeGain && audioCtx) volumeGain.gain.setTargetAtTime(sonificationVolume, audioCtx.currentTime, 0.02);
    });

    function modulateAudio(pitchFactor) {
      if (!isAudioPlaying || !filter || !audioCtx) return;
      const targetFreq = 450 + pitchFactor * 3000;
      filter.frequency.setTargetAtTime(Math.min(targetFreq, 4500), audioCtx.currentTime, 0.08);
      
      oscillators.forEach((o, i) => {
        const harmonicMod = 1 + (Math.sin(time * 0.8 + i) * 0.06);
        o.osc.frequency.setTargetAtTime(o.baseFreq * (0.85 + pitchFactor * 0.35) * harmonicMod, audioCtx.currentTime, 0.12);
      });
    }

    // --- Mathematical Geometries & Particle Structure ---
    const TOTAL_PARTICLES = 12000;
    let particles = [];

    // Precompute 16 Vertices and 32 Edges of Canonical 4D Tesseract
    const tesseractVertices = [];
    for (let i = 0; i < 16; i++) {
      tesseractVertices.push({
        x: ((i & 1) ? 1.4 : -1.4),
        y: ((i & 2) ? 1.4 : -1.4),
        z: ((i & 4) ? 1.4 : -1.4),
        w: ((i & 8) ? 1.4 : -1.4)
      });
    }
    const tesseractEdges = [];
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = (i ^ j);
        if (diff === 1 || diff === 2 || diff === 4 || diff === 8) {
          tesseractEdges.push([tesseractVertices[i], tesseractVertices[j]]);
        }
      }
    }

    // Precompute Base Points for Hopf Fibration on S^2
    const NUM_HOPF_FIBERS = 80;
    const hopfBasePoints = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < NUM_HOPF_FIBERS; i++) {
      const theta = Math.acos(1 - 2 * (i + 0.5) / NUM_HOPF_FIBERS);
      const phi = 2 * Math.PI * i / goldenRatio;
      hopfBasePoints.push({ theta, phi });
    }

    class Particle4D {
      constructor(index) {
        this.index = index;
        this.reset();
      }

      reset() {
        this.isVertex = false;

        if (currentMode === 'tesseract') {
          if (this.index < 240) {
            const vIdx = Math.floor(this.index / 15);
            const v = tesseractVertices[vIdx];
            this.x = v.x + (Math.random() - 0.5) * 0.05;
            this.y = v.y + (Math.random() - 0.5) * 0.05;
            this.z = v.z + (Math.random() - 0.5) * 0.05;
            this.w = v.w + (Math.random() - 0.5) * 0.05;
            this.isVertex = true;
          } else if (this.index < 10000) {
            const edgeIdx = (this.index - 240) % 32;
            const [vA, vB] = tesseractEdges[edgeIdx];
            const t = Math.random();
            this.x = vA.x + (vB.x - vA.x) * t;
            this.y = vA.y + (vB.y - vA.y) * t;
            this.z = vA.z + (vB.z - vA.z) * t;
            this.w = vA.w + (vB.w - vA.w) * t;
          } else {
            const s = 1.35;
            this.x = (Math.random() - 0.5) * s * 2;
            this.y = (Math.random() - 0.5) * s * 2;
            this.z = (Math.random() - 0.5) * s * 2;
            this.w = (Math.random() - 0.5) * s * 2;
          }
        } else if (currentMode === 'hopf') {
          const fiberIdx = this.index % NUM_HOPF_FIBERS;
          const { theta, phi } = hopfBasePoints[fiberIdx];
          const psi = 2 * Math.PI * Math.floor(this.index / NUM_HOPF_FIBERS) / Math.ceil(TOTAL_PARTICLES / NUM_HOPF_FIBERS);
          const r = 1.0;
          const cosHalf = Math.cos(theta / 2) * r;
          const sinHalf = Math.sin(theta / 2) * r;
          this.x = cosHalf * Math.cos(psi + phi);
          this.y = cosHalf * Math.sin(psi + phi);
          this.z = sinHalf * Math.cos(psi);
          this.w = sinHalf * Math.sin(psi);
          this.psi = psi;
        } else if (currentMode === 'schwarzschild') {
          const rs = 0.6;
          const r = rs * 1.5 + Math.pow(Math.random(), 1.7) * 3.5;
          const phi = Math.random() * Math.PI * 2;
          this.r = r;
          this.phi = phi;
          this.x = r * Math.cos(phi);
          this.y = (Math.random() - 0.5) * 0.12 * Math.sqrt(r);
          this.z = r * Math.sin(phi);
          this.w = Math.sin(r * 2.5) * 0.4;
        } else if (currentMode === 'lorenz') {
          this.x = (Math.random() - 0.5) * 2;
          this.y = (Math.random() - 0.5) * 2;
          this.z = Math.random() * 3;
          this.w = (Math.random() - 0.5) * 2;
        }

        this.hue = (this.index / TOTAL_PARTICLES) * 360;
        this.size = this.isVertex ? 2.5 : (Math.random() * 1.2 + 0.6);
      }

      update(dt) {
        if (currentMode === 'hopf') {
          this.psi = (this.psi + dt * 0.8 * timeSpeed) % (Math.PI * 2);
          const { theta, phi } = hopfBasePoints[this.index % NUM_HOPF_FIBERS];
          const r = 1.0;
          const cosHalf = Math.cos(theta / 2) * r;
          const sinHalf = Math.sin(theta / 2) * r;
          this.x = cosHalf * Math.cos(this.psi + phi);
          this.y = cosHalf * Math.sin(this.psi + phi);
          this.z = sinHalf * Math.cos(this.psi);
          this.w = sinHalf * Math.sin(this.psi);
        } else if (currentMode === 'schwarzschild') {
          const rs = 0.6;
          const GM = 1.0;
          const rSafe = Math.max(0.1, this.r || 1.0);
          const L = Math.sqrt(GM * rSafe);
          const dPhi = (L / (rSafe * rSafe)) * dt * timeSpeed;
          this.phi = (this.phi || 0) + dPhi;
          
          if (rSafe < 3 * rs) {
            this.r = rSafe - (0.15 * (3 * rs - rSafe) + 0.05) * dt * timeSpeed;
            if (this.r <= rs * 1.05) {
              this.r = rs * 1.5 + Math.pow(Math.random(), 1.7) * 3.5;
            }
          }
          
          this.x = this.r * Math.cos(this.phi);
          this.z = this.r * Math.sin(this.phi);
          this.w = -Math.sqrt(Math.max(0, rs / (this.r + 0.01))) * 0.8;
        } else if (currentMode === 'lorenz') {
          const sigma = 10, rho = 28, beta = 8/3;
          const dx = sigma * (this.y - this.x);
          const dy = this.x * (rho - this.z) - this.y;
          const dz = this.x * this.y - beta * this.z;
          
          this.x += dx * dt * 0.05 * timeSpeed;
          this.y += dy * dt * 0.05 * timeSpeed;
          this.z += dz * dt * 0.05 * timeSpeed;
          this.w = Math.cos(this.x * 0.1 + time) * 1.2;

          if (isNaN(this.x) || Math.abs(this.x) > 35) this.reset();
        }

        if (singularityActive && singularityStrength > 0) {
          const dx = (mouseX - width / 2) / 180 - this.x;
          const dy = (mouseY - height / 2) / 180 - this.y;
          const distSq = dx * dx + dy * dy + 0.08;
          const force = (singularityStrength * 0.8) / distSq;
          this.x += dx * force * dt;
          this.y += dy * force * dt;
          this.w += (Math.random() - 0.5) * force * dt * 1.5;
        }
      }
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        particles.push(new Particle4D(i));
      }
    }

    // --- 4D Euclidean Plane Rotations SO(4) ---
    function rotate4D(p, xy, xz, xw, yz, yw, zw) {
      let x = p.x, y = p.y, z = p.z, w = p.w;

      if (xw !== 0) {
        const cos = Math.cos(xw), sin = Math.sin(xw);
        const x1 = x * cos - w * sin;
        const w1 = x * sin + w * cos;
        x = x1; w = w1;
      }
      if (yw !== 0) {
        const cos = Math.cos(yw), sin = Math.sin(yw);
        const y1 = y * cos - w * sin;
        const w1 = y * sin + w * cos;
        y = y1; w = w1;
      }
      if (zw !== 0) {
        const cos = Math.cos(zw), sin = Math.sin(zw);
        const z1 = z * cos - w * sin;
        const w1 = z * sin + w * cos;
        z = z1; w = w1;
      }
      if (xy !== 0) {
        const cos = Math.cos(xy), sin = Math.sin(xy);
        const x1 = x * cos - y * sin;
        const y1 = x * sin + y * cos;
        x = x1; y = y1;
      }
      if (xz !== 0) {
        const cos = Math.cos(xz), sin = Math.sin(xz);
        const x1 = x * cos - z * sin;
        const z1 = x * sin + z * cos;
        x = x1; z = z1;
      }
      if (yz !== 0) {
        const cos = Math.cos(yz), sin = Math.sin(yz);
        const y1 = y * cos - z * sin;
        const z1 = y * sin + z * cos;
        y = y1; z = z1;
      }

      return { x, y, z, w };
    }

    // Perspective Projection from 4D -> 3D -> 2D
    function project4Dto2D(point, renderW, renderH, cameraDist4D = 3.2, cameraDist3D = 4.0) {
      const distance4D = cameraDist4D - point.w;
      const factor4D = distance4D > 0.05 ? 1 / distance4D : 1;
      const x3D = point.x * factor4D * warpFactor;
      const y3D = point.y * factor4D * warpFactor;
      const z3D = point.z * factor4D * warpFactor;

      const distance3D = cameraDist3D - z3D;
      const factor3D = distance3D > 0.1 ? 1 / distance3D : 1;
      
      const scale = Math.min(renderW, renderH) * 0.9;
      const screenX = renderW / 2 + x3D * factor3D * scale;
      const screenY = renderH / 2 + y3D * factor3D * scale;
      const depth = factor3D;
      const depthColor = (point.w + 1.5) / 3.0;

      return { screenX, screenY, depth, depthColor, z3D, w: point.w };
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      const toastMsg = document.getElementById('toastMessage');
      toastMsg.innerText = msg;
      toast.classList.remove('opacity-0', 'translate-y-[-10px]');
      toast.classList.add('opacity-100', 'translate-y-0');
      setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'translate-y-[-10px]');
      }, 2500);
    }

    function export4KSnapshot() {
      const targetW = 3840;
      const targetH = 2160;
      const offCanvas = document.createElement('canvas');
      offCanvas.width = targetW;
      offCanvas.height = targetH;
      const offCtx = offCanvas.getContext('2d');

      offCtx.fillStyle = '#030712';
      offCtx.fillRect(0, 0, targetW, targetH);

      if (currentMode === 'schwarzschild' || singularityActive) {
        const glowRadius = 260;
        const sX = targetW / 2;
        const sY = targetH / 2;
        const grad = offCtx.createRadialGradient(sX, sY, 20, sX, sY, glowRadius * 2);
        grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
        grad.addColorStop(0.2, 'rgba(6, 182, 212, 0.75)');
        grad.addColorStop(0.6, 'rgba(99, 102, 241, 0.25)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        offCtx.fillStyle = grad;
        offCtx.beginPath();
        offCtx.arc(sX, sY, glowRadius * 2, 0, Math.PI * 2);
        offCtx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const displayPoint = currentMode === 'lorenz' ? {x:p.x/16,y:p.y/16,z:(p.z-25)/16,w:p.w} : p;
        const rotated = rotate4D(displayPoint, rotXY, rotXZ, rotXW, rotYZ, rotYW, rotZW);
        const proj = project4Dto2D(rotated, targetW, targetH);

        if (isNaN(proj.screenX) || isNaN(proj.screenY) || proj.screenX < -100 || proj.screenX > targetW + 100 || proj.screenY < -100 || proj.screenY > targetH + 100) {
          continue;
        }

        const alpha = Math.max(0.15, Math.min(1.0, proj.depth * 1.8));
        const hue = ((Math.floor(p.hue + time * 15 + proj.depthColor * 100) % 360) + 360) % 360;
        const radius = Math.max(1.5, p.size * proj.depth * (p.isVertex ? 7.0 : 4.5));

        offCtx.fillStyle = `hsla(${hue}, 85%, ${p.isVertex ? 80 : 55}%, ${alpha})`;
        offCtx.beginPath();
        offCtx.arc(proj.screenX, proj.screenY, radius, 0, Math.PI * 2);
        offCtx.fill();
      }

      offCtx.font = '22px "JetBrains Mono", monospace';
      offCtx.fillStyle = 'rgba(56, 189, 248, 0.6)';
      offCtx.fillText(`4D MANIFOLD PROJECTION [${currentMode.toUpperCase()}] — GAURANSH BANSAL`, 60, targetH - 60);

      const link = document.createElement('a');
      link.download = `4D_Manifold_4K_${currentMode}_${Date.now()}.png`;
      link.href = offCanvas.toDataURL('image/png');
      link.click();

      showToast('4K Render Exported (3840 x 2160)');
    }

    function syncPresetToURL() {
      const params = new URLSearchParams();
      params.set('mode', currentMode);
      params.set('xw', xwSpeed.toFixed(2));
      params.set('warp', warpFactor.toFixed(2));
      params.set('speed', timeSpeed.toFixed(2));
      window.location.hash = params.toString();
    }

    function loadPresetFromURL() {
      if (!window.location.hash) return;
      try {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        
        const mode = params.get('mode');
        if (mode && ['tesseract', 'hopf', 'schwarzschild', 'lorenz'].includes(mode)) {
          setMode(mode);
        }
        const xw = parseFloat(params.get('xw'));
        if (!isNaN(xw)) {
          xwSpeed = xw;
          document.getElementById('xwSlider').value = xw;
          document.getElementById('xwVal').innerText = xw.toFixed(1) + 'x';
        }
        const warp = parseFloat(params.get('warp'));
        if (!isNaN(warp)) {
          warpFactor = warp;
          document.getElementById('warpSlider').value = warp;
          document.getElementById('warpVal').innerText = warp.toFixed(1) + 'x';
        }
        const speed = parseFloat(params.get('speed'));
        if (!isNaN(speed)) {
          timeSpeed = speed;
          document.getElementById('speedSlider').value = speed;
          document.getElementById('speedVal').innerText = speed.toFixed(1) + 'x';
        }
      } catch (e) {
        console.warn('URL preset notice:', e);
      }
    }

    function copyShareLink() {
      syncPresetToURL();
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('Preset link copied to clipboard');
      }).catch(() => {
        showToast('Preset URL ready in address bar');
      });
    }

    function setMode(mode) {
      currentMode = mode;
      document.querySelectorAll('.preset-btn').forEach((b) => {
        b.classList.remove('bg-cyan-500/20', 'border-cyan-400/60', 'text-cyan-200');
        b.classList.add('bg-slate-800/60', 'border-slate-700/80', 'text-slate-300');
        if (b.dataset.mode === mode) {
          b.classList.add('bg-cyan-500/20', 'border-cyan-400/60', 'text-cyan-200');
          b.classList.remove('bg-slate-800/60', 'border-slate-700/80', 'text-slate-300');
        }
      });

      const labels = {
        tesseract: 'Tesseract (32 Edges)',
        hopf: 'Hopf Fibers (S3→S2)',
        schwarzschild: 'Black-hole Orbital Illustration',
        lorenz: 'Lorenz + 4D Embed'
      };
      const descriptions = {
        tesseract: 'Discrete 32-edge skeleton and 16 vertices of a 4D hypercube rotated across Euclidean planes.',
        hopf: 'Genuine Hopf fibration mapping S3 to S2 base sphere via interlocking S1 circular fibers.',
        schwarzschild: 'Stylized orbits with an ISCO marker at 3rₛ and prescribed plunge; motion and colors are illustrative.',
        lorenz: 'Canonical non-linear dynamical chaos system embedded into four-dimensional coordinate space.'
      };
      const invariants = {
        tesseract: 'SO(4) Euclidean',
        hopf: 'S3 Round Metric',
        schwarzschild: 'Illustrative ISCO marker',
        lorenz: 'Canonical Lorenz parameters'
      };

      document.getElementById('dimLabel').innerText = labels[currentMode] || currentMode;
      document.getElementById('manifoldDesc').innerText = descriptions[currentMode] || '';
      document.getElementById('invariantVal').innerText = invariants[currentMode] || '';
      
      initParticles();
      syncPresetToURL();
    }

    // --- Main Render Loop ---
    let lastTime = performance.now();
    let frameCount = 0;

    function render(now) {
      if (!now || isNaN(now)) now = performance.now();
      let dt = (now - lastTime) / 1000;
      if (isNaN(dt) || dt <= 0 || dt > 0.1) dt = 0.016;
      lastTime = now;
      time += dt * timeSpeed;
      frameCount++;

      ctx.fillStyle = 'rgba(3, 7, 18, 0.28)';
      ctx.fillRect(0, 0, width, height);

      rotXW += dt * 0.45 * xwSpeed * timeSpeed;
      rotYW += dt * 0.35 * xwSpeed * timeSpeed;
      rotXZ += dt * 0.2 * timeSpeed;

      if (frameCount % 4 === 0) {
        const pitch = Math.abs(Math.sin(rotXW)) * 0.5 + (singularityStrength * 0.5);
        modulateAudio(pitch);
      }

      if (currentMode === 'schwarzschild' || singularityActive) {
        const glowRadius = singularityActive ? 60 + singularityStrength * 80 : 45;
        const sX = singularityActive ? mouseX : width / 2;
        const sY = singularityActive ? mouseY : height / 2;

        const grad = ctx.createRadialGradient(sX, sY, 5, sX, sY, glowRadius * 2);
        grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
        grad.addColorStop(0.2, 'rgba(6, 182, 212, 0.6)');
        grad.addColorStop(0.6, 'rgba(99, 102, 241, 0.2)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sX, sY, glowRadius * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Direct high-performance particle rendering
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.update(dt);

        const displayPoint = currentMode === 'lorenz' ? {x:p.x/16,y:p.y/16,z:(p.z-25)/16,w:p.w} : p;
        const rotated = rotate4D(displayPoint, rotXY, rotXZ, rotXW, rotYZ, rotYW, rotZW);
        const proj = project4Dto2D(rotated, width, height);

        if (isNaN(proj.screenX) || isNaN(proj.screenY) || proj.screenX < -30 || proj.screenX > width + 30 || proj.screenY < -30 || proj.screenY > height + 30) {
          continue;
        }

        const depthClamped = Math.max(0.1, Math.min(2.5, proj.depth));
        const alpha = Math.max(0.15, Math.min(1.0, depthClamped * (p.isVertex ? 1.8 : 1.2)));
        const hue = ((Math.floor(p.hue + time * 15 + proj.depthColor * 100) % 360) + 360) % 360;
        const radius = Math.max(0.8, p.size * depthClamped * (p.isVertex ? 2.5 : 1.8));

        ctx.fillStyle = `hsla(${hue}, 85%, ${p.isVertex ? 75 : 55}%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(proj.screenX, proj.screenY, radius, 0, 6.28318);
        ctx.fill();
      }

      if (frameCount % 8 === 0) {
        if (currentMode === 'schwarzschild') {
          const rAvg = particles.length ? particles.reduce((sum,p)=>sum+(p.r || 0),0)/particles.length : 1.8;
          const rs = 0.6;
          const g_tt = -(1 - rs / rAvg).toFixed(3);
          const g_rr = (1 / (1 - rs / rAvg)).toFixed(3);
          document.getElementById('metricHeader').innerText = 'REFERENCE METRIC AT MEAN r (ILLUSTRATIVE MOTION):';
          document.getElementById('matrixDisplay').innerText = `g_tt = ${g_tt},  g_rr = ${g_rr},  r_s = ${rs} (scaled units)`;
        } else if (currentMode === 'hopf') {
          document.getElementById('metricHeader').innerText = 'HOPF MAP S^3 -> S^2:';
          document.getElementById('matrixDisplay').innerText = `|z_1|^2 + |z_2|^2 = 1.00,  S^1 fiber linked`;
        } else if (currentMode === 'tesseract') {
          document.getElementById('metricHeader').innerText = '4D EUCLIDEAN ROTATION SO(4):';
          document.getElementById('matrixDisplay').innerText = `R_{XW}=${(Math.cos(rotXW)).toFixed(2)}, R_{YW}=${(Math.cos(rotYW)).toFixed(2)}, R_{XZ}=${(Math.cos(rotXZ)).toFixed(2)}`;
        } else if (currentMode === 'lorenz') {
          document.getElementById('metricHeader').innerText = 'LORENZ DYNAMICAL SYSTEM:';
          document.getElementById('matrixDisplay').innerText = `\\sigma=10, \\rho=28, \\beta=2.67,  dimension not estimated here`;
        }
      }

      requestAnimationFrame(render);
    }

    // --- Interactive Event Listeners ---
    window.addEventListener('mousedown', (e) => {
      if (mobileLayout.matches && e.target !== canvas) return;
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('header') || e.target.closest('footer') || e.target.closest('a')) return;
      isMouseDown = true;
      singularityActive = true;
      singularityStrength = 1.0;
      mouseX = e.clientX - (mobileLayout.matches ? canvas.getBoundingClientRect().left : 0);
      mouseY = e.clientY - (mobileLayout.matches ? canvas.getBoundingClientRect().top : 0);
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX - (mobileLayout.matches ? canvas.getBoundingClientRect().left : 0);
      mouseY = e.clientY - (mobileLayout.matches ? canvas.getBoundingClientRect().top : 0);

      if (isMouseDown) {
        const dx = e.clientX - prevMouseX;
        const dy = e.clientY - prevMouseY;
        rotXZ += dx * 0.008;
        rotYZ += dy * 0.008;
        rotXY += (dx + dy) * 0.004;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      isMouseDown = false;
      singularityActive = false;
      singularityStrength = 0;
    });

    window.addEventListener('touchstart', (e) => {
      if (mobileLayout.matches && e.target !== canvas) return;
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('header') || e.target.closest('footer') || e.target.closest('a')) return;
      if (e.touches.length > 0) {
        isMouseDown = true;
        singularityActive = true;
        singularityStrength = 1.0;
        mouseX = e.touches[0].clientX - (mobileLayout.matches ? canvas.getBoundingClientRect().left : 0);
        mouseY = e.touches[0].clientY - (mobileLayout.matches ? canvas.getBoundingClientRect().top : 0);
        prevMouseX = mouseX;
        prevMouseY = mouseY;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0 && isMouseDown) {
        mouseX = e.touches[0].clientX - (mobileLayout.matches ? canvas.getBoundingClientRect().left : 0);
        mouseY = e.touches[0].clientY - (mobileLayout.matches ? canvas.getBoundingClientRect().top : 0);
        const dx = mouseX - prevMouseX;
        const dy = mouseY - prevMouseY;
        rotXZ += dx * 0.008;
        rotYZ += dy * 0.008;
        prevMouseX = mouseX;
        prevMouseY = mouseY;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isMouseDown = false;
      singularityActive = false;
      singularityStrength = 0;
    });

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMode(btn.dataset.mode);
      });
    });

    // Sliders
    document.getElementById('xwSlider').addEventListener('input', (e) => {
      xwSpeed = parseFloat(e.target.value);
      document.getElementById('xwVal').innerText = xwSpeed.toFixed(1) + 'x';
      syncPresetToURL();
    });

    document.getElementById('warpSlider').addEventListener('input', (e) => {
      warpFactor = parseFloat(e.target.value);
      document.getElementById('warpVal').innerText = warpFactor.toFixed(1) + 'x';
      syncPresetToURL();
    });

    document.getElementById('speedSlider').addEventListener('input', (e) => {
      timeSpeed = parseFloat(e.target.value);
      document.getElementById('speedVal').innerText = timeSpeed.toFixed(1) + 'x';
      syncPresetToURL();
    });

    document.getElementById('resetCamBtn').addEventListener('click', () => {
      rotXY = rotXZ = rotXW = rotYZ = rotYW = rotZW = 0;
      time = 0;
      warpFactor = 1.2;
      document.getElementById('warpSlider').value = 1.2;
      document.getElementById('warpVal').innerText = '1.2x';
      syncPresetToURL();
      showToast('Projection planes recentered');
    });


    document.getElementById('audioToggleBtn').addEventListener('click', toggleAudio);
    document.getElementById('snapshotBtn').addEventListener('click', export4KSnapshot);
    document.getElementById('shareBtn').addEventListener('click', copyShareLink);

    // Initial setup & start animation
    initParticles();
    loadPresetFromURL();
    requestAnimationFrame(render);
  