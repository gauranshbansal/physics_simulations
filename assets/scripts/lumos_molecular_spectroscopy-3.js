        /**
         * ============================================================================
         * UTILITY: ProceduralTextures
         * Generates cached, physically plausible procedural textures for dark walnut,
         * slate blackboard, stone walls, brushed metal, crystalline facets, parchment,
         * and soft radial glow sprites.
         * ============================================================================
         */
        class ProceduralTextures {
            static _cache = {};

            static createWoodTexture(baseHex = '#24160e', grainHex = '#0d0704', w = 256, h = 256) {
                const key = `wood_${baseHex}_${grainHex}_${w}_${h}`;
                if (this._cache[key]) return this._cache[key];

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = baseHex;
                ctx.fillRect(0, 0, w, h);

                ctx.strokeStyle = grainHex;
                ctx.globalAlpha = 0.28;
                for (let i = 0; i < 90; i++) {
                    ctx.lineWidth = 1 + Math.random() * 2.5;
                    ctx.beginPath();
                    const yStart = Math.random() * h;
                    ctx.moveTo(0, yStart);
                    for (let x = 0; x <= w; x += 32) {
                        const yOffset = Math.sin(x * 0.03 + i) * 4 + (Math.random() - 0.5) * 2;
                        ctx.lineTo(x, yStart + yOffset);
                    }
                    ctx.stroke();
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                this._cache[key] = tex;
                return tex;
            }

            static createSlateBlackboardTexture(w = 512, h = 256) {
                const key = `slate_${w}_${h}`;
                if (this._cache[key]) return this._cache[key];

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#151716';
                ctx.fillRect(0, 0, w, h);

                // Subtle slate surface grain
                for (let i = 0; i < 1200; i++) {
                    const x = Math.random() * w;
                    const y = Math.random() * h;
                    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.12)';
                    ctx.fillRect(x, y, 2, 2);
                }

                // Subtle chalk dust around the outer border edges (strictly blank interior)
                const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.55);
                grad.addColorStop(0, 'rgba(235, 228, 213, 0.0)');
                grad.addColorStop(1, 'rgba(235, 228, 213, 0.09)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);

                const tex = new THREE.CanvasTexture(canvas);
                this._cache[key] = tex;
                return tex;
            }

            static createStoneWallTexture(w = 512, h = 512) {
                const key = `stone_${w}_${h}`;
                if (this._cache[key]) return this._cache[key];

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#1b1815';
                ctx.fillRect(0, 0, w, h);

                const rows = 8;
                const cols = 4;
                const rowH = h / rows;
                const colW = w / cols;

                for (let r = 0; r < rows; r++) {
                    const offset = (r % 2) * (colW * 0.5);
                    for (let c = -1; c <= cols; c++) {
                        const x = c * colW + offset;
                        const y = r * rowH;
                        const shade = 22 + Math.floor(Math.random() * 14);
                        ctx.fillStyle = `rgb(${shade + 4}, ${shade + 1}, ${shade - 2})`;
                        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
                    }
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                this._cache[key] = tex;
                return tex;
            }

            // Snowy-owl plumage: near-white with sparse dark bars. `shaft` adds a feather midrib + barbs.
            static createOwlFeatherTexture(w = 256, h = 256, shaft = false) {
                const key = `owl_${w}_${h}_${shaft}`;
                if (this._cache[key]) return this._cache[key];

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#f6f3ec';
                ctx.fillRect(0, 0, w, h);
                for (let i = 0; i < 260; i++) {
                    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(210,200,185,0.10)' : 'rgba(255,255,255,0.12)';
                    ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 1 + Math.random() * 3);
                }

                if (shaft) {
                    ctx.strokeStyle = 'rgba(120,105,90,0.16)';
                    ctx.lineWidth = 1;
                    for (let x = 0; x < w; x += 9) {
                        ctx.beginPath(); ctx.moveTo(x, h / 2); ctx.lineTo(x + 16, h * 0.04); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(x, h / 2); ctx.lineTo(x + 16, h * 0.96); ctx.stroke();
                    }
                    ctx.strokeStyle = 'rgba(110,95,80,0.4)';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
                }

                ctx.strokeStyle = 'rgba(66,52,42,0.5)';
                ctx.lineCap = 'round';
                for (let i = 0; i < 60; i++) {
                    const x = Math.random() * w, y = Math.random() * h, len = 4 + Math.random() * 10;
                    ctx.lineWidth = 1 + Math.random() * 1.6;
                    ctx.beginPath();
                    ctx.moveTo(x - len / 2, y);
                    ctx.quadraticCurveTo(x, y + len * 0.35, x + len / 2, y);
                    ctx.stroke();
                }

                const tex = new THREE.CanvasTexture(canvas);
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                this._cache[key] = tex;
                return tex;
            }

            static createParchmentTexture(w = 256, h = 256) {
                if (this._cache.parchment) return this._cache.parchment;

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                ctx.fillStyle = '#cbbba0';
                ctx.fillRect(0, 0, w, h);

                // Subtle handwritten ink lines
                ctx.strokeStyle = 'rgba(45, 32, 20, 0.38)';
                ctx.lineWidth = 1.5;
                for (let y = 36; y < h - 30; y += 18) {
                    ctx.beginPath();
                    ctx.moveTo(28, y);
                    ctx.lineTo(w - 28 - Math.random() * 45, y + (Math.random() - 0.5) * 1.5);
                    ctx.stroke();
                }

                const tex = new THREE.CanvasTexture(canvas);
                this._cache.parchment = tex;
                return tex;
            }

                        static createCeilingInscriptionTexture(w = 1024, h = 128) {
                const key = `ceiling_maker_${w}_${h}`;
                if (this._cache[key]) return this._cache[key];

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');

                const draw = () => {
                    ctx.clearRect(0, 0, w, h);
                    ctx.font = '600 32px "Cinzel", Georgia, serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    const text = '\u00b7 MADE BY GAURANSH BANSAL \u00b7';
                    // Subtle debossed dark shadow
                    ctx.fillStyle = 'rgba(12, 8, 5, 0.72)';
                    ctx.fillText(text, w * 0.5 + 1.5, h * 0.5 + 2.0);
                    // Faded antique gold leaf
                    ctx.fillStyle = 'rgba(196, 168, 120, 0.42)';
                    ctx.fillText(text, w * 0.5, h * 0.5);
                };

                draw();
                const tex = new THREE.CanvasTexture(canvas);
                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(() => {
                        draw();
                        tex.needsUpdate = true;
                    });
                }
                this._cache[key] = tex;
                return tex;
            }

            static createSoftGlowSprite(size = 128) {
                if (this._cache.glowSprite) return this._cache.glowSprite;

                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');

                const half = size * 0.5;
                const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
                grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
                grad.addColorStop(0.28, 'rgba(255, 246, 224, 0.65)');
                grad.addColorStop(0.65, 'rgba(255, 232, 185, 0.18)');
                grad.addColorStop(1.0, 'rgba(255, 232, 185, 0.0)');

                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, size, size);

                const tex = new THREE.CanvasTexture(canvas);
                this._cache.glowSprite = tex;
                return tex;
            }
        }

        /**
         * ============================================================================
         * COMPONENT: AudioController
         * Web Audio API procedural sound synthesizer:
         * - Gentle warm room tone and occasional subtle hearth/candle crackle
         * - Warm, pleasant celesta & soft air chime for LUMOS activation/deactivation
         * - Delicate interaction cues for specimen targeting and research journal
         * ============================================================================
         */
        class AudioController {
            constructor() {
                this.ctx = null;
                this.masterGain = null;
                this.volume = 0.65;
                this.isMuted = false;
                this.isInitialized = false;
                this.ambientTimer = 0;
            }

            init() {
                if (this.isInitialized) return;
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;

                this.ctx = new AudioCtx();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
                this.masterGain.connect(this.ctx.destination);
                this.isInitialized = true;
            }

            _ensureResumed() {
                if (!this.isInitialized) this.init();
                if (this.ctx && this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
            }

            setVolume(val) {
                this.volume = Math.max(0, Math.min(1, val));
                if (this.masterGain && !this.isMuted) {
                    this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
                }
            }

            toggleMute() {
                this.isMuted = !this.isMuted;
                if (this.masterGain && this.ctx) {
                    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.05);
                }
                return this.isMuted;
            }

            playLumosActivate() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                // Warm, gentle celesta arpeggio in a pleasant middle register (F4 - A4 - C5 - E5)
                const notes = [349.23, 440.0, 523.25, 659.25];
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    const filter = this.ctx.createBiquadFilter();

                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.055);

                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(1400, now);

                    const startTime = now + idx * 0.055;
                    gain.gain.setValueAtTime(0.0001, startTime);
                    gain.gain.linearRampToValueAtTime(0.075, startTime + 0.035);
                    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.masterGain);

                    osc.start(startTime);
                    osc.stop(startTime + 0.6);
                });
            }

            playLumosDeactivate() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const notes = [440.0, 349.23];
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.06);

                    const startTime = now + idx * 0.06;
                    gain.gain.setValueAtTime(0.0001, startTime);
                    gain.gain.linearRampToValueAtTime(0.055, startTime + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.38);

                    osc.connect(gain);
                    gain.connect(this.masterGain);

                    osc.start(startTime);
                    osc.stop(startTime + 0.42);
                });
            }

            playTargetHoverCue() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(493.88, now);

                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(0.025, now + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

                osc.connect(gain);
                gain.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + 0.18);
            }

            playJournalOpen() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const notes = [392.00, 493.88];
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    const t0 = now + idx * 0.05;
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, t0);
                    gain.gain.setValueAtTime(0.0001, t0);
                    gain.gain.linearRampToValueAtTime(0.035, t0 + 0.025);
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
                    osc.connect(gain);
                    gain.connect(this.masterGain);
                    osc.start(t0);
                    osc.stop(t0 + 0.30);
                });
            }

            playJournalClose() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(349.23, now);
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(0.03, now + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
                osc.connect(gain);
                gain.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + 0.24);
            }

            playChalkScratch(duration = 0.09) {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const filter = this.ctx.createBiquadFilter();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1150 + Math.random() * 450, now);

                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(1400, now);

                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(0.012, now + 0.012);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + duration + 0.01);
            }

            playScanCompleteChime() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const notes = [440.0, 554.37, 659.25];
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    const t0 = now + idx * 0.07;
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, t0);
                    gain.gain.setValueAtTime(0.0001, t0);
                    gain.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
                    osc.connect(gain);
                    gain.connect(this.masterGain);
                    osc.start(t0);
                    osc.stop(t0 + 0.45);
                });
            }

            playOwlHootAndWings() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                // Soft resonant snowy-owl two-part hoot ("hoo-hoo")
                const hoots = [
                    { start: 0.0, dur: 0.34, f1: 395, f2: 365 },
                    { start: 0.44, dur: 0.48, f1: 375, f2: 320 }
                ];
                hoots.forEach((h) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(h.f1, now + h.start);
                    osc.frequency.exponentialRampToValueAtTime(h.f2, now + h.start + h.dur);

                    gain.gain.setValueAtTime(0.0001, now + h.start);
                    gain.gain.linearRampToValueAtTime(0.065, now + h.start + 0.06);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + h.start + h.dur);

                    osc.connect(gain);
                    gain.connect(this.masterGain);
                    osc.start(now + h.start);
                    osc.stop(now + h.start + h.dur + 0.02);
                });
            }

            playScrollThud() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(145, now);
                osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);

                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

                osc.connect(gain);
                gain.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + 0.18);
            }

            playRevelioSpellChime() {
                this._ensureResumed();
                if (!this.ctx || this.isMuted) return;

                const now = this.ctx.currentTime;
                // Shimmering ascending arcane chord for REVELIO
                const notes = [329.63, 415.30, 493.88, 659.25, 830.61, 987.77];
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    const t0 = now + idx * 0.065;
                    osc.frequency.setValueAtTime(freq, t0);
                    gain.gain.setValueAtTime(0.0001, t0);
                    gain.gain.linearRampToValueAtTime(0.05, t0 + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
                    osc.connect(gain);
                    gain.connect(this.masterGain);
                    osc.start(t0);
                    osc.stop(t0 + 0.9);
                });
            }

            updateAmbientDetails(dt) {
                if (!this.isInitialized || this.isMuted || !this.ctx) return;
                this.ambientTimer += dt;
                // Occasional very soft candle/hearth pop every few seconds
                if (this.ambientTimer > 4.5) {
                    this.ambientTimer = 0;
                    if (Math.random() < 0.35) {
                        const now = this.ctx.currentTime;
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(180 + Math.random() * 90, now);
                        gain.gain.setValueAtTime(0.0001, now);
                        gain.gain.linearRampToValueAtTime(0.008, now + 0.008);
                        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
                        osc.connect(gain);
                        gain.connect(this.masterGain);
                        osc.start(now);
                        osc.stop(now + 0.07);
                    }
                }
            }
        }

        /**
         * ============================================================================
         * COMPONENT: FirstPersonCamera
         * Human eye-height (1.70m) perspective camera facing the main experimental table.
         * Supports pointer lock + fallback drag look, smooth rotational damping, and
         * subtle breathing stability.
         * ============================================================================
         */
        class FirstPersonCamera {
            static OBSTACLES = [
                [-1.22, 1.22, -0.32, 1.02],   // Central experimental table
                [1.38, 2.55, -0.25, 0.75],    // Right spectral display frame
                [-2.95, -2.35, 0.15, 1.75],   // Left bookshelves along west wall
                [-2.75, -1.95, -1.65, -1.05]  // Back-left Puzzle Box Altar (opposite corner)
            ];

            constructor(domElement) {
                this.domElement = domElement;
                this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 35);

                // Positioned at human eye height (1.70m) in front of the central workbench
                this.baseEyePosition = new THREE.Vector3(0, 1.70, 2.05);
                this.camera.position.copy(this.baseEyePosition);
                this.camera.rotation.order = 'YXZ';

                this.yaw = 0;
                this.pitch = -0.10; // Slight natural downward gaze toward the experimental table
                this.targetYaw = 0;
                this.targetPitch = -0.10;

                this.yawDelta = 0;
                this.pitchDelta = 0;

                this.sensitivity = 1.0;
                this.isLocked = false;
                this.isDraggingFallback = false;
                this.isInspectionPaused = false;
                this.onLockChange = null;
                this.reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                this._lastTouch = null;

                // Subtle WASD / Arrow movement so the student can approach and examine the HCl model
                this.moveKeys = { forward: false, backward: false, left: false, right: false };
                this.freeRoam = true;

                this._bindEvents();
            }

            _bindEvents() {
                this.domElement.addEventListener('click', () => {
                    if (!this.isInspectionPaused && !this.isLocked) {
                        this.requestPointerLock();
                    }
                });

                document.addEventListener('pointerlockchange', () => {
                    this.isLocked = (document.pointerLockElement === this.domElement);
                    if (this.onLockChange) {
                        this.onLockChange(this.isLocked);
                    }
                });

                // Fallback mouse-drag look if Pointer Lock is restricted by iframe sandbox
                this.domElement.addEventListener('mousedown', (e) => {
                    if (e.button === 0 && !this.isLocked && !this.isInspectionPaused) {
                        this.isDraggingFallback = true;
                    }
                });

                window.addEventListener('mouseup', () => {
                    this.isDraggingFallback = false;
                });

                window.addEventListener('mousemove', (e) => {
                    if (this.isInspectionPaused) return;
                    if (!this.isLocked && !this.isDraggingFallback) return;

                    // Chromium occasionally reports a huge one-off delta under pointer lock; ignore the spike
                    const moveX = Math.max(-180, Math.min(180, e.movementX || 0));
                    const moveY = Math.max(-180, Math.min(180, e.movementY || 0));
                    const lookScale = 0.0018 * this.sensitivity;

                    this.targetYaw -= moveX * lookScale;
                    this.targetPitch -= moveY * lookScale;

                    // Clamp vertical pitch and comfortable horizontal exploration range
                    this.targetPitch = Math.max(-Math.PI * 0.38, Math.min(Math.PI * 0.44, this.targetPitch));
                    if (!this.freeRoam) {
                        this.targetYaw = Math.max(-Math.PI * 0.65, Math.min(Math.PI * 0.65, this.targetYaw));
                    }
                });

                window.addEventListener('keydown', (e) => {
                    if (this.isInspectionPaused) return;
                    if (e.code === 'KeyW' || e.code === 'ArrowUp') this.moveKeys.forward = true;
                    if (e.code === 'KeyS' || e.code === 'ArrowDown') this.moveKeys.backward = true;
                    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveKeys.left = true;
                    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveKeys.right = true;
                });

                window.addEventListener('keyup', (e) => {
                    if (e.code === 'KeyW' || e.code === 'ArrowUp') this.moveKeys.forward = false;
                    if (e.code === 'KeyS' || e.code === 'ArrowDown') this.moveKeys.backward = false;
                    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveKeys.left = false;
                    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveKeys.right = false;
                });

                // Don't leave movement keys "stuck" if the window loses focus mid-press
                window.addEventListener('blur', () => {
                    this.moveKeys.forward = this.moveKeys.backward = this.moveKeys.left = this.moveKeys.right = false;
                    this.isDraggingFallback = false;
                });

                // Touch-drag look for phones and tablets
                this.domElement.addEventListener('touchstart', (e) => {
                    if (this.isInspectionPaused || e.touches.length === 0) return;
                    this._lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }, { passive: true });

                this.domElement.addEventListener('touchmove', (e) => {
                    if (this.isInspectionPaused || !this._lastTouch || e.touches.length === 0) return;
                    e.preventDefault();
                    const t = e.touches[0];
                    const lookScale = 0.0035 * this.sensitivity;
                    this.targetYaw -= (t.clientX - this._lastTouch.x) * lookScale;
                    this.targetPitch -= (t.clientY - this._lastTouch.y) * lookScale;
                    this.targetPitch = Math.max(-Math.PI * 0.38, Math.min(Math.PI * 0.44, this.targetPitch));
                    if (!this.freeRoam) {
                        this.targetYaw = Math.max(-Math.PI * 0.65, Math.min(Math.PI * 0.65, this.targetYaw));
                    }
                    this._lastTouch = { x: t.clientX, y: t.clientY };
                }, { passive: false });

                this.domElement.addEventListener('touchend', () => { this._lastTouch = null; }, { passive: true });

                window.addEventListener('resize', () => {
                    this.camera.aspect = window.innerWidth / window.innerHeight;
                    this.camera.updateProjectionMatrix();
                });
            }

            setFreeRoam(enabled) {
                this.freeRoam = !!enabled;
                if (!this.freeRoam) {
                    this.baseEyePosition.x = Math.max(-0.95, Math.min(0.95, this.baseEyePosition.x));
                    this.baseEyePosition.z = Math.max(1.32, Math.min(2.45, this.baseEyePosition.z));
                    while (this.targetYaw > Math.PI) this.targetYaw -= Math.PI * 2;
                    while (this.targetYaw < -Math.PI) this.targetYaw += Math.PI * 2;
                    this.targetYaw = Math.max(-Math.PI * 0.65, Math.min(Math.PI * 0.65, this.targetYaw));
                }
                return this.freeRoam;
            }

            requestPointerLock() {
                if (this.isInspectionPaused || document.documentElement.classList.contains('is-mobile')) return;
                try {
                    if (this.domElement.requestPointerLock) {
                        const result = this.domElement.requestPointerLock();
                        // Newer browsers return a promise that rejects if the lock is refused
                        if (result && typeof result.catch === 'function') result.catch(() => {});
                    }
                } catch (err) {
                    // Pointer lock fallback handled seamlessly via drag
                }
            }

            update(dt, elapsedTime) {
                const prevYaw = this.yaw;
                const prevPitch = this.pitch;

                // Tight (~20 ms) smoothing that behaves the same at 30, 60 or 144 fps
                const smoothFactor = 1 - Math.exp(-dt * 50.0);
                this.yaw += (this.targetYaw - this.yaw) * smoothFactor;
                this.pitch += (this.targetPitch - this.pitch) * smoothFactor;

                this.yawDelta = this.yaw - prevYaw;
                this.pitchDelta = this.pitch - prevPitch;

                this.camera.rotation.y = this.yaw;
                this.camera.rotation.x = this.pitch;

                // Movement: velocity eases in and out so walking feels fluid instead of snapping
                {
                    const speed = this.freeRoam ? 2.1 : 1.25;
                    const active = !this.isInspectionPaused;
                    const fwd = active ? (this.moveKeys.forward ? 1 : 0) - (this.moveKeys.backward ? 1 : 0) : 0;
                    const str = active ? (this.moveKeys.right ? 1 : 0) - (this.moveKeys.left ? 1 : 0) : 0;
                    const len = Math.hypot(fwd, str) || 1;
                    const sinY = Math.sin(this.yaw);
                    const cosY = Math.cos(this.yaw);
                    const tvx = (-sinY * fwd + cosY * str) / len * speed;
                    const tvz = (-cosY * fwd - sinY * str) / len * speed;
                    const accel = 1 - Math.exp(-dt * ((fwd !== 0 || str !== 0) ? 16.0 : 12.0));
                    this._vx = (this._vx || 0) + (tvx - (this._vx || 0)) * accel;
                    this._vz = (this._vz || 0) + (tvz - (this._vz || 0)) * accel;
                    if (Math.abs(this._vx) < 1e-4) this._vx = 0;
                    if (Math.abs(this._vz) < 1e-4) this._vz = 0;

                    if (this._vx !== 0 || this._vz !== 0) {
                        const dx = this._vx * dt;
                        const dz = this._vz * dt;
                        if (this.freeRoam) {
                            let nextX = this.baseEyePosition.x + dx;
                            let nextZ = this.baseEyePosition.z + dz;
                            nextX = Math.max(-2.75, Math.min(2.75, nextX));
                            nextZ = Math.max(-1.55, Math.min(3.45, nextZ));

                            // Solid obstacle bounding boxes [minX, maxX, minZ, maxZ]
                            const obstacles = FirstPersonCamera.OBSTACLES;
                            let collideX = false;
                            for (let i = 0; i < obstacles.length; i++) {
                                const obs = obstacles[i];
                                if (nextX >= obs[0] && nextX <= obs[1] &&
                                    this.baseEyePosition.z >= obs[2] && this.baseEyePosition.z <= obs[3]) { collideX = true; break; }
                            }
                            if (!collideX) this.baseEyePosition.x = nextX; else this._vx = 0;

                            let collideZ = false;
                            for (let i = 0; i < obstacles.length; i++) {
                                const obs = obstacles[i];
                                if (this.baseEyePosition.x >= obs[0] && this.baseEyePosition.x <= obs[1] &&
                                    nextZ >= obs[2] && nextZ <= obs[3]) { collideZ = true; break; }
                            }
                            if (!collideZ) this.baseEyePosition.z = nextZ; else this._vz = 0;
                        } else {
                            this.baseEyePosition.x = Math.max(-0.95, Math.min(0.95, this.baseEyePosition.x + dx));
                            this.baseEyePosition.z = Math.max(1.32, Math.min(2.45, this.baseEyePosition.z + dz));
                        }
                    }
                }

                // Very subtle human breathing eye-height oscillation
                const breath = this.reduceMotion ? 0 : 1;
                this.camera.position.x = this.baseEyePosition.x + Math.cos(elapsedTime * 0.9) * 0.003 * breath;
                this.camera.position.y = this.baseEyePosition.y + Math.sin(elapsedTime * 1.45) * 0.004 * breath;
                this.camera.position.z = this.baseEyePosition.z;
            }
        }

        /**
         * ============================================================================
         * COMPONENT: WandHandModel
         * Anatomically plausible stylized-realistic right hand gripping the wand handle,
         * complete with dark velvet wizard cuff, antique gold cuff button, palm, thumb,
         * and four articulated fingers wrapped naturally around the wand grip.
         * ============================================================================
         */
        class WandHandModel {
            constructor() {
                this.group = new THREE.Group();
                this.group.name = 'WizardRightHand';
                this._buildHandGeometry();
                this.group.position.z = 0.017;
            }

            static _batch() { return { P: [], N: [], C: [], I: [] }; }

            static _sweep(b, points, radii, tints, opts = {}) {
                const radial = opts.radial || 16;
                const steps = opts.steps || 22;
                const flat = opts.flat === undefined ? 1 : opts.flat;
                const ref = opts.ref || new THREE.Vector3(0, 0, 1);
                const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
                const last = points.length - 1;
                const ease = (u) => u * u * (3 - 2 * u);

                const rings = [];
                const T = new THREE.Vector3();
                const N = new THREE.Vector3();
                let prevN = null;
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const c = curve.getPointAt(t);
                    curve.getTangentAt(t, T);
                    N.copy(prevN || ref).addScaledVector(T, -(prevN || ref).dot(T)).normalize();
                    prevN = N.clone();
                    const f = t * last;
                    const k = Math.min(last - 1, Math.floor(f));
                    const u = ease(f - k);
                    rings.push({
                        c, t: T.clone(), n: N.clone(), b: new THREE.Vector3().crossVectors(T, N).normalize(),
                        r: radii[k] + (radii[k + 1] - radii[k]) * u,
                        col: tints[k].clone().lerp(tints[k + 1], u), cap: false
                    });
                }

                const all = [];
                if (opts.capStart !== false) {
                    const s = rings[0];
                    for (let k = 3; k >= 1; k--) {
                        const a = (k / 3) * Math.PI * 0.5;
                        all.push({ ...s, cc: s.c, c: s.c.clone().addScaledVector(s.t, -s.r * Math.sin(a)), r: s.r * Math.cos(a), cap: true });
                    }
                }
                rings.forEach((r) => all.push({ ...r, cc: r.c }));
                if (opts.capEnd !== false) {
                    const e = rings[rings.length - 1];
                    for (let k = 1; k <= 3; k++) {
                        const a = (k / 3) * Math.PI * 0.5;
                        all.push({ ...e, cc: e.c, c: e.c.clone().addScaledVector(e.t, e.r * Math.sin(a)), r: e.r * Math.cos(a), cap: true });
                    }
                }

                const base = b.P.length / 3;
                const p = new THREE.Vector3();
                const n = new THREE.Vector3();
                all.forEach((ring) => {
                    for (let i = 0; i < radial; i++) {
                        const th = (i / radial) * Math.PI * 2;
                        const cs = Math.cos(th), sn = Math.sin(th);
                        p.copy(ring.c).addScaledVector(ring.n, cs * ring.r).addScaledVector(ring.b, sn * ring.r * flat);
                        if (ring.cap) n.copy(p).sub(ring.cc).normalize();
                        else n.set(0, 0, 0).addScaledVector(ring.n, cs).addScaledVector(ring.b, sn / flat).normalize();
                        b.P.push(p.x, p.y, p.z); b.N.push(n.x, n.y, n.z); b.C.push(ring.col.r, ring.col.g, ring.col.b);
                    }
                });

                const v = (i) => new THREE.Vector3(b.P[(base + i) * 3], b.P[(base + i) * 3 + 1], b.P[(base + i) * 3 + 2]);
                const probe = Math.floor(all.length / 2) * radial;
                const fn = new THREE.Vector3().crossVectors(v(probe + radial).sub(v(probe)), v(probe + 1).sub(v(probe)));
                const vn = new THREE.Vector3(b.N[(base + probe) * 3], b.N[(base + probe) * 3 + 1], b.N[(base + probe) * 3 + 2]);
                const flip = fn.dot(vn) < 0;

                for (let j = 0; j < all.length - 1; j++) {
                    for (let i = 0; i < radial; i++) {
                        const a = base + j * radial + i;
                        const bb = base + j * radial + ((i + 1) % radial);
                        const c = base + (j + 1) * radial + i;
                        const d = base + (j + 1) * radial + ((i + 1) % radial);
                        if (flip) b.I.push(a, bb, c, bb, d, c);
                        else b.I.push(a, c, bb, bb, c, d);
                    }
                }
            }

            static _ellipsoid(b, center, radii, tint, rotation) {
                const g = new THREE.SphereGeometry(1, 14, 10);
                const q = rotation ? new THREE.Quaternion().setFromEuler(rotation) : new THREE.Quaternion();
                const base = b.P.length / 3;
                const pa = g.attributes.position, na = g.attributes.normal;
                const p = new THREE.Vector3(), n = new THREE.Vector3();
                for (let i = 0; i < pa.count; i++) {
                    p.fromBufferAttribute(pa, i).multiply(radii).applyQuaternion(q).add(center);
                    n.set(na.getX(i) / radii.x, na.getY(i) / radii.y, na.getZ(i) / radii.z).applyQuaternion(q).normalize();
                    b.P.push(p.x, p.y, p.z); b.N.push(n.x, n.y, n.z); b.C.push(tint.r, tint.g, tint.b);
                }
                for (let i = 0; i < g.index.count; i++) b.I.push(g.index.array[i] + base);
                g.dispose();
            }

            static _toMesh(b, material) {
                const geo = new THREE.BufferGeometry();
                geo.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3));
                geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3));
                geo.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3));
                geo.setIndex(b.I);
                return new THREE.Mesh(geo, material);
            }

            static _fabricTexture() {
                if (this._fabric) return this._fabric;
                const c = document.createElement('canvas');
                c.width = c.height = 128;
                const x = c.getContext('2d');
                x.fillStyle = '#2a1d19';
                x.fillRect(0, 0, 128, 128);
                for (let i = -128; i < 256; i += 3) {
                    x.strokeStyle = (i / 3) % 2 ? 'rgba(255,225,200,0.07)' : 'rgba(0,0,0,0.16)';
                    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke();
                }
                for (let i = 0; i < 500; i++) {
                    x.fillStyle = Math.random() > 0.5 ? 'rgba(255,230,210,0.05)' : 'rgba(0,0,0,0.10)';
                    x.fillRect(Math.random() * 128, Math.random() * 128, 1, 2);
                }
                const tex = new THREE.CanvasTexture(c);
                tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(3, 3);
                this._fabric = tex;
                return tex;
            }

            _buildHandGeometry() {
                const V = (x, y, z) => new THREE.Vector3(x, y, z);
                const SKIN = new THREE.Color(0xd29d7d);
                const ROSY = new THREE.Color(0xd87865);   // prominent reddish knuckle blush
                const SHADE = new THREE.Color(0xb2775b);
                const NAIL = new THREE.Color(0xddb6a5);

                const skinMat = new THREE.MeshStandardMaterial({
                    color: 0xffffff, vertexColors: true, roughness: 0.54, metalness: 0.02,
                    emissive: new THREE.Color(0x28120a), emissiveIntensity: 0.10
                });
                const nailMat = new THREE.MeshStandardMaterial({
                    color: 0xffffff, vertexColors: true, roughness: 0.38, metalness: 0.04
                });
                const robeMat = new THREE.MeshStandardMaterial({
                    map: WandHandModel._fabricTexture(), color: 0x8f8580, roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide
                });
                const linenMat = new THREE.MeshStandardMaterial({ color: 0xe9e0cf, roughness: 0.9, side: THREE.DoubleSide });
                const goldMat = new THREE.MeshStandardMaterial({ color: 0xb48f52, roughness: 0.3, metalness: 0.88 });

                const skin = WandHandModel._batch();
                const nails = WandHandModel._batch();

                const E = (cx, cy, cz, rx, ry, rz, tint, rotZ = 0) =>
                    WandHandModel._ellipsoid(skin, V(cx, cy, cz), V(rx, ry, rz), tint, new THREE.Euler(0, 0, rotZ));

                // ---- PALM & DORSUM STRUCTURE ----
                // Sleek metacarpal dorsum slab connecting wrist directly to knuckles
                E(0.0205, -0.004, -0.016, 0.0062, 0.014, 0.022, SKIN, 0.16);
                // Lower palm / thenar eminence (thumb cushion)
                E(0.0215, -0.014, -0.021, 0.0070, 0.010, 0.013, SKIN, 0.12);
                // Hypothenar eminence (pinky heel)
                E(0.0210, -0.019,  0.003, 0.0068, 0.009, 0.012, SHADE, 0.22);

                // ---- 4 FINGERS: NATURAL ANATOMICAL SIZE HIERARCHY ----
                // Middle (Digit III): Longest (wrap 196°), thickest (r: 5.2mm -> 3.3mm), knuckle highest (y=0.0115)
                // Ring (Digit IV): 2nd longest (wrap 186°), slim (r: 4.4mm -> 2.8mm), knuckle at y=0.0090
                // Index (Digit II): Shorter than middle (wrap 176°), sturdy (r: 4.6mm -> 2.9mm), knuckle at y=0.0095
                // Pinky (Digit V): Distinctly smallest (wrap 152°), delicate (r: 3.3mm -> 2.1mm), knuckle at y=0.0060
                const fingers = [
                    // Index (Digit II): strong, slightly shorter than middle
                    {
                        z: -0.033,
                        radii: [0.0046, 0.0043, 0.0040, 0.0036, 0.0032, 0.0028],
                        mcp: [0.0218, 0.0095],
                        pip: 74, dip: 130, tip: 176,
                        d: 0.0174,
                        knuckleR: [0.0048, 0.0044, 0.0042]
                    },
                    // Middle (Digit III): longest, thickest, highest knuckle crest
                    {
                        z: -0.0215,
                        radii: [0.0053, 0.0049, 0.0045, 0.0041, 0.0037, 0.0033],
                        mcp: [0.0230, 0.0115],
                        pip: 72, dip: 138, tip: 196,
                        d: 0.0178,
                        knuckleR: [0.0055, 0.0050, 0.0048]
                    },
                    // Ring (Digit IV): slightly shorter than middle, slenderer
                    {
                        z: -0.0105,
                        radii: [0.0044, 0.0041, 0.0038, 0.0034, 0.0031, 0.0027],
                        mcp: [0.0218, 0.0090],
                        pip: 72, dip: 134, tip: 186,
                        d: 0.0173,
                        knuckleR: [0.0047, 0.0042, 0.0042]
                    },
                    // Pinky (Digit V): substantially smaller, shorter, and lower
                    {
                        z: 0.0010,
                        radii: [0.0033, 0.0030, 0.0028, 0.0025, 0.0022, 0.0019],
                        mcp: [0.0195, 0.0060],
                        pip: 76, dip: 122, tip: 152,
                        d: 0.0165,
                        knuckleR: [0.0037, 0.0033, 0.0032]
                    }
                ];

                const polar = (d, deg, z) => V(Math.cos(deg * Math.PI / 180) * d, Math.sin(deg * Math.PI / 180) * d, z);

                fingers.forEach((f, idx) => {
                    const dz = (idx - 1.5) * -0.0004;
                    const mcpPt = V(f.mcp[0], f.mcp[1], f.z);
                    const pipRad = f.pip * Math.PI / 180;

                    const midMcpPip = V(
                        (f.mcp[0] + Math.cos(pipRad) * f.d) * 0.52,
                        (f.mcp[1] + Math.sin(pipRad) * f.d) * 0.52 + 0.0006,
                        f.z + dz * 0.2
                    );

                    const pts = [
                        mcpPt,
                        midMcpPip,
                        polar(f.d, f.pip, f.z + dz * 0.5),
                        polar(f.d * 0.99, (f.pip + f.dip) * 0.5, f.z + dz * 0.8),
                        polar(f.d * 0.98, f.dip, f.z + dz * 1.1),
                        polar(f.d * 0.97, f.tip, f.z + dz * 1.5)
                    ];

                    const tt = [SKIN, SKIN, SKIN, SKIN, ROSY, ROSY];
                    WandHandModel._sweep(skin, pts, f.radii, tt, { radial: 14, steps: 18, flat: 0.94 });

                    // ---- PROMINENT BONY KNUCKLE (MCP) JOINT ----
                    // Sculpted knuckle mound rising proudly from dorsum, matching skin tone with subtle shading
                    WandHandModel._ellipsoid(
                        skin,
                        V(f.mcp[0] + 0.0006, f.mcp[1] + 0.0008, f.z),
                        V(f.knuckleR[0], f.knuckleR[1], f.knuckleR[2]),
                        SKIN,
                        new THREE.Euler(0, 0, 0.18)
                    );

                    // Metacarpal shaft ridge connecting dorsum smoothly into knuckle
                    WandHandModel._ellipsoid(
                        skin,
                        V(f.mcp[0] - 0.0010, f.mcp[1] - 0.0035, f.z),
                        V(0.0035, 0.0040, f.radii[0] * 0.88),
                        SKIN,
                        new THREE.Euler(0, 0, 0.15)
                    );

                    // Fingernail on dorsal tip
                    const a0 = pts[4], a1 = pts[5];
                    const tan = a1.clone().sub(a0).normalize();
                    const mid = a0.clone().lerp(a1, 0.55);
                    const out = new THREE.Vector3(mid.x, mid.y, 0).normalize();
                    const nrm = out.clone().addScaledVector(tan, -out.dot(tan)).normalize();
                    const bin = new THREE.Vector3().crossVectors(nrm, tan).normalize();
                    const rot = new THREE.Matrix4().makeBasis(bin, nrm, tan);
                    const q = new THREE.Quaternion().setFromRotationMatrix(rot);
                    const e = new THREE.Euler().setFromQuaternion(q);
                    mid.addScaledVector(nrm, f.radii[4] * 0.72);
                    WandHandModel._ellipsoid(nails, mid, V(f.radii[4] * 0.46, 0.0005, f.radii[4] * 0.75), NAIL, e);
                });

                // ---- NATURAL PROPORTIONATE THUMB ----
                const thumbPts = [
                    V(0.0230, -0.013, -0.015),
                    V(0.0200, -0.003, -0.022),
                    V(0.0155,  0.007, -0.029),
                    V(0.0100,  0.013, -0.035),
                    V(0.0040,  0.015, -0.038)
                ];
                const thumbR = [0.0056, 0.0050, 0.0043, 0.0036, 0.0030];
                WandHandModel._sweep(skin, thumbPts, thumbR, [SKIN, SKIN, SKIN, ROSY, ROSY], { radial: 14, steps: 18, flat: 0.94 });

                // Thumb MCP knuckle
                WandHandModel._ellipsoid(skin, V(0.0160, 0.008, -0.029), V(0.0052, 0.0050, 0.0048), ROSY, null);

                {
                    const a0 = thumbPts[3], a1 = thumbPts[4];
                    const tan = a1.clone().sub(a0).normalize();
                    const nrm = V(0, 1, 0).addScaledVector(tan, -tan.y).normalize();
                    const bin = new THREE.Vector3().crossVectors(nrm, tan).normalize();
                    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(bin, nrm, tan));
                    const mid = a0.clone().lerp(a1, 0.55).addScaledVector(nrm, 0.0028);
                    WandHandModel._ellipsoid(nails, mid, V(0.0028, 0.0006, 0.0030), NAIL, new THREE.Euler().setFromQuaternion(q));
                }

                // ---- WRIST & FOREARM TRANSITION ----
                const wristStart = V(0.022, -0.028, -0.001);
                const wristEnd   = V(0.042, -0.076,  0.044);
                WandHandModel._sweep(skin, [wristStart, wristStart.clone().lerp(wristEnd, 0.5), wristEnd],
                    [0.0160, 0.0156, 0.0172], [SKIN, SHADE, SHADE],
                    { radial: 16, steps: 10, flat: 0.88, ref: V(0, 0, 1), capEnd: false });

                this.group.add(WandHandModel._toMesh(skin, skinMat));
                this.group.add(WandHandModel._toMesh(nails, nailMat));

                // ---- ROBE SLEEVE CUFF ----
                const armDir = wristEnd.clone().sub(wristStart).normalize();
                const cuffPos = wristStart.clone().lerp(wristEnd, 0.55);
                const sleeve = new THREE.Group();
                sleeve.position.copy(cuffPos);
                sleeve.quaternion.setFromUnitVectors(V(0, 1, 0), armDir);
                this.group.add(sleeve);

                const prof = [[0.0210, 0], [0.0225, 0.008], [0.0265, 0.020], [0.0340, 0.040], [0.0440, 0.070], [0.0520, 0.110], [0.0570, 0.150]]
                    .map((p) => new THREE.Vector2(p[0], p[1]));
                const sleeveGeo = new THREE.LatheGeometry(prof, 36, 0, Math.PI * 2);
                const sp = sleeveGeo.attributes.position;
                for (let i = 0; i < sp.count; i++) {
                    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
                    const k = 1 + 0.038 * Math.sin(Math.atan2(z, x) * 5 + y * 18) * THREE.MathUtils.smoothstep(y, 0.01, 0.06);
                    sp.setXYZ(i, x * k, y, z * k);
                }
                sleeveGeo.computeVertexNormals();
                sleeve.add(new THREE.Mesh(sleeveGeo, robeMat));

                const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.0215, 0.0019, 8, 32), goldMat);
                ring1.rotation.x = Math.PI * 0.5; ring1.position.y = 0.001;
                const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.0238, 0.0012, 6, 32), goldMat);
                ring2.rotation.x = Math.PI * 0.5; ring2.position.y = 0.012;
                sleeve.add(ring1, ring2);

                const linen = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.014, 28, 1, true), linenMat);
                linen.position.y = -0.007;
                sleeve.add(linen);

                const linenRim = new THREE.Mesh(new THREE.TorusGeometry(0.0195, 0.0012, 6, 28), linenMat);
                linenRim.rotation.x = Math.PI * 0.5; linenRim.position.y = -0.014;
                sleeve.add(linenRim);
            }
        }

        /**
         * ============================================================================
         * COMPONENT: WandViewModel
         * First-person viewmodel attached to the camera in the lower-right foreground.
         * Features:
         * - Handcrafted dark walnut shaft with subtle organic curvature & spiral grip
         * - Antique bronze ferrule and tapered tip
         * - Subtle idle breathing motion, camera-sway inertia, and deliberate cast gesture
         * - Precise world-space tip position and direction getters for raycasting & lighting
         * ============================================================================
         */
        class WandViewModel {
            constructor(camera) {
                this.camera = camera;
                this.root = new THREE.Group();
                this.root.name = 'WandViewModelRoot';

                // Base viewmodel placement in the lower-right foreground
                this.basePosition = new THREE.Vector3(0.215, -0.185, -0.40);
                // Angled naturally toward the center experimental workspace
                this.baseRotation = new THREE.Euler(0.09, 0.32, 0.42, 'YXZ');

                this.root.position.copy(this.basePosition);
                this.root.rotation.copy(this.baseRotation);

                this.swayOffset = new THREE.Vector2(0, 0);
                this.castAnimProgress = 0;
                this.isCastingGesture = false;

                // Dedicated local illuminating light so the hand and wand wood grain stay visible
                const viewModelLight = new THREE.PointLight(0xffdca8, 0.42, 0.95, 1.6);
                viewModelLight.position.set(-0.08, 0.12, 0.08);
                this.root.add(viewModelLight);

                this._buildWandGeometry();

                this.handModel = new WandHandModel();
                this.root.add(this.handModel.group);

                this.camera.add(this.root);

                this._tmpBaseWorld = new THREE.Vector3();
                this._tmpTipWorld = new THREE.Vector3();
            }

            _buildWandGeometry() {
                this.wandMeshGroup = new THREE.Group();
                this.root.add(this.wandMeshGroup);

                const darkWoodTex = ProceduralTextures.createWoodTexture('#24160e', '#0d0704', 256, 256);
                const gripWoodTex = ProceduralTextures.createWoodTexture('#180e08', '#080402', 256, 256);

                const shaftMat = new THREE.MeshPhysicalMaterial({
                    map: darkWoodTex,
                    roughness: 0.34,
                    metalness: 0.05,
                    clearcoat: 0.55,
                    clearcoatRoughness: 0.24
                });

                const gripMat = new THREE.MeshStandardMaterial({
                    map: gripWoodTex,
                    roughness: 0.52,
                    metalness: 0.06
                });

                const bronzeFerruleMat = new THREE.MeshStandardMaterial({
                    color: 0x9c7b49,
                    roughness: 0.32,
                    metalness: 0.86
                });

                // 1. Pommel & Carved Handle Grip (z = +0.05 to -0.065)
                const pommel = new THREE.Mesh(
                    new THREE.SphereGeometry(0.0135, 18, 18),
                    gripMat
                );
                pommel.scale.set(1.0, 1.0, 1.35);
                pommel.position.z = 0.042;
                this.wandMeshGroup.add(pommel);

                const pommelCap = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.007, 0.011, 0.010, 16),
                    bronzeFerruleMat
                );
                pommelCap.rotation.x = Math.PI * 0.5;
                pommelCap.position.z = 0.056;
                this.wandMeshGroup.add(pommelCap);

                // Contoured handle
                const handlePoints = [
                    new THREE.Vector2(0.011, 0.040),
                    new THREE.Vector2(0.0135, 0.015),
                    new THREE.Vector2(0.0115, -0.015),
                    new THREE.Vector2(0.013, -0.045),
                    new THREE.Vector2(0.0105, -0.068)
                ];
                const handleGeo = new THREE.LatheGeometry(handlePoints, 24);
                handleGeo.rotateX(Math.PI * 0.5);
                const handleMesh = new THREE.Mesh(handleGeo, gripMat);
                this.wandMeshGroup.add(handleMesh);

                // Subtle spiral carved grip ribs
                for (let i = 0; i < 5; i++) {
                    const rib = new THREE.Mesh(
                        new THREE.TorusGeometry(0.0122, 0.0014, 8, 20),
                        bronzeFerruleMat
                    );
                    rib.position.z = 0.025 - i * 0.018;
                    rib.rotation.y = 0.22;
                    this.wandMeshGroup.add(rib);
                }

                // 2. Antique Bronze Collar / Ferrule Ring (z = -0.070)
                const collar = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.0095, 0.0112, 0.016, 20),
                    bronzeFerruleMat
                );
                collar.rotation.x = Math.PI * 0.5;
                collar.position.z = -0.072;
                this.wandMeshGroup.add(collar);

                // 3. Tapered Polished Wooden Shaft (z = -0.080 to -0.365)
                const shaftLength = 0.285;
                const shaftGeo = new THREE.CylinderGeometry(0.0090, 0.0026, shaftLength, 20, 16);
                shaftGeo.rotateX(Math.PI * 0.5);
                // Add very slight organic hand-carved irregularity along the shaft
                const posAttr = shaftGeo.attributes.position;
                for (let i = 0; i < posAttr.count; i++) {
                    const z = posAttr.getZ(i);
                    const wave = Math.sin(z * 28.0) * 0.00045;
                    posAttr.setX(i, posAttr.getX(i) + wave);
                    posAttr.setY(i, posAttr.getY(i) + Math.cos(z * 22.0) * 0.00035);
                }
                shaftGeo.computeVertexNormals();

                const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
                shaftMesh.position.z = -0.080 - shaftLength * 0.5;
                this.wandMeshGroup.add(shaftMesh);

                // 4. Wand Tip Node & Subtle Magical Core Tip (z = -0.368)
                this.shaftBaseNode = new THREE.Object3D();
                this.shaftBaseNode.position.set(0, 0, -0.070);
                this.wandMeshGroup.add(this.shaftBaseNode);

                this.tipAnchor = new THREE.Object3D();
                this.tipAnchor.position.set(0, 0, -0.368);
                this.wandMeshGroup.add(this.tipAnchor);

                this.tipCoreMat = new THREE.MeshBasicMaterial({
                    color: 0x2c2016,
                    transparent: true,
                    opacity: 0.95
                });
                const tipBulb = new THREE.Mesh(
                    new THREE.SphereGeometry(0.0034, 14, 14),
                    this.tipCoreMat
                );
                this.tipAnchor.add(tipBulb);
            }

            triggerCastGesture() {
                this.isCastingGesture = true;
                this.castAnimProgress = 0;
            }

            getTipWorldPosition(targetVec) {
                return this.tipAnchor.getWorldPosition(targetVec);
            }

            getWandWorldDirection(targetVec) {
                this.shaftBaseNode.getWorldPosition(this._tmpBaseWorld);
                this.tipAnchor.getWorldPosition(this._tmpTipWorld);
                return targetVec.subVectors(this._tmpTipWorld, this._tmpBaseWorld).normalize();
            }

            update(dt, elapsedTime, yawDelta, pitchDelta, lumosIntensity, activeBeamColor) {
                // 1. Subtle breathing & idle micro-motion
                const breathX = Math.cos(elapsedTime * 1.1) * 0.0018;
                const breathY = Math.sin(elapsedTime * 1.45) * 0.0026;

                // 2. Smooth rotational sway inertia when looking around
                // Clamp spikes (a stray huge mouse delta must never fling the wand) and smooth independently of frame rate
                const swayK = 1 - Math.exp(-dt * 14.0);
                const yd = Math.max(-0.06, Math.min(0.06, yawDelta));
                const pd = Math.max(-0.06, Math.min(0.06, pitchDelta));
                this.swayOffset.x += (yd * 0.45 - this.swayOffset.x) * swayK;
                this.swayOffset.y += (pd * 0.45 - this.swayOffset.y) * swayK;

                // 3. Deliberate, restrained wand flick animation when casting/extinguishing Lumos
                let castPitchOffset = 0;
                let castZOffset = 0;
                if (this.isCastingGesture) {
                    this.castAnimProgress += dt / 0.36;
                    if (this.castAnimProgress >= 1.0) {
                        this.castAnimProgress = 0;
                        this.isCastingGesture = false;
                    } else {
                        const s = Math.sin(this.castAnimProgress * Math.PI);
                        castPitchOffset = s * 0.055;
                        castZOffset = -s * 0.014;
                    }
                }

                // Dynamically adapt wand base position for mobile portrait vs landscape
                const aspect = this.camera.aspect || 1.0;
                const targetBaseX = aspect < 1.0 ? 0.085 + (aspect - 0.45) * 0.12 : this.basePosition.x;
                const targetBaseY = aspect < 1.0 ? -0.165 : this.basePosition.y;
                const targetBaseZ = aspect < 1.0 ? -0.38 : this.basePosition.z;

                this.root.position.set(
                    targetBaseX + breathX - this.swayOffset.x * 0.16,
                    targetBaseY + breathY - this.swayOffset.y * 0.16,
                    targetBaseZ + castZOffset
                );

                this.root.rotation.set(
                    this.baseRotation.x + castPitchOffset + this.swayOffset.y * 0.8 + breathY * 0.5,
                    this.baseRotation.y + this.swayOffset.x * 0.8,
                    this.baseRotation.z - this.swayOffset.x * 0.4
                );

                // Update wand tip physical core brightness & wavelength tint based on Lumos state
                if (!this._baseTipColor) this._baseTipColor = new THREE.Color(0x2c2016);
                if (!this._litTipColor) this._litTipColor = new THREE.Color(0xfff9e6);
                if (!this._whiteTip) this._whiteTip = new THREE.Color(0xffffff);
                if (activeBeamColor) {
                    this._litTipColor.copy(activeBeamColor).lerp(this._whiteTip, 0.38);
                }
                this.tipCoreMat.color.copy(this._baseTipColor).lerp(this._litTipColor, lumosIntensity);
            }
        }

        /**
         * ============================================================================
         * COMPONENT: LumosController (Visual SHINE Activation Beam)
         * Represents activating the experimental radiation source when pointed at HCl.
         * Note: The visible beam is a visual representation of source activation;
         * the underlying physics uses exact microwave (rotational) and mid-IR (vibrational)
         * frequencies.
         * ============================================================================
         */
        class LumosController {
            constructor(scene, wandViewModel, audioController, onStateChangeCallback) {
                this.scene = scene;
                this.wand = wandViewModel;
                this.audio = audioController;
                this.onStateChange = onStateChangeCallback;

                this.isActive = false;
                this.intensityFactor = 0.0;
                this.lastToggleTime = 0;

                this.currentBeamColor = new THREE.Color(0xfff0c8);
                this.targetBeamColor = new THREE.Color(0xfff0c8);
                this._whiteHelper = new THREE.Color(0xffffff);

                this._tipPos = new THREE.Vector3();
                this._wandDir = new THREE.Vector3();
                this._beamTargetPos = new THREE.Vector3();

                this._setupLights();
                this._setupTipGlowAndVolumetricBeam();
                this._setupTipParticles();
            }

            setModeVisualTint(mode) {
                if (mode === 'rotational') {
                    // Warm golden-amber glow for rotational microwave excitation
                    this.targetBeamColor.setHex(0xffdf9e);
                } else {
                    // Warm amber-rose glow for vibrational infrared excitation
                    this.targetBeamColor.setHex(0xffb88c);
                }
            }

            _setupLights() {
                this.spotLight = new THREE.SpotLight(0xfff3d6, 0, 12.5, Math.PI * 0.21, 0.62, 1.35);
                this.spotLight.castShadow = true;
                this.spotLight.shadow.mapSize.width = 512;
                this.spotLight.shadow.mapSize.height = 512;
                this.spotLight.shadow.camera.near = 0.1;
                this.spotLight.shadow.camera.far = 9.5;
                this.spotLight.shadow.bias = -0.0005;

                this.spotTarget = new THREE.Object3D();
                this.scene.add(this.spotTarget);
                this.spotLight.target = this.spotTarget;
                this.scene.add(this.spotLight);

                this.pointLight = new THREE.PointLight(0xffefc2, 0, 4.8, 1.6);
                this.pointLight.castShadow = false;
                this.scene.add(this.pointLight);
            }

            _setupTipGlowAndVolumetricBeam() {
                const glowTex = ProceduralTextures.createSoftGlowSprite();

                this.tipHaloMat = new THREE.SpriteMaterial({
                    map: glowTex,
                    color: 0xfff7e0,
                    transparent: true,
                    opacity: 0.0,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                });
                this.tipHaloSprite = new THREE.Sprite(this.tipHaloMat);
                this.tipHaloSprite.scale.set(0.085, 0.085, 1);
                this.wand.tipAnchor.add(this.tipHaloSprite);

                const coneLength = 2.65;
                const coneRadius = 0.56;
                const coneGeo = new THREE.ConeGeometry(coneRadius, coneLength, 32, 1, true);
                coneGeo.translate(0, -coneLength * 0.5, 0);
                coneGeo.rotateX(Math.PI * 0.5);

                this.volumetricConeMat = new THREE.ShaderMaterial({
                    uniforms: {
                        uColor: { value: new THREE.Color(0xfff2cc) },
                        uOpacity: { value: 0.0 },
                        uConeLength: { value: coneLength }
                    },
                    vertexShader: `
                        varying vec3 vLocalPos;
                        varying vec3 vNormalView;
                        void main() {
                            vLocalPos = position;
                            vNormalView = normalize(normalMatrix * normal);
                            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                        }
                    `,
                    fragmentShader: `
                        uniform vec3 uColor;
                        uniform float uOpacity;
                        uniform float uConeLength;
                        varying vec3 vLocalPos;
                        varying vec3 vNormalView;
                        void main() {
                            float distRatio = clamp(-vLocalPos.z / uConeLength, 0.0, 1.0);
                            float longitudinalFade = pow(1.0 - distRatio, 1.85) * smoothstep(0.0, 0.08, distRatio);
                            float edgeSoftness = pow(abs(vNormalView.z), 1.35);
                            float alpha = uOpacity * longitudinalFade * edgeSoftness;
                            gl_FragColor = vec4(uColor, alpha);
                        }
                    `,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                    side: THREE.DoubleSide
                });

                this.volumetricConeMesh = new THREE.Mesh(coneGeo, this.volumetricConeMat);
                this.wand.tipAnchor.add(this.volumetricConeMesh);
            }

            _setupTipParticles() {
                this.particleCount = 18;
                const positions = new Float32Array(this.particleCount * 3);
                this.particleData = [];

                for (let i = 0; i < this.particleCount; i++) {
                    this.particleData.push({
                        angle: Math.random() * Math.PI * 2,
                        radius: 0.008 + Math.random() * 0.028,
                        zOffset: -Math.random() * 0.08,
                        speed: 0.6 + Math.random() * 1.2,
                        phase: Math.random() * Math.PI * 2
                    });
                }

                const pGeo = new THREE.BufferGeometry();
                pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

                const glowTex = ProceduralTextures.createSoftGlowSprite();
                this.particleMat = new THREE.PointsMaterial({
                    map: glowTex,
                    color: 0xfff5d6,
                    size: 0.016,
                    transparent: true,
                    opacity: 0.0,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                });

                this.particleSystem = new THREE.Points(pGeo, this.particleMat);
                this.wand.tipAnchor.add(this.particleSystem);
            }

            setActive(active) {
                if (this.isActive === active) return;
                this.isActive = active;
                this.wand.triggerCastGesture();

                if (this.isActive) {
                    this.audio.playLumosActivate();
                } else {
                    this.audio.playLumosDeactivate();
                }

                if (this.onStateChange) {
                    this.onStateChange(this.isActive);
                }
            }

            update(dt, elapsedTime) {
                const target = this.isActive ? 1.0 : 0.0;
                const speed = 2.8;
                if (this.intensityFactor < target) {
                    this.intensityFactor = Math.min(1.0, this.intensityFactor + dt * speed);
                } else if (this.intensityFactor > target) {
                    this.intensityFactor = Math.max(0.0, this.intensityFactor - dt * speed);
                }

                this.currentBeamColor.lerp(this.targetBeamColor, Math.min(1.0, dt * 12.0));
                const eased = this.intensityFactor * this.intensityFactor * (3.0 - 2.0 * this.intensityFactor);

                this.wand.getTipWorldPosition(this._tipPos);
                this.wand.getWandWorldDirection(this._wandDir);

                this.spotLight.position.copy(this._tipPos);
                this._beamTargetPos.copy(this._tipPos).addScaledVector(this._wandDir, 4.0);
                this.spotTarget.position.copy(this._beamTargetPos);
                this.pointLight.position.copy(this.spotLight.position);

                this.spotLight.color.copy(this.currentBeamColor);
                this.pointLight.color.copy(this.currentBeamColor);
                this.tipHaloMat.color.copy(this.currentBeamColor).lerp(this._whiteHelper, 0.32);
                this.volumetricConeMat.uniforms.uColor.value.copy(this.currentBeamColor);
                this.particleMat.color.copy(this.currentBeamColor).lerp(this._whiteHelper, 0.4);

                const shimmer = 1.0 + Math.sin(elapsedTime * 5.2) * 0.025;
                this.spotLight.intensity = eased * 4.2 * shimmer;
                this.pointLight.intensity = eased * 1.5 * shimmer;

                this.tipHaloMat.opacity = eased * 0.94;
                const haloScale = 0.042 + eased * 0.058 * shimmer;
                this.tipHaloSprite.scale.set(haloScale, haloScale, 1);
                this.volumetricConeMat.uniforms.uOpacity.value = eased * 0.13;

                this.particleMat.opacity = eased * 0.78;
                if (eased > 0.01) {
                    const posAttr = this.particleSystem.geometry.attributes.position;
                    for (let i = 0; i < this.particleCount; i++) {
                        const pd = this.particleData[i];
                        const t = elapsedTime * pd.speed + pd.phase;
                        const r = pd.radius * (0.7 + 0.3 * Math.sin(t * 1.5));
                        posAttr.setXYZ(
                            i,
                            Math.cos(t) * r,
                            Math.sin(t) * r,
                            pd.zOffset - ((elapsedTime * 0.03 + pd.phase * 0.02) % 0.09)
                        );
                    }
                    posAttr.needsUpdate = true;
                }
            }
        }

        /**
         * ============================================================================
         * SCIENTIFIC ENGINE: MolecularPhysicsEngine
         * Authoritative SI & Spectroscopic calculations for ¹H³⁵Cl:
         * - Atomic masses: m(¹H) = 1.007825 u, m(³⁵Cl) = 34.968853 u
         * - Reduced mass: μ = (m_H * m_Cl)/(m_H + m_Cl) = 0.979593 u = 1.62665e-27 kg
         * - Equilibrium bond length: r_e = 1.2746 Å = 1.2746e-10 m
         * - Moment of inertia: I = μ * r_e^2 = 2.6426e-47 kg·m²
         * - Rotational constant: B̃ = h / (8 π² c I) = 10.5934 cm⁻¹ (B = 317.58 GHz)
         * - Pure rotational transitions (ΔJ = +1, permanent dipole μ₀ = 1.11 D ≠ 0):
         *     ν̃_{J -> J+1} = 2 B̃ (J + 1), line spacing Δν̃ = 2 B̃ = 21.187 cm⁻¹
         * - Vibrational harmonic fundamental (Δv = +1, dμ/dx ≠ 0):
         *     ν̃_0 = 2885.9 cm⁻¹ (f_0 = 86.517 THz, ω = 5.436e14 rad/s)
         *     Force constant: k = μ ω² = 480.7 N/m
         * ============================================================================
         */
        /**
         * ============================================================================
         * COMPOUNDS
         * Heteronuclear diatomics with a permanent dipole. Atom A is the heavier atom
         * (drawn on the left), atom B the lighter one. Spectroscopic constants are
         * literature values for the most abundant isotopologue.
         * ============================================================================
         */
        const COMPOUNDS = {
            HCl: {
                key: 'HCl', short: 'HCl', name: 'Hydrogen chloride', formula: '¹H³⁵Cl', bond: 'H–Cl',
                scrollColor: '#4b8261',
                symA: 'Cl', massA: 34.968853, colorA: 0x2e8f66, emissiveA: 0x0d3322, radiusA: 0.068,
                symB: 'H', massB: 1.007825, colorB: 0xf4eee1, emissiveB: 0x3a3222, radiusB: 0.038,
                B_cm: 10.5934, nu0_cm: 2885.9, dipole_D: 1.11
            },
            HBr: {
                key: 'HBr', short: 'HBr', name: 'Hydrogen bromide', formula: '¹H⁷⁹Br', bond: 'H–Br',
                scrollColor: '#ae5932',
                symA: 'Br', massA: 78.918338, colorA: 0xa4472b, emissiveA: 0x3a1409, radiusA: 0.074,
                symB: 'H', massB: 1.007825, colorB: 0xf4eee1, emissiveB: 0x3a3222, radiusB: 0.038,
                B_cm: 8.4649, nu0_cm: 2558.5, dipole_D: 0.82
            },
            HI: {
                key: 'HI', short: 'HI', name: 'Hydrogen iodide', formula: '¹H¹²⁷I', bond: 'H–I',
                scrollColor: '#78589e',
                symA: 'I', massA: 126.904473, colorA: 0x7a4cb0, emissiveA: 0x24123f, radiusA: 0.082,
                symB: 'H', massB: 1.007825, colorB: 0xf4eee1, emissiveB: 0x3a3222, radiusB: 0.038,
                B_cm: 6.4263, nu0_cm: 2229.7, dipole_D: 0.45
            },
            CO: {
                key: 'CO', short: 'CO', name: 'Carbon monoxide', formula: '¹²C¹⁶O', bond: 'C≡O',
                scrollColor: '#3b729b',
                symA: 'O', massA: 15.994915, colorA: 0xc4382f, emissiveA: 0x401411, radiusA: 0.056,
                symB: 'C', massB: 12.0, colorB: 0x45464d, emissiveB: 0x141416, radiusB: 0.062,
                B_cm: 1.9313, nu0_cm: 2143.3, dipole_D: 0.11
            }
        };

        // 2.64 × 10⁻⁴⁷ as plain text with Unicode superscripts (for canvas)
        function formatSci(value, digits = 2) {
            const [mant, exp] = value.toExponential(digits).split('e');
            const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
            const e = String(parseInt(exp, 10)).split('').map((ch) => (ch === '-' ? '⁻' : sup[Number(ch)])).join('');
            return `${mant} × 10${e}`;
        }

        class MolecularPhysicsEngine {
            static get CONSTANTS() {
                return {
                    c_cms: 2.99792458e10,        // speed of light, cm/s
                    h_js: 6.62607015e-34,        // Planck constant, J·s
                    hbar_js: 1.054571817e-34,    // reduced Planck constant, J·s
                    k_B: 1.380649e-23,           // Boltzmann constant, J/K
                    u_kg: 1.66053906660e-27,     // atomic mass unit, kg
                    eV_J: 1.602176634e-19        // electron-volt, J
                };
            }

            static reducedMass(c) {
                const mu_u = (c.massA * c.massB) / (c.massA + c.massB);
                return { mu_u, mu_kg: mu_u * this.CONSTANTS.u_kg };
            }

            // Equilibrium bond length (Å) implied by the rotational constant
            static bondLengthAngstrom(c) {
                const C = this.CONSTANTS;
                const { mu_kg } = this.reducedMass(c);
                const I = C.h_js / (8.0 * Math.PI * Math.PI * C.c_cms * c.B_cm);
                return Math.sqrt(I / mu_kg) * 1e10;
            }

            static computeRotationalDataset(c, temperatureK = 298.15) {
                const C = this.CONSTANTS;
                const { mu_u, mu_kg } = this.reducedMass(c);

                const B_cm = c.B_cm;
                const B_ghz = B_cm * C.c_cms * 1e-9;
                const spacing_cm = 2.0 * B_cm;
                const spacing_ghz = 2.0 * B_ghz;

                // I = h / (8 π² c B̃)
                const I_kgm2 = C.h_js / (8.0 * Math.PI * Math.PI * C.c_cms * B_cm);
                const re_m = Math.sqrt(I_kgm2 / mu_kg);
                const re_angstrom = re_m * 1e10;

                // Enough lines to show the thermal intensity envelope (about 8 for HCl, 17 for CO)
                const kT_cm = (C.k_B * temperatureK) / (C.h_js * C.c_cms);
                const N = Math.max(8, Math.min(20, Math.ceil(2.2 * Math.sqrt(kT_cm / spacing_cm))));

                const levels = [];
                for (let J = 0; J <= Math.max(8, N + 1); J++) {
                    const term_cm = B_cm * J * (J + 1);
                    levels.push({
                        J,
                        term_cm,
                        freq_ghz: term_cm * C.c_cms * 1e-9,
                        energy_J: term_cm * C.h_js * C.c_cms
                    });
                }

                // ΔJ = +1 lines, weighted by thermal population (2J + 1) exp(-E_J / kT)
                const transitions = [];
                let maxPop = 0;
                for (let J = 0; J < N; J++) {
                    const boltzmann = (2 * J + 1) * Math.exp(-levels[J].term_cm / kT_cm);
                    if (boltzmann > maxPop) maxPop = boltzmann;
                    transitions.push({
                        J_lower: J,
                        J_upper: J + 1,
                        label: `J = ${J} → ${J + 1}`,
                        wavenumber_cm: spacing_cm * (J + 1),
                        frequency_ghz: spacing_ghz * (J + 1),
                        rawWeight: boltzmann
                    });
                }
                transitions.forEach((t) => { t.relativeIntensity = t.rawWeight / Math.max(1e-9, maxPop); });

                const minX = 0;
                const maxX = Math.ceil((spacing_cm * (N + 0.8)) / 10) * 10;
                const tickStep = [2, 5, 10, 20, 25, 50, 100].find((s) => s >= maxX / 8) || 100;
                const lineWidth = spacing_cm * 0.078;
                const step = maxX / 370;
                const curve = [];
                for (let x = minX; x <= maxX; x += step) {
                    let y = 0.0;
                    for (let i = 0; i < transitions.length; i++) {
                        const dx = x - transitions[i].wavenumber_cm;
                        y += transitions[i].relativeIntensity * (lineWidth * lineWidth) / (dx * dx + lineWidth * lineWidth);
                    }
                    curve.push({ x, y: Math.min(1.05, y) });
                }

                return {
                    mode: 'rotational',
                    compound: c,
                    title: `Pure Rotational Microwave Spectrum of ${c.formula}`,
                    xAxisLabel: 'Wavenumber (cm⁻¹)',
                    minX, maxX, tickStep,
                    mu_u, mu_kg,
                    B_cm, B_ghz, spacing_cm, spacing_ghz,
                    I_kgm2, re_m, re_angstrom,
                    levels, transitions, curve
                };
            }

            static computeVibrationalDataset(c) {
                const C = this.CONSTANTS;
                const { mu_u, mu_kg } = this.reducedMass(c);

                const nu0_cm = c.nu0_cm;
                const nu0_hz = nu0_cm * C.c_cms;
                const nu0_thz = nu0_hz * 1e-12;
                const omega_rads = 2.0 * Math.PI * nu0_hz;
                const k_Nm = mu_kg * omega_rads * omega_rads;

                const levels = [];
                for (let v = 0; v <= 3; v++) {
                    const energy_J = C.hbar_js * omega_rads * (v + 0.5);
                    levels.push({ v, term_cm: nu0_cm * (v + 0.5), energy_J, energy_eV: energy_J / C.eV_J });
                }

                const transitions = [{
                    v_lower: 0,
                    v_upper: 1,
                    label: 'Fundamental (v = 0 → 1)',
                    wavenumber_cm: nu0_cm,
                    frequency_thz: nu0_thz,
                    relativeIntensity: 1.0
                }];

                const minX = Math.floor((nu0_cm - 450) / 100) * 100;
                const maxX = Math.ceil((nu0_cm + 450) / 100) * 100;
                const halfWidth = 18.0;
                const step = (maxX - minX) / 360;
                const curve = [];
                for (let x = minX; x <= maxX; x += step) {
                    const dx = x - nu0_cm;
                    curve.push({ x, y: (halfWidth * halfWidth) / (dx * dx + halfWidth * halfWidth) });
                }

                return {
                    mode: 'vibrational',
                    compound: c,
                    title: `Fundamental Vibrational Infrared Spectrum of ${c.formula}`,
                    xAxisLabel: 'Wavenumber (cm⁻¹)',
                    minX, maxX, tickStep: 100,
                    mu_u, mu_kg,
                    nu0_cm, nu0_hz, nu0_thz, omega_rads, k_Nm,
                    levels, transitions, curve
                };
            }
        }

        /**
         * ============================================================================
         * 3D COMPONENT: MoleculeSpecimen
         * One diatomic molecule levitating above a brass pedestal. The heavier atom (A)
         * sits on the left, the lighter atom (B) on the right, and the pivot is the
         * true centre of mass. setCompound() swaps atoms, sizes, colours and bond
         * length without rebuilding the scene.
         * ============================================================================
         */
        class MoleculeSpecimen {
            constructor(compound) {
                this.root = new THREE.Group();
                this.root.name = 'MoleculePedestal';
                this.root.position.set(0, 0.883, 0.36);

                this.isHovered = false;
                this.hoverFactor = 0.0;
                this.excitationLevel = 0.0; // 0..1 while Shine is active
                this.activeMode = 'rotational';

                this._buildPedestal();
                this._buildAtoms();
                this._buildColliderAndTargetRing();
                this.setCompound(compound);
            }

            _buildPedestal() {
                this.brassMat = new THREE.MeshStandardMaterial({ color: 0x9c7e4e, roughness: 0.32, metalness: 0.86 });
                const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x2b2118, roughness: 0.48, metalness: 0.78 });

                const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.026, 32), darkBronzeMat);
                plinth.position.y = 0.013;
                plinth.castShadow = true;
                plinth.receiveShadow = true;
                this.root.add(plinth);

                const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.006, 10, 32), this.brassMat);
                brassRim.rotation.x = Math.PI * 0.5;
                brassRim.position.y = 0.026;
                this.root.add(brassRim);

                const cradleArc = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.0045, 8, 36, Math.PI * 0.85), this.brassMat);
                cradleArc.rotation.z = Math.PI * 1.075;
                cradleArc.position.y = 0.22;
                this.root.add(cradleArc);
            }

            _buildAtoms() {
                this.moleculePivot = new THREE.Group();
                this.moleculePivot.position.set(0, 0.225, 0);
                this.root.add(this.moleculePivot);

                const sphereGeo = new THREE.SphereGeometry(1, 28, 20); // unit sphere, scaled per atom
                const makeAtomMat = () => new THREE.MeshStandardMaterial({
                    color: 0xffffff, roughness: 0.26, metalness: 0.1, emissive: new THREE.Color(0x000000), emissiveIntensity: 0.15
                });

                this.matA = makeAtomMat();
                this.atomA = new THREE.Mesh(sphereGeo, this.matA);
                this.atomA.castShadow = true;
                this.moleculePivot.add(this.atomA);

                this.matB = makeAtomMat();
                this.atomB = new THREE.Mesh(sphereGeo, this.matB);
                this.atomB.castShadow = true;
                this.moleculePivot.add(this.atomB);

                const bondMat = new THREE.MeshStandardMaterial({
                    color: 0xd4be94, roughness: 0.30, metalness: 0.65, emissive: new THREE.Color(0x3a2e18), emissiveIntensity: 0.1
                });
                const bondGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.0, 12);
                bondGeo.rotateZ(Math.PI * 0.5);
                this.bondMesh = new THREE.Mesh(bondGeo, bondMat);
                this.moleculePivot.add(this.bondMesh);

                // Brass rings along the bond make stretching easy to read
                this.bondRings = [];
                const ringGeo = new THREE.TorusGeometry(0.017, 0.0028, 8, 16);
                for (let i = 0; i < 4; i++) {
                    const ring = new THREE.Mesh(ringGeo, this.brassMat);
                    ring.rotation.y = Math.PI * 0.5;
                    this.moleculePivot.add(ring);
                    this.bondRings.push(ring);
                }

                this.auraMat = new THREE.SpriteMaterial({
                    map: ProceduralTextures.createSoftGlowSprite(),
                    color: 0xffdf9e,
                    transparent: true,
                    opacity: 0.22,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                });
                this.auraSprite = new THREE.Sprite(this.auraMat);
                this.auraSprite.scale.set(0.42, 0.42, 1);
                this.moleculePivot.add(this.auraSprite);
            }

            setCompound(c) {
                this.compound = c;
                const bondRef = MolecularPhysicsEngine.bondLengthAngstrom(c);
                // Compress the real bond-length ratios so every molecule fits the pedestal
                const bond = 0.26 * Math.pow(bondRef / 1.2746, 0.6);
                const M = c.massA + c.massB;

                // Centre of mass on the pivot: x_A = -d m_B / M, x_B = +d m_A / M
                this.baseAOffset = -bond * c.massB / M;
                this.baseBOffset = bond * c.massA / M;
                this.shareA = c.massB / M; // fraction of any bond stretch taken by the heavy atom
                this.shareB = c.massA / M; // ... and by the light atom

                this.atomA.scale.setScalar(c.radiusA);
                this.atomB.scale.setScalar(c.radiusB);
                this.matA.color.setHex(c.colorA);
                this.matA.emissive.setHex(c.emissiveA);
                this.matB.color.setHex(c.colorB);
                this.matB.emissive.setHex(c.emissiveB);

                const reach = this.baseBOffset + c.radiusB + 0.05;
                this.colliderMesh.scale.setScalar(Math.max(0.30, reach) / 0.30);

                this.atomA.position.x = this.baseAOffset;
                this.atomB.position.x = this.baseBOffset;
                this._updateBondGeometry(this.baseAOffset, this.baseBOffset);
            }

            _updateBondGeometry(aX, bX) {
                const span = Math.max(0.05, bX - aX);
                this.bondMesh.position.x = (aX + bX) * 0.5;
                this.bondMesh.scale.set(span, 1, 1);
                for (let i = 0; i < this.bondRings.length; i++) {
                    this.bondRings[i].position.x = aX + span * ((i + 1) / (this.bondRings.length + 1));
                }
            }

            _buildColliderAndTargetRing() {
                this.colliderMesh = new THREE.Mesh(
                    new THREE.SphereGeometry(0.30, 12, 10),
                    new THREE.MeshBasicMaterial({ visible: false })
                );
                this.colliderMesh.position.y = 0.22;
                this.colliderMesh.userData.interactableType = 'molecule';
                this.root.add(this.colliderMesh);

                const ringGeo = new THREE.RingGeometry(0.165, 0.180, 40);
                ringGeo.rotateX(-Math.PI * 0.5);
                this.targetRingMat = new THREE.MeshBasicMaterial({
                    color: 0xf5d78e, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
                });
                const ringMesh = new THREE.Mesh(ringGeo, this.targetRingMat);
                ringMesh.position.y = 0.004;
                this.root.add(ringMesh);
            }

            update(dt, elapsedTime, isAcquiring, activeMode) {
                this.activeMode = activeMode;

                const targetHover = this.isHovered ? 1.0 : 0.0;
                this.hoverFactor += (targetHover - this.hoverFactor) * Math.min(1.0, dt * 10.0);
                this.targetRingMat.opacity = this.hoverFactor * (0.55 + 0.15 * Math.sin(elapsedTime * 4.0));

                const targetExcite = isAcquiring ? 1.0 : 0.0;
                this.excitationLevel += (targetExcite - this.excitationLevel) * Math.min(1.0, dt * 4.0);

                this.moleculePivot.position.y = 0.225 + Math.sin(elapsedTime * 1.8) * 0.008;

                // Rigid rotation about the centre of mass speeds up in rotational mode
                const boost = (activeMode === 'rotational') ? this.excitationLevel * 3.8 : this.excitationLevel * 0.6;
                this.moleculePivot.rotation.y += dt * (0.65 + boost);
                this.moleculePivot.rotation.z = Math.sin(elapsedTime * 1.1) * 0.08;

                // Stretching along the bond: the lighter atom moves further than the heavier one
                const vibAmp = 0.004 + ((activeMode === 'vibrational') ? this.excitationLevel * 0.042 : this.excitationLevel * 0.006);
                const vibFreq = (activeMode === 'vibrational') ? 16.0 : 6.0;
                const deltaR = Math.sin(elapsedTime * vibFreq) * vibAmp;

                const aX = this.baseAOffset - deltaR * this.shareA;
                const bX = this.baseBOffset + deltaR * this.shareB;
                this.atomA.position.x = aX;
                this.atomB.position.x = bX;
                this._updateBondGeometry(aX, bX);

                this.matA.emissiveIntensity = 0.15 + this.excitationLevel * 0.45;
                this.matB.emissiveIntensity = 0.18 + this.excitationLevel * 0.55;
                this.auraMat.opacity = 0.18 + this.excitationLevel * 0.42;
            }
        }

        /**
         * ============================================================================
         * 3D COMPONENT: HedwigAndScrollController
         * A snowy owl built from layered feathers, with a three-joint wing (shoulder,
         * elbow, wrist), fanned tail, feathered legs and gripping talons.
         *
         * Delivery: she swoops in along a curved path, flares, hovers facing the
         * student, opens her talons so the scroll falls and bounces on the desk, then
         * tucks her legs and climbs away. Wing beats run on their own phase clock so
         * the flap rate can change smoothly between cruising, flaring and hovering.
         * ============================================================================
         */
        class HedwigAndScrollController {
            constructor(scene, audioController, onScrollLandedCallback) {
                this.scene = scene;
                this.audio = audioController;
                this.onScrollLanded = onScrollLandedCallback;

                this.deliveryState = 'idle'; // 'idle' | 'flying_in' | 'perching' | 'flying_out' | 'delivered'
                this.timer = 0;

                this.scrollLanded = false;
                this.isScrollHovered = false;
                this.scrollHoverFactor = 0;

                // Multi-scroll accumulation on the desk
                this.landedScrolls = [];
                this.activeScroll = null;
                this._scrollIdCounter = 1;

                // Set by the app to the camera position so Hedwig can look at the student
                this.lookTarget = new THREE.Vector3(0, 1.7, 2.05);

                this.flapPhase = 0;
                this.flapFreq = 3.0;
                this.flapAmp = 0.7;
                this._lean = 1.0;
                this._tuck = 0;
                this._grip = 1;
                this._roll = 0;
                this._headYaw = 0;
                this._prevYaw = 0;
                this._released = false;
                this.scrollPhase = 'rest'; // 'carry' | 'fall' | 'bounce' | 'rest'

                this._v = new THREE.Vector3();
                this._tan = new THREE.Vector3();
                this._q = new THREE.Quaternion();
                this._restQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.38, 0));
                this._hops = [{ h: 0.05, T: 0.30 }, { h: 0.011, T: 0.14 }]; // height (m) and duration (s) of each bounce
                this._bounceT = 0;
                this._fallQuat0 = new THREE.Quaternion();
                this._fallStart = new THREE.Vector3();

                // Primary landing spot on the experimental desk
                this.targetDeskPosition = new THREE.Vector3(0.46, 0.902, 0.56);

                this._initScrollAssets();
                this._buildHedwigModel();
                this._buildFlightPaths();
            }

            // ---- feather geometry ------------------------------------------------
            // A leaf-shaped, slightly drooping feather lying along +x in the XZ plane.
            static _feather(len, width, droop) {
                const S = 6, pos = [], uv = [], idx = [];
                for (let i = 0; i <= S; i++) {
                    const t = i / S;
                    const hw = 0.5 * width * Math.min(1, t * 6) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 5)));
                    const x = t * len;
                    const y = -droop * len * t * t;
                    pos.push(x, y, -hw, x, y, hw);
                    uv.push(t, 0.5 - hw / width, t, 0.5 + hw / width);
                    if (i < S) {
                        const a = i * 2;
                        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
                    }
                }
                const g = new THREE.BufferGeometry();
                g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
                g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
                g.setIndex(idx);
                g.computeVertexNormals();
                return g;
            }

            // Merge a list of positioned feathers into one mesh (one draw call per wing segment)
            _mergeFeathers(list, material) {
                const P = [], N = [], U = [], C = [], I = [];
                let base = 0;
                const m = new THREE.Matrix4();
                const q = new THREE.Quaternion();
                const e = new THREE.Euler();
                const one = new THREE.Vector3(1, 1, 1);
                const p = new THREE.Vector3();
                const v = new THREE.Vector3();
                const n = new THREE.Vector3();

                list.forEach((f) => {
                    const g = HedwigAndScrollController._feather(f.len, f.width, f.droop === undefined ? 0.14 : f.droop);
                    e.set(f.rx || 0, f.ry || 0, f.rz || 0, 'YXZ');
                    q.setFromEuler(e);
                    m.compose(p.set(f.x || 0, f.y || 0, f.z || 0), q, one);
                    const pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
                    const shade = f.shade === undefined ? 1 : f.shade;
                    for (let i = 0; i < pa.count; i++) {
                        v.fromBufferAttribute(pa, i).applyMatrix4(m);
                        P.push(v.x, v.y, v.z);
                        n.fromBufferAttribute(na, i).applyQuaternion(q);
                        N.push(n.x, n.y, n.z);
                        const u = ua.getX(i);
                        U.push(u, ua.getY(i));
                        // feather tips fade slightly darker so overlapping feathers read as separate
                        const s = shade * (1.0 - 0.16 * THREE.MathUtils.smoothstep(u, 0.7, 1.0));
                        C.push(s, s, s);
                    }
                    for (let i = 0; i < g.index.count; i++) I.push(g.index.array[i] + base);
                    base += pa.count;
                    g.dispose();
                });

                const geo = new THREE.BufferGeometry();
                geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
                geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
                geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
                geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
                geo.setIndex(I);
                return new THREE.Mesh(geo, material);
            }

            _buildWing(mat) {
                const BACK = Math.PI / 2; // feathers point backwards (-z)
                const rnd = (a, b) => a + Math.random() * (b - a);
                const root = new THREE.Group();                  // shoulder joint
                const elbow = new THREE.Group();
                elbow.position.x = 0.15;
                root.add(elbow);
                const wrist = new THREE.Group();
                wrist.position.x = 0.17;
                elbow.add(wrist);

                // Upper arm: inner secondaries underneath, coverts on top
                const arm = [];
                for (let i = 0; i < 4; i++) {
                    arm.push({ len: 0.2 + 0.01 * i, width: 0.055, droop: 0.1, x: i * 0.037, y: -0.002 * i, ry: BACK - 0.02 - i * 0.02, shade: rnd(0.93, 1.0) });
                }
                for (let i = 0; i < 5; i++) {
                    arm.push({ len: 0.12, width: 0.075, droop: 0.1, x: i * 0.034, y: 0.004, z: 0.012, ry: BACK - 0.04, shade: rnd(0.96, 1.0) });
                }
                root.add(this._mergeFeathers(arm, mat));

                // Forearm: secondaries and coverts
                const fore = [];
                for (let i = 0; i < 5; i++) {
                    fore.push({ len: 0.2 - i * 0.004, width: 0.055, droop: 0.1, x: i * 0.035, y: -0.002 * i, ry: BACK - 0.08 - i * 0.03, shade: rnd(0.92, 1.0) });
                }
                for (let i = 0; i < 5; i++) {
                    fore.push({ len: 0.115, width: 0.07, droop: 0.1, x: i * 0.034, y: 0.004, z: 0.012, ry: BACK - 0.12 - i * 0.04, shade: rnd(0.96, 1.0) });
                }
                elbow.add(this._mergeFeathers(fore, mat));

                // Hand: long primaries fanning outward, darker toward the tip
                const hand = [];
                for (let i = 0; i < 7; i++) {
                    const k = i / 6;
                    hand.push({
                        len: 0.19 + 0.12 * Math.sin(Math.PI * (i + 1.2) / 8.2),
                        width: 0.05, droop: 0.08,
                        x: i * 0.016, y: -0.002 * i,
                        ry: BACK - 0.14 - k * 1.1,
                        shade: rnd(0.84, 0.94)
                    });
                }
                for (let i = 0; i < 3; i++) {
                    hand.push({ len: 0.13, width: 0.06, droop: 0.08, x: i * 0.03, y: 0.004, z: 0.01, ry: BACK - 0.3 - i * 0.28, shade: rnd(0.95, 1.0) });
                }
                wrist.add(this._mergeFeathers(hand, mat));

                return { root, elbow, wrist };
            }

            _buildHedwigModel() {
                const bodyTex = ProceduralTextures.createOwlFeatherTexture(256, 256, false);
                const featherTex = ProceduralTextures.createOwlFeatherTexture(256, 256, true);

                const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.92, metalness: 0 });
                const featherMat = new THREE.MeshStandardMaterial({
                    map: featherTex, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, vertexColors: true
                });
                const faceMat = new THREE.MeshStandardMaterial({ color: 0xfbf9f4, roughness: 0.95 });
                const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2521, roughness: 0.5 });
                const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf2ae1c });
                const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0a0807 });

                this.owlGroup = new THREE.Group();
                this.owlGroup.name = 'HedwigSnowyOwl';
                this.owlGroup.rotation.order = 'YXZ';
                this.owlGroup.visible = false;

                // Body rig (pitched forward in flight)
                this.rig = new THREE.Group();
                this.rig.rotation.order = 'YXZ';
                this.owlGroup.add(this.rig);

                const body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 22, 16), bodyMat);
                body.scale.set(0.95, 1.3, 1.05);
                this.rig.add(body);

                const chest = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), bodyMat);
                chest.position.set(0, -0.02, 0.045);
                chest.scale.set(1.0, 1.15, 0.8);
                this.rig.add(chest);

                // Head with a pale facial disc, amber eyes and a small hooked beak
                this.head = new THREE.Group();
                this.head.position.set(0, 0.15, 0.035);
                this.rig.add(this.head);

                const skull = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 14), bodyMat);
                skull.scale.set(1.05, 0.9, 0.95);
                this.head.add(skull);

                const discGeo = new THREE.CircleGeometry(0.038, 20);
                const eyeGeo = new THREE.SphereGeometry(0.017, 12, 10);
                const pupilGeo = new THREE.SphereGeometry(0.0095, 8, 8);
                const rimGeo = new THREE.TorusGeometry(0.0185, 0.0028, 6, 16);
                [-1, 1].forEach((s) => {
                    const disc = new THREE.Mesh(discGeo, faceMat);
                    disc.position.set(s * 0.031, 0.004, 0.066);
                    disc.rotation.y = s * 0.3;
                    this.head.add(disc);

                    const eye = new THREE.Mesh(eyeGeo, eyeMat);
                    eye.position.set(s * 0.03, 0.008, 0.071);
                    eye.scale.z = 0.75;
                    this.head.add(eye);

                    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
                    pupil.position.set(s * 0.03, 0.008, 0.082);
                    this.head.add(pupil);

                    const rim = new THREE.Mesh(rimGeo, darkMat);
                    rim.position.set(s * 0.03, 0.008, 0.075);
                    this.head.add(rim);
                });

                const beak = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.03, 8), darkMat);
                beak.rotation.x = Math.PI * 0.5 + 0.45;
                beak.position.set(0, -0.012, 0.088);
                this.head.add(beak);

                // Tail: five fanned feathers
                this.tailPivot = new THREE.Group();
                this.tailPivot.position.set(0, -0.1, -0.07);
                this.rig.add(this.tailPivot);
                const tail = [];
                for (let i = -2; i <= 2; i++) {
                    tail.push({ len: 0.17 - Math.abs(i) * 0.012, width: 0.06, droop: 0.12, ry: Math.PI / 2 + i * 0.16, y: -0.001 * Math.abs(i), shade: 0.95 });
                }
                this.tailPivot.add(this._mergeFeathers(tail, featherMat));

                // Feathered legs with three gripping toes each
                this.carry = new THREE.Group();
                this.carry.position.set(0, -0.115, 0);
                this.rig.add(this.carry);

                this.legs = [];
                const thighGeo = new THREE.CylinderGeometry(0.02, 0.015, 0.085, 10);
                const toeGeo = new THREE.CylinderGeometry(0.006, 0.004, 0.04, 6);
                toeGeo.translate(0, 0.02, 0);
                toeGeo.rotateX(Math.PI / 2); // runs along +z
                const clawGeo = new THREE.ConeGeometry(0.005, 0.014, 6);
                clawGeo.rotateX(Math.PI / 2);
                clawGeo.translate(0, 0, 0.047);

                [-1, 1].forEach((s) => {
                    const leg = new THREE.Group();
                    leg.position.set(s * 0.036, 0, 0.015);
                    this.carry.add(leg);

                    const thigh = new THREE.Mesh(thighGeo, bodyMat);
                    thigh.position.y = -0.0425;
                    leg.add(thigh);

                    const foot = new THREE.Group();
                    foot.position.y = -0.09;
                    leg.add(foot);

                    const toes = [];
                    [-0.35, 0, 0.35].forEach((a) => {
                        const toePivot = new THREE.Group();
                        toePivot.rotation.y = a;
                        foot.add(toePivot);
                        const curl = new THREE.Group();
                        toePivot.add(curl);
                        curl.add(new THREE.Mesh(toeGeo, darkMat));
                        curl.add(new THREE.Mesh(clawGeo, darkMat));
                        toes.push(curl);
                    });
                    this.legs.push({ leg, toes });
                });

                // Where the scroll hangs while carried
                this.scrollAnchor = new THREE.Object3D();
                this.scrollAnchor.position.set(0, -0.105, 0.03);
                this.carry.add(this.scrollAnchor);

                // Wings: mirrored pair, each with shoulder / elbow / wrist joints
                this.wingRig = new THREE.Group();
                this.wingRig.position.set(0, 0.06, 0);
                this.wingRig.rotation.order = 'YXZ';
                this.owlGroup.add(this.wingRig);

                this.wingA = this._buildWing(featherMat);
                this.wingB = this._buildWing(featherMat);
                this.wingA.root.position.x = 0.075;
                this.wingB.root.position.x = -0.075;
                this.wingB.root.scale.x = -1; // mirror; the same rotation angles then work on both sides
                this.wingRig.add(this.wingA.root, this.wingB.root);

                this.scene.add(this.owlGroup);
            }

            static getDeskSlot(index) {
                // Aesthetically arranged resting slots across the right side of the experimental desk
                const slots = [
                    { pos: new THREE.Vector3(0.46, 0.902, 0.56), rotY: -0.38 }, // Slot 0: Primary landing spot
                    { pos: new THREE.Vector3(0.72, 0.902, 0.56), rotY: -0.25 }, // Slot 1
                    { pos: new THREE.Vector3(0.48, 0.902, 0.36), rotY: -0.42 }, // Slot 2
                    { pos: new THREE.Vector3(0.74, 0.902, 0.36), rotY: -0.30 }, // Slot 3
                    { pos: new THREE.Vector3(0.38, 0.902, 0.18), rotY: -0.15 }, // Slot 4
                    { pos: new THREE.Vector3(0.62, 0.902, 0.18), rotY: -0.35 }, // Slot 5
                    { pos: new THREE.Vector3(0.85, 0.902, 0.18), rotY: -0.22 }, // Slot 6
                    { pos: new THREE.Vector3(0.92, 0.902, 0.44), rotY: -0.18 }, // Slot 7
                    { pos: new THREE.Vector3(0.92, 0.902, 0.62), rotY: -0.10 }  // Slot 8
                ];
                if (index < slots.length) return slots[index];
                const base = slots[index % slots.length];
                const stack = Math.floor(index / slots.length);
                return {
                    pos: new THREE.Vector3(base.pos.x, base.pos.y + stack * 0.044, base.pos.z),
                    rotY: base.rotY + (index % 2 === 0 ? 0.08 : -0.08)
                };
            }

            _initScrollAssets() {
                const rollGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.24, 24);
                rollGeo.rotateZ(Math.PI * 0.5);

                const dowelGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.03, 14);
                dowelGeo.rotateZ(Math.PI * 0.5);

                const finialGeo = new THREE.SphereGeometry(0.013, 14, 14);

                const ribbonGeo = new THREE.CylinderGeometry(0.0235, 0.0235, 0.024, 24);
                ribbonGeo.rotateZ(Math.PI * 0.5);

                const waxSealGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.008, 18);
                waxSealGeo.rotateX(0.35);

                const ringGeo = new THREE.RingGeometry(0.135, 0.150, 36);
                ringGeo.rotateX(-Math.PI * 0.5);

                const colliderGeo = new THREE.BoxGeometry(0.55, 0.38, 0.38);

                this._scrollGeos = { rollGeo, dowelGeo, finialGeo, ribbonGeo, waxSealGeo, ringGeo, colliderGeo };

                const parchmentTex = ProceduralTextures.createParchmentTexture();
                this._scrollMats = {
                    parchment: new THREE.MeshStandardMaterial({
                        map: parchmentTex,
                        color: 0xe6d6b8,
                        roughness: 0.68,
                        metalness: 0.02
                    }),
                    woodRoller: new THREE.MeshStandardMaterial({
                        color: 0x3b2313,
                        roughness: 0.45,
                        metalness: 0.1
                    }),
                    goldCap: new THREE.MeshStandardMaterial({
                        color: 0xb89658,
                        roughness: 0.3,
                        metalness: 0.85
                    }),
                    wax: new THREE.MeshStandardMaterial({
                        color: 0x8a1c1c,
                        roughness: 0.38,
                        metalness: 0.08
                    }),
                    collider: new THREE.MeshBasicMaterial({ visible: false })
                };
                this._compoundScrollMats = Object.fromEntries(Object.values(COMPOUNDS).map(({ key, scrollColor }) => {
                    const tint = new THREE.Color(scrollColor);
                    const parchment = this._scrollMats.parchment.clone();
                    parchment.color.lerp(tint, 0.58);
                    const wax = this._scrollMats.wax.clone();
                    wax.color.copy(tint).multiplyScalar(0.72);
                    return [key, { parchment, wax }];
                }));
            }

            createScrollItem(record = null) {
                const scrollGroup = new THREE.Group();
                scrollGroup.name = `DeliveredParchmentScroll_${this._scrollIdCounter++}`;
                scrollGroup.position.copy(this.targetDeskPosition);
                scrollGroup.rotation.y = -0.38;

                const materials = this._compoundScrollMats[record?.dataset?.compound?.key] || this._scrollMats;
                const rollMesh = new THREE.Mesh(this._scrollGeos.rollGeo, materials.parchment);
                rollMesh.castShadow = true;
                rollMesh.receiveShadow = true;
                scrollGroup.add(rollMesh);

                [-0.13, 0.13].forEach((endX) => {
                    const dowel = new THREE.Mesh(this._scrollGeos.dowelGeo, this._scrollMats.woodRoller);
                    dowel.position.x = endX;
                    scrollGroup.add(dowel);

                    const finial = new THREE.Mesh(this._scrollGeos.finialGeo, this._scrollMats.goldCap);
                    finial.position.x = endX + (endX > 0 ? 0.014 : -0.014);
                    scrollGroup.add(finial);
                });

                const ribbon = new THREE.Mesh(this._scrollGeos.ribbonGeo, materials.wax);
                scrollGroup.add(ribbon);

                const waxSeal = new THREE.Mesh(this._scrollGeos.waxSealGeo, materials.wax);
                waxSeal.position.set(0, 0.020, 0.012);
                scrollGroup.add(waxSeal);

                const scrollRingMat = new THREE.MeshBasicMaterial({
                    color: 0xf5d78e,
                    transparent: true,
                    opacity: 0.0,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                const ringMesh = new THREE.Mesh(this._scrollGeos.ringGeo, scrollRingMat);
                ringMesh.position.y = -0.016;
                scrollGroup.add(ringMesh);

                const colliderMesh = new THREE.Mesh(this._scrollGeos.colliderGeo, this._scrollMats.collider);
                colliderMesh.position.y = 0.10;
                colliderMesh.userData.interactableType = 'scroll';
                scrollGroup.add(colliderMesh);

                const item = {
                    group: scrollGroup,
                    colliderMesh: colliderMesh,
                    ringMat: scrollRingMat,
                    record: record,
                    targetPos: this.targetDeskPosition.clone(),
                    targetRotY: -0.38,
                    isHovered: false,
                    hoverFactor: 0
                };
                colliderMesh.userData.scrollItem = item;
                return item;
            }

            getLatestScroll() {
                if (this.landedScrolls.length > 0) {
                    return this.landedScrolls[this.landedScrolls.length - 1];
                }
                return this.activeScroll || null;
            }


            _buildFlightPaths() {
                const V = (x, y, z) => new THREE.Vector3(x, y, z);
                this.hoverPoint = V(0.46, 1.52, 0.52);
                this.pathIn = new THREE.CatmullRomCurve3([
                    V(-2.4, 2.75, -1.4), V(-1.8, 2.3, -1.0), V(-0.9, 1.95, -0.35), V(-0.2, 1.72, 0.15), this.hoverPoint.clone()
                ], false, 'centripetal');
                this.pathOut = new THREE.CatmullRomCurve3([
                    this.hoverPoint.clone(), V(1.0, 1.8, 0.25), V(1.9, 2.35, -0.5), V(2.9, 3.0, -1.6)
                ], false, 'centripetal');
            }

            static _wrapAngle(a) {
                while (a > Math.PI) a -= Math.PI * 2;
                while (a < -Math.PI) a += Math.PI * 2;
                return a;
            }

            triggerDelivery(record = null) {
                // Shift previously landed scrolls into adjacent resting slots so Slot 0 is open
                for (let i = 0; i < this.landedScrolls.length; i++) {
                    const slot = HedwigAndScrollController.getDeskSlot(this.landedScrolls.length - i);
                    this.landedScrolls[i].targetPos.copy(slot.pos);
                    this.landedScrolls[i].targetRotY = slot.rotY;
                }

                // Create a fresh scroll instance for Hedwig to carry and deliver
                this.activeScroll = this.createScrollItem(record);
                this.scene.add(this.activeScroll.group);

                this.deliveryState = 'flying_in';
                this.timer = 0;
                this.scrollLanded = false;
                this._released = false;
                this.scrollPhase = 'carry';
                this._lean = 1.0;
                this._tuck = 0;
                this._grip = 1;
                this._roll = 0;
                this.flapFreq = 3.0;
                this.flapAmp = 0.7;
                this.owlGroup.position.copy(this.pathIn.getPointAt(0));
                this.owlGroup.rotation.set(0, 1.0, 0);
                this._prevYaw = 1.0;
                this.owlGroup.visible = true;
                this.activeScroll.group.visible = true;
                try { this.audio.playOwlHootAndWings(); } catch (err) { /* sound is optional */ }
            }

            resetFlightState() {
                this.deliveryState = 'idle';
                this.timer = 0;
                this._released = false;
                this.owlGroup.visible = false;
                // Note: landedScrolls are preserved on the desk!
            }

            hideScrollForReset() {
                this.resetFlightState();
            }

            _releaseScroll() {
                this._released = true;
                this.scrollPhase = 'fall';
                this._fallT = 0;
                if (this.activeScroll) {
                    this._fallStart.copy(this.activeScroll.group.position);
                    this._fallQuat0.copy(this.activeScroll.group.quaternion);
                    const h = Math.max(0.1, this._fallStart.y - this.targetDeskPosition.y);
                    this._fallDur = Math.max(0.15, Math.sqrt((2 * h) / 9.8));
                }
            }

            _updateScroll(dt) {
                if (!this.activeScroll) return;
                const target = this.targetDeskPosition;
                const scrollGroup = this.activeScroll.group;

                if (this.scrollPhase === 'carry') {
                    this.owlGroup.updateMatrixWorld(true);
                    this.scrollAnchor.getWorldPosition(scrollGroup.position);
                    this.carry.getWorldQuaternion(scrollGroup.quaternion);
                } else if (this.scrollPhase === 'fall') {
                    this._fallT += dt;
                    const f = Math.min(1.0, this._fallT / this._fallDur);
                    const slide = 1.0 - Math.pow(1.0 - f, 2);
                    const s = this._fallStart;
                    scrollGroup.position.set(
                        THREE.MathUtils.lerp(s.x, target.x, slide),
                        s.y - (s.y - target.y) * f * f,
                        THREE.MathUtils.lerp(s.z, target.z, slide)
                    );
                    scrollGroup.quaternion.copy(this._fallQuat0).slerp(this._restQuat, slide);
                    if (f >= 1.0) {
                        this.scrollPhase = 'bounce';
                        this._bounceT = 0;
                        scrollGroup.position.set(target.x, target.y, target.z);
                        scrollGroup.quaternion.copy(this._restQuat);
                        try { this.audio.playScrollThud(); } catch (err) { /* sound must never block the landing */ }
                    }
                } else if (this.scrollPhase === 'bounce') {
                    this._bounceT += dt;
                    let t = this._bounceT;
                    let y = target.y;
                    let done = true;
                    for (let i = 0; i < this._hops.length; i++) {
                        const hop = this._hops[i];
                        if (t < hop.T) {
                            const u = t / hop.T;
                            y = target.y + hop.h * 4 * u * (1 - u);
                            done = false;
                            break;
                        }
                        t -= hop.T;
                    }
                    scrollGroup.position.y = y;
                    if (done) this._landScroll();
                }
            }

            // The scroll is at rest on the desk: from here it can be hovered, opened and read
            _landScroll() {
                this.scrollPhase = 'rest';
                if (this.activeScroll) {
                    this.activeScroll.group.position.copy(this.targetDeskPosition);
                    this.activeScroll.group.quaternion.copy(this._restQuat);
                    this.activeScroll.targetPos.copy(this.targetDeskPosition);
                    this.activeScroll.targetRotY = -0.38;
                    if (!this.landedScrolls.includes(this.activeScroll)) {
                        this.landedScrolls.push(this.activeScroll);
                    }
                }
                if (!this.scrollLanded) {
                    this.scrollLanded = true;
                    if (this.onScrollLanded) this.onScrollLanded(this.activeScroll);
                }
            }

            update(dt, elapsedTime) {
                // Smoothly update positions, rotations and hover rings for all landed scrolls on the desk
                for (let i = 0; i < this.landedScrolls.length; i++) {
                    const item = this.landedScrolls[i];
                    const slideSpeed = Math.min(1.0, dt * 5.0);
                    item.group.position.lerp(item.targetPos, slideSpeed);
                    item.group.rotation.y += (item.targetRotY - item.group.rotation.y) * slideSpeed;

                    const isLatest = (item === this.getLatestScroll());
                    const pulse = (isLatest && this.scrollLanded) ? (0.32 + 0.12 * Math.sin(elapsedTime * 3.2)) : 0.0;
                    const targetAlpha = item.isHovered ? 0.85 : pulse;
                    item.hoverFactor += (targetAlpha - item.hoverFactor) * Math.min(1.0, dt * 10.0);
                    item.ringMat.opacity = item.hoverFactor;
                }

                // Safety net: if the owl is leaving (or gone) the scroll must already be on the desk
                if ((this.deliveryState === 'flying_out' || this.deliveryState === 'delivered') &&
                    this.scrollPhase !== 'rest' && this.scrollPhase !== 'carry') {
                    this._landScroll();
                }

                if (this.deliveryState === 'idle' || this.deliveryState === 'delivered') return;
                if (dt <= 0) return;
                this.timer += dt;

                const owl = this.owlGroup;
                const look = this.lookTarget;
                const sstep = THREE.MathUtils.smoothstep;
                const lerp = THREE.MathUtils.lerp;
                const wrap = HedwigAndScrollController._wrapAngle;

                let tLean = 1.0, tFreq = 3.0, tAmp = 0.7, tTuck = 0, flare = 0, tGrip = 1;
                let headTarget = Math.sin(elapsedTime * 0.9) * 0.1;

                if (this.deliveryState === 'flying_in') {
                    // Swoop along a curve: fast at first, slowing into a hover
                    const t = Math.min(1.0, this.timer / 2.7);
                    const u = 1.0 - Math.pow(1.0 - t, 2);
                    this.pathIn.getPointAt(u, owl.position);
                    this.pathIn.getTangentAt(Math.min(u, 0.999), this._tan);

                    flare = sstep(t, 0.6, 1.0);
                    const heading = Math.atan2(this._tan.x, this._tan.z);
                    const facing = Math.atan2(look.x - owl.position.x, look.z - owl.position.z);
                    owl.rotation.y = heading + wrap(facing - heading) * sstep(t, 0.68, 1.0);

                    const climb = Math.asin(THREE.MathUtils.clamp(this._tan.y, -1, 1));
                    tLean = lerp(1.0, 0.2, flare) - climb * 0.8;
                    tFreq = lerp(3.0, 2.4, flare);
                    tAmp = lerp(0.7, 1.0, flare);

                    if (t >= 1.0) {
                        this.deliveryState = 'perching';
                        this.timer = 0;
                    }
                } else if (this.deliveryState === 'perching') {
                    // Hover facing the student, then let go of the scroll
                    owl.position.copy(this.hoverPoint);
                    owl.position.y += Math.sin(this.timer * 3.4) * 0.02;
                    const facing = Math.atan2(look.x - owl.position.x, look.z - owl.position.z);
                    owl.rotation.y += wrap(facing - owl.rotation.y) * Math.min(1.0, dt * 4.0);

                    tLean = 0.18; tFreq = 3.8; tAmp = 0.62; flare = 0.4;
                    headTarget = THREE.MathUtils.clamp(wrap(facing - owl.rotation.y), -1.0, 1.0);

                    if (!this._released && this.timer >= 0.5) this._releaseScroll();
                    if (this._released) tGrip = 0;

                    if (this.timer >= 1.7) {
                        this.deliveryState = 'flying_out';
                        this.timer = 0;
                    }
                } else if (this.deliveryState === 'flying_out') {
                    const t = Math.min(1.0, this.timer / 2.3);
                    const u = Math.pow(t, 1.6);
                    this.pathOut.getPointAt(u, owl.position);
                    this.pathOut.getTangentAt(Math.min(u, 0.999), this._tan);

                    const heading = Math.atan2(this._tan.x, this._tan.z);
                    owl.rotation.y += wrap(heading - owl.rotation.y) * Math.min(1.0, dt * 3.0);

                    const climb = Math.asin(THREE.MathUtils.clamp(this._tan.y, -1, 1));
                    tLean = 0.95 - climb * 0.6;
                    tFreq = 3.4; tAmp = 0.85; tGrip = 0;
                    tTuck = sstep(t, 0.0, 0.3);

                    if (t >= 1.0) {
                        owl.visible = false;
                        this.deliveryState = 'delivered';
                    }
                }

                // ---- smooth pose -------------------------------------------------
                const k = Math.min(1.0, dt * 4.0);
                this._lean += (tLean - this._lean) * k;
                this._tuck += (tTuck - this._tuck) * Math.min(1.0, dt * 3.0);
                this._grip += (tGrip - this._grip) * Math.min(1.0, dt * 6.0);
                this.flapFreq += (tFreq - this.flapFreq) * k;
                this.flapAmp += (tAmp - this.flapAmp) * k;
                this.flapPhase += dt * this.flapFreq * Math.PI * 2.0;
                this._headYaw += (headTarget - this._headYaw) * Math.min(1.0, dt * 5.0);

                // Bank into turns
                const yawRate = wrap(owl.rotation.y - this._prevYaw) / dt;
                this._prevYaw = owl.rotation.y;
                const rollTarget = THREE.MathUtils.clamp(-yawRate * 0.22, -0.5, 0.5);
                this._roll += (rollTarget - this._roll) * Math.min(1.0, dt * 6.0);
                owl.rotation.z = this._roll;

                const phase = this.flapPhase;
                const amp = this.flapAmp;
                const bob = -Math.cos(phase) * 0.02 * amp;
                this.rig.position.y = bob;
                this.rig.rotation.x = this._lean;
                this.wingRig.position.y = 0.06 + bob;
                this.wingRig.rotation.x = this._lean * 0.35;

                // Keep head, tail and legs level while the body pitches
                this.head.rotation.x = -this._lean * 0.85;
                this.head.rotation.y = this._headYaw;
                this.tailPivot.rotation.x = -this._lean * 0.9 - 0.12 - flare * 0.6;
                this.carry.rotation.x = -this._lean;

                const legAngle = lerp(-0.25, 1.1, this._tuck);
                const curl = 0.15 + this._grip * 0.95;
                for (let i = 0; i < this.legs.length; i++) {
                    this.legs[i].leg.rotation.x = legAngle;
                    for (let j = 0; j < this.legs[i].toes.length; j++) this.legs[i].toes[j].rotation.x = curl;
                }

                // Wing beat: each joint lags the one before it, so the tip whips through
                const s1 = Math.sin(phase);
                const s2 = Math.sin(phase - 0.9);
                const s3 = Math.sin(phase - 1.8);
                const sweep = amp * 0.18 * Math.cos(phase);
                [this.wingA, this.wingB].forEach((w) => {
                    w.root.rotation.z = 0.15 + amp * 0.75 * s1;
                    w.root.rotation.y = sweep;
                    w.elbow.rotation.z = -0.1 + amp * 0.45 * s2;
                    w.wrist.rotation.z = -0.05 + amp * 0.65 * s3;
                    w.wrist.rotation.y = amp * 0.1 * Math.sin(phase - 1.0);
                });

                this._updateScroll(dt);
            }
        }

/**
         * ============================================================================
         * COMPONENT: ExperimentalTable
         * Primary focal point directly in front of the user.
         * Clean, uncluttered dark walnut surface holding only the central HCl molecule
         * and Hedwig's delivered parchment scroll.
         * ============================================================================
         */
        
        /**
         * ============================================================================
         * COMPONENT: PuzzleBox (Alchemical Archive Altar)
         * Located in the back-left corner of the laboratory.
         * Contains 4 color-coded illuminated scroll receptacles:
         *   - HCl (Emerald Green)
         *   - HBr (Crimson Amber)
         *   - HI (Amethyst Purple)
         *   - CO (Lapis Blue)
         * When all 4 scrolls are retrieved and placed, the puzzle is solved!
         * ============================================================================
         */
        class PuzzleBox {
            constructor(scene, audioController, onPuzzleCompleteCallback) {
                this.scene = scene;
                this.audio = audioController;
                this.onPuzzleComplete = onPuzzleCompleteCallback;

                this.group = new THREE.Group();
                this.group.name = 'PuzzleAltar';
                // Positioned in the back-left corner of the laboratory (opposite corner)
                this.group.position.set(-2.35, 0, -1.35);
                this.group.rotation.y = Math.PI * 0.25; // Angled toward the center workspace

                this.isCompleted = false;

                this.slots = [
                    { key: 'HCl', name: 'Hydrogen chloride', color: 0x2e8f66, glowHex: '#34d399', xOffset: -0.27, scroll: null, crystalMesh: null },
                    { key: 'HBr', name: 'Hydrogen bromide',  color: 0xa4472b, glowHex: '#f87171', xOffset: -0.09, scroll: null, crystalMesh: null },
                    { key: 'HI',  name: 'Hydrogen iodide',   color: 0x7a4cb0, glowHex: '#c084fc', xOffset:  0.09, scroll: null, crystalMesh: null },
                    { key: 'CO',  name: 'Carbon monoxide',   color: 0x3a6eb0, glowHex: '#60a5fa', xOffset:  0.27, scroll: null, crystalMesh: null }
                ];

                this._buildAltar();
            }

            _buildAltar() {
                const woodTex = ProceduralTextures.createWoodTexture('#22150f', '#0d0704');
                const darkWoodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45, metalness: 0.08 });
                const brassTrimMat = new THREE.MeshStandardMaterial({ color: 0xb89658, roughness: 0.32, metalness: 0.85 });
                const velvetMat = new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.92 });

                // 1. Carved Pedestal Base (Floor to y = 0.82m)
                const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.10, 0.46), darkWoodMat);
                basePlinth.position.y = 0.05;
                basePlinth.castShadow = true;
                basePlinth.receiveShadow = true;
                this.group.add(basePlinth);

                const pedestalColumn = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.38), darkWoodMat);
                pedestalColumn.position.y = 0.46;
                pedestalColumn.castShadow = true;
                pedestalColumn.receiveShadow = true;
                this.group.add(pedestalColumn);

                const capitalMoulding = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.44), brassTrimMat);
                capitalMoulding.position.y = 0.85;
                this.group.add(capitalMoulding);

                // 2. Slanted Display Scriptorium Chest (y = 0.88 to 1.05m)
                const chestGroup = new THREE.Group();
                chestGroup.position.set(0, 0.88, 0);
                chestGroup.rotation.x = 0.22; // Slanted toward the student
                this.group.add(chestGroup);

                const chestBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 0.40), darkWoodMat);
                chestBody.position.y = 0.06;
                chestBody.castShadow = true;
                chestGroup.add(chestBody);

                // Brass border frame
                const frameRim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.02, 0.42), brassTrimMat);
                frameRim.position.y = 0.125;
                chestGroup.add(frameRim);

                // Ornate Arch Header Plaque
                const headerCanvas = document.createElement('canvas');
                headerCanvas.width = 512; headerCanvas.height = 64;
                const hCtx = headerCanvas.getContext('2d');
                hCtx.fillStyle = '#1c150f'; hCtx.fillRect(0, 0, 512, 64);
                hCtx.strokeStyle = 'rgba(184, 150, 88, 0.5)'; hCtx.strokeRect(4, 4, 504, 56);
                hCtx.font = '600 24px "Cinzel", serif'; hCtx.fillStyle = '#e0c594';
                hCtx.textAlign = 'center'; hCtx.textBaseline = 'middle';
                hCtx.fillText('· ALCHEMICAL ARCHIVE ·', 256, 32);
                const headerTex = new THREE.CanvasTexture(headerCanvas);
                const headerPlate = new THREE.Mesh(
                    new THREE.PlaneGeometry(0.72, 0.09),
                    new THREE.MeshStandardMaterial({ map: headerTex, roughness: 0.4, metalness: 0.7 })
                );
                headerPlate.position.set(0, 0.14, -0.14);
                headerPlate.rotation.x = -Math.PI * 0.5;
                chestGroup.add(headerPlate);

                // 3. Four Color-Coded Recessed Scroll Cradles
                this.slotCradles = [];
                this.slots.forEach((s) => {
                    const slotGroup = new THREE.Group();
                    slotGroup.position.set(s.xOffset, 0.125, 0.04);
                    chestGroup.add(slotGroup);

                    // Velvet groove depression
                    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.26), velvetMat);
                    groove.position.y = -0.01;
                    slotGroup.add(groove);

                    // Colored glowing border inlay
                    const borderMat = new THREE.MeshStandardMaterial({
                        color: s.color,
                        emissive: new THREE.Color(s.color),
                        emissiveIntensity: 0.35,
                        roughness: 0.5
                    });
                    const border = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.27), borderMat);
                    border.position.y = 0.002;
                    slotGroup.add(border);
                    s.borderMat = borderMat;

                    // Faceted indicator gem / crystal cabochon
                    const gemGeo = new THREE.DodecahedronGeometry(0.018, 0);
                    const gemMat = new THREE.MeshStandardMaterial({
                        color: s.color,
                        emissive: new THREE.Color(s.color),
                        emissiveIntensity: 0.55,
                        roughness: 0.2,
                        metalness: 0.3
                    });
                    const gem = new THREE.Mesh(gemGeo, gemMat);
                    gem.position.set(0, 0.015, -0.155);
                    slotGroup.add(gem);
                    s.crystalMesh = gem;
                    s.gemMat = gemMat;

                    // Small engraved brass label plaque with compound symbol
                    const labelCanvas = document.createElement('canvas');
                    labelCanvas.width = 128; labelCanvas.height = 64;
                    const lCtx = labelCanvas.getContext('2d');
                    lCtx.fillStyle = '#261b12'; lCtx.fillRect(0, 0, 128, 64);
                    lCtx.font = 'bold 30px "Cinzel", Georgia, serif';
                    lCtx.fillStyle = '#f0d9b5';
                    lCtx.textAlign = 'center'; lCtx.textBaseline = 'middle';
                    lCtx.fillText(s.key, 64, 32);
                    const labelTex = new THREE.CanvasTexture(labelCanvas);
                    const labelPlate = new THREE.Mesh(
                        new THREE.PlaneGeometry(0.11, 0.05),
                        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.35, metalness: 0.8 })
                    );
                    labelPlate.position.set(0, 0.012, 0.15);
                    labelPlate.rotation.x = -Math.PI * 0.5;
                    slotGroup.add(labelPlate);

                    // Soft indicator glow for the slot (a sprite: a real light here would be shaded on every pixel)
                    const glowMat = new THREE.SpriteMaterial({
                        map: ProceduralTextures.createSoftGlowSprite(), color: s.color, transparent: true,
                        opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false
                    });
                    const glow = new THREE.Sprite(glowMat);
                    glow.position.set(0, 0.07, -0.02);
                    glow.scale.set(0.36, 0.36, 1);
                    slotGroup.add(glow);
                    s.glowMat = glowMat;

                    // Slot resting target anchor
                    s.anchor = new THREE.Object3D();
                    s.anchor.position.set(0, 0.025, 0);
                    slotGroup.add(s.anchor);
                });

                // 4. Interaction Collider - Generously sized to cover the entire altar, plinth & slots
                const colGeo = new THREE.BoxGeometry(1.60, 1.60, 1.20);
                const colMat = new THREE.MeshBasicMaterial({ visible: false });
                this.colliderMesh = new THREE.Mesh(colGeo, colMat);
                this.colliderMesh.position.y = 0.70;
                this.colliderMesh.userData.interactableType = 'puzzle_box';
                this.group.add(this.colliderMesh);

                this.scene.add(this.group);
            }

            findSlotForCompound(compoundKey) {
                if (!compoundKey) return null;
                const cleanKey = String(compoundKey).trim().toLowerCase();
                return this.slots.find((s) => s.key.toLowerCase() === cleanKey) || null;
            }

            getFilledCount() {
                return this.slots.filter((s) => s.scroll !== null).length;
            }

            placeScroll(scrollItem) {
                if (!scrollItem || !scrollItem.record) return false;
                const compoundKey = scrollItem.record.dataset.compound.key;
                const slot = this.findSlotForCompound(compoundKey);
                if (!slot) return false;

                if (slot.scroll) {
                    return false; // Slot already occupied
                }

                // Place scroll into slot
                slot.scroll = scrollItem;

                // Attach scroll group into the slot anchor standing upright
                slot.anchor.add(scrollItem.group);
                scrollItem.group.position.set(0, 0.12, 0);
                scrollItem.group.rotation.set(0, 0, Math.PI * 0.5);
                scrollItem.targetPos.set(0, 0.12, 0);
                scrollItem.targetRotY = 0;
                scrollItem.colliderMesh.userData.interactableType = 'archived_scroll';

                // Brighten slot crystal and border
                slot.gemMat.emissiveIntensity = 1.6;
                slot.borderMat.emissiveIntensity = 0.95;
                slot.glowMat.opacity = 0.62;

                const filled = this.getFilledCount();
                if (filled >= 4 && !this.isCompleted) {
                    this.isCompleted = true;
                    if (this.onPuzzleComplete) {
                        this.onPuzzleComplete();
                    }
                }
                return true;
            }

            update(elapsedTime) {
                // Gentle pulse for empty slot crystals, steady brilliant glow for filled ones
                this.slots.forEach((s) => {
                    if (!s.scroll) {
                        const pulse = 0.4 + 0.3 * Math.sin(elapsedTime * 3.5 + s.xOffset * 10);
                        s.gemMat.emissiveIntensity = pulse;
                        s.glowMat.opacity = 0.16 + pulse * 0.34;
                    } else {
                        s.gemMat.emissiveIntensity = 1.4 + 0.15 * Math.sin(elapsedTime * 2.0);
                        s.glowMat.opacity = 0.62;
                    }
                });
            }
        }


        class ExperimentalTable {
            constructor() {
                this.group = new THREE.Group();
                this.group.name = 'ExperimentalTable';
                // Positioned directly in front of the user (camera is at z = 2.05)
                this.group.position.set(0, 0, 0.35);
                this._buildTable();
            }

            _buildTable() {
                const walnutTex = ProceduralTextures.createWoodTexture('#281911', '#120a06', 1024, 1024);
                walnutTex.repeat.set(2, 1);

                const walnutMat = new THREE.MeshStandardMaterial({
                    map: walnutTex,
                    roughness: 0.44,
                    metalness: 0.05
                });

                const darkTrimMat = new THREE.MeshStandardMaterial({
                    map: walnutTex,
                    color: 0x1a110b,
                    roughness: 0.5,
                    metalness: 0.08
                });

                const brassMat = new THREE.MeshStandardMaterial({
                    color: 0x9c7e4e,
                    roughness: 0.32,
                    metalness: 0.85
                });

                // 1. Main Tabletop (2.2m wide x 1.1m deep, top at y = 0.88m)
                const topGeo = new THREE.BoxGeometry(2.2, 0.065, 1.12);
                const topMesh = new THREE.Mesh(topGeo, walnutMat);
                topMesh.position.set(0, 0.85, 0);
                topMesh.castShadow = true;
                topMesh.receiveShadow = true;
                this.group.add(topMesh);

                // Beveled under-apron frame
                const apronGeo = new THREE.BoxGeometry(2.06, 0.11, 0.98);
                const apronMesh = new THREE.Mesh(apronGeo, darkTrimMat);
                apronMesh.position.set(0, 0.77, 0);
                apronMesh.castShadow = true;
                apronMesh.receiveShadow = true;
                this.group.add(apronMesh);

                // Two front drawers with antique brass pulls
                [-0.52, 0.52].forEach((dx) => {
                    const drawerFace = new THREE.Mesh(
                        new THREE.BoxGeometry(0.75, 0.08, 0.02),
                        walnutMat
                    );
                    drawerFace.position.set(dx, 0.77, 0.495);
                    this.group.add(drawerFace);

                    const pull = new THREE.Mesh(
                        new THREE.TorusGeometry(0.022, 0.004, 8, 16, Math.PI),
                        brassMat
                    );
                    pull.position.set(dx, 0.77, 0.51);
                    pull.rotation.x = Math.PI;
                    this.group.add(pull);
                });

                // 2. Four Carved Wooden & Brass-Shod Legs
                const legPositions = [
                    [-0.96, 0.44], [0.96, 0.44],
                    [-0.96, -0.44], [0.96, -0.44]
                ];

                legPositions.forEach(([lx, lz]) => {
                    const legGroup = new THREE.Group();
                    legGroup.position.set(lx, 0, lz);

                    const mainShaft = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.048, 0.036, 0.76, 16),
                        darkTrimMat
                    );
                    mainShaft.position.y = 0.38;
                    mainShaft.castShadow = true;
                    mainShaft.receiveShadow = true;
                    legGroup.add(mainShaft);

                    // Turned wooden ring detail
                    const ringDetail = new THREE.Mesh(
                        new THREE.TorusGeometry(0.05, 0.012, 10, 20),
                        walnutMat
                    );
                    ringDetail.rotation.x = Math.PI * 0.5;
                    ringDetail.position.y = 0.58;
                    legGroup.add(ringDetail);

                    // Antique brass foot ferrule
                    const brassFoot = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.039, 0.043, 0.09, 16),
                        brassMat
                    );
                    brassFoot.position.y = 0.045;
                    legGroup.add(brassFoot);

                    this.group.add(legGroup);
                });

                // Lower H-stretcher beam for structural realism
                const crossBar = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.022, 0.022, 1.92, 12),
                    darkTrimMat
                );
                crossBar.rotation.z = Math.PI * 0.5;
                crossBar.position.set(0, 0.18, 0);
                crossBar.castShadow = true;
                this.group.add(crossBar);

                // Brass corner inlays on the tabletop
                const cornerOffsets = [
                    [-1.08, 0.54], [1.08, 0.54],
                    [-1.08, -0.54], [1.08, -0.54]
                ];
                cornerOffsets.forEach(([cx, cz]) => {
                    const plate = new THREE.Mesh(
                        new THREE.BoxGeometry(0.06, 0.07, 0.06),
                        brassMat
                    );
                    plate.position.set(cx, 0.85, cz);
                    this.group.add(plate);
                });
            }
        }

        /**
         * ============================================================================
         * COMPONENT: ChalkboardEquationController
         * Repurposes the 3D slate blackboard behind the experimental desk so that when
         * REVELIO is cast on the scroll, the key rotational or vibrational equations
         * are also progressively inscribed in chalk on the laboratory wall.
         * ============================================================================
         */
        class ChalkboardEquationController {
            constructor(blackboard, audioController) {
                this.blackboard = blackboard;
                this.audio = audioController;

                this.canvas = document.createElement('canvas');
                this.canvas.width = 1024;
                this.canvas.height = 512;
                this.ctx = this.canvas.getContext('2d');

                // The slate (noise, vignette) is painted once and then just copied each redraw
                this.baseCanvas = document.createElement('canvas');
                this.baseCanvas.width = 1024;
                this.baseCanvas.height = 512;
                this._paintSlate(this.baseCanvas.getContext('2d'), 1024, 512);

                this.texture = new THREE.CanvasTexture(this.canvas);
                this.blackboard.slateMaterial.map = this.texture;
                this.blackboard.slateMaterial.needsUpdate = true;

                this.title = '';
                this.activeStages = [];
                this.revealProgress = 1.0;
                this.scratchAccum = 0;
                this.drawAccum = 0;

                this.ctx.drawImage(this.baseCanvas, 0, 0);
            }

            _paintSlate(ctx, w, h) {
                ctx.fillStyle = '#151716';
                ctx.fillRect(0, 0, w, h);
                for (let i = 0; i < 900; i++) {
                    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.016)' : 'rgba(0,0,0,0.12)';
                    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
                }
                const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.55);
                grad.addColorStop(0, 'rgba(235, 228, 213, 0.0)');
                grad.addColorStop(1, 'rgba(235, 228, 213, 0.09)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);
            }

            // Four short lines of working, generated from the recorded dataset
            inscribe(ds) {
                const mu = formatSci(ds.mu_kg, 3);
                if (ds.mode === 'rotational') {
                    this.activeStages = [
                        { heading: 'Energy levels', equation: 'E_J = (ħ² / 2I) · J(J + 1)' },
                        { heading: 'Selection rule', equation: 'ΔJ = ±1' },
                        { heading: 'Line spacing', equation: `ν̃_{J→J+1} = 2B̃(J + 1)   ⇒   2B̃ = ${ds.spacing_cm.toFixed(2)} cm⁻¹` },
                        { heading: 'Bond length', equation: `I = μr_e² = ${formatSci(ds.I_kgm2, 2)} kg·m²   ⇒   r_e = ${ds.re_angstrom.toFixed(3)} Å` }
                    ];
                } else {
                    this.activeStages = [
                        { heading: 'Energy levels', equation: 'E_v = ħω (v + ½)' },
                        { heading: 'Selection rule', equation: 'Δv = ±1' },
                        { heading: 'Band centre', equation: `ν̃₀ = ${ds.nu0_cm.toFixed(1)} cm⁻¹   (${ds.nu0_thz.toFixed(2)} THz)` },
                        { heading: 'Effective force constant', equation: `k = μω² = ${ds.k_Nm.toFixed(1)} N·m⁻¹   (μ = ${mu} kg)` }
                    ];
                }
                this.title = `${ds.compound.short}  ·  ${ds.mode} spectroscopy`;
                this.revealProgress = 0.0;
                this.drawAccum = 1.0; // draw on the next update
            }

            clear() {
                this.activeStages = [];
                this.title = '';
                this.revealProgress = 1.0;
                this.ctx.drawImage(this.baseCanvas, 0, 0);
                this.texture.needsUpdate = true;
            }

            // Draws text where _x or _{xyz} becomes a smaller, lowered subscript.
            // Tolerates an unclosed brace so the typewriter reveal can slice mid-token.
            _fillRich(ctx, text, x, y) {
                const baseFont = ctx.font;
                const size = parseInt((baseFont.match(/(\d+)px/) || [0, 20])[1], 10);
                const subFont = baseFont.replace(/\d+px/, `${Math.round(size * 0.66)}px`);
                let cx = x;
                let i = 0;
                while (i < text.length) {
                    if (text[i] === '_') {
                        i++;
                        let sub = '';
                        if (text[i] === '{') {
                            i++;
                            while (i < text.length && text[i] !== '}') { sub += text[i]; i++; }
                            i++;
                        } else if (i < text.length) {
                            sub = text[i];
                            i++;
                        }
                        ctx.font = subFont;
                        ctx.fillText(sub, cx, y + size * 0.22);
                        cx += ctx.measureText(sub).width;
                        ctx.font = baseFont;
                    } else {
                        let run = '';
                        while (i < text.length && text[i] !== '_') { run += text[i]; i++; }
                        ctx.fillText(run, cx, y);
                        cx += ctx.measureText(run).width;
                    }
                }
            }

            update(dt) {
                if (this.revealProgress >= 1.0) return;

                this.revealProgress = Math.min(1.0, this.revealProgress + dt * 0.45);
                this.scratchAccum += dt;
                if (this.scratchAccum > 0.14) {
                    this.scratchAccum = 0;
                    this.audio.playChalkScratch(0.08);
                }

                // Redraw at about 24 fps; the typewriter effect doesn't need more
                this.drawAccum += dt;
                if (this.drawAccum >= 1 / 24 || this.revealProgress >= 1.0) {
                    this.drawAccum = 0;
                    this._renderChalkboard();
                }
            }

            _renderChalkboard() {
                const ctx = this.ctx;
                ctx.drawImage(this.baseCanvas, 0, 0);

                ctx.save();
                ctx.font = '600 22px "Cinzel", serif';
                ctx.fillStyle = 'rgba(228, 218, 198, 0.82)';
                ctx.textAlign = 'center';
                ctx.fillText(this.title, 512, 46);

                ctx.strokeStyle = 'rgba(224, 197, 148, 0.35)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(180, 58);
                ctx.lineTo(844, 58);
                ctx.stroke();

                ctx.textAlign = 'left';
                let yCursor = 104;

                const totalStages = this.activeStages.length;
                for (let i = 0; i < totalStages; i++) {
                    const st = this.activeStages[i];
                    const stageStart = i / totalStages;
                    const stageEnd = (i + 1) / totalStages;
                    const localRatio = Math.max(0, Math.min(1, (this.revealProgress - stageStart) / (stageEnd - stageStart)));
                    if (localRatio <= 0) break;

                    const totalChars = st.heading.length + st.equation.length;
                    const visibleChars = Math.floor(totalChars * localRatio);
                    const headingSub = st.heading.slice(0, Math.min(st.heading.length, visibleChars));
                    const eqSub = st.equation.slice(0, Math.max(0, visibleChars - st.heading.length));

                    ctx.font = '600 16px "Cinzel", serif';
                    ctx.fillStyle = 'rgba(196, 174, 136, 0.85)';
                    ctx.fillText(headingSub, 86, yCursor);

                    if (eqSub.length > 0) {
                        ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
                        ctx.fillStyle = 'rgba(246, 240, 228, 0.95)';
                        this._fillRich(ctx, eqSub, 108, yCursor + 36);
                    }
                    yCursor += 94;
                }

                ctx.restore();
                this.texture.needsUpdate = true;
            }
        }

