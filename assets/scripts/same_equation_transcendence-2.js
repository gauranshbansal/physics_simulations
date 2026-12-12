        // --- State Management ---
        const state = {
            t: 0,
            dt: 0.016,
            omega: 2.0,
            amplitude: 1.0,
            realm: 'representation',
            
            // Realm 1
            representationMode: 'real', // 'real', 'euler', 'u1'
            
            // Realm 2
            invariantMode: false,
            
            // Realm 3
            symRegime: 'perfect', // 'perfect', 'damped', 'driven', 'duffing'
            gamma: 0,
            force: 0,
            lambda: 0,
            symPos: 1.0,
            symVel: 0.0,

            // Realm 4
            numParticles: 1000,
            particles: [],

            // Realm 5
            audioActive: false,
            audioCtx: null,
            osc1: null,
            osc2: null,
            gainNode: null,
            lissajousRatioX: 1,
            lissajousRatioY: 1,

            // Realm 6
            fourierDecomposed: true,
            eigenmodeN: 1,

            // Realm 7
            coordLens: 'cartesian',
            userWorld: { var: 'Interstellar Plasma Density', inertia: 'Cloud Mass M', restore: 'Magnetic Pressure K' }
        };

        // --- WebAudio UI Button Click Sound Feedback Engine ---
        let uiAudioCtx = null;

        function playUiClickSound(type = 'click') {
            try {
                if (!uiAudioCtx) {
                    uiAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (uiAudioCtx.state === 'suspended') {
                    uiAudioCtx.resume();
                }
                const now = uiAudioCtx.currentTime;
                const osc = uiAudioCtx.createOscillator();
                const gain = uiAudioCtx.createGain();

                osc.type = 'sine';

                if (type === 'toggle') {
                    osc.frequency.setValueAtTime(800, now);
                    osc.frequency.exponentialRampToValueAtTime(2400, now + 0.03);
                    gain.gain.setValueAtTime(0.12, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
                    osc.connect(gain);
                    gain.connect(uiAudioCtx.destination);
                    osc.start(now);
                    osc.stop(now + 0.04);
                } else {
                    osc.frequency.setValueAtTime(1400, now);
                    osc.frequency.exponentialRampToValueAtTime(600, now + 0.02);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
                    osc.connect(gain);
                    gain.connect(uiAudioCtx.destination);
                    osc.start(now);
                    osc.stop(now + 0.025);
                }
            } catch(e) {}
        }

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('button, .color-swatch, .scribble-glow-toggle, .isolate-btn-small, input[type="range"]');
            if (btn) {
                const isToggle = btn.classList.contains('active') || (btn.id && (btn.id.includes('power') || btn.id.includes('theme') || btn.id.includes('music')));
                playUiClickSound(isToggle ? 'toggle' : 'click');
            }
        });

        // --- Matrix Background Rain Engine ---
        const matrixCanvas = document.getElementById('matrix-bg-canvas');
        const matrixCtx = matrixCanvas.getContext('2d');
        let matrixCols = [];

        function initMatrix() {
            matrixCanvas.width = window.innerWidth;
            matrixCanvas.height = window.innerHeight;
            const cols = Math.floor(matrixCanvas.width / 16);
            matrixCols = Array(cols).fill(0).map(() => Math.floor(Math.random() * -100));
        }

        function drawMatrix() {
            matrixCtx.fillStyle = 'rgba(3, 3, 5, 0.08)';
            matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
            matrixCtx.fillStyle = '#00ff66';
            matrixCtx.font = '14px "Share Tech Mono", monospace';

            const chars = '0123456789ABCDEFΣ∫∂d²/dt²ωuτΨz=Ae^{i\\phi}';
            for (let i = 0; i < matrixCols.length; i++) {
                const char = chars[Math.floor(Math.random() * chars.length)];
                matrixCtx.fillText(char, i * 16, matrixCols[i] * 16);
                if (matrixCols[i] * 16 > matrixCanvas.height && Math.random() > 0.975) matrixCols[i] = 0;
                matrixCols[i]++;
            }
        }

        // --- PROCEDURAL WEBAUDIO MATRIX SYNTHWAVE MUSIC SEQUENCER ---
        const matrixAudio = {
            active: false,
            ctx: null,
            timer: null,
            step: 0,
            tempo: 125, // BPM
            bassNotes: [55, 55, 65.41, 55, 73.42, 55, 82.41, 65.41], // A1, C2, D2, E2...
            leadNotes: [440, 523.25, 659.25, 783.99, 880, 1046.50, 987.77, 783.99],

            start: function() {
                if (!this.ctx) {
                    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
                this.active = true;
                this.step = 0;
                const intervalMs = (60 / this.tempo / 4) * 1000;
                this.timer = setInterval(() => this.tick(), intervalMs);
            },

            stop: function() {
                this.active = false;
                if (this.timer) {
                    clearInterval(this.timer);
                    this.timer = null;
                }
            },

            tick: function() {
                if (!this.ctx || !this.active) return;
                const now = this.ctx.currentTime;

                // 1. Kick / Sub Pulse
                if (this.step % 4 === 0) {
                    const kickOsc = this.ctx.createOscillator();
                    const kickGain = this.ctx.createGain();
                    kickOsc.type = 'sine';
                    kickOsc.frequency.setValueAtTime(130, now);
                    kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.08);
                    kickGain.gain.setValueAtTime(0.35, now);
                    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    kickOsc.connect(kickGain);
                    kickGain.connect(this.ctx.destination);
                    kickOsc.start(now);
                    kickOsc.stop(now + 0.12);
                }

                // 2. Resonant Arpeggiated Synth Bass
                const bassFreq = this.bassNotes[this.step % this.bassNotes.length];
                const bassOsc = this.ctx.createOscillator();
                const bassFilter = this.ctx.createBiquadFilter();
                const bassGain = this.ctx.createGain();

                bassOsc.type = 'sawtooth';
                bassOsc.frequency.setValueAtTime(bassFreq, now);

                bassFilter.type = 'lowpass';
                bassFilter.Q.setValueAtTime(5, now);
                bassFilter.frequency.setValueAtTime(1000, now);
                bassFilter.frequency.exponentialRampToValueAtTime(180, now + 0.1);

                bassGain.gain.setValueAtTime(0.2, now);
                bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

                bassOsc.connect(bassFilter);
                bassFilter.connect(bassGain);
                bassGain.connect(this.ctx.destination);
                bassOsc.start(now);
                bassOsc.stop(now + 0.12);

                // 3. Matrix Rain Arpeggiator Lead
                if (this.step % 2 === 0) {
                    const leadFreq = this.leadNotes[(this.step / 2) % this.leadNotes.length];
                    const leadOsc = this.ctx.createOscillator();
                    const leadFilter = this.ctx.createBiquadFilter();
                    const leadGain = this.ctx.createGain();

                    leadOsc.type = 'square';
                    leadOsc.frequency.setValueAtTime(leadFreq, now);

                    leadFilter.type = 'bandpass';
                    leadFilter.Q.setValueAtTime(3, now);
                    leadFilter.frequency.setValueAtTime(leadFreq * 1.5, now);

                    leadGain.gain.setValueAtTime(0.08, now);
                    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

                    leadOsc.connect(leadFilter);
                    leadFilter.connect(leadGain);
                    leadGain.connect(this.ctx.destination);
                    leadOsc.start(now);
                    leadOsc.stop(now + 0.1);
                }

                this.step++;
            }
        };

        function toggleMatrixMusic() {
            const btn = document.getElementById('btn-matrix-music');
            if (matrixAudio.active) {
                matrixAudio.stop();
                btn.classList.remove('active');
                btn.innerText = '🎵 Matrix Music (OFF)';
            } else {
                matrixAudio.start();
                btn.classList.add('active');
                btn.innerText = '🎵 Matrix Music (ON)';
            }
        }

        // --- Interactive Scribble & Floating Widget Engine ---
        const scribbleCanvas = document.getElementById('scribble-canvas');
        const scribbleCtx = scribbleCanvas.getContext('2d');
        const scribbleToolbar = document.getElementById('scribble-toolbar');
        const btnMinimize = document.getElementById('btn-scribble-minimize');
        const btnPower = document.getElementById('btn-scribble-power');

        const scribbleState = {
            active: false,
            mode: 'pen',
            color: '#38bdf8',
            size: 4,
            drawing: false,
            manualMinimized: true,
            history: [],
            lastX: 0, lastY: 0
        };

        function setScribbleActive(active) {
            scribbleState.active = active;
            document.body.classList.toggle('mode-scribbling', active);
            btnPower.classList.toggle('active', active);
            btnPower.innerText = active ? 'Active (ON)' : 'Activate';
            if (active) resizeScribbleCanvas();
        }

        function resizeScribbleCanvas() {
            const dpr = window.devicePixelRatio || 1;
            scribbleCanvas.width = Math.floor(window.innerWidth * dpr);
            scribbleCanvas.height = Math.floor(window.innerHeight * dpr);
            scribbleCtx.scale(dpr, dpr);
        }
        window.addEventListener('resize', () => { resizeScribbleCanvas(); initMatrix(); });

        btnPower.addEventListener('click', (e) => { e.stopPropagation(); setScribbleActive(!scribbleState.active); });
        btnMinimize.addEventListener('click', (e) => {
            e.stopPropagation();
            scribbleState.manualMinimized = !scribbleState.manualMinimized;
            scribbleToolbar.classList.toggle('minimized', scribbleState.manualMinimized);
            btnMinimize.innerText = scribbleState.manualMinimized ? '▶' : '◀';
        });

        scribbleToolbar.addEventListener('click', (e) => {
            if (scribbleState.manualMinimized && (scribbleToolbar.classList.contains('minimized') || e.target.closest('#scribble-mini-badge'))) {
                scribbleState.manualMinimized = false;
                scribbleToolbar.classList.remove('minimized');
                btnMinimize.innerText = '◀';
                if (!scribbleState.active) setScribbleActive(true);
            }
        });

        document.getElementById('btn-scribble-close').addEventListener('click', () => {
            setScribbleActive(false);
            scribbleState.manualMinimized = true;
            scribbleToolbar.classList.add('minimized');
            btnMinimize.innerText = '▶';
        });

        ['pen', 'highlighter', 'eraser'].forEach(tool => {
            document.getElementById(`tool-${tool}`).addEventListener('click', () => {
                scribbleState.mode = tool;
                ['pen', 'highlighter', 'eraser'].forEach(t => document.getElementById(`tool-${t}`).classList.remove('active'));
                document.getElementById(`tool-${tool}`).classList.add('active');
                if (!scribbleState.active) setScribbleActive(true);
            });
        });

        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', () => {
                document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                swatch.classList.add('active');
                scribbleState.color = swatch.getAttribute('data-color');
            });
        });

        document.getElementById('btn-scribble-undo').addEventListener('click', () => {
            if (scribbleState.history.length > 0) scribbleCtx.putImageData(scribbleState.history.pop(), 0, 0);
            else scribbleCtx.clearRect(0, 0, scribbleCanvas.width, scribbleCanvas.height);
        });

        document.getElementById('btn-scribble-clear').addEventListener('click', () => {
            scribbleCtx.clearRect(0, 0, scribbleCanvas.width, scribbleCanvas.height);
        });

        function getScribblePos(e) {
            return e.touches && e.touches.length > 0 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
        }

        scribbleCanvas.addEventListener('mousedown', (e) => {
            if (!scribbleState.active) return;
            scribbleState.drawing = true;
            const pos = getScribblePos(e);
            scribbleState.lastX = pos.x; scribbleState.lastY = pos.y;
        });

        scribbleCanvas.addEventListener('mousemove', (e) => {
            if (!scribbleState.active || !scribbleState.drawing) return;
            const pos = getScribblePos(e);
            scribbleCtx.save();
            scribbleCtx.lineCap = 'round'; scribbleCtx.lineJoin = 'round';
            if (scribbleState.mode === 'eraser') {
                scribbleCtx.globalCompositeOperation = 'destination-out'; scribbleCtx.lineWidth = 20;
            } else {
                scribbleCtx.globalCompositeOperation = 'source-over'; scribbleCtx.strokeStyle = scribbleState.color;
                scribbleCtx.lineWidth = scribbleState.mode === 'highlighter' ? 14 : 4;
                scribbleCtx.globalAlpha = scribbleState.mode === 'highlighter' ? 0.4 : 1.0;
                scribbleCtx.shadowBlur = 10; scribbleCtx.shadowColor = scribbleState.color;
            }
            scribbleCtx.beginPath(); scribbleCtx.moveTo(scribbleState.lastX, scribbleState.lastY);
            scribbleCtx.lineTo(pos.x, pos.y); scribbleCtx.stroke(); scribbleCtx.restore();
            scribbleState.lastX = pos.x; scribbleState.lastY = pos.y;
        });

        scribbleCanvas.addEventListener('mouseup', () => scribbleState.drawing = false);

        // --- Realm Switching Navigation ---
        function switchRealm(realmKey) {
            state.realm = realmKey;
            document.querySelectorAll('.realm-panel').forEach(p => p.style.display = 'none');
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            
            const targetPanel = document.getElementById(`realm-${realmKey}`);
            if (targetPanel) targetPanel.style.display = 'flex';
            event.target.classList.add('active');

            renderMath();
            setTimeout(resizeAllCanvases, 50);
        }

        // --- Math KaTeX Rendering ---
        function renderMath() {
            if (typeof katex === 'undefined') return;
            const kOpts = { throwOnError: false, displayMode: true };

            // Realm 1 Math
            const repDisplay = document.getElementById('rep-math-display');
            if (repDisplay) {
                if (state.representationMode === 'real') katex.render("u(t) = A \\cos(\\omega t + \\phi)", repDisplay, kOpts);
                else if (state.representationMode === 'euler') katex.render("u(t) = \\Re\\left(A e^{i(\\omega t + \\phi)}\\right)", repDisplay, kOpts);
                else katex.render("z(t) = A e^{i(\\omega t + \\phi)} \\in U(1) \\text{ Complex Phase Orbit}", repDisplay, kOpts);
            }

            // Realm 2 Math
            const invDisplay = document.getElementById('invariant-math-display');
            if (invDisplay) {
                if (state.invariantMode) katex.render("E = \\frac{1}{2}\\dot{u}^2 + \\frac{1}{2}u^2 = \\text{Const (Universal Phase Volume Invariant)}", invDisplay, kOpts);
                else katex.render("E = \\frac{1}{2}m\\dot{x}^2 + \\frac{1}{2}kx^2 = \\frac{1}{2}L I^2 + \\frac{q^2}{2C}", invDisplay, kOpts);
            }

            // Realm 3 Math
            const symDisplay = document.getElementById('sym-math-display');
            if (symDisplay) {
                if (state.symRegime === 'perfect') katex.render("\\ddot{u} + \\omega^2 u = 0 \\quad \\text{(Perfect Conserved Symmetry)}", symDisplay, kOpts);
                else if (state.symRegime === 'damped') katex.render("\\ddot{u} + 2\\gamma \\dot{u} + \\omega^2 u = 0 \\quad \\text{(Energy Dissipation Sink)}", symDisplay, kOpts);
                else if (state.symRegime === 'driven') katex.render("\\ddot{u} + 2\\gamma \\dot{u} + \\omega^2 u = F \\cos(\\Omega t) \\quad \\text{(Driven Resonance)}", symDisplay, kOpts);
                else katex.render("\\ddot{u} + \\omega^2 u + \\lambda u^3 = 0 \\quad \\text{(Anharmonic Duffing Chaos)}", symDisplay, kOpts);
            }

            // Realm 6 Math
            const fourierDisplay = document.getElementById('fourier-math-display');
            if (fourierDisplay) {
                katex.render("f(t) = a_0 + \\sum_{n=1}^N \\left[ a_n \\cos(n\\omega t) + b_n \\sin(n\\omega t) \\right] \\quad | \\quad \\psi_n(x) = \\sin\\left(\\frac{n\\pi x}{L}\\right)", fourierDisplay, kOpts);
            }

            // Epilogue Math
            const epilogueEq = document.getElementById('epilogue-eq-display');
            if (epilogueEq) katex.render("\\ddot{u} + u = 0", epilogueEq, kOpts);
        }

        // --- Realm 1 Controls ---
        function setRepresentation(mode) {
            state.representationMode = mode;
            document.querySelectorAll('#realm-representation .btn-action').forEach(b => b.classList.remove('active'));
            document.getElementById(`btn-rep-${mode}`).classList.add('active');
            renderMath();
        }

        // --- Realm 2 Controls ---
        function toggleInvariantMode() {
            state.invariantMode = !state.invariantMode;
            document.getElementById('btn-invariant-toggle').classList.toggle('active', state.invariantMode);
            renderMath();
        }

        // --- Realm 3 Controls & Integration ---
        function setSymmetryRegime(regime) {
            state.symRegime = regime;
            state.symPos = 1.0; state.symVel = 0.0;
            if (regime === 'perfect') { state.gamma = 0; state.force = 0; state.lambda = 0; }
            else if (regime === 'damped') { state.gamma = 0.15; state.force = 0; state.lambda = 0; }
            else if (regime === 'driven') { state.gamma = 0.08; state.force = 0.8; state.lambda = 0; }
            else if (regime === 'duffing') { state.gamma = 0.02; state.force = 0; state.lambda = 0.8; }

            document.getElementById('slider-gamma').value = state.gamma;
            document.getElementById('slider-force').value = state.force;
            document.getElementById('slider-lambda').value = state.lambda;
            updateSymParams();
            renderMath();
        }

        function updateSymParams() {
            state.gamma = parseFloat(document.getElementById('slider-gamma').value);
            state.force = parseFloat(document.getElementById('slider-force').value);
            state.lambda = parseFloat(document.getElementById('slider-lambda').value);
            document.getElementById('val-gamma').innerText = state.gamma.toFixed(2);
            document.getElementById('val-force').innerText = state.force.toFixed(2);
            document.getElementById('val-lambda').innerText = state.lambda.toFixed(2);
        }

        // --- Realm 4 Emergence Particle Initializer ---
        function setParticleCount(n) {
            state.numParticles = n;
            document.getElementById('particle-count-display').innerText = `N = ${n}`;
            initParticles();
        }

        function initParticles() {
            state.particles = [];
            for (let i = 0; i < state.numParticles; i++) {
                state.particles.push({
                    x: (Math.random() - 0.5) * 2,
                    v: (Math.random() - 0.5) * 2,
                    freq: state.omega + (Math.random() - 0.5) * 0.4,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        // --- Realm 5 WebAudio Beats Synthesizer ---
        function toggleAudio() {
            state.audioActive = !state.audioActive;
            const btn = document.getElementById('btn-audio-toggle');
            btn.classList.toggle('active', state.audioActive);
            btn.innerText = state.audioActive ? '🔊 Audio Synthesizer (ON)' : '🔊 Audio Synthesizer (OFF)';

            if (state.audioActive) {
                if (!state.audioCtx) {
                    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (state.audioCtx.state === 'suspended') state.audioCtx.resume();

                state.osc1 = state.audioCtx.createOscillator();
                state.osc2 = state.audioCtx.createOscillator();
                state.gainNode = state.audioCtx.createGain();

                state.osc1.type = 'sine';
                state.osc2.type = 'sine';
                state.osc1.frequency.setValueAtTime(220, state.audioCtx.currentTime); // A3
                state.osc2.frequency.setValueAtTime(224, state.audioCtx.currentTime); // 4Hz Beats

                state.gainNode.gain.setValueAtTime(0.15, state.audioCtx.currentTime);

                state.osc1.connect(state.gainNode);
                state.osc2.connect(state.gainNode);
                state.gainNode.connect(state.audioCtx.destination);

                state.osc1.start(); state.osc2.start();
            } else {
                if (state.osc1) { state.osc1.stop(); state.osc1.disconnect(); }
                if (state.osc2) { state.osc2.stop(); state.osc2.disconnect(); }
            }
        }

        function setLissajousRatio(rx, ry) {
            state.lissajousRatioX = rx;
            state.lissajousRatioY = ry;
        }

        // --- Realm 6 Controls ---
        function toggleFourierDecompose() {
            state.fourierDecomposed = !state.fourierDecomposed;
            document.getElementById('btn-fourier-toggle').classList.toggle('active', state.fourierDecomposed);
        }

        function setEigenmode(n) {
            state.eigenmodeN = n;
        }

        // --- Realm 7 Controls ---
        function setCoordinateLens(lens) {
            state.coordLens = lens;
        }

        function synthesizeUserWorld() {
            state.userWorld.var = document.getElementById('world-var').value || 'Custom State';
            state.userWorld.inertia = document.getElementById('world-inertia').value || 'Inertia M';
            state.userWorld.restore = document.getElementById('world-restore').value || 'Restoring K';
            document.getElementById('user-world-name').innerText = state.userWorld.var;
        }

        // --- CANVAS RENDERERS ---
        function resizeAllCanvases() {
            document.querySelectorAll('canvas').forEach(c => {
                if (c.parentElement && c.id !== 'scribble-canvas' && c.id !== 'matrix-bg-canvas') {
                    const rect = c.parentElement.getBoundingClientRect();
                    const dpr = window.devicePixelRatio || 1;
                    c.width = Math.floor(rect.width * dpr);
                    c.height = Math.floor(rect.height * dpr);
                }
            });
        }

        // 1. Render Realm 1
        function renderRealm1() {
            const cPhys = document.getElementById('canvas-rep-phys');
            const cMath = document.getElementById('canvas-rep-math');
            if (!cPhys || !cMath) return;
            const ctxP = cPhys.getContext('2d');
            const ctxM = cMath.getContext('2d');
            const wP = cPhys.width, hP = cPhys.height;
            const wM = cMath.width, hM = cMath.height;

            ctxP.clearRect(0, 0, wP, hP); ctxM.clearRect(0, 0, wM, hM);

            const pos = Math.cos(state.omega * state.t);
            const vel = -state.omega * Math.sin(state.omega * state.t);

            // Physical Spring Renders
            const cxP = wP / 2, cyP = hP / 2;
            const massX = cxP + pos * (wP * 0.3);
            ctxP.strokeStyle = '#a855f7'; ctxP.lineWidth = 3;
            ctxP.beginPath(); ctxP.moveTo(cxP - wP*0.3, cyP); ctxP.lineTo(massX, cyP); ctxP.stroke();
            ctxP.fillStyle = '#06b6d4'; ctxP.beginPath(); ctxP.arc(massX, cyP, 20, 0, Math.PI*2); ctxP.fill();

            // Mathematical State Renders
            const cxM = wM / 2, cyM = hM / 2;
            ctxM.strokeStyle = '#334'; ctxM.lineWidth = 1;
            ctxM.beginPath(); ctxM.moveTo(cxM - 100, cyM); ctxM.lineTo(cxM + 100, cyM); ctxM.moveTo(cxM, cyM - 100); ctxM.lineTo(cxM, cyM + 100); ctxM.stroke();

            if (state.representationMode === 'real') {
                // 1D Position Wave
                ctxM.strokeStyle = '#10b981'; ctxM.lineWidth = 2;
                ctxM.beginPath(); ctxM.arc(cxM + pos * 80, cyM, 8, 0, Math.PI*2); ctxM.fill();
            } else if (state.representationMode === 'euler') {
                // Euler Phasor Vector
                ctxM.strokeStyle = '#a855f7'; ctxM.lineWidth = 3;
                ctxM.beginPath(); ctxM.moveTo(cxM, cyM); ctxM.lineTo(cxM + pos * 80, cyM + vel * 40); ctxM.stroke();
                ctxM.fillStyle = '#a855f7'; ctxM.beginPath(); ctxM.arc(cxM + pos * 80, cyM + vel * 40, 6, 0, Math.PI*2); ctxM.fill();
            } else {
                // Complex U(1) Circle Orbit
                ctxM.strokeStyle = 'rgba(6, 182, 212, 0.4)'; ctxM.lineWidth = 2;
                ctxM.beginPath(); ctxM.arc(cxM, cyM, 80, 0, Math.PI*2); ctxM.stroke();
                ctxM.fillStyle = '#06b6d4'; ctxM.beginPath();
                ctxM.arc(cxM + 80 * Math.cos(state.omega * state.t), cyM - 80 * Math.sin(state.omega * state.t), 8, 0, Math.PI*2);
                ctxM.fill();
            }
        }

        // 2. Render Realm 2 Phase Space Orbits & Invariants
        function renderRealm2() {
            const cReal = document.getElementById('canvas-phase-real');
            const cOrbit = document.getElementById('canvas-phase-orbit');
            if (!cReal || !cOrbit) return;
            const ctxR = cReal.getContext('2d'); const ctxO = cOrbit.getContext('2d');
            const w = cReal.width, h = cReal.height;

            ctxR.clearRect(0, 0, w, h); ctxO.clearRect(0, 0, w, h);

            const x = Math.cos(state.omega * state.t);
            const p = -Math.sin(state.omega * state.t);

            // Real Time Series
            ctxR.strokeStyle = state.invariantMode ? '#10b981' : '#38bdf8'; ctxR.lineWidth = 2;
            ctxR.beginPath();
            for (let px = 0; px < w; px += 3) {
                let tVal = state.t - (w - px) * 0.02;
                let yVal = h/2 - Math.cos(state.omega * tVal) * (h * 0.35);
                if (px === 0) ctxR.moveTo(px, yVal); else ctxR.lineTo(px, yVal);
            }
            ctxR.stroke();

            // Phase Space Orbit (x vs p)
            const cx = w/2, cy = h/2;
            ctxO.strokeStyle = state.invariantMode ? '#10b981' : '#a855f7'; ctxO.lineWidth = state.invariantMode ? 4 : 2;
            ctxO.beginPath(); ctxO.arc(cx, cy, h * 0.35, 0, Math.PI*2); ctxO.stroke();

            ctxO.fillStyle = '#fff'; ctxO.beginPath(); ctxO.arc(cx + x * (h * 0.35), cy + p * (h * 0.35), 6, 0, Math.PI*2); ctxO.fill();
        }

        // 3. Render Realm 3 Symmetry Breaking
        function renderRealm3() {
            const cSym = document.getElementById('canvas-sym-phase');
            if (!cSym) return;
            const ctx = cSym.getContext('2d');
            const w = cSym.width, h = cSym.height;

            ctx.clearRect(0, 0, w, h);

            // RK4 Numerical Integration for Damped/Driven/Duffing Oscillator
            let dt = 0.016;
            let accel = -state.omega * state.omega * state.symPos - 2 * state.gamma * state.symVel + state.force * Math.cos(state.omega * state.t) - state.lambda * Math.pow(state.symPos, 3);
            state.symVel += accel * dt;
            state.symPos += state.symVel * dt;

            // Draw Phase Space Trajectory
            const cx = w/2, cy = h/2;
            ctx.strokeStyle = state.symRegime === 'duffing' ? '#f43f5e' : (state.symRegime === 'perfect' ? '#10b981' : '#f59e0b');
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx + state.symPos * 60, cy - state.symVel * 30, 4, 0, Math.PI*2);
            ctx.fill();
        }

        // 4. Render Realm 4 Emergence
        function renderRealm4() {
            const cMicro = document.getElementById('canvas-micro-ensemble');
            const cMacro = document.getElementById('canvas-macro-order');
            if (!cMicro || !cMacro) return;
            const ctxMi = cMicro.getContext('2d'); const ctxMa = cMacro.getContext('2d');
            const w = cMicro.width, h = cMicro.height;

            ctxMi.clearRect(0, 0, w, h); ctxMa.clearRect(0, 0, w, h);

            let sumX = 0;
            ctxMi.fillStyle = 'rgba(56, 189, 248, 0.6)';
            state.particles.forEach(p => {
                let px = w/2 + Math.cos(p.freq * state.t + p.phase) * (w * 0.4);
                let py = h/2 + Math.sin(p.freq * state.t + p.phase) * (h * 0.3);
                sumX += Math.cos(p.freq * state.t + p.phase);
                ctxMi.fillRect(px, py, 2, 2);
            });

            const macroU = sumX / state.particles.length;

            // Macro Order Parameter Waveform
            ctxMa.strokeStyle = '#10b981'; ctxMa.lineWidth = 3;
            ctxMa.beginPath();
            for (let px = 0; px < w; px += 3) {
                let tVal = state.t - (w - px) * 0.02;
                let uVal = h/2 - Math.cos(state.omega * tVal) * macroU * (h * 0.35);
                if (px === 0) ctxMa.moveTo(px, uVal); else ctxMa.lineTo(px, uVal);
            }
            ctxMa.stroke();
        }

        // 5. Render Realm 5 Audio Beats & Lissajous
        function renderRealm5() {
            const cBeats = document.getElementById('canvas-audio-beats');
            const cLiss = document.getElementById('canvas-lissajous');
            if (!cBeats || !cLiss) return;
            const ctxB = cBeats.getContext('2d'); const ctxL = cLiss.getContext('2d');
            const w = cBeats.width, h = cBeats.height;

            ctxB.clearRect(0, 0, w, h); ctxL.clearRect(0, 0, w, h);

            // Beats Waveform
            ctxB.strokeStyle = '#06b6d4'; ctxB.lineWidth = 2;
            ctxB.beginPath();
            for (let px = 0; px < w; px += 2) {
                let tVal = state.t - (w - px) * 0.02;
                let beatY = h/2 - (Math.cos(2.0 * tVal) + Math.cos(2.2 * tVal)) * (h * 0.2);
                if (px === 0) ctxB.moveTo(px, beatY); else ctxB.lineTo(px, beatY);
            }
            ctxB.stroke();

            // Lissajous Parametric Figure
            ctxL.strokeStyle = '#a855f7'; ctxL.lineWidth = 2;
            ctxL.beginPath();
            for (let step = 0; step < 500; step++) {
                let tVal = (step / 500) * Math.PI * 4;
                let lx = w/2 + Math.sin(state.lissajousRatioX * tVal) * (w * 0.35);
                let ly = h/2 + Math.sin(state.lissajousRatioY * tVal + state.t) * (h * 0.35);
                if (step === 0) ctxL.moveTo(lx, ly); else ctxL.lineTo(lx, ly);
            }
            ctxL.stroke();
        }

        // 6. Render Realm 6 Fourier Lens & Eigenmodes
        function renderRealm6() {
            const cFour = document.getElementById('canvas-fourier-modes');
            const cEigen = document.getElementById('canvas-spatial-eigenmodes');
            if (!cFour || !cEigen) return;
            const ctxF = cFour.getContext('2d'); const ctxE = cEigen.getContext('2d');
            const w = cFour.width, h = cFour.height;

            ctxF.clearRect(0, 0, w, h); ctxE.clearRect(0, 0, w, h);

            // Fourier Decomposition Modes
            ctxF.strokeStyle = '#f59e0b'; ctxF.lineWidth = 2;
            ctxF.beginPath();
            for (let px = 0; px < w; px += 2) {
                let tVal = state.t - (w - px) * 0.02;
                let fy = h/2;
                if (state.fourierDecomposed) {
                    fy -= (Math.sin(state.omega * tVal) + 0.33 * Math.sin(3 * state.omega * tVal) + 0.2 * Math.sin(5 * state.omega * tVal)) * (h * 0.3);
                } else {
                    fy -= Math.sin(state.omega * tVal) * (h * 0.3);
                }
                if (px === 0) ctxF.moveTo(px, fy); else ctxF.lineTo(px, fy);
            }
            ctxF.stroke();

            // Spatial Eigenmode Across String/Pipe/Box
            const n = state.eigenmodeN;
            ctxE.strokeStyle = '#10b981'; ctxE.lineWidth = 3;
            ctxE.beginPath();
            for (let px = 0; px < w; px += 2) {
                let xNorm = px / w;
                let ey = h/2 - Math.sin(n * Math.PI * xNorm) * Math.cos(state.omega * state.t) * (h * 0.35);
                if (px === 0) ctxE.moveTo(px, ey); else ctxE.lineTo(px, ey);
            }
            ctxE.stroke();
        }

        // 7. Render Realm 7 User World Simulation
        function renderRealm7() {
            const cWorld = document.getElementById('canvas-user-world');
            if (!cWorld) return;
            const ctxW = cWorld.getContext('2d');
            const w = cWorld.width, h = cWorld.height;

            ctxW.clearRect(0, 0, w, h);

            ctxW.strokeStyle = '#a855f7'; ctxW.lineWidth = 3;
            ctxW.beginPath();
            for (let px = 0; px < w; px += 3) {
                let tVal = state.t - (w - px) * 0.02;
                let wy = h/2 - Math.cos(state.omega * tVal) * (h * 0.35);
                if (px === 0) ctxW.moveTo(px, wy); else ctxW.lineTo(px, wy);
            }
            ctxW.stroke();
        }

        // --- Main Animation Loop ---
        function animate() {
            state.t += state.dt;

            drawMatrix();
            if (state.realm === 'representation') renderRealm1();
            else if (state.realm === 'phase-space') renderRealm2();
            else if (state.realm === 'symmetry-breaking') renderRealm3();
            else if (state.realm === 'emergence') renderRealm4();
            else if (state.realm === 'audio-visual') renderRealm5();
            else if (state.realm === 'fourier-eigen') renderRealm6();
            else if (state.realm === 'epistemology') renderRealm7();

            requestAnimationFrame(animate);
        }

        window.onload = () => {
            initMatrix();
            initParticles();
            resizeAllCanvases();
            renderMath();
            animate();
        };
    