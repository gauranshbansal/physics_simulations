    const state = {
      r: 3.679,
      x: 0.5,
      history: [],
      maxHistory: 50,
      isPlaying: false,
      isSweeping: false,
      sweepDirection: 1,
      tempo: 15,
      lastIterTime: 0,
      scaleType: 'pentatonic_minor',
      waveType: 'sawtooth',
      decay: 0.4,
      baseMidi: 36,
      octaves: 4,
      lambda: 0,
      bifurcationRendered: false,
    };

    const SCALES = {
      chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      pentatonic_minor: [0, 3, 5, 7, 10],
      pentatonic_major: [0, 2, 4, 7, 9],
      whole_tone: [0, 2, 4, 6, 8, 10]
    };

    const els = {
      overlay: document.getElementById('start-overlay'),
      btnInit: document.getElementById('btn-init'),
      btnPlay: document.getElementById('btn-play'),
      btnStep: document.getElementById('btn-step'),
      btnSweep: document.getElementById('btn-sweep'),
      btnReset: document.getElementById('btn-reset'),
      rSlider: document.getElementById('r-slider'),
      rDisplay: document.getElementById('r-value-display'),
      xDisplay: document.getElementById('current-x'),
      lambdaDisplay: document.getElementById('lambda-display'),
      lambdaMarker: document.getElementById('lambda-marker'),
      scaleSelect: document.getElementById('setting-scale'),
      waveSelect: document.getElementById('setting-wave'),
      tempoSlider: document.getElementById('setting-tempo'),
      tempoVal: document.getElementById('tempo-val'),
      decaySlider: document.getElementById('setting-decay'),
      decayVal: document.getElementById('decay-val'),
      pianoContainer: document.getElementById('piano-container'),
      bifCtx: document.getElementById('bifurcation-canvas').getContext('2d'),
      bifOverlayCtx: document.getElementById('bifurcation-overlay').getContext('2d'),
      phaseCtx: document.getElementById('phase-canvas').getContext('2d'),
      waveCtx: document.getElementById('waveform-canvas').getContext('2d'),
      regimes: {
        stable: document.getElementById('regime-stable'),
        p2: document.getElementById('regime-p2'),
        p4: document.getElementById('regime-p4'),
        chaos: document.getElementById('regime-chaos')
      }
    };

    let audioCtx, masterGain, analyser;

    function initAudio() {
      if (audioCtx) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.45;
      const delay = audioCtx.createDelay();
      delay.delayTime.value = 0.33;
      const feedback = audioCtx.createGain();
      feedback.gain.value = 0.28;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      masterGain.connect(filter);
      filter.connect(audioCtx.destination);
      masterGain.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(filter);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      filter.connect(analyser);
    }

    function mtof(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function logistic(x, r) {
      return r * x * (1 - x);
    }

    function computeLyapunov(r) {
      let x = 0.5;
      let sum = 0;
      let count = 0;
      for (let i = 0; i < 900; i++) {
        x = logistic(x, r);
        if (i > 200) {
          const d = Math.abs(r * (1 - 2 * x));
          if (d > 1e-12) {
            sum += Math.log(d);
            count++;
          }
        }
      }
      return count ? sum / count : 0;
    }

    function mapXToMidi(x) {
      const scale = SCALES[state.scaleType];
      const totalNotes = scale.length * state.octaves;
      const clampedX = Math.max(0, Math.min(0.999, x));
      const noteIndex = Math.floor(clampedX * totalNotes);
      const octaveOffset = Math.floor(noteIndex / scale.length);
      const scaleNote = scale[noteIndex % scale.length];
      return state.baseMidi + (octaveOffset * 12) + scaleNote;
    }

    function playDynamicNote(x, prevX) {
      if (!audioCtx) return -1;
      const midiNote = mapXToMidi(x);
      const freq = mtof(midiNote);
      const velocity = Math.abs(x - prevX);
      const chaos = Math.max(0, state.lambda);
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      const noteFilter = audioCtx.createBiquadFilter();
      osc.type = state.waveType;
      osc.frequency.value = freq;
      osc.detune.value = chaos * 90;
      noteFilter.type = 'lowpass';
      noteFilter.frequency.value = 450 + (velocity * 4200) + chaos * 1200;
      noteFilter.Q.value = 4 + chaos * 8;
      const now = audioCtx.currentTime;
      const attack = 0.018;
      const decayTime = state.decay;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.22 + (velocity * 0.5), now + attack);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + attack + decayTime);
      osc.connect(noteFilter);
      noteFilter.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + attack + decayTime + 0.1);
      return midiNote;
    }

    function dpr() {
      return Math.min(window.devicePixelRatio || 1, 2);
    }

    function resizeOne(canvas) {
      const rect = canvas.parentElement.getBoundingClientRect();
      const ratio = dpr();
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      const ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return { w: rect.width, h: rect.height };
    }

    function resizeCanvases() {
      [els.bifCtx.canvas, els.bifOverlayCtx.canvas, els.phaseCtx.canvas, els.waveCtx.canvas].forEach(resizeOne);
      state.bifurcationRendered = false;
    }
    window.addEventListener('resize', resizeCanvases);

    const bifContainer = document.getElementById('bifurcation-container');
    if (bifContainer) {
      const handleBifInteract = (e) => {
        const rect = bifContainer.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        state.r = 2.5 + ratio * (4.0 - 2.5);
        els.rSlider.value = state.r;
        updateUIIndicators();
      };
      let isBifDragging = false;
      bifContainer.addEventListener('mousedown', (e) => { isBifDragging = true; handleBifInteract(e); });
      window.addEventListener('mousemove', (e) => { if (isBifDragging) handleBifInteract(e); });
      window.addEventListener('mouseup', () => { isBifDragging = false; });
      bifContainer.addEventListener('touchstart', (e) => { isBifDragging = true; handleBifInteract(e); }, { passive: true });
      bifContainer.addEventListener('touchmove', (e) => { if (isBifDragging) handleBifInteract(e); }, { passive: true });
      window.addEventListener('touchend', () => { isBifDragging = false; });
    }

    function mapToCanvas(val, minVal, maxVal, minCoord, maxCoord) {
      return minCoord + (val - minVal) / (maxVal - minVal) * (maxCoord - minCoord);
    }

    function getColorForValue(val) {
      return `hsl(${val * 280}, 100%, 60%)`;
    }

    function drawBifurcationBackground() {
      if (state.bifurcationRendered) return;
      const cvs = els.bifCtx.canvas;
      const ctx = els.bifCtx;
      const width = cvs.width / dpr();
      const height = cvs.height / dpr();
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height); ctx.lineTo(width, height);
      ctx.moveTo(0, 0); ctx.lineTo(0, height);
      ctx.stroke();
      const rMin = 2.5, rMax = 4.0;
      for (let px = 0; px < width; px++) {
        const r = rMin + (px / width) * (rMax - rMin);
        let x = 0.5;
        for (let i = 0; i < 220; i++) x = logistic(x, r);
        const hue = mapToCanvas(r, 2.5, 4.0, 220, 0);
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, 0.18)`;
        for (let i = 0; i < 110; i++) {
          x = logistic(x, r);
          ctx.fillRect(px, height - (x * height), 1, 1);
        }
      }
      state.bifurcationRendered = true;
    }

    function drawBifurcationOverlay() {
      const cvs = els.bifOverlayCtx.canvas;
      const ctx = els.bifOverlayCtx;
      const width = cvs.width / dpr();
      const height = cvs.height / dpr();
      ctx.clearRect(0, 0, width, height);
      const px = mapToCanvas(state.r, 2.5, 4.0, 0, width);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
      ctx.setLineDash([]);
      const py = height - (state.x * height);
      ctx.fillStyle = '#fff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#fff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function drawPhaseSpace() {
      const cvs = els.phaseCtx.canvas;
      const ctx = els.phaseCtx;
      const w = cvs.width / dpr();
      const h = cvs.height / dpr();
      const padding = 20;
      const plotW = w - padding * 2;
      const plotH = h - padding * 2;
      ctx.clearRect(0, 0, w, h);
      const sx = (val) => padding + val * plotW;
      const sy = (val) => padding + plotH - (val * plotH);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx(0), sy(0)); ctx.lineTo(sx(1), sy(1));
      ctx.stroke();
      ctx.strokeStyle = '#555';
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const px = i / 120;
        const py = logistic(px, state.r);
        if (i === 0) ctx.moveTo(sx(px), sy(py));
        else ctx.lineTo(sx(px), sy(py));
      }
      ctx.stroke();
      if (state.history.length > 1) {
        ctx.lineWidth = 1.5;
        let currX = state.history[0];
        for (let i = 1; i < state.history.length; i++) {
          const nextX = state.history[i];
          const alpha = i / state.history.length;
          ctx.strokeStyle = getColorForValue(nextX);
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(sx(currX), sy(currX));
          ctx.lineTo(sx(currX), sy(nextX));
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx(currX), sy(nextX));
          ctx.lineTo(sx(nextX), sy(nextX));
          ctx.stroke();
          currX = nextX;
        }
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 10;
        ctx.shadowColor = getColorForValue(currX);
        ctx.beginPath();
        ctx.arc(sx(currX), sy(currX), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    function drawWaveform() {
      const cvs = els.waveCtx.canvas;
      const ctx = els.waveCtx;
      const w = cvs.width / dpr();
      const h = cvs.height / dpr();
      ctx.clearRect(0, 0, w, h);
      if (!analyser) {
        ctx.strokeStyle = '#3b82f6';
        ctx.beginPath();
        for (let i = 0; i < w; i++) {
          const y = h / 2 + Math.sin(i * 0.06) * h * 0.18;
          if (i === 0) ctx.moveTo(i, y); else ctx.lineTo(i, y);
        }
        ctx.stroke();
        return;
      }
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteTimeDomainData(dataArray);
      let color = '#3b82f6';
      if (state.r >= 3.57) color = '#ef4444';
      else if (state.r >= 3.45) color = '#eab308';
      else if (state.r >= 3.0) color = '#10b981';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sliceWidth = w / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * h / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.stroke();
    }

    function generatePiano() {
      els.pianoContainer.innerHTML = '';
      const totalKeys = state.octaves * 12;
      let html = '';
      for (let i = 0; i < totalKeys; i++) {
        const midi = state.baseMidi + i;
        const isBlack = [1, 3, 6, 8, 10].includes(midi % 12);
        const color = getColorForValue(i / totalKeys);
        html += `<div class="piano-key ${isBlack ? 'black' : 'white'}" id="key-${midi}" style="color: ${color}"></div>`;
      }
      els.pianoContainer.innerHTML = html;
    }

    function highlightKey(midiNote) {
      document.querySelectorAll('.piano-key.active').forEach(k => k.classList.remove('active'));
      const key = document.getElementById(`key-${midiNote}`);
      if (key) {
        key.classList.add('active');
        setTimeout(() => key.classList.remove('active'), 100);
      }
    }

    function updateUIIndicators() {
      state.lambda = computeLyapunov(state.r);
      els.rDisplay.innerText = state.r.toFixed(3);
      els.xDisplay.innerText = state.x.toFixed(4);
      els.lambdaDisplay.innerText = state.lambda.toFixed(4);
      els.lambdaMarker.style.left = `${Math.max(0, Math.min(100, ((state.lambda + 1) / 2) * 100))}%`;
      Object.values(els.regimes).forEach(el => el.style.opacity = '0.3');
      if (state.r < 3.0) els.regimes.stable.style.opacity = '1';
      else if (state.r < 3.449) els.regimes.p2.style.opacity = '1';
      else if (state.r < 3.569) els.regimes.p4.style.opacity = '1';
      else els.regimes.chaos.style.opacity = '1';
      els.btnSweep.classList.toggle('active', state.isSweeping);
      if (state.isPlaying) {
        els.btnPlay.classList.add('active');
        els.btnPlay.innerHTML = '<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
      } else {
        els.btnPlay.classList.remove('active');
        els.btnPlay.innerHTML = '<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      }
    }

    function iterateSystem() {
      const prevX = state.x;
      state.x = logistic(state.x, state.r);
      state.history.push(state.x);
      if (state.history.length > state.maxHistory) state.history.shift();
      const playedMidi = playDynamicNote(state.x, prevX);
      if (playedMidi > 0) highlightKey(playedMidi);
    }

    function animationLoop(timestamp) {
      if (state.isSweeping && state.isPlaying) {
        state.r += state.sweepDirection * 0.0008;
        if (state.r >= 4 || state.r <= 2.5) state.sweepDirection *= -1;
        state.r = Math.max(2.5, Math.min(4, state.r));
        els.rSlider.value = state.r;
      }
      if (state.isPlaying) {
        const msPerBeat = 1000 / state.tempo;
        if (timestamp - state.lastIterTime > msPerBeat) {
          iterateSystem();
          state.lastIterTime = timestamp;
          updateUIIndicators();
        }
      }
      drawBifurcationBackground();
      drawBifurcationOverlay();
      drawPhaseSpace();
      drawWaveform();
      requestAnimationFrame(animationLoop);
    }

    els.btnInit.addEventListener('click', () => {
      initAudio();
      audioCtx.resume();
      els.overlay.style.display = 'none';
      generatePiano();
      resizeCanvases();
      state.history = [state.x];
      updateUIIndicators();
      requestAnimationFrame(animationLoop);
    });

    els.btnPlay.addEventListener('click', () => {
      if (audioCtx?.state === 'suspended') audioCtx.resume();
      state.isPlaying = !state.isPlaying;
      state.lastIterTime = performance.now();
      updateUIIndicators();
    });

    els.btnStep.addEventListener('click', () => {
      if (audioCtx?.state === 'suspended') audioCtx.resume();
      state.isPlaying = false;
      iterateSystem();
      updateUIIndicators();
    });

    els.btnSweep.addEventListener('click', () => {
      state.isSweeping = !state.isSweeping;
      updateUIIndicators();
    });

    els.btnReset.addEventListener('click', () => {
      state.x = 0.5;
      state.history = [state.x];
      updateUIIndicators();
    });

    els.rSlider.addEventListener('input', (e) => {
      state.r = parseFloat(e.target.value);
      updateUIIndicators();
    });

    els.scaleSelect.addEventListener('change', (e) => { state.scaleType = e.target.value; });
    els.waveSelect.addEventListener('change', (e) => { state.waveType = e.target.value; });
    els.tempoSlider.addEventListener('input', (e) => {
      state.tempo = parseInt(e.target.value, 10);
      els.tempoVal.innerText = state.tempo;
    });
    els.decaySlider.addEventListener('input', (e) => {
      state.decay = parseFloat(e.target.value);
      els.decayVal.innerText = Math.round(state.decay * 100) + '%';
    });

    resizeCanvases();
    generatePiano();
    state.history = [state.x];
    updateUIIndicators();
    drawBifurcationBackground();
    drawBifurcationOverlay();
    drawPhaseSpace();
    drawWaveform();
  