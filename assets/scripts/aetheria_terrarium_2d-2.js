'use strict';
(()=>{

    /**
     * AETHERIA — Living Digital Terrarium & Soundscape
     * Copyright (c) 2026 Gauransh Bansal. All rights reserved.
     * LinkedIn: https://www.linkedin.com/in/gauransh-bansal-a71223239/
     */

    class SoundscapeEngine {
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
                this.masterGain.gain.setValueAtTime(0.75, this.ctx.currentTime);

                this.filterNode = this.ctx.createBiquadFilter();
                this.filterNode.type = 'lowpass';
                this.filterNode.frequency.setValueAtTime(3600, this.ctx.currentTime);
                this.filterNode.Q.setValueAtTime(1.5, this.ctx.currentTime);

                this.reverbNode = this.ctx.createConvolver();
                this.reverbNode.buffer = this.generateImpulseResponse(3.5, 2.0);

                this.filterNode.connect(this.masterGain);
                this.reverbNode.connect(this.masterGain);
                this.masterGain.connect(this.ctx.destination);

                this.startCosmicDrone();
            } catch (err) {
                console.warn("Web Audio notice:", err);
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

        startCosmicDrone() {
            const baseFreqs = [65.41, 98.00, 130.81];
            baseFreqs.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const panner = this.ctx.createStereoPanner();

                osc.type = idx === 0 ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

                const lfo = this.ctx.createOscillator();
                const lfoGain = this.ctx.createGain();
                lfo.frequency.setValueAtTime(0.08 + idx * 0.03, this.ctx.currentTime);
                lfoGain.gain.setValueAtTime(2.0, this.ctx.currentTime);
                lfo.connect(osc.frequency);
                lfo.start();

                gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
                panner.pan.setValueAtTime((idx - 1) * 0.4, this.ctx.currentTime);

                osc.connect(gain);
                gain.connect(panner);
                panner.connect(this.filterNode);
                panner.connect(this.reverbNode);
                osc.start();
                this.droneOscs.push({ osc, gain, lfo });
            });
        }

        playChime(pitchIdx = null, volume = 0.18, pan = 0) {
            if (!this.ctx || this.isMuted) return;
            const now = this.ctx.currentTime;
            if (now - this.lastTriggerTime < 0.035) return;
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
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

            panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);

            osc.connect(gain);
            gain.connect(panner);
            panner.connect(this.filterNode);
            panner.connect(this.reverbNode);

            osc.start(now);
            osc.stop(now + 1.8);
        }

        playLeviathanSong(pan = 0) {
            if (!this.ctx || this.isMuted) return;
            const now = this.ctx.currentTime;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner();

            osc.type = 'sawtooth';
            const baseF = 43.65;
            osc.frequency.setValueAtTime(baseF, now);
            osc.frequency.exponentialRampToValueAtTime(baseF * 1.5, now + 1.5);
            osc.frequency.exponentialRampToValueAtTime(baseF, now + 3.0);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(220, now);
            filter.frequency.exponentialRampToValueAtTime(500, now + 1.5);
            filter.frequency.exponentialRampToValueAtTime(180, now + 3.0);
            filter.Q.setValueAtTime(4.0, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(0.28, now + 0.8);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

            panner.pan.setValueAtTime(pan, now);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(panner);
            panner.connect(this.reverbNode);

            osc.start(now);
            osc.stop(now + 3.8);
        }

        toggleMute() {
            if (!this.ctx) return false;
            this.isMuted = !this.isMuted;
            if (this.masterGain) {
                this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.75, this.ctx.currentTime, 0.05);
            }
            return !this.isMuted;
        }
    }

    const audio = new SoundscapeEngine();

    // --- Biome Palettes ---
    const BIOMES = {
        deepCosmos: {
            name: "Deep Cosmos",
            bg: "#02050f",
            ambientGlow: "rgba(0, 240, 255, 0.03)",
            creatureColors: ["#00f0ff", "#7000ff", "#ff0077", "#ffffff"],
            whaleColor: "#00d2ff",
            foodColor: "#00ffcc",
            glowColor: "#00f0ff",
            lineColor: "rgba(0, 240, 255, 0.08)"
        },
        abyssalTrench: {
            name: "Abyssal Trench",
            bg: "#010a12",
            ambientGlow: "rgba(0, 255, 170, 0.04)",
            creatureColors: ["#00ffaa", "#0088ff", "#39ff14", "#80ffea"],
            whaleColor: "#00ffa2",
            foodColor: "#ffe600",
            glowColor: "#00ff88",
            lineColor: "rgba(0, 255, 170, 0.08)"
        },
        solarAurora: {
            name: "Solar Aurora",
            bg: "#100414",
            ambientGlow: "rgba(255, 0, 119, 0.04)",
            creatureColors: ["#ff0055", "#ffaa00", "#ff00e1", "#ffffff"],
            whaleColor: "#ff7700",
            foodColor: "#ff0055",
            glowColor: "#ffaa00",
            lineColor: "rgba(255, 170, 0, 0.08)"
        },
        etherealForest: {
            name: "Biolume Grove",
            bg: "#020f0a",
            ambientGlow: "rgba(100, 255, 120, 0.03)",
            creatureColors: ["#55ff99", "#d4ff00", "#00e5ff", "#a3e635"],
            whaleColor: "#9eff00",
            foodColor: "#00ffff",
            glowColor: "#55ff99",
            lineColor: "rgba(85, 255, 153, 0.08)"
        }
    };

    let currentBiome = BIOMES.deepCosmos;

    class Vector {
        constructor(x = 0, y = 0) {
            this.x = x;
            this.y = y;
        }
        add(v) { this.x += v.x; this.y += v.y; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; return this; }
        mult(n) { this.x *= n; this.y *= n; return this; }
        div(n) { if (n !== 0) { this.x /= n; this.y /= n; } return this; }
        mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
        normalize() { const m = this.mag(); if (m > 0) this.div(m); return this; }
        limit(max) { if (this.mag() > max) { this.normalize(); this.mult(max); } return this; }
        heading() { return Math.atan2(this.y, this.x); }
        dist(v) { return Math.hypot(this.x - v.x, this.y - v.y); }
        static sub(v1, v2) { return new Vector(v1.x - v2.x, v1.y - v2.y); }
        static random2D() {
            const angle = Math.random() * Math.PI * 2;
            return new Vector(Math.cos(angle), Math.sin(angle));
        }
    }

    class ShootingStar {
        constructor(bounds) {
            this.pos = new Vector(Math.random() * bounds.width * 0.7, Math.random() * bounds.height * 0.3);
            this.vel = new Vector(Math.random() * 6 + 4, Math.random() * 4 + 2);
            this.length = Math.random() * 60 + 40;
            this.life = 1.0;
            this.decay = Math.random() * 0.012 + 0.008;
        }

        update() {
            this.pos.add(this.vel);
            this.life -= this.decay;
        }

        draw(ctx) {
            if (this.life <= 0) return;
            ctx.save();
            const tail = Vector.sub(this.pos, new Vector(this.vel.x * (this.length / 10), this.vel.y * (this.length / 10)));
            const grad = ctx.createLinearGradient(tail.x, tail.y, this.pos.x, this.pos.y);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            grad.addColorStop(1, `rgba(255, 255, 255, ${this.life * 0.7})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y);
            ctx.lineTo(this.pos.x, this.pos.y);
            ctx.stroke();
            ctx.restore();
        }
    }

    class Spore {
        constructor(x, y, energy = 1.0, isTextMemory = false, text = "") {
            this.pos = new Vector(x, y);
            this.vel = Vector.random2D().mult(0.3);
            this.energy = energy;
            this.radius = isTextMemory ? 6 : Math.random() * 2.5 + 1.5;
            this.isTextMemory = isTextMemory;
            this.text = text;
            this.pulse = Math.random() * Math.PI * 2;
        }

        update(bounds) {
            this.pos.add(this.vel);
            this.pulse += 0.04;
            if (this.pos.x < 0) this.pos.x = bounds.width;
            if (this.pos.x > bounds.width) this.pos.x = 0;
            if (this.pos.y < 0) this.pos.y = bounds.height;
            if (this.pos.y > bounds.height) this.pos.y = 0;
        }

        draw(ctx) {
          const r=this.radius*(.75+.23*Math.sin(this.pulse));
          dot(this.pos.x,this.pos.y,r*2.35,currentBiome.foodColor+'1a');
          dot(this.pos.x,this.pos.y,r,currentBiome.foodColor);
          if(this.isTextMemory){ctx.fillStyle='#ffedcd';ctx.font='italic 13px Georgia';ctx.fillText(this.text,this.pos.x+9,this.pos.y);}
        }
    }

    class Aetherling {
        constructor(x, y, id, dna = null) {
            this.id = id;
            this.pos = new Vector(x, y);
            this.vel = Vector.random2D().mult(Math.random() * 2 + 1);
            this.acc = new Vector(0, 0);

            this.dna = dna || {
                generation: 1,
                maxSpeed: Math.random() * 1.5 + 2.8,
                maxForce: Math.random() * 0.05 + 0.09,
                wingScale: Math.random() * 0.6 + 0.7,
                pitchIdx: Math.floor(Math.random() * 14)
            };

            this.maxSpeed = this.dna.maxSpeed;
            this.maxForce = this.dna.maxForce;
            this.color = currentBiome.creatureColors[Math.floor(Math.random() * currentBiome.creatureColors.length)];
            this.history = [];
            this.maxHistory = 17;
            this.energy = 50 + Math.random() * 30;
            this.age = 0;
            this.reproduceCooldown = 300;
            this.wingPhase = Math.random() * Math.PI * 2;
        }

        applyForce(force) {
            this.acc.add(force);
        }

        flock(boids, spores, leviathans, mousePos, activeTool) {
            instincts(this);
            if (mousePos && mousePos.active) {
                const d = this.pos.dist(mousePos);
                if (activeTool === 'graviton' && d < 350) {
                    const attract = Vector.sub(mousePos, this.pos);
                    attract.normalize().mult(0.6 * (1 - d / 350));
                    this.applyForce(attract);
                } else if (activeTool === 'scatter' && d < 250) {
                    const rep = Vector.sub(this.pos, mousePos);
                    rep.normalize().mult(1.2 * (1 - d / 250));
                    this.applyForce(rep);
                }
            }
        }

        seekClosestSpore(spores) {
            let closest = null;
            let recordDist = 200;
            for (let s of spores) {
                const d = this.pos.dist(s.pos);
                if (d < recordDist) {
                    recordDist = d;
                    closest = s;
                }
            }
            if (closest) return this.seek(closest.pos);
            return new Vector(0, 0);
        }

        avoidPredators(leviathans) {
            let steer = new Vector(0, 0);
            for (let lev of leviathans) {
                const d = this.pos.dist(lev.pos);
                if (d > 0 && d < 120) {
                    const diff = Vector.sub(this.pos, lev.pos);
                    diff.normalize();
                    diff.div(d);
                    steer.add(diff);
                }
            }
            return steer;
        }

        seek(target) {
            const desired = Vector.sub(target, this.pos);
            desired.normalize();
            desired.mult(this.maxSpeed);
            const steer = Vector.sub(desired, this.vel);
            steer.limit(this.maxForce);
            return steer;
        }

        reproduce() {
            this.energy -= 40;
            this.reproduceCooldown = 450;

            const mutatedDna = {
                generation: this.dna.generation + 1,
                maxSpeed: Math.max(2.0, Math.min(5.5, this.dna.maxSpeed + (Math.random() - 0.5) * 0.4)),
                maxForce: Math.max(0.06, Math.min(0.2, this.dna.maxForce + (Math.random() - 0.5) * 0.02)),
                wingScale: Math.max(0.5, Math.min(1.5, this.dna.wingScale + (Math.random() - 0.5) * 0.1)),
                pitchIdx: (this.dna.pitchIdx + (Math.random() < 0.3 ? 1 : 0)) % 14
            };

            const child = new Aetherling(
                this.pos.x + (Math.random() - 0.5) * 10,
                this.pos.y + (Math.random() - 0.5) * 10,
                0,
                mutatedDna
            );
            return child;
        }

        update(timeScale, bounds) {
            this.vel.add(this.acc);
            this.vel.limit(this.maxSpeed * timeScale);
            this.pos.add(new Vector(this.vel.x * timeScale, this.vel.y * timeScale));
            this.acc.mult(0);

            this.age += timeScale / 40;
            this.wingPhase += 0.15 * timeScale;
            this.energy -= (0.016 + this.maxSpeed * 0.003) * timeScale;
            if (this.reproduceCooldown > 0) this.reproduceCooldown -= timeScale;

            this.history.push({ x: this.pos.x, y: this.pos.y });
            if (this.history.length > this.maxHistory) {
                this.history.shift();
            }

            if (this.pos.x < -10) this.pos.x = bounds.width + 10;
            if (this.pos.x > bounds.width + 10) this.pos.x = -10;
            if (this.pos.y < -10) this.pos.y = bounds.height + 10;
            if (this.pos.y > bounds.height + 10) this.pos.y = -10;
        }

        draw(ctx) {
            ctx.save();

            if (this.history.length > 2) {
                ctx.beginPath();
                ctx.moveTo(this.history[0].x, this.history[0].y);
                for (let i = 1; i < this.history.length; i++) {
                    const p = this.history[i], q = this.history[i-1];
                    if (Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>25) ctx.moveTo(p.x,p.y);
                    else ctx.lineTo(p.x,p.y);
                }
                ctx.strokeStyle = this.color;
                ctx.globalAlpha = 0.25;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }

            ctx.globalAlpha = 0.9;
            ctx.translate(this.pos.x, this.pos.y);
            const theta = this.vel.heading();
            ctx.rotate(theta);

            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            ctx.fillStyle = this.color;

            const scale = this.dna.wingScale;
            const wingSpread = (Math.sin(this.wingPhase) * 4) * scale;

            ctx.beginPath();
            ctx.moveTo(7 * scale, 0);
            ctx.lineTo(-5 * scale, (-3 - wingSpread) * scale);
            ctx.lineTo(-2 * scale, 0);
            ctx.lineTo(-5 * scale, (3 + wingSpread) * scale);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(1, 0, 1.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }

    class Leviathan {
        constructor(x, y, name = "Astraios") {
            this.pos = new Vector(x, y);
            this.vel = Vector.random2D().mult(0.8);
            this.name = name;
            this.numSegments = 18;
            this.segments = [];
            this.segLength = 12;
            for (let i = 0; i < this.numSegments; i++) {
                this.segments.push(new Vector(x - i * this.segLength, y));
            }
            this.targetAngle = Math.random() * Math.PI * 2;
            this.color = currentBiome.whaleColor;
            this.songTimer = Math.random() * 300 + 200;
        }

        update(timeScale, bounds) {
            if (Math.random() < 0.02) {
                this.targetAngle += (Math.random() - 0.5) * 1.2;
            }

            const desired = new Vector(Math.cos(this.targetAngle), Math.sin(this.targetAngle)).mult(1.0);
            this.vel.add(desired.mult(0.04));
            this.vel.limit(1.2 * timeScale);
            this.pos.add(new Vector(this.vel.x * timeScale, this.vel.y * timeScale));

            this.segments[0].x = this.pos.x;
            this.segments[0].y = this.pos.y;

            for (let i = 1; i < this.numSegments; i++) {
                const prev = this.segments[i - 1];
                const curr = this.segments[i];
                const dir = Vector.sub(curr, prev);
                dir.normalize().mult(this.segLength);
                curr.x = prev.x + dir.x;
                curr.y = prev.y + dir.y;
            }

            this.songTimer -= timeScale;
            if (this.songTimer <= 0) {
                const pan = (this.pos.x / bounds.width) * 2 - 1;
                audio.playLeviathanSong(pan);
                this.songTimer = Math.random() * 400 + 350;
            }

            if (this.pos.x < -80) this.pos.x = bounds.width + 80;
            if (this.pos.x > bounds.width + 80) this.pos.x = -80;
            if (this.pos.y < -80) this.pos.y = bounds.height + 80;
            if (this.pos.y > bounds.height + 80) this.pos.y = -80;
        }

        draw(ctx) {
            ctx.save();
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 18;

            for (let i = 2; i < this.numSegments - 2; i += 3) {
                const seg = this.segments[i];
                const prev = this.segments[i - 1];
                const angle = Math.atan2(seg.y - prev.y, seg.x - prev.x) + Math.PI / 2;
                const finSize = (this.numSegments - i) * 1.4;

                ctx.strokeStyle = this.color;
                ctx.lineWidth = 1.5;
                ctx.globalAlpha = 0.4;
                ctx.beginPath();
                ctx.moveTo(seg.x + Math.cos(angle) * finSize, seg.y + Math.sin(angle) * finSize);
                ctx.lineTo(seg.x - Math.cos(angle) * finSize, seg.y - Math.sin(angle) * finSize);
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.moveTo(this.segments[0].x, this.segments[0].y);
            for (let i = 1; i < this.numSegments; i++) {
                ctx.lineTo(this.segments[i].x, this.segments[i].y);
            }
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 4;
            ctx.globalAlpha = 0.8;
            ctx.stroke();

            for (let i = 0; i < this.numSegments; i++) {
                const seg = this.segments[i];
                const radius = Math.max(2, (this.numSegments - i) * 0.7);
                ctx.fillStyle = i === 0 ? "#ffffff" : this.color;
                ctx.globalAlpha = 0.85;
                ctx.beginPath();
                ctx.arc(seg.x, seg.y, radius, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.font = "9px 'Cinzel', serif";
            ctx.fillText(this.name.toUpperCase(), this.segments[0].x + 12, this.segments[0].y - 10);

            ctx.restore();
        }
    }




'use strict';
const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const aside = document.querySelector('aside'), detail = $('detail');
const TAU = Math.PI*2, random = Math.random;
const clamp = (n,low,high) => Math.min(high,Math.max(low,n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const palette = {
  deepCosmos:['#91eee4','#f8bd89','#83bfff','#e7a5bd','#a9b0ff','#e1efba'],
  abyssalTrench:['#68f3cf','#7eaeff','#80ecfc','#c0f1cc','#35c3bf','#a2d0eb'],
  solarAurora:['#ff946d','#e098fc','#ffcec5','#ffc04d','#ff7791','#d39396'],
  etherealForest:['#bbeb86','#57c893','#ffe59b','#b0ffef','#effac8','#8ccfa8']
};
const strains=['Veil','Ember','Tide','Coral','Iris','Moss'];
const traits={maxSpeed:'Speed limit',maxForce:'Steering',wingScale:'Wing span',affinity:'Flocking',pitchIdx:'Harmonic'};
let W=innerWidth,H=innerHeight,ratio,backdrop;
let entered=false, paused=false, speed=1, mode='feed', panel='', chosen=null, tracking=null;
let directing=false, focus=null, nextShot=0, cueUntil=0, replay=null, ready=false;
let db,saveTimer, lastSaved='', storageFailed=false;
const pointer={active:false,x:0,y:0};
const camera={x:0,y:0,zoom:1};
const timeText=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
function emptyWorld(){
  return {version:1,width:W,height:H,tick:0,habitat:'deepCosmos',serial:0,clan:0,
    boids:[],leviathans:[],spores:[],families:{},records:{},events:[],frames:[],stride:80,weather:null};
}
let world=emptyWorld();
const seconds=()=>world.tick/40;
const living=id=>world.boids.find(b=>b.id===id);
const record=id=>world.records[id];
const family=b=>world.families[b.root];
const nameOf=b=>family(b).name+' · '+b.id;
const colorOf=b=>palette[world.habitat][family(b).tone];
function log(text,id=null){
  world.events.unshift({tick:world.tick,text,id});
  if(world.events.length>600) world.events.length=600;
}
function say(text,ms=3800){
  $('caption').textContent=text;
  $('caption').hidden=false;
  cueUntil=performance.now()+ms;
}
function shot(b,text){
  if(!directing || !b) return;
  focus=b.id;
  nextShot=world.tick+240;
  say(text,5100);
}
function founder(x,y,count=1){
  const tone=world.clan++%6;
  const root=world.serial+1;
  world.families[root]={root,name:strains[tone]+' '+Math.ceil(world.clan/6),tone,alive:0,total:0,born:world.tick};
  const b=new Aetherling(x,y,0);
  b.dna.affinity=.55+random()*.95;
  register(b,root,null);
  for(let i=1;i<count;i++){
    const child=b.reproduce();
    b.energy=72;
    register(child,root,b);
    child.pos.x+=random()*100-50;
    child.pos.y+=random()*100-50;
  }
  log(family(b).name+' emerged',b.id);
  return b;
}
function register(b,root,parent){
  b.id=++world.serial;
  b.root=root;
  if(parent) b.dna.affinity=clamp(parent.dna.affinity+(random()-.5)*.24,.15,2);
  b.color=colorOf(b);
  b.lifetime=40*(90+random()*95);
  b.reproduceCooldown=160+random()*150;
  const r={id:b.id,root,parent:parent?.id||null,children:[],born:world.tick,dna:b.dna,death:null};
  world.records[b.id]=r;
  if(parent) record(parent.id).children.push(b.id);
  family(b).alive++;
  family(b).total++;
  world.boids.push(b);if(world.tick)flash(b.pos.x,b.pos.y,b.color,49);
}
function die(b,cause){
  const r=record(b.id);
  r.death=world.tick;flash(b.pos.x,b.pos.y,'#ffe0ae',68);
  r.cause=cause;
  const f=family(b);
  f.alive--;
  if(!f.alive){
    f.extinct=world.tick;
    log(f.name+' went extinct · '+cause,b.id);
  } else log(nameOf(b)+' died · '+cause,b.id);
  if(tracking===b.id){
    const heir=relatives(r).find(child=>child.death===null);
    tracking=heir?.id??null;
    if(heir)say(nameOf(b)+' died. Following descendant '+nameOf(heir)+'.');
    else {
      say(nameOf(b)+' died without living descendants.');
      if(!panel) inspect(b.id);
    }
  }
  if(directing && focus===b.id){
    const heir=r.children.map(living).find(Boolean)||world.boids.find(other=>other.root===b.root && other!==b);
    if(heir)shot(heir,nameOf(b)+' is gone. '+nameOf(heir)+' carries the line.');
    else {focus=null; say(f.name+' has fallen silent.');nextShot=world.tick+160;}
  }
}
function spore(x,y,text=''){
  if(world.spores.length>=110)world.spores.shift();
  world.spores.push(new Spore(x,y,1,!!text,text));
}
function whale(x,y,name){
  if(world.leviathans.length>=6)world.leviathans.shift();
  world.leviathans.push(new Leviathan(x,y,name));
}
function seed(){
  for(let n=0;n<6;n++)founder((.16+.34*(n%3))*W,(n<3?.32:.68)*H,5);
  for(let n=0;n<60;n++)spore(random()*W,random()*H);
  whale(W*.74,H*.31,'Astraios');
  whale(W*.23,H*.7,'Thalassa');
  log('First light · six founding lineages');
  capture();
}
function capture(){
  // Rounded positions preserve the whole timeline with a bounded number of frames.
  const point=p=>[Math.round(p.x/W*1000),Math.round(p.y/H*1000)];
  world.frames.push({tick:world.tick,habitat:world.habitat,
    flock:world.boids.map(b=>[...point(b.pos),Math.round(b.vel.heading()*100),b.id]),
    giants:world.leviathans.map(b=>b.segments.map(point)),
    food:world.spores.map(s=>point(s.pos)),event:world.events[0]?.text});
  if(world.frames.length>480){
    world.frames=world.frames.filter((_,i)=>i%2===0);
    world.stride*=2;
  }
}
function disturbance(type){
  if(world.weather)return;
  world.weather={type,start:world.tick,end:world.tick+40*(type==='Eclipse'?24:12)};
  if(type==='Eclipse')world.spores=[];
  if(type==='Bloom')for(let i=0;i<60;i++)spore(random()*W,random()*H);
  log(type+' began');
  closePanel();
  paused=false;
  $('pause').textContent='Pause';
  say(type+' began');
  save();
}
function step(){
  world.tick++;
  if(world.weather && world.tick>=world.weather.end){
    log(world.weather.type+' ended');
    world.weather=null;
  }
  const weather=world.weather?.type;
  const bounds={width:W,height:H};
  if(weather!=='Eclipse' && world.spores.length<60 && random()<(weather==='Bloom'?.98:.24))spore(random()*W,random()*H);
  if(weather==='Bloom'&&world.tick%4===0&&world.spores.length<105){
    const a=world.tick*2.4,r=Math.min(W,H)*.42*(world.tick-world.weather.start)/480;
    spore(W/2+r*Math.cos(a),H/2+r*Math.sin(a));
  }
  for(const s of world.spores)s.update(bounds);
  for(const l of world.leviathans){
    const call=l.songTimer<=1; l.update(1,bounds);
    if(call){
      l.lastCall=world.tick;flash(l.pos.x,l.pos.y,palette[world.habitat][0],144);
      for(const b of world.boids){
        const d=b.pos.dist(l.pos);
        if(d>0&&d<155){
          b.vel.x+=(b.pos.x-l.pos.x)*3/d;b.vel.y+=(b.pos.y-l.pos.y)*3/d;
          flash(b.pos.x,b.pos.y,b.color,26);
        }
      }
    }
  }
  for(let i=world.boids.length-1;i>=0;i--){
    const b=world.boids[i];
    b.flock(world.boids,world.spores,world.leviathans,pointer,mode);
    b.update(1,bounds);
    if(weather==='Eclipse')b.energy-=.044;
    if(weather==='Solar flare'){
      const front=(world.tick-world.weather.start)/480;
      if(Math.abs(b.pos.x/W-front)<.05)b.energy-=.92/b.dna.maxSpeed*3;
    }
    for(let j=world.spores.length-1;j>=0;j--){
      const s=world.spores[j];
      if(b.pos.dist(s.pos)>13)continue;
      b.energy=Math.min(100,b.energy+18);
      if(s.isTextMemory){record(b.id).memory=s.text;log(nameOf(b)+' absorbed a memory',b.id);}
      if(speed<=2)audio.playChime(b.dna.pitchIdx,.035,clamp(2*b.pos.x/W-1,-1,1));
      world.spores.splice(j,1);flash(b.pos.x,b.pos.y,b.color,19);
      break;
    }
    if(b.energy<=0 || world.tick-record(b.id).born>=b.lifetime){
      world.boids.splice(i,1);
      die(b,b.energy>0?'old age':weather || 'starvation');
    }else if(b.energy>=90 && b.reproduceCooldown<=0 && world.boids.length<86){
      const child=b.reproduce();
      register(child,b.root,b);
      log(nameOf(child)+' born to #'+b.id,child.id);
      if(world.tick>=nextShot || focus===b.id)shot(child,'A new life in '+family(b).name+' · generation '+child.dna.generation);
    }
  }
  if(world.tick%world.stride===0)capture();
  if(directing && world.tick>=nextShot && world.boids.length){
    const b=world.boids[Math.floor(random()*world.boids.length)];
    shot(b,nameOf(b)+' · '+family(b).alive+' living relatives including this Aetherling');
  }
}
function resize(){
  W=innerWidth;H=innerHeight;
  ratio=Math.min(devicePixelRatio,1.6);
  canvas.width=W*ratio;canvas.height=H*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const sx=W/world.width,sy=H/world.height;
  for(const b of [...world.boids,...world.leviathans,...world.spores]){
    b.pos.x*=sx;b.pos.y*=sy;
    for(const p of b.segments||[]){p.x*=sx;p.y*=sy;}
    if(b.history)b.history=[];
  }
  world.width=W;world.height=H;
  backdrop=null;lastPaint=-1;
}
function hydrate(state){
  world=state;
  currentBiome=BIOMES[world.habitat];
  for(const [items,type] of [[world.boids,Aetherling],[world.spores,Spore],[world.leviathans,Leviathan]]){
    for(const item of items){
      Object.setPrototypeOf(item,type.prototype);
      for(const v of [item.pos,item.vel,item.acc,...(item.segments||[])])if(v)Object.setPrototypeOf(v,Vector.prototype);
    }
  }
  $('biome').value=world.habitat;
  resize();
}
function storageWarning(){
  storageFailed=true;
  $('invitation').textContent='Temporary world · this browser could not save the terrarium.';
  if(entered)say('Storage unavailable · this session is temporary.');
}
function save(){
  if(!db||!ready||!entered)return;
  try{
    const tx=db.transaction('world','readwrite');
    tx.objectStore('world').put(world,'current');
    tx.oncomplete=()=>{lastSaved=new Date().toLocaleTimeString();storageFailed=false;};
    tx.onabort=storageWarning;
  }catch{storageWarning();}
}
async function load(){
  try{
    const state=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('Aetheria-terrarium-2',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('world');
      req.onerror=reject;
      req.onsuccess=()=>{
        db=req.result;
        const read=db.transaction('world').objectStore('world').get('current');
        read.onerror=reject;
        read.onsuccess=()=>resolve(read.result);
      };
    });
    if(state?.version===1){
      hydrate(state);
      $('enter').querySelector('span').textContent='Return to terrarium';
      $('invitation').textContent=world.boids.length+' Aetherlings · '+timeText(seconds())+' of recorded life.';
    }else seed();
  }catch{seed();storageWarning();}
  ready=true;
  $('enter').disabled=false;
}


function halo(x,y,r,color){
  const light=ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);
  light.addColorStop(1,'transparent');
  ctx.fillStyle=light;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}
function dot(x,y,r,color){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function sea(habitat){
  if(backdrop?.habitat!==habitat){
    const sheet=document.createElement('canvas');
    sheet.width=canvas.width;sheet.height=canvas.height;
    const c=sheet.getContext('2d');
    c.scale(ratio,ratio);
    c.fillStyle=BIOMES[habitat].bg;c.fillRect(0,0,W,H);
    const tint=palette[habitat][0];
    const g=c.createRadialGradient(W*.74,H*.31,0,W*.74,H*.31,Math.max(W,H)*.8);
    g.addColorStop(0,tint+'38');g.addColorStop(.48,tint+'12');g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let i=0;i<Math.min(4500,W*H/340);i++){
      c.fillStyle='rgba(194,240,235,'+random()*.42+')';
      c.beginPath();c.arc(random()*W,random()*H,.15+random()**3,0,TAU);c.fill();
    }
    for(let i=0;i<17;i++){
      const x=W*(.16+.065*Math.sin(i*84)+i*.046),width=W*(.012+.043*Math.sin(i)**2);
      const beam=c.createLinearGradient(x,0,x-H*.29,H*.81);
      beam.addColorStop(0,tint+'09');beam.addColorStop(1,tint+'00');
      c.fillStyle=beam;c.beginPath();c.moveTo(x,0);c.lineTo(x+width,0);
      c.lineTo(x-H*.29+width*2,H*.81);c.lineTo(x-H*.29,H*.81);c.fill();
    }
    backdrop={sheet,habitat};
  }
  ctx.drawImage(backdrop.sheet,0,0,W,H);
}
function drift(t){
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(let i=1;i<=95;i++){
    const x=(W*(1+Math.sin(i*751))*.5+Math.cos(i+t*.12)*14);
    const y=((i*43.45-t*(2+i%8))%H+H)%H;
    const r=.7+.5*Math.sin(i*99+t);
    if(i%5===0)halo(x,y,r*10,'#86faef40');
    dot(x,y,r,'#b5ebd884');
  }
  ctx.restore();
}
// The landing portrait is built from moving ribs, translucent membranes and tendrils.
function medusa(x,y,scale,t,alpha){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(.43+Math.sin(t*.36)*.08);
  const breath=Math.sin(t*1.52);
  ctx.scale(scale*(1+.045*breath),scale*(1-.05*breath));
  ctx.globalAlpha=alpha;
  ctx.globalCompositeOperation='lighter';
  halo(0,5,280,'#0eb6bd28');
  for(let i=0;i<78;i++){
    const k=Math.cos(i*2.39),len=130+220*(.5+.5*Math.cos(i*31.7));
    const a=106*k;
    ctx.beginPath();
    for(let j=0;j<=70;j++){
      const u=j/70, v=j*len/70;
      const wave=30*Math.sin(v*.027-t*1.7+i*.23)+25*Math.sin(v*.015-t*.84);
      const px=a*(1-.5*u)+Math.sin(u*5+t+i*.08)*u*55+u*wave;
      const py=26+v+Math.sin(t+i)*u*12;
      ctx.lineTo(px,py);
      if(j%11===0&&i%4===0)ctx.rect(px,py,1.3,1.3);
    }
    const ink=ctx.createLinearGradient(0,20,0,len+30);
    ink.addColorStop(0,i%5?'#78edec80':'#ffc28ea0');
    ink.addColorStop(.55,i%5?'#408cbe56':'#ffaf794a');
    ink.addColorStop(1,'transparent');
    ctx.strokeStyle=ink;ctx.lineWidth=i%5?.7:1.55;ctx.stroke();
  }
  const cap=ctx.createLinearGradient(0,-143,0,63);
  cap.addColorStop(0,'#aae5e99a');cap.addColorStop(.32,'#26c8d133');
  cap.addColorStop(.8,'#08419a25');cap.addColorStop(1,'#dda37f42');
  ctx.fillStyle=cap;
  ctx.beginPath();ctx.moveTo(-145,20);
  ctx.bezierCurveTo(-144,-184,144,-184,145,20);
  ctx.bezierCurveTo(85,65,-85,65,-145,20);ctx.fill();
  for(let i=0;i<145;i++){
    const phase=i/145*TAU;
    ctx.beginPath();
    for(let j=0;j<=42;j++){
      const v=j/42,a=v*Math.PI/2;
      const ripple=1+.026*Math.cos(phase*18+t*1.5)*v*v;
      const px=145*Math.sin(a)*Math.cos(phase+.12*Math.sin(v*4+t))*ripple;
      const py=20-149*Math.cos(a)+Math.sin(phase)*32*v+v**5*6*Math.sin(phase*18+t);
      ctx.lineTo(px,py);
    }
    ctx.lineWidth=i%8?.58:1.45;
    ctx.strokeStyle=i%8?'#80eff528':'#91fdf98f';ctx.stroke();
  }
  for(let i=0;i<18;i++){
    ctx.beginPath();
    for(let j=0;j<=180;j++){
      const a=TAU*j/180;
      ctx.lineTo((144-i*.6)*Math.cos(a),20+34*Math.sin(a)+5*Math.sin(18*a+t)-i*.7);
    }
    ctx.lineWidth=.72;
    ctx.strokeStyle=i<3?'#ffe5b6c0':'#74d9f139';ctx.stroke();
  }
  halo(0,-15,73,'#ffb27b73');
  for(let i=0;i<7;i++){
    const a=TAU*i/7+t*.18;
    const px=42*Math.cos(a),py=-20+17*Math.sin(a);
    halo(px,py,16,'#ff9b5b75');
    dot(px,py,2.4,'#ffe0ab');
  }
  ctx.restore();
}
function cover(t){
  sea('deepCosmos');
  drift(t);
  const tall=W/H<.8;
  const s=Math.min(W/(tall?480:900),H/(tall?930:620));
  medusa(W*.93,H*.72,s*.26,t+4,.4);
  medusa(W*.55,H*.085,s*.22,t+2,.28);
  medusa(W*(tall?.58:.755)+Math.sin(.36*t)*12,H*(tall?.245:.36)+Math.cos(t*.55)*15,s,t,.97);
  if(!tall)medusa(.46*W,.84*H,s*.33,t+8,.38);
}
const forms=[
 ['Moon jellies','Contract their bells to pulse forward, then coast.'],
 ['Sun darts','Sprint toward nearby food in short bursts.'],
 ['Ribbon rays','Bank together in schools, matching their kin.'],
 ['Petal stars','Turn in widening spirals between meals.'],
 ['Glass moths','Weave from side to side on each wingbeat.'],
 ['Fern dragons','Share energy with hungry relatives nearby.']
];
const sprites=new Map();
function portrait(tone,tint){
 const key=tone+tint;
 if(sprites.has(key))return sprites.get(key);
 const a=document.createElement('canvas');a.width=a.height=192;
 const c=a.getContext('2d');c.translate(96,96);c.scale(3,3);
 const glow=c.createRadialGradient(0,0,0,0,0,30);
 glow.addColorStop(0,tint+'98');glow.addColorStop(.38,tint+'34');glow.addColorStop(1,tint+'00');
 c.fillStyle=glow;c.fillRect(-32,-32,64,64);
 function ink(d,fill='00',stroke='bb',w=.65){
   const p=new Path2D(d);c.fillStyle=tint+fill;c.fill(p);c.strokeStyle=tint+stroke;c.lineWidth=w;c.stroke(p);
 }
 function pearl(x,y,r,col='#fffde9'){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 for(let side of [-1,1]){
 c.save();c.scale(1,side);
 switch(tone){
 case 0:
  for(let i=0;i<4;i++)ink('M-2 '+i*2+' q-5 -3 -10 0 t-'+(14-i*3)+' -1','00','aa',.45);
  ink('M-3 0 Q-6 3 -3 5 Q-6 8 -3 10 C6 11 11 6 11 0','65','ff',1);
  ink('M-3 5 Q7 7 11 0 M-3 9 Q8 9 11 0');pearl(1,3,1);break;
 case 1:
  ink('M15 0 L-12 6 L-6 1 L-22 0','aa','ff');
  ink('M4 1 L-9 10 L-5 4','48');pearl(-10,5,.9);break;
 case 2:
  ink('M10 0 C8 7 1 11 -9 16 Q-4 9 -9 4 L-19 0','72','ff');
  for(let i=0;i<4;i++)ink('M5 0 Q1 '+(4+i)+' -7 '+(5+i*3),'00','a0',.46);
  ink('M0 0 L-28 0');pearl(5,2,.75);break;
 case 3:
  for(let i=0;i<3;i++){
   c.rotate(Math.PI/3);
   ink('M0 0 Q7 -8 14 0 Q7 6 0 0 M3 0 L12 0','61','da');
   pearl(12,0,1.1);
  }break;
 case 4:
  ink('M0 0 Q-6 13 10 16 Q15 8 0 0 M0 0 Q-16 0 -12 12 Q-3 11 0 0','64','ff');
  ink('M0 0 L10 16 M0 0 L-12 12 L-18 17 M4 0 Q8 6 13 6');
  pearl(7,11,1.7);pearl(-8,8,1);break;
 case 5:
  ink('M11 0 L-21 0','00','ff',1.4);
  for(let i=0;i<6;i++){
   ink('M'+(7-4*i)+' 0 q-2 -1 -9 '+(10-i)+' q8 -1 9 -'+(10-i),'83','e0');
   pearl(6-4*i,0,1.45);
  }
  ink('M8 0 Q8 6 15 7');break;
 }
 c.restore();
 }
 pearl(tone===3?0:4,0,2.4);pearl(tone===3?0:4,0,1,tint);
 sprites.set(key,a);return a;
}
function specimen(el,tone,color){
 const icon=portrait(tone,color).cloneNode();
 icon.className='specimen';icon.getContext('2d').drawImage(portrait(tone,color),0,0);
 el.prepend(icon);
}
function swim(b,habitat,x,y,angle,t){
 const tone=family(b).tone, color=palette[habitat][tone];
 const wave=Math.sin(t*6+b.id);
 const s=(W<600?.73:.93)*(.72+.28*b.dna.wingScale);
 ctx.save();ctx.translate(x,y);
 ctx.rotate(tone===3?t*.85+b.id:angle);
 ctx.scale(s*(tone===0?1+.16*wave:1),s*(1+wave*[.21,.06,.24,.05,.48,.12][tone]));
 ctx.drawImage(portrait(tone,color),-32,-32,64,64);ctx.restore();
}
const flashes=[];
function flash(x,y,color,r=24){
 if(flashes.length>=38)flashes.shift();
 flashes.push({x,y,color,r,t:world.tick});
}
function ripples(){
 for(let i=flashes.length-1;i>=0;i--){
  const f=flashes[i],u=(world.tick-f.t)/38;
  if(u>=1||u<0){flashes.splice(i,1);continue}
  ctx.globalAlpha=(1-u)**2;ctx.strokeStyle=f.color;ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(f.x,f.y,3+f.r*Math.sqrt(u),0,TAU);ctx.stroke();
  for(let k=0;k<6;k++)dot(f.x+f.r*u*Math.cos(k*1.047),f.y+f.r*u*Math.sin(k*1.047),1.25,f.color);
 }
 ctx.globalAlpha=1;
}
// One neighbour pass for separation, alignment, cohesion and social behaviour.
function instincts(b){
 let sx=0,sy=0,vx=0,vy=0,cx=0,cy=0,n=0,kin=null,nearest=1600;
 const tone=family(b).tone;
 for(const other of world.boids){
  const x=other.pos.x-b.pos.x,y=other.pos.y-b.pos.y,d=x*x+y*y;
  if(d>6400||!d)continue;
  if(d<700){sx-=x/d;sy-=y/d}
  const sibling=other.root===b.root;
  if(sibling&&d<nearest){kin=other;nearest=d}
  if(!sibling&&d>2200)continue;
  const w=sibling?(tone===2?6:3):.45;
  vx+=other.vel.x*w;vy+=other.vel.y*w;cx+=x*w;cy+=y*w;n++;
 }
 function steer(x,y,m){
  const length=Math.sqrt(x*x+y*y);if(!length)return;
  x=x*b.maxSpeed/length-b.vel.x;y=y*b.maxSpeed/length-b.vel.y;
  const f=m*Math.min(1,b.maxForce/Math.sqrt(x*x+y*y));
  b.acc.x+=x*f;b.acc.y+=y*f;
 }
 steer(sx,sy,1.85);
 if(n){steer(vx,vy,b.dna.affinity*(tone===2?1.7:.78));steer(cx,cy,b.dna.affinity*.67)}
 const beat=Math.sin(seconds()*6+b.id);
 const food=b.seekClosestSpore(world.spores);
 const seeking=food.x||food.y;
 b.applyForce(food.mult(b.energy>83?.78:1.88));
 b.applyForce(b.avoidPredators(world.leviathans).mult(3));
 let turn=.013*Math.sin(seconds()*1.7+b.id);
 b.behaviour=seeking?'Foraging':'Drifting';
 if(tone===0){
  b.vel.mult(beat>.55?1.095:.952);b.behaviour=beat>.55?'Pulsing':'Coasting';
 }else if(tone===1&&seeking&&(world.tick+b.id*7)%86<18){
  b.vel.mult(1.13);b.acc.mult(1.7);b.behaviour='Darting';
 }else if(tone===2&&kin){b.behaviour='Schooling'}
 else if(tone===3&&!seeking){turn=.065+.05*beat;b.behaviour='Spiralling'}
 else if(tone===4){turn=.112*beat;b.behaviour='Weaving'}
 else if(tone===5&&kin&&kin.energy<52&&b.energy>68&&world.tick%32===0){
  b.energy-=9;kin.energy+=9;flash(kin.pos.x,kin.pos.y,b.color,38);b.shared=world.tick;
 }
 if(world.tick-b.shared<30)b.behaviour='Sharing energy';
 const x=b.vel.x;b.vel.x-=b.vel.y*turn;b.vel.y+=x*turn;
 if(world.weather?.type==='Eclipse'&&kin){steer(kin.pos.x-b.pos.x,kin.pos.y-b.pos.y,.95);b.behaviour='Huddling'}
 if(world.weather?.type==='Solar flare'&&Math.abs(b.pos.x/W-(world.tick-world.weather.start)/480)<.105){
   b.acc.x+=.38;b.behaviour='Fleeing the flare';
 }
}


function spectacle(c,type,w,h,u,mini=false){
 c.save();
 const x=w*(mini?.5:u),y=h*.48,r=Math.min(w,h)*(mini?.205:.118);
 const strength=mini?1:Math.min(1,u*7,(1-u)*7);
 c.globalAlpha=strength;
 function mist(a,b,r,stops){
  const g=c.createRadialGradient(a,b,0,a,b,r);
  for(const [k,col] of stops)g.addColorStop(k,col);
  c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
 }
 if(type==='Eclipse'){
   c.fillStyle='#060319ba';c.fillRect(0,0,w,h);
   c.translate(w*.5,y);c.rotate(u*.8);
   mist(0,0,4*r,[[0,'#ffecdb'],[.25,'#ffc091'],[.29,'#fa917892'],[.47,'#8641d54a'],[1,'#4822af00']]);
   c.beginPath();
   for(let i=0;i<130;i++){
    const a=TAU*i/130,k=r*(1.08+.68*Math.sin(i*78+u*5)**8);
    c.moveTo(r*Math.cos(a),r*Math.sin(a));c.lineTo(k*Math.cos(a),k*Math.sin(a));
   }
   c.strokeStyle='#ffcb994a';c.lineWidth=.8;c.stroke();
   c.beginPath();c.arc(0,0,r*(.95+.025*Math.sin(u*19)),0,TAU);c.fillStyle='#070619';c.fill();c.strokeStyle='#fff7c0';c.lineWidth=1.5;c.stroke();
 }else if(type==='Solar flare'){
   const length=mini?w*.46:w*.14;
   const band=c.createLinearGradient(x-length,0,x+length,0);
   for(const [i,col] of [[0,'#ff450000'],[.32,'#fc451540'],[.5,'#ff9033a0'],[.63,'#ff510048'],[1,'#ff510000']])band.addColorStop(i,col);
   c.fillStyle=band;c.fillRect(x-length,0,length*2,h);
   for(let j=0;j<14;j++){
    c.beginPath();
    for(let i=0;i<=52;i++){
     const a=i/52;
     c.lineTo(x+length*(.15*Math.sin(10*a+u*16)+.078*Math.cos(23*a+u*23)+.018*(j-7)*Math.sin(38*a+j*2+u*22)),a*h);
    }
    c.strokeStyle=j===7?'#fff5b9':'#ffb45568';c.lineWidth=j===7?1.8:.7;c.stroke();
   }
   c.fillStyle='#ffcf91';
   for(let i=0;i<72;i++)c.fillRect(x+.7*length*Math.sin(i*173+u*6),h*((i*.618+u*.36)%1),i%5+1,1);
 }else{
   const a=w*.5,b=h*.5;
   mist(a,b,r*3.4,[[0,'#f1ffab99'],[.33,'#21e4ae55'],[1,'#00998800']]);
   c.translate(a,b);c.rotate(u*2);
   for(let i=0;i<18;i++){
    c.rotate(TAU/18);c.beginPath();
    const k=r*(1.1+.44*Math.sin(i*8+u*7))*(mini?1:1+u*2);
    c.moveTo(0,0);c.bezierCurveTo(k*.7,-k*.31,k*.91,-k*.18,k,0);
    c.quadraticCurveTo(k*.47,k*.24,0,0);c.fillStyle='#87ffbe12';c.fill();c.strokeStyle='#b8ffbd66';c.lineWidth=.72;c.stroke();
    c.beginPath();c.arc(k,0,mini?1.4:2.4,0,TAU);c.fillStyle='#e3ffb0';c.fill();
   }
 }
 c.restore();
}
function weatherPanel(){
 openPanel('weather','Disturbances');
 if(world.weather)node('p',world.weather.type+' is unfolding. Let it pass before starting another.');
 for(const [type,desc,duration,col] of [
  ['Eclipse','Food vanishes. Kin huddle as energy drains.',24,'#c7b5ff'],
  ['Solar flare','A wall of heat sweeps east. Slow swimmers risk burns.',12,'#ffc38e'],
  ['Bloom','A flowering current releases a rush of food.',12,'#94faca']]){
  const el=action('',()=>disturbance(type));el.className='omen';el.disabled=!!world.weather;
  el.style.setProperty('--tone',col);
  const a=node('canvas','',el);a.width=192;a.height=220;
  spectacle(a.getContext('2d'),type,192,220,.5,true);
  const box=node('div','',el);node('small',duration+' seconds',box);node('strong',type,box);node('div',desc,box);
 }
}
function leviathan(l,t){
 const p=l.segments;
 const color=palette[world.habitat][l.name==='Thalassa'?4:0];
 ctx.save();
 for(let side of [-1,1]){
  for(let strand=0;strand<5;strand++){
   ctx.beginPath();
   for(let i=0;i<p.length;i++){
    const v=p[i],q=p[i?i-1:1],dx=q.x-v.x,dy=q.y-v.y,len=Math.sqrt(dx*dx+dy*dy)||1;
    const r=(strand+1)*side*(1-i/21)*(3.1+Math.sin(i*.62-t*3))*(i?1:0)+Math.sin(i*.61-t*3)*i*.25;
    ctx.lineTo(v.x-dy*r/len,v.y+dx*r/len);
   }
   ctx.strokeStyle=color+(strand===4?'ac':'55');ctx.lineWidth=.85;ctx.stroke();
  }
 }
 for(let i=1;i<p.length;i++)dot(p[i].x,p[i].y,(1-i/19)*(2+.9*Math.cos(i-t*4)),color);
 const a=p[0];halo(a.x,a.y,64,color+'52');
 ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.y-p[1].y,a.x-p[1].x));
 const sy=1+.13*Math.cos(t*3);
 ctx.scale(1,sy);
 for(let i=-5;i<=5;i++){
  ctx.beginPath();ctx.moveTo(-25,i*4.4);ctx.bezierCurveTo(-10,i*5.2,12,i*3,13,0);
  ctx.strokeStyle=color+(Math.abs(i)===5?'ec':'77');ctx.stroke();
 }
 dot(0,0,4,'#fff5d9');ctx.restore();
 ctx.fillStyle='#e5fffaab';ctx.font='italic 12px Georgia';ctx.fillText(l.name,a.x+21,a.y-15);
}
function traces(){
 ctx.lineWidth=.84;
 for(const b of world.boids){
  const h=b.history;
  ctx.beginPath();
  for(let i=0;i<h.length;i+=2){
    const p=h[i],q=h[i-2];
    if(!q||Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>26)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
  }
  ctx.strokeStyle=b.color+'62';ctx.stroke();
 }
}


function drawWorld(){
  sea(world.habitat);
  drift(seconds());
  const tint=palette[world.habitat][0];
  for(let i=0;i<24;i++){
    const side=i%2?1:-1,x=(side>0?0:W)+side*W*.23*Math.sin(i*93)**4;
    const h=(.055+.16*Math.cos(i*25.8)**4)*H;
    const t=seconds()*.52+i*5,lean=side*17+Math.sin(t)*13;
    ctx.strokeStyle=tint+'26';ctx.lineWidth=.85;ctx.beginPath();
    for(let j=0;j<=16;j++){
      const v=j/16,px=x+v*(lean+12*Math.sin(v*5+t)),py=H-h*v;
      ctx.lineTo(px,py);
      if(j>2){
        const w=(j%2?1:-1)*(1-v*.83)*h*.16;
        ctx.quadraticCurveTo(px+w,py-4,px+w,py-Math.abs(w));
        ctx.quadraticCurveTo(px+w*.25,py-6,px,py);
      }
    }
    ctx.fillStyle=tint+'07';ctx.fill();ctx.stroke();
    dot(x+lean+12*Math.sin(5+t),H-h,1.3,tint+'77');
  }
  const subject=living(directing?focus:tracking);
  const zoom=subject&&!world.weather?(W<600?1.55:2.1):1;
  camera.zoom+=(zoom-camera.zoom)*.065;
  const z=camera.zoom;
  const center=panel && W>740 ? (W-350)/2:W/2;
  const left=subject?clamp(center-subject.pos.x*z,W*(1-z),0):0;
  const top=subject?clamp(H*.47-subject.pos.y*z,H*(1-z),0):0;
  camera.x+=(left-camera.x)*.13;
  camera.y+=(top-camera.y)*.13;
  ctx.save();
  ctx.translate(camera.x,camera.y);ctx.scale(z,z);
  if(world.weather)spectacle(ctx,world.weather.type,W,H,(world.tick-world.weather.start)/(world.weather.end-world.weather.start));
  traces();ripples();
  for(const s of world.spores)s.draw(ctx);
  for(const l of world.leviathans)leviathan(l,seconds());
  for(const b of world.boids){
    swim(b,world.habitat,b.pos.x,b.pos.y,b.vel.heading(),seconds());
    if(b===subject || b.id===chosen){
      ctx.strokeStyle='#ffdda5df';ctx.lineWidth=.85;
      ctx.beginPath();ctx.arc(b.pos.x,b.pos.y,14,0,TAU);ctx.stroke();
    }
  }
  if(pointer.active){
    ctx.strokeStyle='#ffffff60';ctx.beginPath();
    ctx.arc(pointer.x,pointer.y,mode==='graviton'?90:mode==='scatter'?70:14,0,TAU);ctx.stroke();
  }
  ctx.restore();
}
function drawFrame(f){
  sea(f.habitat);
  for(const [x,y] of f.food)dot(x*W/1000,y*H/1000,1.7,BIOMES[f.habitat].foodColor);
  for(const path of f.giants){
    ctx.strokeStyle=BIOMES[f.habitat].whaleColor;ctx.lineWidth=4;
    ctx.beginPath();
    for(const [x,y] of path)ctx.lineTo(x*W/1000,y*H/1000);
    ctx.stroke();
  }
  for(const [x,y,angle,id] of f.flock){
    swim(record(id),f.habitat,x*W/1000,y*H/1000,angle/100,f.tick/40);
  }
  $('cursorTime').textContent=timeText(f.tick/40);
  $('replay').querySelector('p').textContent=f.flock.length+' Aetherlings · '+f.event;
}

function node(tag,text,parent=detail){
  const n=document.createElement(tag);
  n.textContent=text;
  parent.append(n);
  return n;
}
function action(text,fn,parent=detail){
  const b=node('button',text,parent);
  b.onclick=fn;
  if(parent===detail)b.className='wide';
  return b;
}
let displayedRoot, treeVersion;
function openPanel(key,label){
  treeVersion=world.serial*100+world.boids.length;
  panel=key;
  chosen=null;
  $('heading').textContent=label;
  detail.replaceChildren();
  aside.hidden=false;
  aside.scrollTop=0;
}
function closePanel(){
  panel='';chosen=null;aside.hidden=true;
}
$('close').onclick=closePanel;
function relatives(r){
  const list=[];
  const stack=[...r.children];
  while(stack.length){
    const child=record(stack.pop());
    list.push(child);
    stack.push(...child.children);
  }
  return list;
}
function member(r,parent=detail){
  const label=nameOf(r)+' · G'+r.dna.generation+(r.death!==null?' †':'');
  const b=action(label,()=>inspect(r.id),parent);
  if(r.death!==null)b.classList.add('dead');
}
let shownChildren=0, shownDeath=null;
function stats(){
  if(!chosen)return;
  const r=record(chosen),b=living(chosen);
  if(shownChildren!==r.children.length||shownDeath!==r.death){
    const y=aside.scrollTop;
    inspect(chosen);
    aside.scrollTop=y;
    return;
  }
  const descendants=relatives(r);
  $('progeny').textContent=r.children.length+' children · '+descendants.length+' descendants · '+descendants.filter(c=>c.death===null).length+' living';
  $('thought').hidden=!r.memory;
  $('thought').textContent=r.memory?'Memory · “'+r.memory+'”':'';
  const age=timeText(((r.death??world.tick)-r.born)/40);
  $('vital').textContent=b?'Age '+age+' · '+Math.floor(b.energy)+'% energy · '+(b.behaviour||'Drifting'):
    'Fossil · lived '+age+' · '+r.cause;
}
function inspect(id){
  const r=record(id);
  if(!r)return;
  openPanel('life',nameOf(r));chosen=id;
  const tone=family(r).tone;
  const portraitBox=node('div','');portraitBox.className='portraitBox';
  specimen(portraitBox,tone,palette[world.habitat][tone]);
  const desc=node('div','',portraitBox);node('strong',forms[tone][0],desc);node('div',forms[tone][1],desc);
  node('small','Generation '+r.dna.generation+' · born '+timeText(r.born/40));
  node('p','').id='vital';
  if(living(id))action(tracking===id?'Release camera':'Follow this life →',()=>{
    directing=false;tracking=tracking===id?null:id;
    closePanel();
    if(tracking)say('Following '+nameOf(r)+' · tap empty space to release');
  });
  node('p','').id='progeny';
  node('p','').id='thought';
  shownChildren=r.children.length;shownDeath=r.death;stats();
  node('h3',r.parent?'Traits · change from parent':'Founding traits');
  for(const [key,name] of Object.entries(traits)){
    const row=node('div','');row.className='row';
    node('span',name,row);
    const precision=key==='pitchIdx'?0:3;
    const value=r.dna[key];
    const delta=r.parent?value-record(r.parent).dna[key]:0;
    const sign=delta>0?'+':'';
    node('span',(value+(key==='pitchIdx'?1:0)).toFixed(precision)+(r.parent?'  ('+sign+delta.toFixed(precision)+')':''),row);
  }
  node('h3','Family tree');
  if(r.parent)member(record(r.parent));
  const tree=node('ul','');tree.className='tree';
  const self=node('li',nameOf(r),tree);
  if(r.children.length){
    const branch=node('ul','',self);branch.className='tree';
    for(const child of r.children)member(record(child),node('li','',branch));
  }
  action('Whole lineage →',()=>lineage(r.root));
  action('All lineages',archive);
}
function lineage(root){
  displayedRoot=root;
  const f=world.families[root];
  openPanel('tree',f.name);
  const blurb=node('div','');blurb.className='portraitBox';specimen(blurb,f.tone,palette[world.habitat][f.tone]);node('div',forms[f.tone].join(' · '),blurb);
  node('p',f.total+' recorded · '+f.alive+' alive · † fossil');
  if(f.extinct!=null)node('p','Extinct at '+timeText(f.extinct/40));
  function branch(id,parent,depth){
    const r=record(id);
    const item=node('li','',parent);
    member(r,item);
    if(!r.children.length)return;
    if(depth===5){
      action('Continue branch →',()=>inspect(id),item);
      return;
    }
    const leaves=node('ul','',item);leaves.className='tree';
    for(const child of r.children)branch(child,leaves,depth+1);
  }
  const tree=node('ul','');tree.className='tree';
  branch(root,tree,0);
  action('All lineages',archive);
}
function archive(){
  openPanel('archive','Lineages');
  const families=Object.values(world.families);
  node('p','Each lineage begins with one founder. Select a branch to compare inherited traits.');
  for(const extinct of [false,true]){
    node('h3',extinct?'Fossil record':'Living lineages');
    const group=families.filter(f=>!f.alive===extinct).reverse();
    if(!group.length)node('p',extinct?'No lineages have died out.':'Choose Swarm and tap the water to start a new lineage.');
    for(const f of group){
      const b=action(f.name,()=>lineage(f.root));
      b.style.color=palette[world.habitat][f.tone];
      b.classList.add('species');specimen(b,f.tone,b.style.color.startsWith('#')?b.style.color:palette[world.habitat][f.tone]);
      node('em',forms[f.tone][0],b);
      node('span',extinct?'† '+timeText(f.extinct/40):f.alive+' / '+f.total,b);
    }
  }
}
function historyPanel(){
  openPanel('history','History');
  node('small',timeText(seconds())+' · '+world.serial+' lives');
  node('p','Time-lapse uses recorded positions. Older frames are sampled more sparsely as the world ages.');
  action('Play time-lapse →',startReplay);
  node('h3','Recent events');
  for(const event of world.events.slice(0,100)){
    const label=timeText(event.tick/40)+'  '+event.text;
    if(event.id)action(label,()=>inspect(event.id));
    else node('p',label);
  }
}
const slider=$('replay').querySelector('input');
function startReplay(){
  if(world.frames.at(-1)?.tick!==world.tick)capture();
  replay={playing:true,last:performance.now()};
  slider.max=world.frames.length-1;
  slider.value=0;
  $('play').textContent='Pause';
  closePanel();
  $('hud').hidden=true;$('replay').hidden=false;
}
function stopReplay(){
  replay=null;lastPaint=-1;
  $('replay').hidden=true;$('hud').hidden=false;
}
$('live').onclick=stopReplay;
$('play').onclick=()=>{
  if(slider.value===slider.max)slider.value=0;
  replay.playing=!replay.playing;
  $('play').textContent=replay.playing?'Pause':'Play';
};
slider.oninput=()=>{replay.playing=false;$('play').textContent='Play';};
function help(){
  openPanel('help','Field guide');
  node('p','Select a creature to see its ancestry. Drag Feed to leave food, or hold Gather and Scatter to steer the flock. Tap Swarm to start a family or Giant to call a Leviathan.');
  node('p','Aetherlings inherit traits from a single parent. Food restores energy. Adults can reproduce at 90% energy, up to 86 living creatures. Fast swimmers spend more energy. Flocking controls how strongly offspring seek and align with neighbours.');
  node('p','A memory becomes a luminous spore and calls a named giant. The Aetherling that eats it keeps the words in its record.');
  node('p','Follow a life to stay with its descendants when it dies. Director follows births and living families. Space pauses. H hides the interface. Escape closes a view.');
  node('p',storageFailed?'Storage unavailable.':lastSaved?'Saved locally at '+lastSaved:'Saves automatically in this browser.');
  action('Save now',()=>{save();say('Saving this world…');});
  action('Start a new world…',()=>{
    openPanel('reset','Start again?');
    node('p','This replaces the current world, memories, family trees and time-lapse in this browser.');
    action('Keep this world',closePanel);
    action('Replace world',()=>{
      flashes.length=0;lastPaint=-1;world=emptyWorld();changeBiome('deepCosmos');seed();
      tracking=null;directing=false;closePanel();paused=false;speed=1;
      $('speed').textContent='1×';$('pause').textContent='Pause';
      $('caption').hidden=true;save();
    });
  });
  node('h3','Gauransh Bansal');
  const links=node('div','');links.className='row';
  for(const [label,url] of [['LinkedIn','https://www.linkedin.com/in/gauransh-bansal-a71223239/'],['GitHub','https://github.com/gauranshbansal']]){
    const a=node('a',label+' ↗',links);a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  }
}
$('help').onclick=help;
$('archive').onclick=archive;
$('history').onclick=historyPanel;
$('weather').onclick=weatherPanel;
function changeBiome(key){
  world.habitat=key;currentBiome=BIOMES[key];$('biome').value=key;
  for(const b of world.boids)b.color=colorOf(b);
  for(const l of world.leviathans)l.color=currentBiome.whaleColor;
  log('Entered '+currentBiome.name);
}
for(const [key,habitat] of Object.entries(BIOMES))$('biome').add(new Option(habitat.name,key));
$('biome').onchange=e=>changeBiome(e.target.value);
$('memory').onsubmit=e=>{
  e.preventDefault();
  const field=e.target.querySelector('input'),text=field.value.trim();
  if(!text)return;
  spore(W/2,H/2,text);whale(W/2,H/2,text.slice(0,12));
  log('Memory released · '+text);say('“'+text+'”');
  audio.playChime(6,.08);
  field.value='';field.blur();save();
};
$('sound').onclick=()=>{
  if(!audio.ctx)audio.init();
  else audio.toggleMute();
  const on=!!audio.ctx&&!audio.isMuted;
  $('sound').setAttribute('aria-pressed',on);
  $('sound').querySelector('span').textContent=on?'Sound on':'Sound off';
};
$('speed').onclick=()=>{
  const rates=[1,2,4,.5];speed=rates[(rates.indexOf(speed)+1)%rates.length];
  $('speed').textContent=speed+'×';
};
$('pause').onclick=()=>{
  paused=!paused;$('pause').textContent=paused?'Resume':'Pause';
};
$('film').onclick=()=>{
  closePanel();tracking=null;directing=!directing;nextShot=0;focus=null;
  if(directing && paused)$('pause').click();
  say(directing?'Director · following the flock':'Wide view');
};
function zen(on){
  $('hud').hidden=on;$('sound').hidden=on;$('restoreHud').hidden=!on;
}
$('zen').onclick=()=>zen(true);
$('restoreHud').onclick=()=>zen(false);
$('enter').onclick=()=>{
  if(!ready)return;
  entered=true;$('cover').hidden=true;$('hud').hidden=false;
  if(!world.boids.length)say('Choose Swarm and tap the water to seed life.');
  save();saveTimer=setInterval(save,12000);
};
const tools=[['feed','✧','Feed'],['graviton','◎','Gather'],['scatter','↗','Scatter'],['swarm','⁂','Swarm'],['giant','∿','Giant']];
for(const [key,symbol,label] of tools){
  const btn=action('',()=>{
    mode=key;closePanel();
    for(const b of $('dock').children)b.setAttribute('aria-pressed',btn===b);
  },$('dock'));
  node('b',symbol,btn);node('span',label,btn);
  btn.setAttribute('aria-label',label);
  btn.setAttribute('aria-pressed',mode===key);
}
function point(e){
  pointer.x=(e.clientX-camera.x)/camera.zoom;
  pointer.y=(e.clientY-camera.y)/camera.zoom;
}
canvas.onpointerdown=e=>{
  if(!entered||replay||!e.isPrimary)return;
  if($('hud').hidden){zen(false);return;}
  if(panel){closePanel();return;}
  point(e);
  const {x,y}=pointer;
  const near=world.boids.filter(b=>b.pos.dist(pointer)<23/camera.zoom).sort((a,b)=>a.pos.dist(pointer)-b.pos.dist(pointer))[0];
  if(near&&mode==='feed'){inspect(near.id);audio.playChime(near.dna.pitchIdx,.08);return;}
  if(tracking || directing){tracking=null;directing=false;return;}
  canvas.setPointerCapture(e.pointerId);pointer.active=true;
  if(mode==='feed'){spore(x,y);flash(x,y,'#b3ffea',66);}
  if(mode==='swarm'){
    if(world.boids.length>=86){say('Population at capacity');return;}
    const b=founder(x,y,Math.min(7,86-world.boids.length));
    say(family(b).name+' emerged');audio.playChime(6,.08);
  }
  if(mode==='giant'){whale(x,y,'Orion');audio.playLeviathanSong(0);}
};
canvas.onpointermove=e=>{
  if(!pointer.active||!e.isPrimary)return;
  const d=Math.hypot((e.clientX-camera.x)/camera.zoom-pointer.x,(e.clientY-camera.y)/camera.zoom-pointer.y);
  if(mode==='feed'&&d<12)return;
  point(e);if(mode==='feed')spore(pointer.x,pointer.y);
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{pointer.active=false;};
window.addEventListener('keydown',e=>{
  if(e.target.matches('input,select')||e.repeat)return;
  if(!entered){if(e.key==='Enter')$('enter').click();return;}
  if(e.key==='Escape'){
    if(replay)stopReplay();
    else if(panel)closePanel();
    else {zen(false);tracking=null;directing=false;}
  }
  if(e.code==='Space'){e.preventDefault();$(replay?'play':'pause').click();}
  if(!replay&&e.key.toLowerCase()==='h')zen(!$('hud').hidden);
});
window.addEventListener('resize',resize);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
let lastPaint=-1,previous=0,accumulator=0,hudUpdate=0;
function animate(now){
  const elapsed=Math.min(100,now-previous);previous=now;
  if(!entered){
    if(lastPaint===-1||(!reduced.matches&&now-lastPaint>31)){
      cover(reduced.matches?0:now/1000);lastPaint=now;
    }
  }
  else if(replay){
    if(replay.playing && now-replay.last>100){
      replay.last=now;
      slider.value=+slider.value+1;
      if(slider.value===slider.max){replay.playing=false;$('play').textContent='Play';}
    }
    drawFrame(world.frames[+slider.value]);
  }else{
    if(!paused){
      accumulator+=elapsed*speed;
      const steps=Math.min(8,Math.floor(accumulator/25));
      accumulator%=25;
      for(let i=0;i<steps;i++)step();
    }
    // Avoid painting identical frames on fast displays while still animating camera moves.
    const paintKey=[world.tick,world.habitat,world.spores.length,world.serial,world.leviathans.length,W,H,chosen,panel,world.weather?.type].join('|');
    if(lastPaint!==paintKey||tracking||directing||camera.zoom>1.001||pointer.active){
      drawWorld();lastPaint=paintKey;
    }
    if(now>cueUntil)$('caption').hidden=true;
    if(now>hudUpdate){
      hudUpdate=now+250;
      $('counts').textContent=world.boids.length+' Aetherlings · '+world.leviathans.length+' giants · '+timeText(seconds());
      $('weather').textContent=world.weather?world.weather.type+' '+Math.ceil((world.weather.end-world.tick)/40)+'s':'Disturbances';
      $('film').setAttribute('aria-pressed',directing);
      if(['tree','archive','life'].includes(panel)&&treeVersion!==world.serial*100+world.boids.length){
        const y=aside.scrollTop;
        if(panel==='tree')lineage(displayedRoot);
        else if(panel==='archive')archive();
        else inspect(chosen);
        aside.scrollTop=y;
      }else if(panel==='life')stats();
    }
  }
  requestAnimationFrame(animate);
}
$('enter').disabled=true;
resize();load();requestAnimationFrame(animate);



})();