/**
         * ============================================================================
         * COMPONENT: Blackboard
         * Positioned on the north wall directly behind the experimental table.
         * Large dark charcoal slate surface, walnut & antique brass frame, chalk dust
         * around the edges, chalk tray with a few pieces of chalk underneath.
         * STRICTLY BLANK in Stage 1, structured as an independent modular component
         * ready for dynamic chalk-writing in future stages.
         * ============================================================================
         */
        class Blackboard {
            constructor() {
                this.group = new THREE.Group();
                this.group.name = 'ModularBlackboard';
                // Positioned behind the experimental table on the back wall
                this.group.position.set(0, 1.92, -1.92);
                this._buildBlackboard();
            }

            _buildBlackboard() {
                const slateTex = ProceduralTextures.createSlateBlackboardTexture(1024, 512);
                const woodTex = ProceduralTextures.createWoodTexture('#21150e', '#0e0805');

                // Slate surface material (Blank, subtle worn texture + edge chalk dust)
                this.slateMaterial = new THREE.MeshStandardMaterial({
                    map: slateTex,
                    roughness: 0.78,
                    metalness: 0.04
                });

                const frameWoodMat = new THREE.MeshStandardMaterial({
                    map: woodTex,
                    roughness: 0.48,
                    metalness: 0.08
                });

                const brassCornerMat = new THREE.MeshStandardMaterial({
                    color: 0x997a49,
                    roughness: 0.35,
                    metalness: 0.85
                });

                const boardW = 2.85;
                const boardH = 1.42;

                // 1. Blank Slate Surface (Accessible as this.slateSurfaceMesh for future stages)
                const slateGeo = new THREE.PlaneGeometry(boardW, boardH);
                this.slateSurfaceMesh = new THREE.Mesh(slateGeo, this.slateMaterial);
                this.slateSurfaceMesh.position.z = 0.022;
                this.slateSurfaceMesh.receiveShadow = true;
                this.group.add(this.slateSurfaceMesh);

                // Backing panel
                const backing = new THREE.Mesh(
                    new THREE.BoxGeometry(boardW + 0.12, boardH + 0.12, 0.04),
                    frameWoodMat
                );
                backing.receiveShadow = true;
                this.group.add(backing);

                // 2. Heavy Moulded Walnut Frame
                const frameThickness = 0.085;
                const frameDepth = 0.065;

                // Top & Bottom rails
                const topRail = new THREE.Mesh(
                    new THREE.BoxGeometry(boardW + frameThickness * 2, frameThickness, frameDepth),
                    frameWoodMat
                );
                topRail.position.set(0, boardH * 0.5 + frameThickness * 0.5, 0.015);
                topRail.castShadow = true;
                topRail.receiveShadow = true;
                this.group.add(topRail);

                const bottomRail = topRail.clone();
                bottomRail.position.set(0, -boardH * 0.5 - frameThickness * 0.5, 0.015);
                this.group.add(bottomRail);

                // Left & Right stiles
                const leftStile = new THREE.Mesh(
                    new THREE.BoxGeometry(frameThickness, boardH, frameDepth),
                    frameWoodMat
                );
                leftStile.position.set(-boardW * 0.5 - frameThickness * 0.5, 0, 0.015);
                leftStile.castShadow = true;
                leftStile.receiveShadow = true;
                this.group.add(leftStile);

                const rightStile = leftStile.clone();
                rightStile.position.set(boardW * 0.5 + frameThickness * 0.5, 0, 0.015);
                this.group.add(rightStile);

                // 3. Full-width Chalk Tray Underneath
                const trayGeo = new THREE.BoxGeometry(boardW + 0.12, 0.028, 0.11);
                const tray = new THREE.Mesh(trayGeo, frameWoodMat);
                tray.position.set(0, -boardH * 0.5 - frameThickness - 0.01, 0.055);
                tray.castShadow = true;
                tray.receiveShadow = true;
                this.group.add(tray);

                // Small sticks of white/parchment chalk resting in the tray
                const chalkMat = new THREE.MeshStandardMaterial({
                    color: 0xe8e2d5,
                    roughness: 0.9,
                    metalness: 0.0
                });

                const chalkPositions = [
                    { x: -0.65, rotY: 0.12, len: 0.065 },
                    { x: -0.56, rotY: -0.25, len: 0.048 },
                    { x: 0.42, rotY: 0.08, len: 0.07 }
                ];

                chalkPositions.forEach((cp) => {
                    const chalkGeo = new THREE.CylinderGeometry(0.006, 0.006, cp.len, 10);
                    chalkGeo.rotateZ(Math.PI * 0.5);
                    const chalk = new THREE.Mesh(chalkGeo, chalkMat);
                    chalk.position.set(cp.x, -boardH * 0.5 - frameThickness + 0.01, 0.075);
                    chalk.rotation.y = cp.rotY;
                    this.group.add(chalk);
                });

                // Felt slate duster resting on the right side of the tray
                const dusterBlock = new THREE.Mesh(
                    new THREE.BoxGeometry(0.13, 0.036, 0.048),
                    frameWoodMat
                );
                dusterBlock.position.set(0.85, -boardH * 0.5 - frameThickness + 0.022, 0.075);
                dusterBlock.rotation.y = -0.06;
                this.group.add(dusterBlock);

                // 4. Antique Brass Corner Brackets
                const corners = [
                    [-boardW * 0.5 - frameThickness * 0.5, boardH * 0.5 + frameThickness * 0.5],
                    [boardW * 0.5 + frameThickness * 0.5, boardH * 0.5 + frameThickness * 0.5],
                    [-boardW * 0.5 - frameThickness * 0.5, -boardH * 0.5 - frameThickness * 0.5],
                    [boardW * 0.5 + frameThickness * 0.5, -boardH * 0.5 - frameThickness * 0.5]
                ];

                corners.forEach(([cx, cy]) => {
                    const bracket = new THREE.Mesh(
                        new THREE.BoxGeometry(0.095, 0.095, 0.072),
                        brassCornerMat
                    );
                    bracket.position.set(cx, cy, 0.016);
                    this.group.add(bracket);
                });
            }
        }

        /**
         * ============================================================================
         * COMPONENT: SpectralDisplayFrame
         * Positioned on the RIGHT SIDE of the laboratory, angled ergonomically toward
         * the wizard's station. Resembles an ornate Victorian/magical spectroscope
         * observation cabinet with dark glass aperture, brass vernier dials, and
         * optical micrometer knobs.
         * STRICTLY INACTIVE in Stage 1 (no fake graphs, spectra, or numbers).
         * ============================================================================
         */
        class SpectralDisplayFrame {
            constructor() {
                this.group = new THREE.Group();
                this.group.name = 'ModularSpectralDisplayFrame';
                // Positioned on the right side of the laboratory, angled toward the user
                this.group.position.set(1.95, 0, 0.25);
                this.group.rotation.y = -Math.PI * 0.30;
                this._buildInstrumentCabinet();
            }

            _buildInstrumentCabinet() {
                const woodTex = ProceduralTextures.createWoodTexture('#1f140e', '#0c0704');
                // Reduced specular glare: matte antique cabinet finish
                const cabinetWoodMat = new THREE.MeshStandardMaterial({
                    map: woodTex,
                    roughness: 0.76,
                    metalness: 0.02
                });

                // Soft satin antique brass bezels without harsh specular reflections
                const brassMat = new THREE.MeshStandardMaterial({
                    color: 0x947444,
                    roughness: 0.60,
                    metalness: 0.55
                });

                // Matte dark bronze console deck
                const bronzeDarkMat = new THREE.MeshStandardMaterial({
                    color: 0x32281e,
                    roughness: 0.75,
                    metalness: 0.30
                });

                // Anti-reflective matte optical glass plate (reduces glare significantly)
                this.displayScreenMaterial = new THREE.MeshPhysicalMaterial({
                    color: 0x0c0e0d,
                    roughness: 0.55,
                    metalness: 0.05,
                    reflectivity: 0.15,
                    clearcoat: 0.10,
                    clearcoatRoughness: 0.60
                });

                // 1. Pedestal Stand (Floor to y = 1.05m)
                const basePlinth = new THREE.Mesh(
                    new THREE.BoxGeometry(0.95, 0.12, 0.58),
                    cabinetWoodMat
                );
                basePlinth.position.y = 0.06;
                basePlinth.castShadow = true;
                basePlinth.receiveShadow = true;
                this.group.add(basePlinth);

                const lowerCabinet = new THREE.Mesh(
                    new THREE.BoxGeometry(0.84, 0.92, 0.46),
                    cabinetWoodMat
                );
                lowerCabinet.position.y = 0.58;
                lowerCabinet.castShadow = true;
                lowerCabinet.receiveShadow = true;
                this.group.add(lowerCabinet);

                // Brass instrument console deck
                const consoleDeck = new THREE.Mesh(
                    new THREE.BoxGeometry(0.94, 0.05, 0.54),
                    bronzeDarkMat
                );
                consoleDeck.position.y = 1.06;
                consoleDeck.castShadow = true;
                this.group.add(consoleDeck);

                // 2. Upper Optical Observation Frame (y = 1.08m to 2.02m)
                const frameW = 0.88;
                const frameH = 0.86;
                const frameCenterY = 1.54;

                const housingBox = new THREE.Mesh(
                    new THREE.BoxGeometry(frameW, frameH, 0.22),
                    cabinetWoodMat
                );
                housingBox.position.set(0, frameCenterY, -0.05);
                housingBox.castShadow = true;
                housingBox.receiveShadow = true;
                this.group.add(housingBox);

                // Beveled Antique Brass Bezel surrounding the inactive viewport
                const bezelBorder = 0.045;
                const topBezel = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.02, bezelBorder, 0.04), brassMat);
                topBezel.position.set(0, frameCenterY + frameH * 0.5 - bezelBorder * 0.5, 0.07);
                this.group.add(topBezel);

                const botBezel = topBezel.clone();
                botBezel.position.set(0, frameCenterY - frameH * 0.5 + bezelBorder * 0.5, 0.07);
                this.group.add(botBezel);

                const leftBezel = new THREE.Mesh(new THREE.BoxGeometry(bezelBorder, frameH, 0.04), brassMat);
                leftBezel.position.set(-frameW * 0.5 + bezelBorder * 0.5, frameCenterY, 0.07);
                this.group.add(leftBezel);

                const rightBezel = leftBezel.clone();
                rightBezel.position.set(frameW * 0.5 - bezelBorder * 0.5, frameCenterY, 0.07);
                this.group.add(rightBezel);

                // 3. Inactive Dark Optical Glass Viewport (Modular target for future stages)
                this.viewportMesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(frameW - bezelBorder * 2, frameH - bezelBorder * 2),
                    this.displayScreenMaterial
                );
                this.viewportMesh.position.set(0, frameCenterY, 0.065);
                this.group.add(this.viewportMesh);

                // 4. Physical Brass Micrometer Dials & Spectrograph Tuning Knobs on the Console Deck
                [-0.28, 0.0, 0.28].forEach((kx, i) => {
                    const dialBase = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.048, 0.054, 0.018, 24),
                        bronzeDarkMat
                    );
                    dialBase.position.set(kx, 1.09, 0.14);
                    this.group.add(dialBase);

                    const knob = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.032, 0.036, 0.035, 20),
                        brassMat
                    );
                    knob.position.set(kx, 1.11, 0.14);
                    this.group.add(knob);
                });

                // Decorative Brass Crest / Arch atop the instrument
                const crestArch = new THREE.Mesh(
                    new THREE.TorusGeometry(0.18, 0.014, 10, 28, Math.PI),
                    brassMat
                );
                crestArch.position.set(0, frameCenterY + frameH * 0.5 + 0.01, 0.05);
                this.group.add(crestArch);
            }
        }

        /**
         * ============================================================================
         * COMPONENT: LaboratoryEnvironment
         * Complete enclosed Hogwarts/Victorian alchemical laboratory:
         * - Stone walls, timber wainscoting, vaulted beams, plank flooring
         * - Left-wall bookshelves with leather-bound scientific tomes
         * - Warm flickering candles with local amber illumination
         * - Antique brass astrolabe, glass vessels, and parchment notes
         * ============================================================================
         */
        class LaboratoryEnvironment {
            constructor(scene) {
                this.scene = scene;
                this.group = new THREE.Group();
                this.scene.add(this.group);

                this.candles = []; // Stores flame meshes & lights for gentle organic flicker

                this._setupAmbientLighting();
                this._buildArchitecture();
                this._buildLeftBookshelves();
                this._buildAmbientCandles();
                this._buildAtmosphericProps();
            }

            _setupAmbientLighting() {
                // Comfortable, warm baseline ambient illumination so furniture, blackboard,
                // and architecture are clearly readable before Lumos, while still allowing
                // Lumos to noticeably brighten and cast dynamic shadows.
                const hemiLight = new THREE.HemisphereLight(0x705b47, 0x2c2219, 0.88);
                this.scene.add(hemiLight);

                // Subtle warm overhead chandelier / skylight fill over the central workspace
                const overheadWarmFill = new THREE.PointLight(0xffcf8c, 0.85, 11.0, 1.6);
                overheadWarmFill.position.set(0, 3.6, 0.6);
                this.scene.add(overheadWarmFill);

                // Softened fog so distant walls and bookshelves aren't swallowed in pitch darkness
                this.scene.fog = new THREE.FogExp2(0x16120e, 0.042);
            }

            _buildArchitecture() {
                const stoneTex = ProceduralTextures.createStoneWallTexture(512, 512);
                stoneTex.repeat.set(4, 2.5);

                const floorWoodTex = ProceduralTextures.createWoodTexture('#1b120c', '#0b0704', 512, 512);
                floorWoodTex.repeat.set(6, 6);

                const wainscotWoodTex = ProceduralTextures.createWoodTexture('#21150e', '#0e0805', 512, 512);
                wainscotWoodTex.repeat.set(4, 1);

                const stoneMat = new THREE.MeshStandardMaterial({
                    map: stoneTex,
                    roughness: 0.88,
                    metalness: 0.04
                });

                const floorMat = new THREE.MeshStandardMaterial({
                    map: floorWoodTex,
                    roughness: 0.62,
                    metalness: 0.05
                });

                const timberMat = new THREE.MeshStandardMaterial({
                    map: wainscotWoodTex,
                    roughness: 0.55,
                    metalness: 0.06
                });

                const roomW = 6.8;
                const roomD = 6.4;
                const roomH = 4.2;

                // 1. Aged Timber Floor
                const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
                floor.rotation.x = -Math.PI * 0.5;
                floor.receiveShadow = true;
                this.group.add(floor);

                // Deep forest green & muted gold woven rug beneath the experimental table
                const rugMat = new THREE.MeshStandardMaterial({
                    color: 0x18261e,
                    roughness: 0.92,
                    metalness: 0.0
                });
                const rug = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.008, 2.1), rugMat);
                rug.position.set(0, 0.004, 0.35);
                rug.receiveShadow = true;
                this.group.add(rug);

                const rugBorderMat = new THREE.MeshStandardMaterial({
                    color: 0x6e5835,
                    roughness: 0.88
                });
                const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.006, 2.22), rugBorderMat);
                rugBorder.position.set(0, 0.003, 0.35);
                rugBorder.receiveShadow = true;
                this.group.add(rugBorder);

                // 2. Ceiling with Heavy Oak Beams
                const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), timberMat);
                ceiling.rotation.x = Math.PI * 0.5;
                ceiling.position.y = roomH;
                ceiling.receiveShadow = true;
                this.group.add(ceiling);

                for (let z = -2.4; z <= 2.4; z += 1.2) {
                    const beam = new THREE.Mesh(
                        new THREE.BoxGeometry(roomW, 0.22, 0.24),
                        timberMat
                    );
                    beam.position.set(0, roomH - 0.11, z);
                    beam.castShadow = true;
                    beam.receiveShadow = true;
                    this.group.add(beam);
                }

                // Subtle maker's mark inscribed on the ceiling
                const makerTex = ProceduralTextures.createCeilingInscriptionTexture(1024, 128);
                const makerMat = new THREE.MeshStandardMaterial({
                    map: makerTex,
                    transparent: true,
                    opacity: 0.85,
                    roughness: 0.55,
                    metalness: 0.2,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                const makerMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.3), makerMat);
                makerMesh.rotation.x = -Math.PI * 0.5;
                makerMesh.rotation.z = Math.PI; // Rotated 180° in the plane of the roof to face the player correctly
                makerMesh.scale.x = -1; // Un-mirror so text reads left-to-right from below
                makerMesh.position.set(0, roomH - 0.005, 0.6);
                this.group.add(makerMesh);

                // 3. Four Stone Walls (North, South, East, West)
                const northWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), stoneMat);
                northWall.position.set(0, roomH * 0.5, -2.0);
                northWall.receiveShadow = true;
                this.group.add(northWall);

                const southWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), stoneMat);
                southWall.rotation.y = Math.PI;
                southWall.position.set(0, roomH * 0.5, 3.8);
                southWall.receiveShadow = true;
                this.group.add(southWall);

                const westWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), stoneMat);
                westWall.rotation.y = Math.PI * 0.5;
                westWall.position.set(-3.1, roomH * 0.5, 0.9);
                westWall.receiveShadow = true;
                this.group.add(westWall);

                const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), stoneMat);
                eastWall.rotation.y = -Math.PI * 0.5;
                eastWall.position.set(3.1, roomH * 0.5, 0.9);
                eastWall.receiveShadow = true;
                this.group.add(eastWall);

                // 4. Architectural Stone Pilasters & Lower Walnut Wainscoting
                const wainscotH = 1.05;
                const northWainscot = new THREE.Mesh(new THREE.BoxGeometry(roomW, wainscotH, 0.06), timberMat);
                northWainscot.position.set(0, wainscotH * 0.5, -1.97);
                northWainscot.receiveShadow = true;
                this.group.add(northWainscot);

                const pilasterPositions = [
                    [-2.95, -1.92], [2.95, -1.92],
                    [-2.95, 1.8], [2.95, 1.8]
                ];
                pilasterPositions.forEach(([px, pz]) => {
                    const pilaster = new THREE.Mesh(
                        new THREE.BoxGeometry(0.32, roomH, 0.28),
                        stoneMat
                    );
                    pilaster.position.set(px, roomH * 0.5, pz);
                    pilaster.castShadow = true;
                    pilaster.receiveShadow = true;
                    this.group.add(pilaster);
                });
            }

            _buildLeftBookshelves() {
                // Tall dark-walnut bookcase along the left side of the chamber
                const shelfGroup = new THREE.Group();
                shelfGroup.name = 'ArcaneBookshelves';
                shelfGroup.position.set(-2.70, 0, 0.95);
                shelfGroup.rotation.y = Math.PI * 0.50; // Along the west wall to allow ample room for the puzzle table

                const woodTex = ProceduralTextures.createWoodTexture('#20140d', '#0d0704');
                const woodMat = new THREE.MeshStandardMaterial({
                    map: woodTex,
                    roughness: 0.48,
                    metalness: 0.06
                });

                const caseW = 1.65;
                const caseH = 2.65;
                const caseD = 0.38;

                // Back panel & side uprights
                const backPanel = new THREE.Mesh(new THREE.BoxGeometry(caseW, caseH, 0.03), woodMat);
                backPanel.position.set(0, caseH * 0.5, -caseD * 0.5);
                backPanel.receiveShadow = true;
                shelfGroup.add(backPanel);

                [-caseW * 0.5, caseW * 0.5].forEach((sx) => {
                    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, caseH, caseD), woodMat);
                    side.position.set(sx, caseH * 0.5, 0);
                    side.castShadow = true;
                    side.receiveShadow = true;
                    shelfGroup.add(side);
                });

                // 5 Horizontal Shelves populated with textured leather books & glass vessels
                const leatherPalette = [0x3b1e16, 0x1b2e23, 0x2b221a, 0x382a1e, 0x1f242d, 0x42261d];
                
                const goldLeafMat = new THREE.MeshStandardMaterial({
                    color: 0xa68958,
                    roughness: 0.35,
                    metalness: 0.8
                });

                const shelfHeights = [0.12, 0.68, 1.22, 1.76, 2.30, caseH];
                const placements = [];
                shelfHeights.forEach((sy, idx) => {
                    const plank = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.04, 0.04, caseD), woodMat);
                    plank.position.set(0, sy, 0);
                    plank.receiveShadow = true;
                    shelfGroup.add(plank);

                    if (idx < 4) {
                        let cursorX = -caseW * 0.44;
                        while (cursorX < caseW * 0.40) {
                            if (Math.random() < 0.14) { cursorX += 0.12; continue; } // gaps for apothecary jars
                            const th = 0.032 + Math.random() * 0.028;
                            const h = 0.24 + Math.random() * 0.11;
                            const d = 0.20 + Math.random() * 0.05;
                            placements.push({
                                x: cursorX + th * 0.5,
                                y: sy + 0.02 + h * 0.5,
                                tilt: (Math.random() - 0.5) * 0.06,
                                th, h, d,
                                color: leatherPalette[Math.floor(Math.random() * leatherPalette.length)]
                            });
                            cursorX += th + 0.006;
                        }
                    }
                });

                // Every book is one instance of a unit box: two draw calls instead of hundreds
                const bookMesh = new THREE.InstancedMesh(
                    new THREE.BoxGeometry(1, 1, 1),
                    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.05 }),
                    placements.length
                );
                const bandMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), goldLeafMat, placements.length);
                const dummy = new THREE.Object3D();
                const tint = new THREE.Color();
                placements.forEach((p, i) => {
                    dummy.position.set(p.x, p.y, 0.02);
                    dummy.rotation.set(0, 0, p.tilt);
                    dummy.scale.set(p.th, p.h, p.d);
                    dummy.updateMatrix();
                    bookMesh.setMatrixAt(i, dummy.matrix);
                    bookMesh.setColorAt(i, tint.setHex(p.color));

                    // gold band a quarter of the way up the spine, following the book's tilt
                    dummy.position.set(p.x - Math.sin(p.tilt) * p.h * 0.25, p.y + Math.cos(p.tilt) * p.h * 0.25, 0.02);
                    dummy.scale.set(p.th + 0.002, 0.012, p.d + 0.004);
                    dummy.updateMatrix();
                    bandMesh.setMatrixAt(i, dummy.matrix);
                });
                bookMesh.instanceMatrix.needsUpdate = true;
                bookMesh.instanceColor.needsUpdate = true;
                bandMesh.instanceMatrix.needsUpdate = true;
                bookMesh.frustumCulled = false;
                bandMesh.frustumCulled = false;
                bookMesh.receiveShadow = true;
                shelfGroup.add(bookMesh, bandMesh);

                this.group.add(shelfGroup);
            }

            _buildAmbientCandles() {
                const waxMat = new THREE.MeshStandardMaterial({
                    color: 0xe6dac3,
                    roughness: 0.55,
                    metalness: 0.02
                });

                const brassHolderMat = new THREE.MeshStandardMaterial({
                    color: 0x997a49,
                    roughness: 0.35,
                    metalness: 0.85
                });

                const flameTex = ProceduralTextures.createSoftGlowSprite();

                // Carefully placed candles resting firmly on solid surfaces (table & shelves)
                const candleLocations = [
                    // Left side of the experimental table (firmly on tabletop: x=-0.82, z=0.14, y=0.883)
                    { pos: new THREE.Vector3(-0.82, 0.883, 0.14), height: 0.14, lightIntensity: 1.6, distance: 6.5 },
                    { pos: new THREE.Vector3(-0.72, 0.883, 0.22), height: 0.10, lightIntensity: 0.0,  distance: 0 },
                    // Right rear side of the experimental table (firmly on tabletop: x=0.84, z=0.08, y=0.883)
                    { pos: new THREE.Vector3(0.84, 0.883, 0.08),  height: 0.13, lightIntensity: 0.85, distance: 2.2 },
                    // Left bookshelf ledge
                    { pos: new THREE.Vector3(-2.55, 1.24, -0.32), height: 0.14, lightIntensity: 0.0, distance: 0 }
                ];

                candleLocations.forEach((cfg) => {
                    const cGroup = new THREE.Group();
                    cGroup.position.copy(cfg.pos);

                    // Brass saucer holder
                    const saucer = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.045, 0.035, 0.014, 18),
                        brassHolderMat
                    );
                    saucer.position.y = 0.007;
                    cGroup.add(saucer);

                    // Wax cylinder
                    const candleBody = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.018, 0.020, cfg.height, 16),
                        waxMat
                    );
                    candleBody.position.y = 0.014 + cfg.height * 0.5;
                    candleBody.castShadow = true;
                    cGroup.add(candleBody);

                    // Glowing tear-drop flame mesh
                    const flameGeo = new THREE.ConeGeometry(0.007, 0.026, 10);
                    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });
                    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
                    const flameY = 0.014 + cfg.height + 0.014;
                    flameMesh.position.y = flameY;
                    flameMesh.userData.dynamic = true;
                    cGroup.add(flameMesh);

                    // Soft warm halo sprite
                    const spriteMat = new THREE.SpriteMaterial({
                        map: flameTex,
                        color: 0xffb84d,
                        transparent: true,
                        opacity: 0.65,
                        blending: THREE.AdditiveBlending,
                        depthWrite: false
                    });
                    const halo = new THREE.Sprite(spriteMat);
                    halo.position.y = flameY;
                    halo.scale.set(0.11, 0.11, 1);
                    cGroup.add(halo);

                    // Warm amber point light (only on primary candles to keep GPU performance locked at 60fps)
                    let light = null;
                    if (cfg.lightIntensity > 0) {
                        light = new THREE.PointLight(0xffa642, cfg.lightIntensity, cfg.distance, 1.8);
                        light.position.set(cfg.pos.x, cfg.pos.y + flameY + 0.03, cfg.pos.z);
                        light.castShadow = false;
                        this.scene.add(light);
                    }

                    this.candles.push({
                        flameMesh,
                        halo,
                        light,
                        baseIntensity: cfg.lightIntensity,
                        phase: Math.random() * 100
                    });

                    this.group.add(cGroup);
                });
            }

            _buildAtmosphericProps() {
                const brassMat = new THREE.MeshStandardMaterial({
                    color: 0x9c7d4c,
                    roughness: 0.30,
                    metalness: 0.86
                });

                const parchmentTex = ProceduralTextures.createParchmentTexture();
                const parchmentMat = new THREE.MeshStandardMaterial({
                    map: parchmentTex,
                    roughness: 0.82,
                    metalness: 0.02,
                    side: THREE.DoubleSide
                });

                // 1. Handwritten Parchment Sheets resting firmly on the right side of the Experimental Table
                const sheet1 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.30), parchmentMat);
                sheet1.rotation.x = -Math.PI * 0.5;
                sheet1.rotation.z = -0.18;
                sheet1.position.set(0.72, 0.884, 0.15);
                sheet1.receiveShadow = true;
                this.group.add(sheet1);

                const sheet2 = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), parchmentMat);
                sheet2.rotation.x = -Math.PI * 0.5;
                sheet2.rotation.z = 0.08;
                sheet2.position.set(0.66, 0.8835, 0.20);
                sheet2.receiveShadow = true;
                this.group.add(sheet2);

                // 2. Small Antique Brass Armillary Sphere resting firmly on the left side of the Experimental Table
                const armillaryGroup = new THREE.Group();
                armillaryGroup.name = 'BrassArmillaryInstrument';
                armillaryGroup.position.set(-0.82, 0.883, 0.02);

                const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.018, 20), brassMat);
                armBase.position.y = 0.009;
                armillaryGroup.add(armBase);

                const armStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.09, 12), brassMat);
                armStem.position.y = 0.055;
                armillaryGroup.add(armStem);

                const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.005, 10, 28), brassMat);
                outerRing.position.y = 0.165;
                outerRing.rotation.z = 0.38;
                armillaryGroup.add(outerRing);

                this.innerArmillaryRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.004, 10, 24), brassMat);
                this.innerArmillaryRing.position.y = 0.165;
                this.innerArmillaryRing.userData.dynamic = true;
                this.innerArmillaryRing.rotation.x = 0.65;
                armillaryGroup.add(this.innerArmillaryRing);

                const coreBrassSphere = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 14), brassMat);
                coreBrassSphere.position.y = 0.165;
                armillaryGroup.add(coreBrassSphere);

                this.group.add(armillaryGroup);
            }

            update(elapsedTime) {
                // Organic candle flicker
                this.candles.forEach((c) => {
                    const flicker = Math.sin(elapsedTime * 9.0 + c.phase) * 0.04
                                  + Math.sin(elapsedTime * 17.3 + c.phase) * 0.03;
                    c.flameMesh.scale.set(1 + flicker, 1 + flicker * 1.4, 1 + flicker);
                    if (c.light) {
                        c.light.intensity = c.baseIntensity * (1.0 + flicker * 1.2);
                    }
                });

                // Very slow, barely perceptible rotation of the brass armillary inner ring
                if (this.innerArmillaryRing) {
                    this.innerArmillaryRing.rotation.y = elapsedTime * 0.15;
                }
            }
        }

        /**
         * ============================================================================
         * COMPONENT: MolecularSpectroscopyCoordinator
         * Orchestrates the complete educational and experimental workflow:
         * - Step 1: Examine the HCl specimen on the desk
         * - Step 2: Aim wand and cast SHINE (prevents duplicate activation while running)
         * - Step 3: Progressive Detector Acquisition & live spectrum plotting (both on the
         *           right-hand acquisition meter and the 3D SpectralDisplayFrame cabinet)
         * - Step 4: Hedwig flies in and drops the physical 3D parchment scroll on the desk
         * - Step 5: Student opens the blank scroll ([E]) and casts REVELIO ([R]) to watch
         *           golden particles, handwritten equations, energy diagrams, and
         *           molecular structure derivations materialize.
         * ============================================================================
         */
        class MolecularSpectroscopyCoordinator {
            constructor({
                scene,
                fpCamera,
                wandViewModel,
                lumosController,
                audioController,
                molecule,
                hedwigController,
                spectralDisplayFrame,
                blackboard,
                puzzleBox
            }) {
                this.puzzleBox = puzzleBox;
                this.carriedScroll = null;
                this.scene = scene;
                this.fpCamera = fpCamera;
                this.wand = wandViewModel;
                this.lumos = lumosController;
                this.audio = audioController;
                this.molecule = molecule;
                this.hedwig = hedwigController;
                this.spectralDisplayFrame = spectralDisplayFrame;
                this.chalkboard = new ChalkboardEquationController(blackboard, audioController);

                // Experiment state machine
                this.mode = 'rotational'; // 'rotational' | 'vibrational'
                this.trialNumber = 1;
                this.state = 'examine'; // 'examine' | 'acquiring' | 'owl_delivery' | 'scroll_ready' | 'scroll_open_blank' | 'scroll_revealed'
                this.acquisitionProgress = 0.0; // 0.0 -> 1.0 over 4.2 seconds

                // Datasets generated from authoritative MolecularPhysicsEngine
                this.compound = COMPOUNDS.HCl;
                this.currentDataset = MolecularPhysicsEngine.computeRotationalDataset(this.compound);
                this.deliveredRecord = null; // Stores the exact dataset locked into the delivered scroll

                // Raycasting from center camera reticle and wand tip
                this.raycaster = new THREE.Raycaster();
                this.raycaster.near = 0.05;
                this.raycaster.far = 6.0;
                this.cameraRaycaster = new THREE.Raycaster();
                this.cameraRaycaster.near = 0.05;
                this.cameraRaycaster.far = 6.0;
                this._tipPos = new THREE.Vector3();
                this._wandDir = new THREE.Vector3();
                this._aimPointWorld = new THREE.Vector3();
                this._ndcPoint = new THREE.Vector3();

                this.currentHoveredTarget = null; // 'molecule' | 'scroll' | null
                this.currentHoveredScroll = null;
                this.activeOpenedScroll = null;
                this.hasEnteredChamber = false;
                this._retX = -1e4;
                this._holdSources = new Set(); // inputs currently holding Shine: key, mouse, btn, target
                this._resumeState = null;
                this._lumosOn = false;
                this._retY = -1e4;
                this._plotAccum = 0;
                this._lastPct = -1;

                // Revelio golden particle animation state
                this.revelioParticles = [];
                this.revelioActive = false;

                this._setup3DCabinetTexture();
                this._cacheDOM();
                this._bindEvents();
                this._updateModeUI();
                this._updateTutorialBanner();
                this._updateShineButtonUI();
                this._drawSpectrumProgress(0.0);
                // Canvas text only uses web fonts that are already loaded, so request them up front
                if (document.fonts && document.fonts.load) {
                    ['italic 16px "STIX Two Text"', '16px "STIX Two Text"', '500 16px "Cormorant Garamond"',
                     'italic 500 16px "Cormorant Garamond"', '600 16px "Cormorant Garamond"', '600 16px "Cinzel"'
                    ].forEach((f) => document.fonts.load(f).catch(() => {}));
                }
                // Redraw the standby plots once web fonts are ready so canvas text uses them
                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(() => {
                        if (this.state === 'examine') this._drawSpectrumProgress(0.0);
                    });
                }
            }

            _setup3DCabinetTexture() {
                this.cabinetCanvas = document.createElement('canvas');
                this.cabinetCanvas.width = 512;
                this.cabinetCanvas.height = 512;
                this.cabinetCtx = this.cabinetCanvas.getContext('2d');

                this.cabinetTexture = new THREE.CanvasTexture(this.cabinetCanvas);
                if (this.spectralDisplayFrame && this.spectralDisplayFrame.displayScreenMaterial) {
                    const mat = this.spectralDisplayFrame.displayScreenMaterial;
                    mat.map = this.cabinetTexture;
                    mat.color.setHex(0xffffff);
                    mat.emissive = new THREE.Color(0x282015);
                    mat.emissiveMap = this.cabinetTexture;
                    mat.emissiveIntensity = 0.72;
                    mat.needsUpdate = true;
                }
            }

            _cacheDOM() {
                this.introOverlay = document.getElementById('intro-overlay');
                this.enterBtn = document.getElementById('enter-chamber-btn');

                if (window.location.hash === '#enter' || (typeof URLSearchParams !== 'undefined' && new URLSearchParams(window.location.search).has('enter'))) {
                    setTimeout(() => { if (this.enterBtn) this.enterBtn.click(); }, 150);
                }


                // Tutorial & Top Bar
                this.lockDot = document.getElementById('lock-status-dot');
                this.compoundGroup = document.getElementById('compound-selector-group');
                this.tutorialText = document.getElementById('tutorial-step-text');

                this.modeRotBtn = document.getElementById('mode-rotational-btn');
                this.modeVibBtn = document.getElementById('mode-vibrational-btn');
                this.settingsToggleBtn = document.getElementById('settings-toggle-btn');
                this.settingsDrawer = document.getElementById('settings-drawer');
                this.freeRoamBtn = document.getElementById('freeroam-toggle-btn');
                this.sensSlider = document.getElementById('sensitivity-slider');
                this.volSlider = document.getElementById('volume-slider');
                this.muteBtn = document.getElementById('mute-toggle-btn');
                this.resetExpBtn = document.getElementById('reset-experiment-btn');

                // Acquisition Meter (Minimized by default)
                this.acqPanel = document.getElementById('acquisition-panel');
                this.acqMinimizedPill = document.getElementById('acq-minimized-pill');
                this.acqExpandedWindow = document.getElementById('acq-expanded-window');
                this.acqExpandBtn = document.getElementById('acq-expand-btn');
                this.acqCollapseBtn = document.getElementById('acq-collapse-btn');
                this.acqMinTitle = document.getElementById('acq-min-title');
                this.acqMinPercent = document.getElementById('acq-min-percent');
                this.acqHeader = document.getElementById('acq-status-header');
                this.acqPercent = document.getElementById('acq-percent-readout');
                this.acqProgressBar = document.getElementById('acq-progress-bar');
                this.liveAcqCanvas = document.getElementById('live-acquisition-canvas');
                this.liveAcqCtx = this.liveAcqCanvas.getContext('2d');

                // Reticle & Bottom Controls
                this.wandReticleContainer = document.getElementById('wand-reticle-container');
                this.reticleRing = document.getElementById('reticle-ring');
                this.reticleDot = document.getElementById('reticle-dot');

                this.shineBtn = document.getElementById('shine-action-btn');
                this.lumosOrb = document.getElementById('lumos-orb');
                this.shineTitle = document.getElementById('shine-status-title');

                this.targetHud = document.getElementById('target-context-hud');
                this.targetName = document.getElementById('target-context-name');
                this.targetActionBtn = document.getElementById('target-context-action-btn');

                // Scroll Modal & Revelio Elements
                this.scrollModal = document.getElementById('scroll-modal');
                this.scrollHeaderTitle = document.getElementById('scroll-header-title');
                this.castRevelioBtn = document.getElementById('cast-revelio-btn');
                this.closeScrollBtn = document.getElementById('close-scroll-btn');
                this.scrollBlankPrompt = document.getElementById('scroll-blank-prompt');
                this.scrollRevealedContainer = document.getElementById('scroll-revealed-container');
                this.revelioParticlesCanvas = document.getElementById('revelio-particles-canvas');
                this.revelioParticlesCtx = this.revelioParticlesCanvas.getContext('2d');

                this.scrollExpSummary = document.getElementById('scroll-exp-summary');
                this.scrollExpStamp = document.getElementById('scroll-exp-stamp');
                this.scrollMetadataGrid = document.getElementById('scroll-metadata-grid');
                this.scrollSpectrumCanvas = document.getElementById('scroll-spectrum-canvas');
                this.scrollEnergyCanvas = document.getElementById('scroll-energy-canvas');
                this.scrollSpectrumCaption = document.getElementById('scroll-spectrum-caption');
                this.scrollDiagramCaption = document.getElementById('scroll-diagram-caption');
                this.scrollEquationsBox = document.getElementById('scroll-equations-box');
                this.scrollInterpretationBox = document.getElementById('scroll-interpretation-box');
            }

            _bindEvents() {
                // Minimized Acquisition Display Expand / Collapse handlers
                if (this.acqExpandBtn) {
                    this.acqExpandBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.acqExpandedWindow.classList.remove('hidden');
                        this.acqMinimizedPill.classList.add('hidden');
                        this._drawSpectrumProgress(this.acquisitionProgress);
                    });
                }
                if (this.acqMinimizedPill) {
                    this.acqMinimizedPill.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.acqExpandedWindow.classList.remove('hidden');
                        this.acqMinimizedPill.classList.add('hidden');
                        this._drawSpectrumProgress(this.acquisitionProgress);
                    });
                }
                if (this.acqCollapseBtn) {
                    this.acqCollapseBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.acqExpandedWindow.classList.add('hidden');
                        this.acqMinimizedPill.classList.remove('hidden');
                    });
                }

                // Enter Chamber
                this.enterBtn.addEventListener('click', () => {
                    this.hasEnteredChamber = true;
                    this.introOverlay.classList.add('hidden-overlay');
                    this.audio.init();
                    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
                    if (!isTouchDevice) {
                        this.fpCamera.requestPointerLock();
                    }
                    const cursorHintEl = document.getElementById('cursor-hint');
                    if (cursorHintEl && isTouchDevice) {
                        cursorHintEl.innerHTML = 'Drag to look around <span class="mx-1">&bull;</span> Tap to interact';
                    }
                    setTimeout(() => {
                        if (!this.fpCamera.isLocked && !this._isScrollModalOpen()) this._setCursorHint(true);
                    }, 700);
                });

                // Deep-linking & thumbnail capture automation (#enter, ?enter=1, ?thumb=1, ?lumos=1)
                if (window.location.hash === '#enter' || window.location.search.includes('enter=1') || window.location.search.includes('thumb=1') || window.location.search.includes('lumos=1')) {
                    setTimeout(() => {
                        if (!this.hasEnteredChamber) this.enterBtn.click();
                        if (window.location.search.includes('thumb=1') || window.location.search.includes('lumos=1')) {
                            setTimeout(() => {
                                const cursorHintEl = document.getElementById('cursor-hint');
                                if (cursorHintEl) cursorHintEl.style.display = 'none';
                                this.lumos.setActive(true);
                                this.lumos.intensityFactor = 1.0;
                                if (this.molecule) this.molecule.setExcited(true);
                            }, 450);
                        }
                        if (window.location.search.includes('altar=1')) {
                            setTimeout(() => {
                                const cursorHintEl = document.getElementById('cursor-hint');
                                if (cursorHintEl) cursorHintEl.style.display = 'none';
                                const scroll = this.hedwig.createScrollItem(this.hedwig.createScrollRecord(COMPOUNDS.HCl, 'rotational'));
                                this.puzzleBox.placeScroll(scroll);
                                this.fpCamera.camera.position.set(-1.45, 1.35, -0.45);
                                this.fpCamera.camera.lookAt(-2.35, 0.95, -1.35);
                                this.fpCamera.targetYaw = this.fpCamera.yaw = Math.atan2(-2.35 - (-1.45), -1.35 - (-0.45));
                                this.fpCamera.targetPitch = this.fpCamera.pitch = -0.32;
                            }, 450);
                        }
                    }, 150);
                }

                // Mode Switchers (Rotational vs Vibrational)
                this.modeRotBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.selectExperimentMode('rotational');
                });
                this.modeVibBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.selectExperimentMode('vibrational');
                });

                // Compound selector (built from the COMPOUNDS table)
                Object.values(COMPOUNDS).forEach((c) => {
                    const btn = document.createElement('button');
                    btn.className = 'mode-btn';
                    btn.textContent = c.short;
                    btn.title = `${c.name}`;
                    btn.dataset.compound = c.key;
                    btn.setAttribute('aria-pressed', 'false');
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.selectCompound(c.key);
                    });
                    this.compoundGroup.appendChild(btn);
                });

                // Collapsible SETTINGS button
                this.freeRoamBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const enabled = !this.fpCamera.freeRoam;
                    this.fpCamera.setFreeRoam(enabled);
                    this.freeRoamBtn.textContent = enabled ? 'ON' : 'OFF';
                    this.freeRoamBtn.setAttribute('aria-pressed', String(enabled));
                    this.freeRoamBtn.classList.toggle('text-[#fff6e5]', enabled);
                    this.freeRoamBtn.classList.toggle('border-[#e0c594]', enabled);
                });

                this.settingsToggleBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const nowHidden = this.settingsDrawer.classList.toggle('hidden');
                    this.settingsToggleBtn.setAttribute('aria-expanded', String(!nowHidden));
                });
                this.settingsDrawer.addEventListener('mousedown', (e) => e.stopPropagation());
                this.settingsDrawer.addEventListener('click', (e) => e.stopPropagation());

                this.sensSlider.addEventListener('input', (e) => {
                    this.fpCamera.sensitivity = parseFloat(e.target.value);
                });
                this.volSlider.addEventListener('input', (e) => {
                    this.audio.setVolume(parseFloat(e.target.value));
                });
                this.muteBtn.addEventListener('click', () => {
                    const muted = this.audio.toggleMute();
                    this.muteBtn.textContent = muted ? 'UNMUTE' : 'MUTE';
                    this.muteBtn.setAttribute('aria-pressed', String(muted));
                });
                this.resetExpBtn.addEventListener('click', () => {
                    this.settingsDrawer.classList.add('hidden');
                    this.startNewTrial();
                });

                // SHINE button and the contextual banner button: hold to record, click to open the scroll
                this.shineBtn.addEventListener('pointerdown', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!this.hasEnteredChamber) return;
                    this.pressShine('btn');
                });
                ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) =>
                    this.shineBtn.addEventListener(t, () => this.releaseShine('btn')));

                this.targetActionBtn.addEventListener('pointerdown', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!this.hasEnteredChamber) return;
                    if (this.carriedScroll || (this.currentHoveredTarget === 'scroll' && this.currentHoveredScroll)) {
                        this.handleGrabOrPlaceAction();
                        return;
                    }
                    const scrollOffered = (this.state === 'scroll_ready' && this.hedwig.landedScrolls.length > 0);
                    if (scrollOffered) {
                        this.openDeliveredScroll();
                    } else {
                        this.pressShine('target');
                    }
                });
                ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) =>
                    this.targetActionBtn.addEventListener(t, () => this.releaseShine('target')));

                // Scroll Modal Actions (REVELIO & Close)
                this.castRevelioBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.castRevelioOnScroll();
                });

                this.closeScrollBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.closeScrollModal();
                });

                // Left mouse button while the cursor is captured:
                //  - scroll open: reveal it
                //  - a scroll is waiting: open it (unless aiming at the molecule to shine again)
                //  - otherwise: hold to shine
                window.addEventListener('mousedown', (e) => {
                    if (e.button !== 0 || !this.hasEnteredChamber || !this.fpCamera.isLocked) return;
                    if (this._isScrollModalOpen()) {
                        if (!this.deliveredRecord.isRevealed) this.castRevelioOnScroll();
                        return;
                    }
                    const busy = (this.state === 'acquiring' || this.state === 'owl_delivery');
                    if (!busy) {
                        // If carrying a scroll and looking at or standing near the alchemical table, left-click places it!
                        if (this.carriedScroll) {
                            const pPos = this.fpCamera.camera.position;
                            const aPos = this.puzzleBox ? this.puzzleBox.group.position : new THREE.Vector3(-2.35, 0, -1.35);
                            const distToAltar = pPos.distanceTo(aPos);
                            if (this.currentHoveredTarget === 'puzzle_box' || distToAltar <= 3.5) {
                                this.handleGrabOrPlaceAction();
                                return;
                            }
                        }
                        if (this.currentHoveredTarget === 'scroll' && this.currentHoveredScroll) {
                            this.openDeliveredScroll(this.currentHoveredScroll);
                            return;
                        } else if (this.state === 'scroll_ready' && this.currentHoveredTarget !== 'molecule' && this.hedwig.landedScrolls.length > 0) {
                            this.openDeliveredScroll();
                            return;
                        }
                    }
                    this.pressShine('mouse');
                });
                window.addEventListener('mouseup', (e) => {
                    if (e.button === 0) this.releaseShine('mouse');
                });
                window.addEventListener('blur', () => this._holdSources.clear());

                // Keyboard Shortcuts: F (SHINE), E (Open/Close Scroll), R (REVELIO), ESC (Close Scroll)
                window.addEventListener('keydown', (e) => {
                    if (!this.hasEnteredChamber) return;

                    if (e.code === 'KeyF' && !e.repeat) {
                        if (this._isScrollModalOpen()) return;
                        e.preventDefault();
                        this.pressShine('key');
                    } else if (e.code === 'KeyE' && !e.repeat) {
                        e.preventDefault();
                        if (this._isScrollModalOpen()) {
                            this.closeScrollModal();
                        } else if (this.carriedScroll) {
                            this.handleGrabOrPlaceAction();
                        } else if (this.hedwig.scrollLanded) {
                            this.openDeliveredScroll();
                        }
                    } else if (e.code === 'KeyR' && !e.repeat) {
                        if (this._isScrollModalOpen()) {
                            e.preventDefault();
                            this.castRevelioOnScroll();
                        }
                    } else if (e.code === 'KeyG' && !e.repeat && !this._isScrollModalOpen()) {
                        e.preventDefault();
                        this.handleGrabOrPlaceAction();
                    } else if ((e.code === 'Tab' || e.code === 'KeyC') && !e.repeat && !this._isScrollModalOpen()) {
                        e.preventDefault();
                        this.cycleCompound();
                    } else if (e.code === 'KeyM' && !e.repeat && !this._isScrollModalOpen()) {
                        this.selectExperimentMode(this.mode === 'rotational' ? 'vibrational' : 'rotational');
                    } else if (e.code === 'Escape' && this._isScrollModalOpen()) {
                        e.preventDefault();
                        this.closeScrollModal();
                    }
                });

                window.addEventListener('keyup', (e) => {
                    if (e.code === 'KeyF') this.releaseShine('key');
                });

                // Redraw the scroll figures if the window is resized while the scroll is open
                let resizeTimer = null;
                window.addEventListener('resize', () => {
                    clearTimeout(resizeTimer);
                    resizeTimer = setTimeout(() => {
                        if (this._isScrollModalOpen() && this.deliveredRecord && this.deliveredRecord.isRevealed) {
                            this._drawParchmentSpectrumPlot(this.deliveredRecord.dataset);
                            this._drawParchmentEnergyDiagram(this.deliveredRecord.dataset);
                        }
                    }, 150);
                });

                                const closePuzzleBtn = document.getElementById('close-puzzle-modal-btn');
                if (closePuzzleBtn) {
                    closePuzzleBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const pModal = document.getElementById('puzzle-complete-modal');
                        if (pModal) pModal.classList.add('hidden-overlay');
                    });
                }

                this.fpCamera.onLockChange = (locked) => {
                    if (!locked) this.releaseShine('mouse');
                    if (locked) {
                        this.lockDot.className = 'w-2 h-2 rounded-full bg-emerald-500/80 shadow-[0_0_8px_#10b981]';
                        this.lockDot.title = 'Cursor captured \u2014 press Esc to release';
                        this.settingsDrawer.classList.add('hidden');
                        this.settingsToggleBtn.setAttribute('aria-expanded', 'false');
                    } else {
                        this.lockDot.className = 'w-2 h-2 rounded-full bg-amber-500/80';
                        this.lockDot.title = 'Click the scene to capture the cursor';
                    }
                    this._setCursorHint(this.hasEnteredChamber && !locked && !this._isScrollModalOpen());
                };
            }

            _setCursorHint(visible) {
                const hint = document.getElementById('cursor-hint');
                if (hint) hint.classList.toggle('hidden-overlay', !visible);
            }

            _isScrollModalOpen() {
                return !this.scrollModal.classList.contains('hidden-overlay');
            }

            selectExperimentMode(newMode) {
                if (this.state === 'acquiring' || this.state === 'owl_delivery') return;
                if (newMode === this.mode) return;
                this.mode = newMode;
                this.lumos.setModeVisualTint(newMode);
                this._updateModeUI();
                this.startNewTrial();
            }

            _computeDataset() {
                return (this.mode === 'rotational')
                    ? MolecularPhysicsEngine.computeRotationalDataset(this.compound)
                    : MolecularPhysicsEngine.computeVibrationalDataset(this.compound);
            }

            selectCompound(key) {
                if (this.state === 'acquiring' || this.state === 'owl_delivery') return;
                const next = COMPOUNDS[key];
                if (!next || next === this.compound) return;
                this.compound = next;
                this.molecule.setCompound(next);
                this._updateModeUI();
                this.startNewTrial();
            }

            cycleCompound() {
                const keys = Object.keys(COMPOUNDS);
                this.selectCompound(keys[(keys.indexOf(this.compound.key) + 1) % keys.length]);
            }

            _updateModeUI() {
                const isRot = (this.mode === 'rotational');
                this.modeRotBtn.classList.toggle('is-active', isRot);
                this.modeVibBtn.classList.toggle('is-active', !isRot);
                this.modeRotBtn.setAttribute('aria-pressed', String(isRot));
                this.modeVibBtn.setAttribute('aria-pressed', String(!isRot));
                this.compoundGroup.querySelectorAll('button').forEach((b) => {
                    const on = (b.dataset.compound === this.compound.key);
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-pressed', String(on));
                });
            }

            startNewTrial() {
                this.closeScrollModal();
                this._resumeState = null;
                this._lumosOn = false;
                this.lumos.setActive(false);
                this.hedwig.resetFlightState();
                this.trialNumber++;
                this.deliveredRecord = null;
                this.chalkboard.clear();
                this.acquisitionProgress = 0.0;
                this.state = 'examine';
                this.currentDataset = this._computeDataset();

                this.acqPanel.classList.add('opacity-0', 'pointer-events-none');
                this.acqExpandedWindow.classList.add('hidden');
                this.acqMinimizedPill.classList.remove('hidden');
                this._drawSpectrumProgress(0.0);
                this._updateTutorialBanner();
                this._updateShineButtonUI();
            }

            // Shine is a hold: the recording fills while an input is held and drains when released.
            pressShine(source) {
                this._holdSources.add(source);
                if (this.state === 'acquiring' || this.state === 'owl_delivery') return;
                if (this._isScrollModalOpen()) { this._holdSources.delete(source); return; }

                // An unread scroll is waiting: open it rather than throw it away
                if (this.state === 'scroll_ready') {
                    this._holdSources.delete(source);
                    this.openDeliveredScroll();
                    return;
                }
                this._beginRecording();
            }

            releaseShine(source) {
                this._holdSources.delete(source);
            }

            _beginRecording() {
                // If a scroll from the last trial is still on the desk, keep it until this recording
                // really gets going. A quick tap that fades away leaves it untouched.
                const hasOldScroll = (this.state === 'scroll_open_blank' || this.state === 'scroll_revealed');
                this._resumeState = hasOldScroll ? this.state : null;

                this.currentDataset = this._computeDataset();
                this.state = 'acquiring';
                this.acquisitionProgress = 0.0;
                this._plotAccum = 0;
                this._lastPct = -1;
                this._lumosOn = false; // the update loop switches the beam on while Shine is held
                this.lumos.setModeVisualTint(this.mode);

                this.acqPanel.classList.remove('opacity-0', 'pointer-events-none');
                this.acqExpandedWindow.classList.add('hidden'); // Minimized by default!
                this.acqMinimizedPill.classList.remove('hidden');
                this.acqMinTitle.textContent = `${this.compound.short}`;
                this.acqMinPercent.textContent = '0%';
                this.acqHeader.textContent = `${this.compound.short} \u00B7 ${this.mode}`;
                this.acqHeader.className = 'font-cinzel text-xs tracking-[0.18em] text-[#f5e1b5] font-semibold';
                this.acqPercent.textContent = '0%';
                this.acqProgressBar.style.width = '0%';
                this.acqProgressBar.style.opacity = '1';

                this._updateShineButtonUI();
                this._updateTutorialBanner();
            }

            // The bar ran all the way down: the recording fades out and the student can try again
            _cancelRecording() {
                this.state = this._resumeState || 'examine';
                this._resumeState = null;
                this.acquisitionProgress = 0.0;
                this._lumosOn = false;
                this.lumos.setActive(false);
                this.acqPanel.classList.add('opacity-0', 'pointer-events-none');
                this.acqExpandedWindow.classList.add('hidden');
                this.acqMinimizedPill.classList.remove('hidden');
                this._drawSpectrumProgress(0.0);
                this._updateShineButtonUI();
                this._updateTutorialBanner();
            }

            onAcquisitionComplete() {
                this.acquisitionProgress = 1.0;
                this._lumosOn = false;
                this.lumos.setActive(false);

                // Lock the recorded dataset into the scroll record
                this.deliveredRecord = {
                    trialNumber: this.trialNumber,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    dataset: this.currentDataset,
                    isRevealed: false
                };

                this.acqHeader.textContent = 'Recorded';
                this.acqHeader.className = 'font-cinzel text-xs tracking-[0.18em] text-emerald-300 font-semibold';
                this.acqPercent.textContent = '100%';
                this.acqMinTitle.textContent = 'Recorded';
                this.acqMinPercent.textContent = '100%';
                this.acqProgressBar.style.width = '100%';

                this.audio.playScanCompleteChime();
                this.state = 'owl_delivery';
                this._updateShineButtonUI();
                this._updateTutorialBanner();

                this.hedwig.triggerDelivery(this.deliveredRecord);
            }

            onHedwigScrollLanded() {
                this.state = 'scroll_ready';
                this._updateTutorialBanner();
                this._refreshTargetContextHUD();
            }

            openDeliveredScroll(targetScroll = null) {
                const scroll = targetScroll || this.currentHoveredScroll || this.hedwig.getLatestScroll();
                if (!scroll || !scroll.record) return;
                if (this.state === 'acquiring' || this.state === 'owl_delivery') return;

                this.activeOpenedScroll = scroll;
                this.deliveredRecord = scroll.record;

                this.fpCamera.isInspectionPaused = true;
                this.audio.playJournalOpen();
                const scrollColor = COMPOUNDS[scroll.record.dataset.compound.key]?.scrollColor;
                document.getElementById('parchment-sheet-container').style.setProperty('--scroll-color', scrollColor || '');
                this.scrollModal.inert = false;
                this.scrollModal.classList.remove('hidden-overlay');
                this._setCursorHint(false);
                document.getElementById('scroll-body-content').scrollTop = 0;

                if (!this.deliveredRecord.isRevealed) {
                    this.state = 'scroll_open_blank';
                    this.scrollHeaderTitle.textContent = `SCROLL · TRIAL ${this.deliveredRecord.trialNumber}`;
                    this.scrollBlankPrompt.classList.remove('hidden');
                    this.scrollRevealedContainer.classList.add('hidden');
                    this.castRevelioBtn.classList.remove('hidden');
                } else {
                    this.state = 'scroll_revealed';
                    this.scrollBlankPrompt.classList.add('hidden');
                    this.scrollRevealedContainer.classList.remove('hidden');
                    this.castRevelioBtn.classList.add('hidden');
                    this.scrollHeaderTitle.innerHTML = this._isoHtml(this.deliveredRecord.dataset.title);
                    this._populateRevealedScrollDocument(this.deliveredRecord);
                }

                this._updateTutorialBanner();
            }

            closeScrollModal() {
                if (!this._isScrollModalOpen()) return;
                this.scrollModal.inert = true;
                this.scrollModal.classList.add('hidden-overlay');
                this.fpCamera.isInspectionPaused = false;
                this.audio.playJournalClose();
                this.fpCamera.requestPointerLock();
                this.activeOpenedScroll = null;
            }

            castRevelioOnScroll() {
                if (!this._isScrollModalOpen() || !this.deliveredRecord || this.deliveredRecord.isRevealed) return;

                this.deliveredRecord.isRevealed = true;
                if (this.activeOpenedScroll && this.activeOpenedScroll.record) {
                    this.activeOpenedScroll.record.isRevealed = true;
                }
                this.state = 'scroll_revealed';
                this.audio.playRevelioSpellChime();
                this.wand.triggerCastGesture();

                // Unhide first so canvases can measure their real on-screen width
                this.scrollBlankPrompt.classList.add('hidden');
                this.scrollRevealedContainer.classList.remove('hidden');
                this.castRevelioBtn.classList.add('hidden');
                this.scrollHeaderTitle.innerHTML = this._isoHtml(this.deliveredRecord.dataset.title);
                document.getElementById('scroll-body-content').scrollTop = 0;

                // Populate scroll contents from the actual acquired dataset (canvases are painted on following frames)
                this._populateRevealedScrollDocument(this.deliveredRecord, true);

                // Stagger progressive ink appearance across sections A, B/C, D, and E
                const sections = ['rev-sec-1', 'rev-sec-2', 'rev-sec-3', 'rev-sec-4', 'rev-sec-5'];
                sections.forEach((id, idx) => {
                    const el = document.getElementById(id);
                    if (el) {
                        el.classList.remove('revealed');
                        setTimeout(() => {
                            el.classList.add('revealed');
                            this.audio.playChalkScratch(0.09);
                        }, 180 + idx * 380);
                    }
                });

                // Spawn golden magical Revelio particles across the parchment
                this._spawnRevelioParticles();

                // Also inscribe the governing equations onto the 3D laboratory blackboard
                this.chalkboard.inscribe(this.deliveredRecord.dataset);
                this._updateTutorialBanner();
            }

            _spawnRevelioParticles() {
                const rect = this.revelioParticlesCanvas.parentElement.getBoundingClientRect();
                this.revelioParticlesCanvas.width = Math.max(400, rect.width);
                this.revelioParticlesCanvas.height = Math.max(350, rect.height);

                this.revelioParticles = [];
                for (let i = 0; i < 65; i++) {
                    this.revelioParticles.push({
                        x: Math.random() * this.revelioParticlesCanvas.width,
                        y: Math.random() * this.revelioParticlesCanvas.height,
                        vx: (Math.random() - 0.5) * 35,
                        vy: -15 - Math.random() * 40,
                        size: 2.0 + Math.random() * 3.5,
                        alpha: 0.85 + Math.random() * 0.15,
                        life: 0,
                        maxLife: 1.4 + Math.random() * 1.2
                    });
                }
                this.revelioActive = true;
            }

            _updateRevelioParticles(dt) {
                if (!this.revelioActive) return;
                const canvas = this.revelioParticlesCanvas;
                const ctx = this.revelioParticlesCtx;
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                let aliveCount = 0;
                for (let i = 0; i < this.revelioParticles.length; i++) {
                    const p = this.revelioParticles[i];
                    p.life += dt;
                    if (p.life < p.maxLife) {
                        aliveCount++;
                        p.x += p.vx * dt;
                        p.y += p.vy * dt;
                        const fade = 1.0 - (p.life / p.maxLife);
                        ctx.fillStyle = `rgba(218, 165, 62, ${(p.alpha * fade).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                if (aliveCount === 0) {
                    this.revelioActive = false;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                }
            }

            // 2.643 × 10⁻⁴⁷ as HTML with a real superscript
            _sciHtml(value, digits = 3) {
                const [mant, exp] = value.toExponential(digits).split('e');
                return `${mant}&thinsp;&times;&thinsp;10<sup>${String(parseInt(exp, 10)).replace('-', '&minus;')}</sup>`;
            }

            _isoHtml(text) {
                const sups = '⁰¹²³⁴⁵⁶⁷⁸⁹';
                return text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) =>
                    `<sup>${m.split('').map((ch) => sups.indexOf(ch)).join('')}</sup>`);
            }

            _populateRevealedScrollDocument(record, deferPlots = false) {
                const ds = record.dataset;
                const isRot = (ds.mode === 'rotational');
                const byId = (id) => document.getElementById(id);
                const sci = (v, d) => this._sciHtml(v, d);
                const cp = ds.compound;
                const cname = cp.name.toLowerCase();
                const dip = cp.dipole_D.toFixed(2);
                const bondName = cp.bond;

                // Tiny builders for typeset maths
                const V = (t) => `<var>${t}</var>`;
                const T = (t) => `<var class="tl${t === 'B' ? '' : ' lc'}">${t}</var>`;
                const sub = (t) => `<sub>${t}</sub>`;
                const sup = (t) => `<sup>${t}</sup>`;
                const op = (t) => `<span class="op">${t}</span>`;
                const plus = '&thinsp;+&thinsp;';
                const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
                const res = (t) => `<span class="result">${t}</span>`;
                const eq = (html) => `<div class="eq math">${html}</div>`;
                const cm1 = `cm${sup('&minus;1')}`;
                const hbar = '&#295;';

                byId('scroll-exp-stamp').textContent = `Trial ${record.trialNumber} at ${record.timestamp}`;

                const stat = (label, html) =>
                    `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value math">${html}</div></div>`;
                const arrow = '<div class="stat-arrow" aria-hidden="true">&rarr;</div>';

                const qa = (q, a) => `<div class="qa"><h4>${q}</h4><p>${a}</p></div>`;
                const step = (text, html, aside = '') =>
                    `<li><p class="step-text">${text}</p>${eq(html)}${aside ? `<p class="step-aside">${aside}</p>` : ''}</li>`;
                const item = (label, html, extra = '') =>
                    `<div><div class="principle-label">${label}</div>${eq(html)}${extra ? `<p class="principle-extra">${extra}</p>` : ''}</div>`;

                const mu = `${V('&mu;')}`;
                const muStep = step('Find the reduced mass from the isotope masses.',
                    `${mu}${op('=')}${frac(`${V('m')}${sub(cp.symB)}${V('m')}${sub(cp.symA)}`, `${V('m')}${sub(cp.symB)}${plus}${V('m')}${sub(cp.symA)}`)}${op('=')}${res(`${sci(ds.mu_kg)}&thinsp;kg`)}`);

                if (isRot) {
                    const t = ds.transitions;
                    byId('scroll-exp-summary').innerHTML =
                        this._isoHtml(`Specimen: ${cname} (${cp.formula}), pure rotational microwave spectroscopy`);

                    byId('scroll-result-strip').innerHTML = [
                        stat('Line spacing', `2${T('B')}${op('=')}${ds.spacing_cm.toFixed(2)}&thinsp;${cm1}`),
                        stat('Rotational constant', `${T('B')}${op('=')}${ds.B_cm.toFixed(3)}&thinsp;${cm1}`),
                        stat('Bond length', `${V('r')}${sub('e')}${op('=')}${ds.re_angstrom.toFixed(3)}&thinsp;&Aring;`)
                    ].join(arrow);

                    this.scrollMetadataGrid.innerHTML = [
                        ['Radiation', 'Microwave / far-infrared'],
                        ['Selection rule', `&Delta;${V('J')} = &plusmn;1, needs a permanent dipole (&mu;${sub('0')} = ${dip}&thinsp;D)`],
                        ['Sample', 'Gas phase, 298 K']
                    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

                    byId('scroll-spectrum-lede').textContent = 'The lines are evenly spaced. That spacing is the key measurement.';
                    byId('scroll-spectrum-caption').innerHTML =
                        `${t.length} lines, each ${ds.spacing_cm.toFixed(2)} ${cm1} (${ds.spacing_ghz.toFixed(1)} GHz) from the next. Taller lines mean more molecules start in that level at 298 K.`;

                    byId('scroll-diagram-lede').textContent = 'Each line is one jump between rotational energy levels.';
                    byId('scroll-principle-box').innerHTML = [
                        item('Allowed energies',
                            `${V('E')}${sub(V('J'))}${op('=')}${frac(`${hbar}${sup('2')}`, `2${V('I')}`)}&thinsp;${V('J')}(${V('J')}${plus}1)`),
                        item('Allowed jumps', `&Delta;${V('J')}${op('=')}&plusmn;1`),
                        item('Where the lines fall',
                            `${T('&nu;')}${sub(`${V('J')}&rarr;${V('J')}${plus}1`)}${op('=')}2${T('B')}(${V('J')}${plus}1)`,
                            `Neighbouring lines are always 2${T('B')} apart, where <span class="math">${T('B')}${op('=')}${frac('h', `8&pi;${sup('2')}${V('c')}${V('I')}`)}</span>.`)
                    ].join('');
                    byId('scroll-diagram-caption').textContent =
                        'Levels spread apart as J grows, but each jump is a fixed step longer than the last, so the lines stay evenly spaced.';

                    byId('scroll-steps-lede').textContent = 'Four steps turn the line spacing into a bond length.';
                    this.scrollEquationsBox.innerHTML = [
                        step('Read the rotational constant from the spacing between lines.',
                            `${T('B')}${op('=')}${frac(`&Delta;${T('&nu;')}`, '2')}${op('=')}${frac(`${ds.spacing_cm.toFixed(3)}&thinsp;${cm1}`, '2')}${op('=')}${res(`${ds.B_cm.toFixed(3)}&thinsp;${cm1}`)}`,
                            `In frequency units this is ${ds.B_ghz.toFixed(2)} GHz.`),
                        step('Convert it into the moment of inertia.',
                            `${V('I')}${op('=')}${frac(V('h'), `8&pi;${sup('2')}${V('c')}${T('B')}`)}${op('=')}${res(`${sci(ds.I_kgm2)}&thinsp;kg&middot;m${sup('2')}`)}`),
                        muStep,
                        step('The bond length follows from both.',
                            `${V('r')}${sub('e')}${op('=')}<span class="rad">&radic;</span><span class="radicand">${frac(V('I'), mu)}</span>${op('=')}${res(`${ds.re_angstrom.toFixed(3)}&thinsp;&Aring;`)}`,
                            `That is ${(ds.re_m * 1e12).toFixed(1)} pm.`)
                    ].join('');

                    this.scrollInterpretationBox.innerHTML = [
                        qa('What does the spectrum tell us?',
                            `${this._isoHtml(cp.formula)} has a permanent electric dipole moment (&mu;${sub('0')} = ${dip}&thinsp;D). As the molecule rotates, that dipole sweeps around and couples to microwave radiation, so jumps with &Delta;${V('J')} = &plusmn;1 can absorb light.`),
                        qa('How far apart are the lines?',
                            `The first line (${V('J')} = 0&rarr;1) sits at 2${T('B')} = ${t[0].wavenumber_cm.toFixed(2)}&thinsp;${cm1}, the second at 4${T('B')} = ${t[1].wavenumber_cm.toFixed(2)}&thinsp;${cm1}, and the third at 6${T('B')} = ${t[2].wavenumber_cm.toFixed(2)}&thinsp;${cm1}. The constant gap between neighbours is 2${T('B')}, so ${T('B')} = ${ds.B_cm.toFixed(3)}&thinsp;${cm1}.`),
                        qa('What do we learn about the molecule?',
                            `${T('B')} fixes the moment of inertia, and the isotope masses fix the reduced mass. Together they give an equilibrium bond length of ${V('r')}${sub('e')} = ${ds.re_angstrom.toFixed(3)}&thinsp;&Aring;.`)
                    ].join('');
                } else {
                    const eV01 = ds.levels[1].energy_eV - ds.levels[0].energy_eV;
                    byId('scroll-exp-summary').innerHTML =
                        this._isoHtml(`Specimen: ${cname} (${cp.formula}), fundamental vibrational infrared spectroscopy`);

                    byId('scroll-result-strip').innerHTML = [
                        stat('Band centre', `${T('&nu;')}${sub('0')}${op('=')}${ds.nu0_cm.toFixed(1)}&thinsp;${cm1}`),
                        stat('Angular frequency', `${V('&omega;')}${op('=')}${sci(ds.omega_rads)}&thinsp;rad/s`),
                        stat('Effective force constant', `${V('k')}${op('=')}${ds.k_Nm.toFixed(1)}&thinsp;N/m`)
                    ].join(arrow);

                    this.scrollMetadataGrid.innerHTML = [
                        ['Radiation', 'Mid-infrared'],
                        ['Selection rule', `&Delta;${V('v')} = &plusmn;1, needs a changing dipole (d&mu;/d${V('x')} &ne; 0)`],
                        ['Sample', 'Gas phase, 298 K']
                    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

                    byId('scroll-spectrum-lede').textContent = 'One strong band: the bond absorbs at its own vibrational frequency.';
                    byId('scroll-spectrum-caption').innerHTML =
                        `One strong absorption at ${ds.nu0_cm.toFixed(1)} ${cm1}, which is ${ds.nu0_thz.toFixed(2)} THz.`;

                    byId('scroll-diagram-lede').textContent = `The ${bondName} bond acts like a spring with evenly spaced energy levels.`;
                    byId('scroll-principle-box').innerHTML = [
                        item('Allowed energies',
                            `${V('E')}${sub(V('v'))}${op('=')}${hbar}${V('&omega;')}&thinsp;(${V('v')}${plus}&frac12;)`),
                        item('Allowed jumps', `&Delta;${V('v')}${op('=')}&plusmn;1`),
                        item('Energy of the absorbed photon',
                            `&Delta;${V('E')}${op('=')}${hbar}${V('&omega;')}${op('=')}${V('h')}${V('c')}${T('&nu;')}${sub('0')}${op('=')}${eV01.toFixed(3)}&thinsp;eV`,
                            `A stiffer bond (larger ${V('k')}) means a higher ${V('&omega;')}.`)
                    ].join('');
                    byId('scroll-diagram-caption').textContent =
                        'Levels are evenly spaced, and even the lowest level keeps some energy (the zero-point energy).';

                    byId('scroll-steps-lede').textContent = 'Four steps turn the band position into an effective force constant.';
                    this.scrollEquationsBox.innerHTML = [
                        step('Read the band centre from the spectrum.',
                            `${T('&nu;')}${sub('0')}${op('=')}${res(`${ds.nu0_cm.toFixed(1)}&thinsp;${cm1}`)}`,
                            `In frequency units this is ${ds.nu0_thz.toFixed(2)} THz.`),
                        step('Convert it to angular frequency.',
                            `${V('&omega;')}${op('=')}2&pi;${V('c')}${T('&nu;')}${sub('0')}${op('=')}${res(`${sci(ds.omega_rads)}&thinsp;rad/s`)}`),
                        muStep,
                        step('The effective force constant is estimated using the harmonic-oscillator approximation and the observed fundamental frequency.',
                            `${V('k')}${op('=')}${mu}${V('&omega;')}${sup('2')}${op('=')}${res(`${ds.k_Nm.toFixed(1)}&thinsp;N/m`)}`)
                    ].join('');

                    this.scrollInterpretationBox.innerHTML = [
                        qa('What does the spectrum tell us?',
                            `Stretching and compressing the ${bondName} bond changes the molecular dipole moment (d&mu;/d${V('x')} &ne; 0), so the vibration is infrared-active and &Delta;${V('v')} = &plusmn;1 jumps can absorb light. At room temperature almost every molecule is in the ground state, so the spectrum is dominated by the ${V('v')} = 0&rarr;1 band.`),
                        qa('How are the energy levels inferred?',
                            `The band position gives the gap between the lowest two levels, ${V('E')}${sub('0')} = &frac12;${hbar}${V('&omega;')} and ${V('E')}${sub('1')} = 3&frasl;2&thinsp;${hbar}${V('&omega;')}. That gap is ${hbar}${V('&omega;')} = ${eV01.toFixed(3)}&thinsp;eV.`),
                        qa('What do we learn about the molecule?',
                            `With ${V('&omega;')} = ${sci(ds.omega_rads)}&thinsp;rad/s and ${mu} = ${sci(ds.mu_kg)}&thinsp;kg, the effective force constant is estimated as ${V('k')} = ${ds.k_Nm.toFixed(1)}&thinsp;N/m using the harmonic-oscillator approximation and the observed fundamental frequency. It directly reflects the stiffness of the ${bondName} bond.`)
                    ].join('');
                }

                if (deferPlots) {
                    requestAnimationFrame(() => {
                        this._drawParchmentSpectrumPlot(ds);
                        requestAnimationFrame(() => this._drawParchmentEnergyDiagram(ds));
                    });
                } else {
                    this._drawParchmentSpectrumPlot(ds);
                    this._drawParchmentEnergyDiagram(ds);
                }
            }

            // Size a canvas for its on-screen width and draw at 2x+ for crisp text
            _prepCanvas(canvas, cssW, cssH) {
                const dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
                canvas.width = Math.round(cssW * dpr);
                canvas.height = Math.round(cssH * dpr);
                const ctx = canvas.getContext('2d');
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, cssW, cssH);
                return ctx;
            }

            // Inline maths on canvas. Parts are strings or { t, i (italic), tilde, sub, sup }.
            _mathRun(ctx, parts, x, y, size, align = 'left', color = '#2b1d12') {
                const fam = '"STIX Two Text", "Cambria Math", "Times New Roman", serif';
                const seg = parts.map((p) => (typeof p === 'string' ? { t: p } : { ...p }));
                const textOf = (p) => (p.t !== undefined ? p.t : (p.sub !== undefined ? p.sub : p.sup));
                const fontOf = (p) => `${p.i ? 'italic ' : ''}${(p.sub !== undefined || p.sup !== undefined) ? Math.round(size * 0.7) : size}px ${fam}`;
                let total = 0;
                seg.forEach((p) => {
                    ctx.font = fontOf(p);
                    p.w = ctx.measureText(textOf(p)).width;
                    total += p.w;
                });
                let cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
                ctx.fillStyle = color;
                ctx.textAlign = 'left';
                ctx.textBaseline = 'alphabetic';
                seg.forEach((p) => {
                    ctx.font = fontOf(p);
                    const dy = p.sub !== undefined ? size * 0.22 : (p.sup !== undefined ? -size * 0.4 : 0);
                    ctx.fillText(textOf(p), cx, y + dy);
                    if (p.tilde) {
                        const tw = p.w * 0.7;
                        const tx = cx + p.w * 0.18;
                        const lc = /^[a-z\u03b1-\u03c9]/.test(p.t || '');
                        const ty = y - size * (lc ? 0.66 : 0.84);
                        ctx.save();
                        ctx.strokeStyle = color;
                        ctx.lineWidth = Math.max(1, size * 0.07);
                        ctx.lineCap = 'round';
                        ctx.beginPath();
                        ctx.moveTo(tx, ty + 1.5);
                        ctx.bezierCurveTo(tx + tw * 0.25, ty - 2.5, tx + tw * 0.4, ty - 2.5, tx + tw * 0.5, ty);
                        ctx.bezierCurveTo(tx + tw * 0.6, ty + 2.5, tx + tw * 0.78, ty + 2.5, tx + tw, ty - 1.5);
                        ctx.stroke();
                        ctx.restore();
                    }
                    cx += p.w;
                });
            }

            _drawParchmentSpectrumPlot(ds) {
                const canvas = this.scrollSpectrumCanvas;
                const W = Math.max(280, Math.round(canvas.clientWidth || 720));
                const H = Math.round(Math.max(250, Math.min(340, W * 0.44)));
                const ctx = this._prepCanvas(canvas, W, H);
                const compact = W < 500;
                const isRot = (ds.mode === 'rotational');
                const INK = '#2b1d12', MUTED = '#6e4f2a', RED = '#7a1f16';
                const serif = '"Cormorant Garamond", Georgia, serif';

                const padL = compact ? 38 : 54;
                const padR = 16;
                const padT = isRot ? 52 : 46;
                const padB = compact ? 52 : 58;
                const plotW = W - padL - padR;
                const plotH = H - padT - padB;
                const baseY = padT + plotH;
                const xOf = (v) => padL + ((v - ds.minX) / (ds.maxX - ds.minX)) * plotW;
                const yOf = (r) => baseY - Math.min(1.05, r) * plotH * 0.78;

                // Faint horizontal guides
                ctx.strokeStyle = 'rgba(110, 79, 42, 0.14)';
                ctx.lineWidth = 1;
                [0.25, 0.5, 0.75, 1].forEach((r) => {
                    const y = Math.round(yOf(r)) + 0.5;
                    ctx.beginPath();
                    ctx.moveTo(padL, y);
                    ctx.lineTo(W - padR, y);
                    ctx.stroke();
                });

                // Absorption curve with a light ink wash beneath it
                const tracePath = () => {
                    ctx.beginPath();
                    ds.curve.forEach((pt, i) => {
                        const x = xOf(pt.x), y = yOf(pt.y);
                        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                    });
                };
                tracePath();
                ctx.lineTo(xOf(ds.curve[ds.curve.length - 1].x), baseY);
                ctx.lineTo(xOf(ds.curve[0].x), baseY);
                ctx.closePath();
                ctx.fillStyle = 'rgba(122, 31, 22, 0.10)';
                ctx.fill();
                tracePath();
                ctx.strokeStyle = RED;
                ctx.lineWidth = 2;
                ctx.lineJoin = 'round';
                ctx.stroke();

                // Axes
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(padL, padT - 6);
                ctx.lineTo(padL, baseY);
                ctx.lineTo(W - padR, baseY);
                ctx.stroke();

                // X ticks and numbers
                const tickStep = ds.tickStep;
                const labelEvery = ds.tickStep * 2;
                ctx.font = `500 ${compact ? 12 : 14}px ${serif}`;
                ctx.fillStyle = INK;
                ctx.textAlign = 'center';
                for (let v = Math.ceil(ds.minX / tickStep) * tickStep; v <= ds.maxX; v += tickStep) {
                    const x = xOf(v);
                    ctx.beginPath();
                    ctx.moveTo(x, baseY);
                    ctx.lineTo(x, baseY + 5);
                    ctx.stroke();
                    if (Math.round(v - ds.minX) % labelEvery === 0) ctx.fillText(String(v), x, baseY + 21);
                }

                // Axis titles
                this._mathRun(ctx, ['Wavenumber ', { t: '\u03bd', i: true, tilde: true }, ' (cm', { sup: '\u22121' }, ')'],
                    padL + plotW / 2, H - 10, 15, 'center', INK);
                ctx.save();
                ctx.translate(12, padT + plotH / 2);
                ctx.rotate(-Math.PI / 2);
                ctx.font = `italic 500 ${compact ? 13 : 15}px ${serif}`;
                ctx.fillStyle = MUTED;
                ctx.textAlign = 'center';
                ctx.fillText('Absorption (relative)', 0, 0);
                ctx.restore();

                if (isRot) {
                    const tr = ds.transitions;

                    // Peak labels: jump above, wavenumber beneath it
                    // Thin the labels out when many lines are packed together (CO has 17)
                    const pxPer = plotW / (tr.length + 0.8);
                    const stride = pxPer >= 36 ? 1 : (pxPer >= 20 ? 2 : 3);
                    const showVals = pxPer >= 36;
                    tr.forEach((t, i) => {
                        if (i % stride !== 0) return;
                        const x = xOf(t.wavenumber_cm);
                        const peakY = yOf(t.relativeIntensity);
                        const top = peakY - 9;
                        ctx.textAlign = 'center';
                        if (showVals) {
                            ctx.fillStyle = MUTED;
                            ctx.font = `500 12.5px ${serif}`;
                            ctx.fillText(t.wavenumber_cm.toFixed(1), x, top);
                        }
                        ctx.fillStyle = INK;
                        ctx.font = `600 ${compact ? 13 : 15}px ${serif}`;
                        ctx.fillText(`${t.J_lower}\u2192${t.J_upper}`, x, top - (showVals ? 15 : 0));
                        ctx.fillStyle = RED;
                        ctx.beginPath();
                        ctx.arc(x, peakY, 2.6, 0, Math.PI * 2);
                        ctx.fill();
                    });

                    // Spacing bracket above the two lowest lines
                    const x0 = xOf(tr[0].wavenumber_cm);
                    const x1 = xOf(tr[1].wavenumber_cm);
                    const by = 34;
                    ctx.strokeStyle = RED;
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.moveTo(x0, by); ctx.lineTo(x1, by);
                    ctx.moveTo(x0, by - 5); ctx.lineTo(x0, by + 5);
                    ctx.moveTo(x1, by - 5); ctx.lineTo(x1, by + 5);
                    ctx.stroke();

                    ctx.setLineDash([2, 3]);
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = 'rgba(122, 31, 22, 0.55)';
                    [tr[0], tr[1]].forEach((t) => {
                        const x = xOf(t.wavenumber_cm);
                        ctx.beginPath();
                        ctx.moveTo(x, by + 6);
                        ctx.lineTo(x, yOf(t.relativeIntensity) - (showVals ? 38 : 16));
                        ctx.stroke();
                    });
                    ctx.setLineDash([]);

                    this._mathRun(ctx, ['2', { t: 'B', i: true, tilde: true }, ` = ${ds.spacing_cm.toFixed(2)} cm`, { sup: '\u22121' }],
                        (x0 + x1) / 2, by - 11, 15, 'center', RED);
                } else {
                    const t0 = ds.transitions[0];
                    const px = xOf(t0.wavenumber_cm);
                    const py = yOf(1);

                    ctx.setLineDash([3, 3]);
                    ctx.strokeStyle = 'rgba(122, 31, 22, 0.55)';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(px, py + 5);
                    ctx.lineTo(px, baseY);
                    ctx.stroke();
                    ctx.setLineDash([]);

                    ctx.fillStyle = RED;
                    ctx.beginPath();
                    ctx.arc(px, py, 3, 0, Math.PI * 2);
                    ctx.fill();

                    this._mathRun(ctx, [{ t: 'v', i: true }, ' = 0 \u2192 1'], px, py - 30, compact ? 15 : 17, 'center', INK);
                    this._mathRun(ctx, [{ t: '\u03bd', i: true, tilde: true }, { sub: '0' }, ` = ${t0.wavenumber_cm.toFixed(1)} cm`, { sup: '\u22121' }],
                        px, py - 10, 15, 'center', RED);
                }
            }

            _drawParchmentEnergyDiagram(ds) {
                const canvas = this.scrollEnergyCanvas;
                const W = Math.max(260, Math.round(canvas.clientWidth || 360));
                const H = Math.round(Math.max(270, Math.min(350, W * 0.85)));
                const ctx = this._prepCanvas(canvas, W, H);
                const compact = W < 340;
                const INK = '#2b1d12', MUTED = '#6e4f2a', RED = '#7a1f16';
                const serif = '"Cormorant Garamond", Georgia, serif';
                const top = 34;
                const bottom = H - 30;

                // Energy axis
                ctx.strokeStyle = MUTED;
                ctx.fillStyle = MUTED;
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(10, bottom + 8);
                ctx.lineTo(10, 24);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(10, 14); ctx.lineTo(6, 25); ctx.lineTo(14, 25);
                ctx.closePath();
                ctx.fill();
                if (!compact) {
                    ctx.save();
                    ctx.translate(24, (top + bottom) / 2);
                    ctx.rotate(-Math.PI / 2);
                    ctx.font = `italic 500 14px ${serif}`;
                    ctx.textAlign = 'center';
                    ctx.fillText('Energy', 0, 0);
                    ctx.restore();
                }

                const arrowHead = (x, y, color) => {
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x - 4.5, y + 9);
                    ctx.lineTo(x + 4.5, y + 9);
                    ctx.closePath();
                    ctx.fill();
                };

                if (ds.mode === 'rotational') {
                    const J_MAX = 4;
                    const maxTerm = ds.levels[J_MAX].term_cm;
                    const xL = 76;
                    const xR = compact ? W - 46 : W - 132;
                    const yLevel = (J) => bottom - (ds.levels[J].term_cm / maxTerm) * (bottom - top);

                    for (let J = 0; J <= J_MAX; J++) {
                        const y = yLevel(J);
                        ctx.strokeStyle = INK;
                        ctx.lineWidth = 1.8;
                        ctx.beginPath();
                        ctx.moveTo(xL, y);
                        ctx.lineTo(xR, y);
                        ctx.stroke();

                        this._mathRun(ctx, [{ t: 'J', i: true }, ` = ${J}`], 70, y + 5, 15, 'right', INK);

                        const mult = J * (J + 1);
                        const parts = compact
                            ? [`${mult}`, { t: 'B', i: true, tilde: true }]
                            : [`${mult}`, { t: 'B', i: true, tilde: true }, ` = ${ds.levels[J].term_cm.toFixed(1)} cm`, { sup: '\u22121' }];
                        if (J === 0) parts.splice(0, parts.length, '0');
                        this._mathRun(ctx, parts, xR + 8, y + 5, 14, 'left', MUTED);
                    }

                    // Allowed jumps J -> J+1
                    const span = xR - xL;
                    for (let J = 0; J < J_MAX; J++) {
                        const ax = xL + span * (0.14 + J * 0.2);
                        const yFrom = yLevel(J);
                        const yTo = yLevel(J + 1);
                        ctx.strokeStyle = RED;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(ax, yFrom);
                        ctx.lineTo(ax, yTo + 8);
                        ctx.stroke();
                        arrowHead(ax, yTo, RED);
                    }
                } else {
                    const cx = W * 0.38;
                    const hw = W * (compact ? 0.24 : 0.26);
                    const wellH = bottom - top;
                    const labelX = cx + hw + 12;
                    const yOfFrac = (f) => bottom - f * wellH;

                    // Potential well V(x)
                    ctx.strokeStyle = '#593818';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    for (let dx = -hw; dx <= hw; dx += 2) {
                        const n = dx / hw;
                        const py = bottom - n * n * wellH;
                        if (dx === -hw) ctx.moveTo(cx + dx, py); else ctx.lineTo(cx + dx, py);
                    }
                    ctx.stroke();

                    for (let v = 0; v <= 3; v++) {
                        const frac = (v + 0.5) / 3.8;
                        const y = yOfFrac(frac);
                        const half = Math.sqrt(frac) * hw;
                        ctx.strokeStyle = INK;
                        ctx.lineWidth = 1.8;
                        ctx.beginPath();
                        ctx.moveTo(cx - half, y);
                        ctx.lineTo(cx + half, y);
                        ctx.stroke();

                        const e = v === 0 ? '\u00bd' : `${2 * v + 1}/2`;
                        const parts = compact
                            ? [{ t: 'v', i: true }, ` = ${v}`]
                            : [{ t: 'v', i: true }, ` = ${v}  (${e} \u0127`, { t: '\u03c9', i: true }, ')'];
                        this._mathRun(ctx, parts, labelX, y + 5, 14, 'left', INK);
                    }

                    // Fundamental jump v = 0 -> 1
                    const y0 = yOfFrac(0.5 / 3.8);
                    const y1 = yOfFrac(1.5 / 3.8);
                    ctx.strokeStyle = RED;
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    ctx.moveTo(cx, y0);
                    ctx.lineTo(cx, y1 + 8);
                    ctx.stroke();
                    arrowHead(cx, y1, RED);
                    if (!compact) {
                        this._mathRun(ctx, ['\u0394', { t: 'E', i: true }, ' = \u0127', { t: '\u03c9', i: true }],
                            labelX, (y0 + y1) / 2 + 5, 14, 'left', RED);
                    }

                    ctx.fillStyle = MUTED;
                    ctx.font = `italic 500 13px ${serif}`;
                    ctx.textAlign = 'center';
                    ctx.fillText('bond length', cx, H - 8);
                }
            }

            _drawSpectrumProgress(progressRatio) {
                const ds = this.currentDataset;
                if (!ds) return;

                // 1. Draw to Right-Side Live Acquisition Canvas (only worth doing while that window is open)
                if (!this.acqExpandedWindow.classList.contains('hidden')) {
                    this._renderPlotOnCanvas(this.liveAcqCtx, this.liveAcqCanvas.width, this.liveAcqCanvas.height, ds, progressRatio, false);
                }

                // 2. Draw to 3D SpectralDisplayFrame Cabinet Texture
                this._renderPlotOnCanvas(this.cabinetCtx, this.cabinetCanvas.width, this.cabinetCanvas.height, ds, progressRatio, true);
                this.cabinetTexture.needsUpdate = true;
            }

            _renderPlotOnCanvas(ctx, w, h, ds, progressRatio, is3DCabinet) {
                ctx.save();
                ctx.fillStyle = is3DCabinet ? '#0d0b09' : '#090706';
                ctx.fillRect(0, 0, w, h);

                const padL = is3DCabinet ? 54 : 38;
                const padR = is3DCabinet ? 24 : 14;
                const padT = is3DCabinet ? 46 : 18;
                const padB = is3DCabinet ? 50 : 28;
                const plotW = w - padL - padR;
                const plotH = h - padT - padB;

                ctx.strokeStyle = 'rgba(184, 153, 104, 0.16)';
                ctx.lineWidth = 1;
                for (let r = 0; r <= 4; r++) {
                    const y = padT + (plotH / 4) * r;
                    ctx.beginPath();
                    ctx.moveTo(padL, y);
                    ctx.lineTo(padL + plotW, y);
                    ctx.stroke();
                }

                ctx.strokeStyle = 'rgba(224, 197, 148, 0.55)';
                ctx.strokeRect(padL, padT, plotW, plotH);

                if (is3DCabinet) {
                    ctx.fillStyle = '#e0c594';
                    ctx.font = '600 15px "Cinzel", serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(`${ds.compound.short} ${ds.mode} spectrum`, w * 0.5, 26);
                }

                // Progressive curve reveal up to progressRatio
                const maxIdx = Math.floor(ds.curve.length * progressRatio);
                if (maxIdx > 1) {
                    ctx.strokeStyle = ds.mode === 'rotational' ? '#f5d488' : '#f29b76';
                    ctx.lineWidth = is3DCabinet ? 2.4 : 1.9;
                    ctx.beginPath();
                    for (let i = 0; i < maxIdx; i++) {
                        const pt = ds.curve[i];
                        const x = padL + ((pt.x - ds.minX) / (ds.maxX - ds.minX)) * plotW;
                        const y = padT + plotH - Math.min(1.0, pt.y) * (plotH * 0.85);
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.stroke();
                }

                // Scanning cursor line while acquiring
                if (progressRatio > 0 && progressRatio < 1.0) {
                    const scanX = padL + progressRatio * plotW;
                    ctx.strokeStyle = 'rgba(255, 244, 214, 0.75)';
                    ctx.setLineDash([3, 3]);
                    ctx.beginPath();
                    ctx.moveTo(scanX, padT);
                    ctx.lineTo(scanX, padT + plotH);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }

                // X-axis labels
                ctx.fillStyle = '#b89968';
                ctx.font = is3DCabinet ? '11px "Cinzel", serif' : '9px "Cinzel", serif';
                ctx.textAlign = 'center';
                const span = ds.maxX - ds.minX;
                const labStep = [10, 20, 25, 50, 100, 200, 250, 500].find((st) => span / st <= 5) || 500;
                for (let val = Math.ceil(ds.minX / labStep) * labStep; val <= ds.maxX + 1e-6; val += labStep) {
                    const x = padL + ((val - ds.minX) / span) * plotW;
                    ctx.fillText(`${val}`, x, padT + plotH + (is3DCabinet ? 18 : 12));
                }
                ctx.fillStyle = '#8c8273';
                ctx.fillText(ds.xAxisLabel, padL + plotW * 0.5, padT + plotH + (is3DCabinet ? 36 : 23));

                ctx.restore();
            }

            _updateShineButtonUI() {
                const acquiring = (this.state === 'acquiring');
                const waiting = (this.state === 'owl_delivery');
                this.shineBtn.classList.toggle('lumos-active-hud', acquiring);
                this.lumosOrb.classList.toggle('active', acquiring);
                this.shineBtn.setAttribute('aria-disabled', String(acquiring || waiting));
                this.shineTitle.innerHTML = acquiring ? (this._lumosOn ? 'RECORDING' : 'HOLD <kbd>F</kbd>') : (waiting ? 'OWL POST' : 'SHINE <kbd>F</kbd>');
            }

            handleGrabOrPlaceAction() {
                // If currently carrying a scroll:
                if (this.carriedScroll) {
                    const pPos = this.fpCamera.camera.position;
                    const aPos = this.puzzleBox ? this.puzzleBox.group.position : new THREE.Vector3(-2.35, 0, -1.35);
                    const distToAltar = pPos.distanceTo(aPos);
                    const camDir = new THREE.Vector3();
                    this.fpCamera.camera.getWorldDirection(camDir);
                    const toAltar = new THREE.Vector3().subVectors(aPos, pPos).normalize();
                    const isFacingAltar = camDir.dot(toAltar) > 0.05;

                    const isAtAltar = (this.currentHoveredTarget === 'puzzle_box') || 
                                      (distToAltar <= 3.5 && isFacingAltar) || 
                                      (distToAltar <= 2.4);

                    // If aiming at or standing at the Alchemical Table:
                    if (isAtAltar && this.puzzleBox) {
                        const compound = this.carriedScroll.record.dataset.compound;
                        const slot = this.puzzleBox.findSlotForCompound(compound.key);
                        if (slot) {
                            if (!slot.scroll) {
                                const placed = this.puzzleBox.placeScroll(this.carriedScroll);
                                if (placed) {
                                    this.audio.playScanCompleteChime();
                                    this.setCarriedScroll(null);
                                    this._refreshTargetContextHUD();
                                    this._updateTutorialBanner();
                                    return;
                                }
                            } else {
                                // Slot is already occupied: notify student and keep scroll in hand
                                this.targetName.textContent = `Archive Slot ${compound.key} Already Filled!`;
                                this.targetActionBtn.innerHTML = `KEEPING SCROLL · ALREADY ARCHIVED`;
                                return;
                            }
                        }
                    }

                    // Safety guard: if near the alchemical table, NEVER send the scroll back to the main desk
                    if (distToAltar <= 3.6) {
                        return;
                    }

                    // Otherwise drop scroll onto the table / floor:
                    this.dropCarriedScroll();
                    return;
                }

                // If not carrying a scroll, pick up the hovered scroll:
                if (this.currentHoveredTarget === 'scroll' && this.currentHoveredScroll) {
                    this.pickUpScroll(this.currentHoveredScroll);
                }
            }

            setCarriedScroll(scroll) {
                this.carriedScroll = scroll;
                this.onCarriedScrollChange?.(scroll);
            }

            pickUpScroll(scrollItem) {
                if (!scrollItem || this.carriedScroll) return;
                this.setCarriedScroll(scrollItem);

                const idx = this.hedwig.landedScrolls.indexOf(scrollItem);
                if (idx !== -1) {
                    this.hedwig.landedScrolls.splice(idx, 1);
                }

                this.audio.playJournalOpen();
                this.wand.camera.add(this.carriedScroll.group);
                this.carriedScroll.group.position.set(-0.22, -0.21, -0.42);
                this.carriedScroll.group.rotation.set(0.12, 0.45, -0.15);
                this.carriedScroll.ringMat.opacity = 0.0;

                this._refreshTargetContextHUD();
                this._updateTutorialBanner();
            }

            dropCarriedScroll() {
                if (!this.carriedScroll) return;
                this.wand.camera.remove(this.carriedScroll.group);
                this.scene.add(this.carriedScroll.group);

                const slot = HedwigAndScrollController.getDeskSlot(this.hedwig.landedScrolls.length);
                this.carriedScroll.group.position.copy(slot.pos);
                this.carriedScroll.group.rotation.set(0, slot.rotY, 0);
                this.carriedScroll.targetPos.copy(slot.pos);
                this.carriedScroll.targetRotY = slot.rotY;

                this.hedwig.landedScrolls.push(this.carriedScroll);
                this.audio.playScrollThud();
                this.setCarriedScroll(null);

                this._refreshTargetContextHUD();
                this._updateTutorialBanner();
            }

            onPuzzleCompleted() {
                this.audio.playRevelioSpellChime();
                const modal = document.getElementById('puzzle-complete-modal');
                if (modal) {
                    modal.classList.remove('hidden-overlay');
                }
                this.tutorialText.innerHTML = '✦ PUZZLE SOLVED! All 4 molecular scrolls archived in the colored box! ✦';
            }

            _updateTutorialBanner() {
                this._renderTutorialBanner();
                this._refreshTargetContextHUD();
            }

            _renderTutorialBanner() {
                this.shineBtn.classList.remove('tutorial-highlight-pulse');
                this.targetActionBtn.classList.remove('tutorial-highlight-pulse');

                let html = '';
                switch (this.state) {
                    case 'examine':
                        html = 'Aim at the molecule and hold <kbd>F</kbd>.';
                        this.shineBtn.classList.add('tutorial-highlight-pulse');
                        break;
                    case 'acquiring': html = this._lumosOn ? 'Keep holding\u2026' : 'Hold <kbd>F</kbd> or the mouse to keep recording.'; break;
                    case 'owl_delivery': html = 'Hedwig is bringing the results.'; break;
                    case 'scroll_ready':
                        html = 'Press <kbd>E</kbd> or click to open the scroll.';
                        this.targetActionBtn.classList.add('tutorial-highlight-pulse');
                        break;
                    case 'scroll_open_blank': html = 'Press <kbd>R</kbd> to reveal it.'; break;
                    case 'scroll_revealed': html = 'Done. <kbd>Tab</kbd> changes compound, <kbd>M</kbd> changes mode.'; break;
                }
                if (this.tutorialText.innerHTML !== html) this.tutorialText.innerHTML = html;
            }

            _refreshTargetContextHUD() {
                const acquiring = (this.state === 'acquiring');
                const hasScrolls = this.hedwig.landedScrolls.length > 0;

                if (this.carriedScroll) {
                    const cKey = this.carriedScroll.record.dataset.compound.key;
                    const pPos = this.fpCamera.camera.position;
                    const aPos = this.puzzleBox ? this.puzzleBox.group.position : new THREE.Vector3(-2.35, 0, -1.35);
                    const distToAltar = pPos.distanceTo(aPos);
                    const isAtAltar = (this.currentHoveredTarget === 'puzzle_box') || (distToAltar <= 3.5);

                    if (isAtAltar && this.puzzleBox) {
                        const slot = this.puzzleBox.findSlotForCompound(cKey);
                        if (slot && !slot.scroll) {
                            this.targetName.textContent = `Alchemical Archive: ${cKey} Slot`;
                            this.targetActionBtn.innerHTML = `PLACE ${cKey} SCROLL <kbd>Click</kbd> / <kbd>G</kbd> / <kbd>E</kbd>`;
                        } else {
                            this.targetName.textContent = `Archive Slot ${cKey} Already Filled`;
                            this.targetActionBtn.innerHTML = `ALREADY ARCHIVED <kbd>G</kbd>`;
                        }
                    } else {
                        this.targetName.textContent = `Carrying ${cKey} Scroll`;
                        this.targetActionBtn.innerHTML = `TAKE TO ARCHIVE TABLE (OR DROP <kbd>G</kbd>)`;
                    }
                    this.targetHud.classList.remove('target-banner-hidden');
                } else if (this.currentHoveredTarget === 'puzzle_box') {
                    const filled = this.puzzleBox ? this.puzzleBox.getFilledCount() : 0;
                    this.targetName.textContent = `Alchemical Archive (${filled}/4 Scrolls Placed)`;
                    this.targetActionBtn.innerHTML = (filled >= 4) ? `PUZZLE COMPLETED! ✦` : `BRING 4 COMPOUND SCROLLS HERE`;
                    this.targetHud.classList.remove('target-banner-hidden');
                } else if (this.currentHoveredTarget === 'scroll' && this.currentHoveredScroll) {
                    const sc = this.currentHoveredScroll;
                    const r = sc.record;
                    const label = r ? `${r.dataset.compound.short} ${r.dataset.mode}` : 'Scroll';
                    const trial = r ? ` #${r.trialNumber}` : '';
                    this.targetName.textContent = `Scroll${trial}: ${label}`;
                    this.targetActionBtn.innerHTML = `<span class="mr-3">READ <kbd>E</kbd></span> · <span>PICK UP <kbd>G</kbd></span>`;
                    this.targetHud.classList.remove('target-banner-hidden');
                } else if (this.currentHoveredTarget === null && this.state === 'scroll_ready' && hasScrolls) {
                    const latest = this.hedwig.getLatestScroll();
                    const r = latest ? latest.record : null;
                    const compound = r ? `${r.dataset.compound.short} (${r.dataset.mode})` : '';
                    this.targetName.textContent = compound ? `New Scroll: ${compound}` : 'Scroll';
                    this.targetActionBtn.innerHTML = 'OPEN <kbd>E</kbd>';
                    this.targetHud.classList.remove('target-banner-hidden');
                } else if (this.currentHoveredTarget === 'molecule' && !document.documentElement.classList.contains('is-mobile')) {
                    this.targetName.textContent = this.compound.name;
                    this.targetActionBtn.innerHTML = acquiring ? (this._lumosOn ? 'RECORDING\u2026' : 'HOLD <kbd>F</kbd>') : 'HOLD TO SHINE <kbd>F</kbd>';
                    this.targetHud.classList.remove('target-banner-hidden');
                } else {
                    this.targetHud.classList.add('target-banner-hidden');
                }
            }

            update(dt, elapsedTime) {
                // Safety net: if the scroll is on the desk, make sure the app knows it can be opened
                if (this.state === 'owl_delivery' && this.hedwig.scrollLanded) {
                    this.onHedwigScrollLanded();
                }

                // 1. Raycast from wand tip to detect molecule or any landed scrolls
                this.wand.getTipWorldPosition(this._tipPos);
                this.wand.getWandWorldDirection(this._wandDir);

                if (!this._isScrollModalOpen()) {
                    const targets = [this.molecule.colliderMesh];
                    if (this.puzzleBox && this.puzzleBox.colliderMesh) {
                        targets.push(this.puzzleBox.colliderMesh);
                    }
                    if (!this.carriedScroll) {
                        for (let i = 0; i < this.hedwig.landedScrolls.length; i++) {
                            targets.push(this.hedwig.landedScrolls[i].colliderMesh);
                        }
                    }

                    // Prioritize raycast from center screen crosshair/reticle (player's actual gaze)
                    this.cameraRaycaster.setFromCamera({ x: 0, y: 0 }, this.fpCamera.camera);
                    let hits = this.cameraRaycaster.intersectObjects(targets, false);

                    // Fallback to wand tip direction
                    if (hits.length === 0 || hits[0].distance > 5.0) {
                        this.raycaster.set(this._tipPos, this._wandDir);
                        const wandHits = this.raycaster.intersectObjects(targets, false);
                        if (wandHits.length > 0 && wandHits[0].distance <= 5.0) {
                            hits = wandHits;
                        }
                    }

                    let hoveredType = null;
                    let hoveredScrollItem = null;
                    if (hits.length > 0 && hits[0].distance <= 5.2) {
                        const obj = hits[0].object;
                        hoveredType = obj.userData.interactableType || null;
                        if (hoveredType === 'scroll') {
                            hoveredScrollItem = obj.userData.scrollItem || null;
                        }
                    }

                    // Spatial Proximity Helper: If standing at the alchemical table and facing it, lock onto puzzle_box
                    if (this.puzzleBox) {
                        const pPos = this.fpCamera.camera.position;
                        const aPos = this.puzzleBox.group.position;
                        const distToAltar = pPos.distanceTo(aPos);
                        const camDir = new THREE.Vector3();
                        this.fpCamera.camera.getWorldDirection(camDir);
                        const toAltar = new THREE.Vector3().subVectors(aPos, pPos).normalize();
                        const isFacingAltar = camDir.dot(toAltar) > 0.15;

                        if ((distToAltar <= 3.4 && isFacingAltar) || distToAltar <= 2.2) {
                            if (hoveredType === null || hoveredType === 'puzzle_box') {
                                hoveredType = 'puzzle_box';
                            }
                        }
                    }

                    for (let i = 0; i < this.hedwig.landedScrolls.length; i++) {
                        this.hedwig.landedScrolls[i].isHovered = (this.hedwig.landedScrolls[i] === hoveredScrollItem);
                    }

                    if (hoveredType !== this.currentHoveredTarget || hoveredScrollItem !== this.currentHoveredScroll) {
                        this.currentHoveredTarget = hoveredType;
                        this.currentHoveredScroll = hoveredScrollItem;
                        this.molecule.isHovered = (hoveredType === 'molecule');
                        this.hedwig.isScrollHovered = (hoveredType === 'scroll');
                        if (hoveredType) {
                            this.audio.playTargetHoverCue();
                        }
                        this._refreshTargetContextHUD();
                    }
                }

                // 2. Aiming reticle follows the wand (transform only, so no layout work)
                this._aimPointWorld.copy(this._tipPos).addScaledVector(this._wandDir, 1.65);
                this._ndcPoint.copy(this._aimPointWorld).project(this.fpCamera.camera);
                const screenX = Math.max(40, Math.min(window.innerWidth - 40, (this._ndcPoint.x * 0.5 + 0.5) * window.innerWidth));
                const screenY = Math.max(40, Math.min(window.innerHeight - 40, (-this._ndcPoint.y * 0.5 + 0.5) * window.innerHeight));
                if (Math.abs(screenX - this._retX) > 0.5 || Math.abs(screenY - this._retY) > 0.5) {
                    this._retX = screenX;
                    this._retY = screenY;
                    this.wandReticleContainer.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%)`;
                }

                // 3. Recording: fills while Shine is held, drains when it is released
                if (this.state === 'acquiring') {
                    const held = this._holdSources.size > 0;
                    if (held !== this._lumosOn) {
                        this._lumosOn = held;
                        this.lumos.setActive(held);
                        this.acqProgressBar.style.opacity = held ? '1' : '0.5';
                        this._updateShineButtonUI();
                        this._updateTutorialBanner();
                    }

                    this.acquisitionProgress = held
                        ? Math.min(1.0, this.acquisitionProgress + dt / 4.5)
                        : Math.max(0.0, this.acquisitionProgress - dt * 0.35);

                    // Past 8% this is a real new trial: increment trial and prepare next scroll
                    if (this._resumeState && this.acquisitionProgress >= 0.08) {
                        this._resumeState = null;
                        this.trialNumber++;
                        this.deliveredRecord = null;
                        this.chalkboard.clear();
                        this.hedwig.resetFlightState();
                    }

                    const pct = Math.floor(this.acquisitionProgress * 100);
                    if (pct !== this._lastPct) {
                        this._lastPct = pct;
                        this.acqPercent.textContent = `${pct}%`;
                        this.acqMinPercent.textContent = `${pct}%`;
                        this.acqProgressBar.style.width = `${pct}%`;
                    }

                    // Both spectrum plots are redrawn about 20 times a second, not every frame
                    this._plotAccum += dt;
                    if (this._plotAccum >= 0.05 || this.acquisitionProgress >= 1.0) {
                        this._plotAccum = 0;
                        this._drawSpectrumProgress(this.acquisitionProgress);
                    }

                    if (this.acquisitionProgress >= 1.0) {
                        this.onAcquisitionComplete();
                    } else if (!held && this.acquisitionProgress <= 0.0) {
                        this._cancelRecording();
                    }
                }

                // 4. Update 3D HCl Molecule, Hedwig & Scroll, Chalkboard, and Revelio Particles
                this.molecule.update(dt, elapsedTime, this.state === 'acquiring' && this._lumosOn, this.mode);
                this.hedwig.update(dt, elapsedTime);
                this.chalkboard.update(dt);
                this._updateRevelioParticles(dt);
            }
        }

        /**
         * ============================================================================
         * MAIN APPLICATION ORCHESTRATOR (MOLECULAR SPECTROSCOPY LABORATORY)
         * ============================================================================
         */
        class LumosMolecularSpectroscopyApp {
            constructor() {
                this.container = document.getElementById('webgl-container');

                // 1. Renderer. MSAA is skipped on very dense screens, where it costs a lot and shows little.
                const dpr = window.devicePixelRatio || 1;
                this.renderer = new THREE.WebGLRenderer({
                    antialias: dpr <= 1.5,
                    powerPreference: 'high-performance',
                    stencil: false
                });
                this.maxPixelRatio = Math.min(dpr, 1.5);
                this.minPixelRatio = Math.min(dpr, 1.0);
                this.pixelRatio = this.maxPixelRatio;
                this.renderer.setPixelRatio(this.pixelRatio);
                this.renderer.setSize(window.innerWidth, window.innerHeight);

                // Shadows come only from the Shine spotlight, so they are refreshed only while it is lit
                this.renderer.shadowMap.enabled = true;
                this.renderer.shadowMap.type = THREE.PCFShadowMap;
                this.renderer.shadowMap.autoUpdate = false;
                this.renderer.shadowMap.needsUpdate = true;

                this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
                this.renderer.toneMappingExposure = 1.38;
                this.container.appendChild(this.renderer.domElement);

                // 2. Scene
                this.scene = new THREE.Scene();
                this.scene.background = new THREE.Color(0x16120e);

                // 3. Camera, audio, wand and Shine beam
                this.audioController = new AudioController();
                this.fpCamera = new FirstPersonCamera(this.renderer.domElement);
                this.scene.add(this.fpCamera.camera);

                this.wandViewModel = new WandViewModel(this.fpCamera.camera);
                this.lumosController = new LumosController(this.scene, this.wandViewModel, this.audioController, null);

                // 4. Room, desk, blackboard and spectrum cabinet
                this.environment = new LaboratoryEnvironment(this.scene);
                this.experimentalTable = new ExperimentalTable();
                this.blackboard = new Blackboard();
                this.spectralDisplay = new SpectralDisplayFrame();
                this.puzzleBox = new PuzzleBox(
                    this.scene,
                    this.audioController,
                    () => { if (this.coordinator) this.coordinator.onPuzzleCompleted(); }
                );

                this.scene.add(this.experimentalTable.group);
                this.scene.add(this.blackboard.group);
                this.scene.add(this.spectralDisplay.group);

                // 5. Molecule and Hedwig
                this.molecule = new MoleculeSpecimen(COMPOUNDS.HCl);
                this.scene.add(this.molecule.root);

                this.hedwigController = new HedwigAndScrollController(
                    this.scene,
                    this.audioController,
                    () => { if (this.coordinator) this.coordinator.onHedwigScrollLanded(); }
                );
                this.hedwigController.lookTarget = this.fpCamera.camera.position;

                // 6. Coordinator
                this.coordinator = new MolecularSpectroscopyCoordinator({
                    scene: this.scene,
                    fpCamera: this.fpCamera,
                    wandViewModel: this.wandViewModel,
                    lumosController: this.lumosController,
                    audioController: this.audioController,
                    molecule: this.molecule,
                    hedwigController: this.hedwigController,
                    spectralDisplayFrame: this.spectralDisplay,
                    blackboard: this.blackboard,
                    puzzleBox: this.puzzleBox
                });

                // 7. Performance: freeze matrices of everything that never moves, and compile
                //    every shader (including the owl and scroll) up front to avoid first-use hitches.
                this.scene.updateMatrixWorld(true);
                [this.environment.group, this.experimentalTable.group, this.blackboard.group, this.spectralDisplay.group]
                    .forEach((g) => this._freezeStatic(g));
                // A throwaway scroll brings its materials into the compiled set (compile() also visits hidden objects)
                const warmScroll = this.hedwigController.createScrollItem();
                warmScroll.group.visible = false;
                this.scene.add(warmScroll.group);
                try {
                    this.renderer.compile(this.scene, this.fpCamera.camera);
                } catch (err) {
                    console.warn('Shader pre-compile skipped', err);
                }
                this.scene.remove(warmScroll.group);
                warmScroll.ringMat.dispose();

                this._introEl = document.getElementById('intro-overlay');
                this._scrollEl = document.getElementById('scroll-modal');
                this._puzzleEl = document.getElementById('puzzle-complete-modal');
                this._lastRender = 0;
                this._pendingPixelRatio = 0;

                this.clock = new THREE.Clock();

                // Adaptive resolution bookkeeping
                this._frameTimeSum = 0;
                this._frameCount = 0;
                this._lastAdaptTime = performance.now() + 4000; // grace period while things settle
                this._failedPixelRatio = Infinity;

                window.addEventListener('resize', () => {
                    this.renderer.setSize(window.innerWidth, window.innerHeight);
                    // Resizing clears the canvas; draw again immediately so no blank frame reaches the screen
                    this.renderer.render(this.scene, this.fpCamera.camera);
                    this._lastRender = performance.now();
                });
                document.addEventListener('visibilitychange', () => {
                    this._frameTimeSum = 0;
                    this._frameCount = 0;
                });
            }

            // Objects flagged userData.dynamic keep updating their matrices every frame
            _freezeStatic(root) {
                root.traverse((o) => {
                    if (o.userData && o.userData.dynamic) return;
                    o.matrixAutoUpdate = false;
                });
            }

            // Lower the render resolution if frames run long. The change is only queued here and is applied
            // right before the next draw: resizing the canvas clears it, and presenting that cleared canvas
            // is what used to show up as a brief black flash.
            _adaptResolution(rawDt) {
                if (rawDt <= 0 || rawDt > 0.1) return;
                this._frameTimeSum += rawDt;
                this._frameCount++;
                if (this._frameCount < 90) return;

                const avg = this._frameTimeSum / this._frameCount;
                this._frameTimeSum = 0;
                this._frameCount = 0;

                const now = performance.now();
                if (now < this._lastAdaptTime) return;

                // Sustained frame rate under ~33 fps: step down once, then leave it alone for a good while
                if (avg > 0.030 && this.pixelRatio > this.minPixelRatio + 0.01) {
                    this._pendingPixelRatio = Math.max(this.minPixelRatio, this.pixelRatio - 0.25);
                    this._lastAdaptTime = now + 8000;
                }
            }

            _overlayOpen() {
                return !this._introEl.classList.contains('hidden-overlay') ||
                       !this._scrollEl.classList.contains('hidden-overlay') ||
                       !this._puzzleEl.classList.contains('hidden-overlay');
            }

            animate() {
                requestAnimationFrame(() => this.animate());

                const rawDt = this.clock.getDelta();
                const dt = Math.min(rawDt, 0.1);
                const elapsedTime = this.clock.elapsedTime;

                this.fpCamera.update(dt, elapsedTime);

                this.wandViewModel.update(
                    dt,
                    elapsedTime,
                    this.fpCamera.yawDelta,
                    this.fpCamera.pitchDelta,
                    this.lumosController.intensityFactor,
                    this.lumosController.currentBeamColor
                );

                this.fpCamera.camera.updateMatrixWorld(true);

                this.lumosController.update(dt, elapsedTime);
                this.coordinator.update(dt, elapsedTime);
                this.environment.update(elapsedTime);
                if (this.puzzleBox) this.puzzleBox.update(elapsedTime);
                this.audioController.updateAmbientDetails(dt);

                // Shadow maps only matter while the spotlight is lit
                this.renderer.shadowMap.autoUpdate = this.lumosController.intensityFactor > 0.01;

                // Behind a nearly opaque panel (intro, scroll, puzzle) 20 fps is invisible, and it frees the GPU
                // so the parchment scrolls smoothly. The canvas simply keeps its last frame in between.
                const now = performance.now();
                if (this._overlayOpen() && now - this._lastRender < 50) return;
                this._lastRender = now;

                if (this._pendingPixelRatio) {
                    this.pixelRatio = this._pendingPixelRatio;
                    this._pendingPixelRatio = 0;
                    this.renderer.setPixelRatio(this.pixelRatio);
                }

                this.renderer.render(this.scene, this.fpCamera.camera);
                this._adaptResolution(rawDt);
            }
        }

        // Start the experience when the window loads
        window.onload = function () {
            try {
                if (typeof THREE === 'undefined') throw new Error('three.js failed to load');
                const app = new LumosMolecularSpectroscopyApp();
                window.lumosApp = app;
                app.animate();
                requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
            } catch (err) {
                console.error(err);
                document.documentElement.classList.add('ready');
                document.getElementById('intro-overlay').classList.add('hidden-overlay');
                const box = document.getElementById('fatal-error');
                box.classList.remove('hidden');
                box.classList.add('flex');
            }
        };
    