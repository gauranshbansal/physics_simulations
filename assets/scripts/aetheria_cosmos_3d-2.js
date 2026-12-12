    /**
     * AETHERIA 3D — Volumetric Cosmos & Generative Web Audio
     * Copyright (c) 2026 Gauransh Bansal. All rights reserved.
     * LinkedIn: https://www.linkedin.com/in/gauransh-bansal-a71223239/
     */

    class SoundscapeEngine3D {
        constructor() {
            this.ctx = null;
            this.masterGain = null;
            this.reverbNode = null;
            this.filterNode = null;
            this.isMuted = false;
            this.scale = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];
            this.droneOscs = [];
            this.lastTriggerTime = 0;
        }

        init() {
            if (this.ctx) {
                if (this.ctx.state === 'suspended') this.ctx.resume();
                return;
            }

            try {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContextClass();
                if (this.ctx.state === 'suspended') this.ctx.resume();

                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

                this.filterNode = this.ctx.createBiquadFilter();
                this.filterNode.type = 'lowpass';
                this.filterNode.frequency.setValueAtTime(3800, this.ctx.currentTime);
                this.filterNode.Q.setValueAtTime(1.5, this.ctx.currentTime);

                this.reverbNode = this.ctx.createConvolver();
                this.reverbNode.buffer = this.generateImpulseResponse(4.0, 2.0);

                this.filterNode.connect(this.masterGain);
                this.reverbNode.connect(this.masterGain);
                this.masterGain.connect(this.ctx.destination);

                this.startDeep3DDrone();
            } catch (err) {
                console.warn("Audio init notice:", err);
            }
        }

        generateImpulseResponse(duration, decay) {
            const sampleRate = this.ctx.sampleRate;
            const length = sampleRate * duration;
            const impulse = this.ctx.createBuffer(2, length, sampleRate);
            const left = impulse.getChannelData(0);
            const right = impulse.getChannelData(1);

            for (let i = 0; i < length; i++) {
                const factor = Math.pow(1 - i / length, decay);
                left[i] = ((Math.random() * 2) - 1) * factor;
                right[i] = ((Math.random() * 2) - 1) * factor;
            }
            return impulse;
        }

        startDeep3DDrone() {
            // Multi-harmonic cosmic pad: sub-bass, warm roots, ethereal fifths and octaves
            const droneVoices = [
                { freq: 110.00, type: 'sine', gainVal: 0.28, lfoRate: 0.08, pan: 0.0 },
                { freq: 164.81, type: 'triangle', gainVal: 0.24, lfoRate: 0.05, pan: -0.35 },
                { freq: 220.00, type: 'sine', gainVal: 0.20, lfoRate: 0.07, pan: 0.35 },
                { freq: 329.63, type: 'triangle', gainVal: 0.16, lfoRate: 0.04, pan: -0.2 },
                { freq: 55.00,  type: 'sine', gainVal: 0.32, lfoRate: 0.03, pan: 0.0 }
            ];

            droneVoices.forEach((voice) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const panner = this.ctx.createStereoPanner();

                osc.type = voice.type;
                osc.frequency.setValueAtTime(voice.freq, this.ctx.currentTime);

                const lfo = this.ctx.createOscillator();
                const lfoGain = this.ctx.createGain();
                lfo.frequency.setValueAtTime(voice.lfoRate, this.ctx.currentTime);
                lfoGain.gain.setValueAtTime(3.5, this.ctx.currentTime);
                lfo.connect(osc.frequency);
                lfo.start();

                gain.gain.setValueAtTime(voice.gainVal, this.ctx.currentTime);
                panner.pan.setValueAtTime(voice.pan, this.ctx.currentTime);

                osc.connect(gain);
                gain.connect(panner);
                panner.connect(this.filterNode);
                panner.connect(this.reverbNode);
                osc.start();
                this.droneOscs.push({ osc, gain, lfo });
            });
        }

        playChime(pitchIdx = null, volume = 0.22, panX = 0) {
            if (!this.ctx || this.isMuted) return;
            const now = this.ctx.currentTime;
            if (now - this.lastTriggerTime < 0.04) return;
            this.lastTriggerTime = now;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner();

            const noteFreq = pitchIdx !== null 
                ? this.scale[pitchIdx % this.scale.length] 
                : this.scale[Math.floor(Math.random() * this.scale.length)];

            osc.type = 'sine';
            osc.frequency.setValueAtTime(noteFreq, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

            panner.pan.setValueAtTime(Math.max(-1, Math.min(1, panX)), now);

            osc.connect(gain);
            gain.connect(panner);
            panner.connect(this.filterNode);
            panner.connect(this.reverbNode);

            osc.start(now);
            osc.stop(now + 2.2);
        }

        playLeviathanSong(panX = 0) {
            if (!this.ctx || this.isMuted) return;
            const now = this.ctx.currentTime;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner();

            osc.type = 'sawtooth';
            const baseF = 55.00;
            osc.frequency.setValueAtTime(baseF, now);
            osc.frequency.exponentialRampToValueAtTime(baseF * 1.5, now + 1.8);
            osc.frequency.exponentialRampToValueAtTime(baseF, now + 3.6);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(260, now);
            filter.frequency.exponentialRampToValueAtTime(550, now + 1.8);
            filter.frequency.exponentialRampToValueAtTime(200, now + 3.6);
            filter.Q.setValueAtTime(3.5, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(0.32, now + 0.9);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);

            panner.pan.setValueAtTime(panX, now);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(panner);
            panner.connect(this.reverbNode);

            osc.start(now);
            osc.stop(now + 4.2);
        }

        toggleMute() {
            if (!this.ctx) return false;
            this.isMuted = !this.isMuted;
            if (this.masterGain) {
                this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime, 0.05);
            }
            return !this.isMuted;
        }
    }

    const audio = new SoundscapeEngine3D();

    class Boid3D {
        constructor(x, y, z) {
            this.pos = new THREE.Vector3(x, y, z);
            this.vel = new THREE.Vector3(
                (Math.random() - 0.5) * 1.5,
                (Math.random() - 0.5) * 1.5,
                (Math.random() - 0.5) * 1.5
            );
            this.acc = new THREE.Vector3();
            this.maxSpeed = 2.4;
            this.maxForce = 0.08;
            this.pitchIdx = Math.floor(Math.random() * 14);

            const geom = new THREE.ConeGeometry(0.8, 2.5, 4);
            geom.rotateX(Math.PI / 2);
            
            const hues = [0x00f0ff, 0xa855f7, 0x00ff88, 0xff0077, 0xffffff];
            const color = hues[Math.floor(Math.random() * hues.length)];

            this.mat = new THREE.MeshBasicMaterial({
                color: color,
                wireframe: true,
                transparent: true,
                opacity: 0.85
            });

            this.mesh = new THREE.Mesh(geom, this.mat);
            this.mesh.position.copy(this.pos);
        }

        applyForce(f) {
            this.acc.add(f);
        }

        flock(boids, leviathanPos, boundsRadius) {
            const sep = this.separate(boids).multiplyScalar(1.5);
            const ali = this.align(boids).multiplyScalar(1.0);
            const coh = this.cohesion(boids).multiplyScalar(1.0);
            const bound = this.boundWithinSphere(boundsRadius).multiplyScalar(1.8);
            const avoidLevi = this.avoidPoint(leviathanPos, 35).multiplyScalar(2.0);

            this.applyForce(sep);
            this.applyForce(ali);
            this.applyForce(coh);
            this.applyForce(bound);
            this.applyForce(avoidLevi);
        }

        boundWithinSphere(radius) {
            const steer = new THREE.Vector3();
            const d = this.pos.length();
            if (d > radius) {
                steer.copy(this.pos).negate().normalize().multiplyScalar(this.maxSpeed);
                steer.sub(this.vel).clampLength(0, this.maxForce * 2.0);
            }
            return steer;
        }

        avoidPoint(target, distThreshold) {
            const steer = new THREE.Vector3();
            const d = this.pos.distanceTo(target);
            if (d < distThreshold && d > 0) {
                steer.subVectors(this.pos, target).normalize().divideScalar(d);
                steer.clampLength(0, this.maxForce);
            }
            return steer;
        }

        separate(boids) {
            const desiredSep = 8;
            const steer = new THREE.Vector3();
            let count = 0;
            for (let other of boids) {
                const d = this.pos.distanceTo(other.pos);
                if (d > 0 && d < desiredSep) {
                    const diff = new THREE.Vector3().subVectors(this.pos, other.pos).normalize().divideScalar(d);
                    steer.add(diff);
                    count++;
                }
            }
            if (count > 0) {
                steer.divideScalar(count);
                steer.normalize().multiplyScalar(this.maxSpeed).sub(this.vel).clampLength(0, this.maxForce);
            }
            return steer;
        }

        align(boids) {
            const neighborDist = 20;
            const steer = new THREE.Vector3();
            let count = 0;
            for (let other of boids) {
                const d = this.pos.distanceTo(other.pos);
                if (d > 0 && d < neighborDist) {
                    steer.add(other.vel);
                    count++;
                }
            }
            if (count > 0) {
                steer.divideScalar(count);
                steer.normalize().multiplyScalar(this.maxSpeed).sub(this.vel).clampLength(0, this.maxForce);
            }
            return steer;
        }

        cohesion(boids) {
            const neighborDist = 25;
            const center = new THREE.Vector3();
            let count = 0;
            for (let other of boids) {
                const d = this.pos.distanceTo(other.pos);
                if (d > 0 && d < neighborDist) {
                    center.add(other.pos);
                    count++;
                }
            }
            if (count > 0) {
                center.divideScalar(count);
                const desired = new THREE.Vector3().subVectors(center, this.pos);
                desired.normalize().multiplyScalar(this.maxSpeed);
                return desired.sub(this.vel).clampLength(0, this.maxForce);
            }
            return new THREE.Vector3();
        }

        update() {
            this.vel.add(this.acc);
            this.vel.clampLength(0, this.maxSpeed);
            this.pos.add(this.vel);
            this.acc.set(0, 0, 0);

            this.mesh.position.copy(this.pos);

            if (this.vel.lengthSq() > 0.001) {
                const lookTarget = new THREE.Vector3().addVectors(this.pos, this.vel);
                this.mesh.lookAt(lookTarget);
            }
        }
    }

    class Leviathan3D {
        constructor() {
            this.numSegments = 24;
            this.segDist = 4.5;
            this.segments = [];
            this.meshGroup = new THREE.Group();

            this.headPos = new THREE.Vector3(0, 0, 0);
            this.targetAngleH = 0;
            this.targetAngleV = 0;
            this.speed = 0.9;
            this.songTimer = 300;

            for (let i = 0; i < this.numSegments; i++) {
                const segPos = new THREE.Vector3(0, 0, -i * this.segDist);
                this.segments.push(segPos);

                const size = Math.max(1.2, (this.numSegments - i) * 0.35);
                const geom = new THREE.IcosahedronGeometry(size, 1);
                const mat = new THREE.MeshBasicMaterial({
                    color: i === 0 ? 0xffffff : 0x00f0ff,
                    wireframe: true,
                    transparent: true,
                    opacity: Math.max(0.25, 0.9 - i * 0.03)
                });

                const mesh = new THREE.Mesh(geom, mat);
                mesh.position.copy(segPos);
                this.meshGroup.add(mesh);
            }

            this.headLight = new THREE.PointLight(0x00f0ff, 2, 60);
            this.meshGroup.add(this.headLight);
        }

        update(boundsRadius) {
            if (Math.random() < 0.02) {
                this.targetAngleH += (Math.random() - 0.5) * 0.8;
                this.targetAngleV += (Math.random() - 0.5) * 0.4;
            }

            if (this.headPos.length() > boundsRadius * 0.8) {
                const toCenter = new THREE.Vector3().sub(this.headPos).normalize();
                this.targetAngleH = Math.atan2(toCenter.x, toCenter.z);
                this.targetAngleV = Math.asin(toCenter.y);
            }

            const dir = new THREE.Vector3(
                Math.sin(this.targetAngleH) * Math.cos(this.targetAngleV),
                Math.sin(this.targetAngleV),
                Math.cos(this.targetAngleH) * Math.cos(this.targetAngleV)
            ).normalize();

            this.headPos.addScaledVector(dir, this.speed);
            this.segments[0].copy(this.headPos);

            for (let i = 1; i < this.numSegments; i++) {
                const prev = this.segments[i - 1];
                const curr = this.segments[i];
                const diff = new THREE.Vector3().subVectors(curr, prev);
                diff.normalize().multiplyScalar(this.segDist);
                curr.copy(prev).add(diff);
            }

            const time = performance.now() * 0.002;
            for (let i = 0; i < this.numSegments; i++) {
                const mesh = this.meshGroup.children[i];
                mesh.position.copy(this.segments[i]);
                mesh.position.y += Math.sin(time + i * 0.3) * 0.8;
            }

            this.headLight.position.copy(this.segments[0]);

            this.songTimer--;
            if (this.songTimer <= 0) {
                audio.playLeviathanSong((this.headPos.x / boundsRadius));
                this.songTimer = Math.floor(Math.random() * 400 + 350);
            }
        }
    }

    class Cosmos3D {
        constructor() {
            this.container = document.getElementById('webgl-container');
            this.width = window.innerWidth;
            this.height = window.innerHeight;

            this.scene = new THREE.Scene();
            this.scene.fog = new THREE.FogExp2(0x010309, 0.0035);

            this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 1000);
            this.camera.position.set(0, 40, 160);

            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
            this.renderer.setSize(this.width, this.height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.setClearColor(0x010309, 1);
            this.container.appendChild(this.renderer.domElement);

            this.boundsRadius = 140;
            this.boids = [];
            this.cameraMode = 'orbit';

            this.isDragging = false;
            this.prevMouse = { x: 0, y: 0 };
            this.spherical = { radius: 180, theta: 0, phi: Math.PI / 2.8 };

            this.initCosmicDust();
            this.initAncientMegalith();
            this.initLeviathan();
            this.initBoidSwarm();
            this.bindEvents();
        }

        initCosmicDust() {
            const particleCount = 2000;
            const geom = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);

            const c1 = new THREE.Color(0x00f0ff);
            const c2 = new THREE.Color(0xa855f7);

            for (let i = 0; i < particleCount; i++) {
                const r = Math.random() * 260 + 20;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(Math.random() * 2 - 1);

                positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
                positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
                positions[i * 3 + 2] = r * Math.cos(phi);

                const mixed = c1.clone().lerp(c2, Math.random());
                colors[i * 3] = mixed.r;
                colors[i * 3 + 1] = mixed.g;
                colors[i * 3 + 2] = mixed.b;
            }

            geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const mat = new THREE.PointsMaterial({
                size: 1.8,
                vertexColors: true,
                transparent: true,
                opacity: 0.75,
                blending: THREE.AdditiveBlending
            });

            this.dustParticles = new THREE.Points(geom, mat);
            this.scene.add(this.dustParticles);
        }

        initAncientMegalith() {
            const geom = new THREE.OctahedronGeometry(12, 0);
            const mat = new THREE.MeshBasicMaterial({
                color: 0x00f0ff,
                wireframe: true,
                transparent: true,
                opacity: 0.35
            });
            this.megalith = new THREE.Mesh(geom, mat);
            this.scene.add(this.megalith);

            const innerGeom = new THREE.OctahedronGeometry(6, 0);
            const innerMat = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                wireframe: false,
                transparent: true,
                opacity: 0.6
            });
            this.megalithCore = new THREE.Mesh(innerGeom, innerMat);
            this.scene.add(this.megalithCore);
        }

        initLeviathan() {
            this.leviathan = new Leviathan3D();
            this.scene.add(this.leviathan.meshGroup);
        }

        initBoidSwarm() {
            for (let i = 0; i < 90; i++) {
                const boid = new Boid3D(
                    (Math.random() - 0.5) * 80,
                    (Math.random() - 0.5) * 80,
                    (Math.random() - 0.5) * 80
                );
                this.boids.push(boid);
                this.scene.add(boid.mesh);
            }
        }

        spawnBurst(count = 20) {
            for (let i = 0; i < count; i++) {
                const boid = new Boid3D(
                    (Math.random() - 0.5) * 20,
                    (Math.random() - 0.5) * 20,
                    (Math.random() - 0.5) * 20
                );
                this.boids.push(boid);
                this.scene.add(boid.mesh);
            }
            audio.playChime(7, 0.25);
        }

        bindEvents() {
            window.addEventListener('resize', () => {
                this.width = window.innerWidth;
                this.height = window.innerHeight;
                this.camera.aspect = this.width / this.height;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(this.width, this.height);
            });

            this.container.addEventListener('mousedown', (e) => {
                this.isDragging = true;
                this.prevMouse = { x: e.clientX, y: e.clientY };
            });

            window.addEventListener('mousemove', (e) => {
                if (!this.isDragging || this.cameraMode !== 'orbit') return;
                const dx = e.clientX - this.prevMouse.x;
                const dy = e.clientY - this.prevMouse.y;
                this.prevMouse = { x: e.clientX, y: e.clientY };

                this.spherical.theta -= dx * 0.006;
                this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi - dy * 0.006));
            });

            window.addEventListener('mouseup', () => {
                this.isDragging = false;
            });

            // Touch gesture controls: single-finger orbit & two-finger pinch-to-zoom
            let initialPinchDist = 0;
            let initialRadius = this.spherical.radius;

            this.container.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    this.isDragging = true;
                    this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                } else if (e.touches.length === 2) {
                    this.isDragging = false;
                    initialPinchDist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    initialRadius = this.spherical.radius;
                }
            }, { passive: true });

            window.addEventListener('touchmove', (e) => {
                if (e.touches.length === 1 && this.isDragging && this.cameraMode === 'orbit') {
                    const dx = e.touches[0].clientX - this.prevMouse.x;
                    const dy = e.touches[0].clientY - this.prevMouse.y;
                    this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };

                    this.spherical.theta -= dx * 0.006;
                    this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi - dy * 0.006));
                } else if (e.touches.length === 2 && this.cameraMode === 'orbit') {
                    const dist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    const factor = initialPinchDist / (dist || 1);
                    this.spherical.radius = Math.max(40, Math.min(350, initialRadius * factor));
                }
            }, { passive: true });

            window.addEventListener('touchend', () => {
                this.isDragging = false;
            });

            this.container.addEventListener('wheel', (e) => {
                if (this.cameraMode !== 'orbit') return;
                this.spherical.radius = Math.max(40, Math.min(350, this.spherical.radius + e.deltaY * 0.15));
            });

            window.addEventListener('keydown', (e) => {
                if (e.target.tagName === 'INPUT') return;
                if (e.key.toLowerCase() === 'h') {
                    document.getElementById('uiLayer').classList.toggle('hidden');
                }
            });
        }

        updateCamera() {
            if (this.cameraMode === 'orbit') {
                this.spherical.theta += 0.0008;
                const x = this.spherical.radius * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
                const y = this.spherical.radius * Math.cos(this.spherical.phi);
                const z = this.spherical.radius * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);

                this.camera.position.lerp(new THREE.Vector3(x, y, z), 0.06);
                this.camera.lookAt(0, 0, 0);
            } else if (this.cameraMode === 'leviathan') {
                const head = this.leviathan.segments[0];
                const behind = new THREE.Vector3().subVectors(this.leviathan.segments[2], head).normalize().multiplyScalar(22);
                const camPos = new THREE.Vector3().addVectors(head, behind).add(new THREE.Vector3(0, 8, 0));

                this.camera.position.lerp(camPos, 0.05);
                this.camera.lookAt(head);
            } else if (this.cameraMode === 'swarm') {
                const center = new THREE.Vector3();
                this.boids.slice(0, 20).forEach(b => center.add(b.pos));
                center.divideScalar(Math.min(20, this.boids.length));

                const camPos = new THREE.Vector3().addVectors(center, new THREE.Vector3(0, 15, 45));
                this.camera.position.lerp(camPos, 0.05);
                this.camera.lookAt(center);
            }
        }

        update() {
            this.dustParticles.rotation.y += 0.0004;
            this.dustParticles.rotation.x += 0.0002;

            this.megalith.rotation.y += 0.006;
            this.megalith.rotation.x += 0.003;
            this.megalithCore.rotation.y -= 0.012;

            this.leviathan.update(this.boundsRadius);

            const leviathanHead = this.leviathan.segments[0];
            for (let b of this.boids) {
                b.flock(this.boids, leviathanHead, this.boundsRadius);
                b.update();
            }

            if (Math.random() < 0.03 && this.boids.length > 0) {
                const sample = this.boids[Math.floor(Math.random() * this.boids.length)];
                if (sample.pos.length() < 35) {
                    audio.playChime(sample.pitchIdx, 0.12, (sample.pos.x / this.boundsRadius));
                }
            }

            this.updateCamera();
        }

        render() {
            this.renderer.render(this.scene, this.camera);
        }

        loop() {
            this.update();
            this.render();

            const countEl = document.getElementById('countEntities');
            if (countEl) countEl.innerText = this.boids.length;

            if (audio.ctx && !audio.isMuted) {
                const bars = document.querySelectorAll('#audioBars .bar');
                const now = performance.now();
                bars.forEach((bar, idx) => {
                    const h = Math.sin(now * 0.008 + idx) * 6 + 9;
                    bar.style.height = `${h}px`;
                });
            }

            requestAnimationFrame(() => this.loop());
        }
    }

    window.addEventListener('DOMContentLoaded', () => {
        const cosmos = new Cosmos3D();
        cosmos.loop();

        const introOverlay = document.getElementById('introOverlay');
        const startBtn = document.getElementById('startExperienceBtn');

        if (window.location.search.includes('thumb=1')) {
            if (introOverlay) introOverlay.style.display = 'none';
        }

        startBtn.addEventListener('click', () => {
            audio.init();
            introOverlay.classList.add('fade-out');
        });

        const camBtns = document.querySelectorAll('.cam-btn');
        camBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                camBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                cosmos.cameraMode = btn.dataset.cam;
            });
        });

        const btnAudioToggle = document.getElementById('btnAudioToggle');
        const audioStatusText = document.getElementById('audioStatusText');
        btnAudioToggle.addEventListener('click', () => {
            if (!audio.ctx) audio.init();
            const unmuted = audio.toggleMute();
            audioStatusText.innerText = unmuted ? "Sound On" : "Muted";
            btnAudioToggle.classList.toggle('active', !unmuted);
        });

        const btnSpawnBurst = document.getElementById('btnSpawnBurst');
        btnSpawnBurst.addEventListener('click', () => {
            cosmos.spawnBurst(25);
        });

        const thoughtInput = document.getElementById('thoughtInput');
        const btnSendThought = document.getElementById('btnSendThought');

        const infuseThought = () => {
            const val = thoughtInput.value.trim();
            if (!val) return;

            cosmos.spawnBurst(30);
            audio.playLeviathanSong(0);

            thoughtInput.value = "";
            thoughtInput.blur();
        };

        btnSendThought.addEventListener('click', infuseThought);
        thoughtInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') infuseThought();
        });
    });
    