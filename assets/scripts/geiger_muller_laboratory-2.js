    /* =========================================================================
       GEIGER-MÜLLER VIRTUAL PHYSICS LABORATORY ENGINE
       Coupled Electrostatic, Townsend Avalanche, UV Feedback & Space Charge
       ========================================================================= */

    const CHAMBER = {
      anodeRadius_mm: 0.05,     // a (anode wire radius)
      cathodeRadius_mm: 10.0,   // b (cathode inner cylinder radius)
      length_mm: 80.0,          // tube active length
      windowThickness_mg_cm2: 1.5 // mica entrance window thickness
    };

    // Global Simulation State
    const sim = {
      voltage: 900,            // Applied high voltage (V)
      gas: 'argon',            // Fill gas
      quenchType: 'halogen',   // 'halogen', 'alcohol', 'none'
      quenchFraction: 0.10,    // 10%
      pressure_atm: 0.10,      // Gas pressure in atm
      radiationType: 'beta',   // 'beta', 'gamma', 'alpha', 'background'
      sourceActivity_kBq: 35,  // Source activity
      sourceDistance_cm: 5.0,  // Distance to entrance window
      timeDilation: 1.0,       // Simulation speed multiplier

      // Source Mode State: 'single' (Strict Manual) vs 'natural' (Continuous Poisson Stochastic)
      sourceMode: 'single',
      manualSingleMode: true,

      // Detector Dynamic Internal State
      state: 'READY',          // 'READY', 'AVALANCHE', 'DISCHARGE', 'DEAD', 'RECOVERY'
      deadTime_us: 68.5,       // Current calculated dead time
      recoveryTime_us: 140.0,  // Recovery duration
      stateTimer_us: 0,        // Elapsed time in current non-ready state
      pulseGeneratedInThisEvent: false,
      avalancheElectronsInEvent: 0,
      
      // Space Charge Sheath Properties
      spaceChargeCount: 0,     // Number of uncollected positive ions
      spaceChargeRadius_mm: 0.1, // Current expanding radial position of positive ion sheath
      spaceChargeScreening: 0.0,// Factor by which space charge suppresses near-anode E field
      
      // Scaler & Metrics
      totalCounts: 0,
      recentPulses: [],
      pulseHeight: 0,
      audioEnabled: true,

      // Live Oscilloscope History Buffer
      scopeBuffer: new Float32Array(300),
      scopeIndex: 0,

      // Guided Experiment State
      guidedExperimentActive: false,
      guidedExperimentStep: 1,
      guidedStep2Animating: false,
      guidedStep2Progress: 0,
      inspectorActive: false
    };

    // Active Simulated Microscopic Particles
    const particles = [];
    const uvPhotons = [];
    const ions = [];
    const collisionFlashes = [];

    // Canvas references
    const gmCanvas = document.getElementById('gmCanvas');
    const gmCtx = gmCanvas.getContext('2d');
    const scopeCanvas = document.getElementById('scopeCanvas');
    const scopeCtx = scopeCanvas.getContext('2d');

    // Web Audio Synthesizer for Authentic GM clicks
    let audioCtx = null;
    function initAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
    }

    function playGeigerClick(volume = 1.0, pitch = 1200) {
      if (!sim.audioEnabled) return;
      try {
        initAudio();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.008);
        
        gain.gain.setValueAtTime(0.35 * volume, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.008);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.009);
      } catch (e) {}
    }

    // Geometric Solid Angle model for circular disc entrance window (radius r_w = 1.0 cm)
    function getGeometricSolidAngle(d_cm) {
      const r_w = 1.0; // Detector window radius (cm)
      const d = Math.max(0.1, d_cm);
      // Exact solid angle fraction for disc target of radius r_w at distance d:
      // f_geom = (1/2) * (1 - d / sqrt(d^2 + r_w^2))
      return 0.5 * (1.0 - d / Math.sqrt(d * d + r_w * r_w));
    }

    // Theoretical Field Calculations with Space Charge Screening
    function getTheoreticalEField(r_mm, V = sim.voltage) {
      const a = CHAMBER.anodeRadius_mm;   // 0.05 mm
      const b = CHAMBER.cathodeRadius_mm; // 10.0 mm
      const clampedR = Math.max(a, Math.min(b, r_mm));
      const baselineE = V / (clampedR * Math.log(b / a)); // V/mm
      
      let screening = 0;
      if (sim.spaceChargeCount > 0 && clampedR <= sim.spaceChargeRadius_mm + 0.5) {
        screening = sim.spaceChargeScreening * Math.exp(-(clampedR - a) / 1.5);
      }
      return Math.max(0, baselineE * (1.0 - screening));
    }

    // Townsend first ionization coefficient alpha(E/P)
    function getTownsendAlpha(r_mm) {
      const E_V_mm = getTheoreticalEField(r_mm);
      const E_V_cm = E_V_mm * 10.0; // V/cm
      const P_torr = Math.max(0.1, sim.pressure_atm * 760.0); // Torr
      const E_P = E_V_cm / P_torr; // V/(cm·Torr)
      
      // Argon Townsend parameters: A = 12 (cm·Torr)^-1, B = 180 V/(cm·Torr)
      if (E_P < 15.0) return 0;
      const A = 12.0, B = 180.0;
      return A * P_torr * Math.exp(-B / E_P); // cm^-1
    }

    // Physical Efficiency Calculation (Absolute & Intrinsic)
    function calculateEfficiency() {
      const f_geom = getGeometricSolidAngle(sim.sourceDistance_cm);
      let intrinsicEff = 0;
      if (sim.radiationType === 'beta') {
        intrinsicEff = 85.0; // %
      } else if (sim.radiationType === 'gamma') {
        intrinsicEff = 1.8;  // % (cathode wall photoelectron interaction probability)
      } else if (sim.radiationType === 'alpha') {
        const windowThickness = CHAMBER.windowThickness_mg_cm2;
        const remainingEnergy = Math.max(0, 5.48 - windowThickness * 1.8 - sim.sourceDistance_cm * 0.4);
        intrinsicEff = remainingEnergy > 0 ? (remainingEnergy / 5.48) * 90.0 : 0.0;
      } else {
        intrinsicEff = 10.0;
      }
      const absEff = intrinsicEff * f_geom * 100.0;
      return { absEff, intrinsicEff };
    }

    // Dynamic Physical Status Strip Updates
    function updatePhysicalStatusStrip(phase, customText = "") {
      const badge = document.getElementById('physical-status-badge');
      const textEl = document.getElementById('physical-status-text');
      const subtextEl = document.getElementById('physical-status-subtext');
      if (!badge || !textEl || !subtextEl) return;

      const f_geom = getGeometricSolidAngle(sim.sourceDistance_cm);
      const incidentRate = sim.sourceActivity_kBq * 1000 * f_geom * 0.008 + 0.8;

      if (phase === 'NO_FIELD') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700 font-semibold text-[10px]";
        textEl.innerText = "NO APPLIED FIELD — NO COUNT";
        subtextEl.innerText = "Zero electric field (0 V): Electrons do not accelerate toward anode. No avalanche → no pulse → no count.";
      } else if (phase === 'NO_AVALANCHE') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-800 font-semibold text-[10px]";
        textEl.innerText = "NO AVALANCHE — NO COUNT";
        subtextEl.innerText = `Below starting voltage (${sim.voltage}V < 580V): Ionization alone ≠ GM count. Pulse < 0.5V discriminator threshold. Scaler: 0.`;
      } else if (phase === 'READY') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold text-[10px]";
        textEl.innerText = "READY — Waiting for radiation";
        subtextEl.innerText = sim.sourceMode === 'single'
          ? "Single Beta Mode: Click 'FIRE SINGLE STOCHASTIC PARTICLE' to begin."
          : `Natural Sample Active: ~${incidentRate.toFixed(1)} decays/sec arriving stochastically (1/d² solid angle).`;
      } else if (phase === 'PRIMARY_IONIZATION') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-semibold text-[10px]";
        textEl.innerText = "PRIMARY IONIZATION DETECTED";
        subtextEl.innerText = customText || "Radiation knocked electron from Argon: Ar + rad → Ar⁺ + e⁻. e⁻ accelerating inward.";
      } else if (phase === 'AVALANCHE') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-semibold text-[10px]";
        textEl.innerText = "TOWNSEND AVALANCHE (1→2→4→8...)";
        subtextEl.innerText = "Inward electrons ionizing gas atoms; secondary electrons accelerating; Ar⁺ ions forming at collision sites.";
      } else if (phase === 'DISCHARGE') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-semibold text-[10px]";
        textEl.innerText = "ELECTRONS REACH ANODE → PULSE";
        subtextEl.innerText = "Avalanche electrons collected at wire surface; voltage pulse injected into circuit.";
      } else if (phase === 'DEAD_TIME') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800 font-semibold text-[10px]";
        textEl.innerText = `DEAD TIME (${(sim.deadTime_us - sim.stateTimer_us).toFixed(0)} μs REMAINING)`;
        subtextEl.innerText = "Positive ion sheath suppresses E-field near wire; incoming events cannot trigger pulse.";
      } else if (phase === 'EVENT_LOST') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-600 font-bold text-[10px] animate-pulse";
        textEl.innerText = "EVENT LOST — DETECTOR IN DEAD TIME";
        subtextEl.innerText = "Space charge sheath suppressed E-field; primary electron could not initiate avalanche.";
      } else if (phase === 'RECOVERY') {
        badge.className = "w-[280px] shrink-0 justify-center flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-semibold text-[10px]";
        textEl.innerText = "RECOVERING (ION MIGRATION)";
        subtextEl.innerText = "Ions slowly drifting outward toward cathode; electric field recovering sensitivity.";
      }
    }

    function updatePhysicalParameters() {
      const P_factor = sim.pressure_atm / 0.1;
      const V_factor = 900 / Math.max(100, sim.voltage);
      sim.deadTime_us = 65.0 * P_factor * V_factor;

      document.getElementById('val-voltage').innerText = `${sim.voltage} V`;
      document.getElementById('val-activity').innerText = `${sim.sourceActivity_kBq} kBq`;
      document.getElementById('val-distance').innerText = `${sim.sourceDistance_cm.toFixed(1)} cm`;
      document.getElementById('val-pressure').innerText = `${sim.pressure_atm.toFixed(2)} atm`;
      document.getElementById('val-quench-conc').innerText = `${Math.round(sim.quenchFraction * 100)}%`;
      document.getElementById('metric-dead-time').innerText = `${sim.deadTime_us.toFixed(1)} μs`;
      
      const RC = 100.0;
      document.getElementById('metric-rc').innerText = `${RC.toFixed(1)} μs`;

      const eff = calculateEfficiency();
      document.getElementById('detection-eff-badge').innerText = `Abs. Eff: ${eff.absEff.toFixed(2)}% | Intrinsic: ${eff.intrinsicEff.toFixed(1)}%`;

      // Tab 4 Live Field Display Update
      const a = CHAMBER.anodeRadius_mm;
      const b = CHAMBER.cathodeRadius_mm;
      const peakE = (sim.voltage / (a * Math.log(b / a))).toFixed(0);
      const peakE_kV = (peakE / 100).toFixed(2);
      const liveFieldEl = document.getElementById('live-peak-field');
      if (liveFieldEl) {
        liveFieldEl.innerText = `Peak E(a) = ${peakE} V/mm (${peakE_kV} kV/cm)`;
      }
      const liveTownsendEl = document.getElementById('live-townsend-val');
      if (liveTownsendEl) {
        const alphaPeak = getTownsendAlpha(a).toFixed(1);
        liveTownsendEl.innerText = `Peak Townsend α(E/P) ≈ ${alphaPeak} cm⁻¹ at wire surface`;
      }
    }

    // Particle Class with Pure Cause-and-Effect Townsend Cascade Physics
    class Particle {
      constructor(type, x, y, vx, vy, generation = 0) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 1.0;
        this.generation = generation;
        this.hasInteracted = false;
        this.prevX = x;
        this.prevY = y;
        this.nextCollisionDistance = 0.08 + Math.random() * 0.06;
        this.distanceSinceCollision = 0;
      }

      update(dt_us) {
        this.prevX = this.x;
        this.prevY = this.y;

        if (this.type === 'electron') {
          // REGIME 1: Exactly 0 V (No Electric Field)
          if (sim.voltage === 0) {
            // Electron does not accelerate toward anode; diffuses extremely slowly (Brownian jitter)
            this.x += (Math.random() - 0.5) * 0.003 * dt_us;
            this.y += (Math.random() - 0.5) * 0.003 * dt_us;
            this.life -= 0.015 * dt_us; // Slowly recombines into neutral gas atom
            if (this.life <= 0) {
              const idx = particles.indexOf(this);
              if (idx >= 0) particles.splice(idx, 1);
            }
            return;
          }

          // REGIME 2 & 3: Field exists (V > 0)
          const dy = 0 - this.y;
          const r = Math.max(0.04, Math.abs(this.y));
          const E = getTheoreticalEField(r);
          
          // Inward drift velocity accelerating as r -> 0 under E(r)
          const baseDrift = (E / (sim.pressure_atm * 10)) * 0.045;
          const stepDY = Math.sign(dy) * Math.min(0.025, Math.max(0.001, baseDrift * dt_us));
          this.y += stepDY;
          // Random thermal scattering along wire x axis
          this.x += (Math.random() - 0.5) * 0.006;
          this.distanceSinceCollision += Math.abs(stepDY);

          // REGIME 2: Low Voltage (0 < V < 580 V, Below Starting Voltage)
          // Occasional elastic collisions without multiplication (1 electron stays 1 electron)
          if (r < 0.38 && sim.voltage < 580 && Math.random() < 0.05) {
            collisionFlashes.push({ x: this.x, y: this.y, life: 0.4 });
          }

          // REGIME 3: Above Starting Voltage (V >= 580 V)
          // TOWNSEND AVALANCHE: Exponential multi-electron cascade intensifying near central anode wire
          if (r < 0.38 && sim.voltage >= 580 && sim.state !== 'DEAD') {
            const alpha = getTownsendAlpha(r);
            const p_ion = 1.0 - Math.exp(-alpha * Math.abs(stepDY) * 0.18);

            updatePhysicalStatusStrip('AVALANCHE');

            // As r decreases towards 0 (nearing wire), multiplication probability & spatial branching increase
            const multiplicationFactor = Math.min(4.5, 0.30 / r);
            if ((p_ion > 0.03 || Math.random() < p_ion * multiplicationFactor) && particles.length < 240) {
              sim.avalancheElectronsInEvent++;

              // DISTRIBUTED AVALANCHE: Secondary electrons branch out spatially along the anode wire length
              const spreadX = (Math.random() - 0.5) * (0.05 + (0.38 - r) * 0.3);
              const spreadY = this.y + (Math.random() - 0.5) * 0.02;
              particles.push(new Particle('electron', this.x + spreadX, spreadY, 0, 0, this.generation + 1));

              // Positive Argon ion created at exact collision site
              ions.push({
                x: this.x + spreadX,
                y: spreadY,
                driftDir: Math.sign(this.y || (Math.random() - 0.5)),
                life: 1.0,
                isQuenched: (sim.quenchType === 'halogen' && Math.random() < sim.quenchFraction)
              });

              // Visual collision flash
              collisionFlashes.push({ x: this.x + spreadX, y: spreadY, life: 1.0 });

              // Gas excitation emits UV Photon if enabled
              const uvToggle = document.getElementById('toggle-photons');
              if (uvToggle && uvToggle.checked && Math.random() < 0.30 && uvPhotons.length < 100) {
                const angle = Math.random() * Math.PI * 2;
                uvPhotons.push({
                  x: this.x + spreadX,
                  y: spreadY,
                  vx: Math.cos(angle) * 2.0,
                  vy: Math.sin(angle) * 2.0,
                  life: 1.0
                });
              }
            }
          }

          // Collected by positive anode tungsten wire (r <= 0.045)
          if (r <= 0.045) {
            this.life = 0;

            // In Regime 2 (Low Voltage < 580 V): Single electron collected, NO avalanche
            if (sim.voltage < 580) {
              const subThresholdAmp = 0.05 + (sim.voltage / 580) * 0.15; // Max ~0.20 V, strictly < 0.5V threshold!
              generateElectricalPulse(subThresholdAmp); // SCALER WILL NOT INCREMENT
              showMicroStep('NO AVALANCHE â€” NO COUNT', `Low voltage (${sim.voltage}V < 580V): Single electron collected. Pulse (${subThresholdAmp.toFixed(2)}V < 0.5V threshold) â†’ Scaler: 0.`);
              updatePhysicalStatusStrip('NO_AVALANCHE');
              return;
            }

            // In Regime 3 (V >= 580 V): Qualifying Geiger Discharge
            if (sim.state === 'READY' || sim.state === 'AVALANCHE' || sim.state === 'RECOVERY') {
              const isReducedPulse = sim.state === 'RECOVERY';
              sim.state = 'DISCHARGE';
              updateDetectorStatePill();

              let pulseAmp = 5.0;
              if (sim.voltage < 720) {
                pulseAmp = 1.0 + ((sim.voltage - 580) / 140) * 3.5; // Rapid rise across knee (1.0V to 4.5V)
              }
              if (isReducedPulse) pulseAmp *= 0.4;

              generateElectricalPulse(pulseAmp); // WILL INCREMENT SCALER!
              showMicroStep('GM EVENT â€” COUNT +1', `Full Geiger avalanche collected! Pulse (${pulseAmp.toFixed(2)}V > 0.5V threshold) â†’ Scaler COUNT +1!`);
              updatePhysicalStatusStrip('DISCHARGE');

              sim.spaceChargeCount = 1000;
              sim.spaceChargeRadius_mm = 0.1;
              sim.spaceChargeScreening = isReducedPulse ? 0.65 : 0.90;

              setTimeout(() => {
                if (sim.state === 'DISCHARGE') {
                  sim.state = 'DEAD';
                  sim.stateTimer_us = 0;
                  updateDetectorStatePill();
                  updatePhysicalStatusStrip('DEAD_TIME');
                }
              }, 40);
            }
          }
        } 
        else if (this.type === 'electron_suppressed') {
          // Visual Dead Time Failure: Electron appears during DEAD state, tries to drift inward, gets choked by space-charge sheath and vanishes
          const dy = 0 - this.y;
          this.y += Math.sign(dy) * 0.004 * dt_us;
          this.life -= 0.06 * dt_us;
          if (this.life <= 0) {
            const idx = particles.indexOf(this);
            if (idx >= 0) particles.splice(idx, 1);
          }
        }
        else if (this.type === 'beta') {
          // Beta particle traverses chamber along its trajectory
          this.x += this.vx * dt_us * 1.4;
          this.y += this.vy * dt_us * 1.4;
          
          // Primary Ionization along radiation track
          if (!this.hasInteracted && this.x > -0.65 && this.x < 0.65) {
            this.hasInteracted = true;
            triggerPrimaryIonization(this.x, this.y);
          }
        }
        else if (this.type === 'gamma') {
          // Gamma ray traverses gas; interacts at cathode wall via photoelectric effect
          this.x += this.vx * dt_us * 2.2;
          this.y += this.vy * dt_us * 2.2;

          if (!this.hasInteracted && (Math.abs(this.y) >= 0.85 || this.x >= 0.85)) {
            this.hasInteracted = true;
            if (Math.random() < 0.20) {
              showMicroStep('GAMMA WALL INTERACTION', 'γ photon interacts at metallic cathode wall, releasing photoelectron into fill gas.');
              particles.push(new Particle('electron', this.x * 0.9, this.y * 0.9, 0, 0, 0));
              ions.push({
                x: this.x * 0.9,
                y: this.y * 0.9,
                driftDir: Math.sign(this.y || 1),
                life: 1.0,
                isQuenched: (sim.quenchType === 'halogen' && Math.random() < sim.quenchFraction)
              });
            }
          }
        }
        else if (this.type === 'alpha') {
          // Alpha particle attenuation through mica window & air distance
          const windowThickness = CHAMBER.windowThickness_mg_cm2;
          const remainingEnergy = Math.max(0, 5.48 - windowThickness * 1.8 - sim.sourceDistance_cm * 0.4);
          
          if (remainingEnergy <= 0) {
            if (this.x < -0.75) {
              this.life = 0;
              showMicroStep('ALPHA BLOCKED', 'Alpha particle stopped by entrance window / air gap.');
            }
          } else {
            this.x += this.vx * dt_us * 1.0;
            this.y += this.vy * dt_us * 1.0;
            if (this.x > -0.7 && !this.hasInteracted) {
              this.hasInteracted = true;
              const numPairs = Math.min(5, Math.floor(remainingEnergy * 1.1));
              for (let k = 0; k < numPairs; k++) {
                triggerPrimaryIonization(this.x + k * 0.05, this.y + (Math.random() - 0.5) * 0.06);
              }
            }
          }
        }
      }
    }

    function triggerPrimaryIonization(x, y) {
      if (sim.state === 'DEAD') {
        showMicroStep('EVENT LOST (DEAD TIME)', 'Radiation entered during dead time. Positive ion sheath choked E-field near wire; avalanche suppressed!');
        updatePhysicalStatusStrip('EVENT_LOST');
        // Spawn suppressed electron to visually demonstrate dead time event loss
        particles.push(new Particle('electron_suppressed', x, y, 0, 0, 0));
        return;
      }

      updatePhysicalStatusStrip('PRIMARY_IONIZATION');
      showMicroStep('PRIMARY IONIZATION', `Radiation knocked electron from Argon: Ar + rad → Ar⁺ + e⁻. Primary e⁻ accelerates inward to wire.`);

      // 1. Create distinct primary electron (cyan) AT THE COLLISION SITE
      particles.push(new Particle('electron', x, y, 0, 0, 0));
      // 2. Create positive Argon ion (orange) AT THE EXACT SAME COLLISION SITE
      ions.push({
        x: x,
        y: y,
        driftDir: Math.sign(y || (Math.random() - 0.5)),
        life: 1.0,
        isQuenched: (sim.quenchType === 'halogen' && Math.random() < sim.quenchFraction)
      });
      // 3. Mark collision flash
      collisionFlashes.push({ x: x, y: y, life: 1.0 });

      sim.avalancheElectronsInEvent = 1;
    }

    function generateElectricalPulse(amplitude) {
      sim.pulseHeight = amplitude;

      // PEDAGOGICAL COUNTING RULE:
      // The Canberra Scaler increments ONLY when the pulse crosses the discriminator threshold (V_th = 0.5 V)
      // and voltage is at or above the Starting Voltage (V >= 580 V).
      if (amplitude >= 0.5 && sim.voltage >= 580) {
        sim.totalCounts++;
        sim.recentPulses.push(performance.now());
        document.getElementById('scaler-total-counts').innerText = String(sim.totalCounts).padStart(6, '0');
        playGeigerClick(amplitude > 2.0 ? 1.0 : 0.4);
      }
      
      document.getElementById('metric-pulse-height').innerText = `${amplitude.toFixed(2)} V`;
      
      const gainExp = sim.voltage >= 720 ? "10^9" : (sim.voltage >= 580 ? "10^5" : (sim.voltage > 0 ? "10^1" : "10^0"));
      document.getElementById('metric-gain').innerText = `~${gainExp}`;

      injectScopePulse(amplitude);
    }

    function injectScopePulse(volts) {
      const span = 45;
      for (let i = 0; i < span; i++) {
        const t = i / span;
        const idx = (sim.scopeIndex + i) % sim.scopeBuffer.length;
        const v = volts * (Math.sin(t * Math.PI) * Math.exp(-t * 2.5));
        sim.scopeBuffer[idx] = v;
      }
      sim.scopeIndex = (sim.scopeIndex + span) % sim.scopeBuffer.length;
    }

    function showMicroStep(badge, text) {
      document.getElementById('step-badge').innerText = badge;
      document.getElementById('step-desc').innerText = text;
      document.getElementById('particle-clock').innerText = `Δt = ${(Math.random() * 5.0).toFixed(2)} μs`;
      if (window.renderMathInElement) {
        try {
          renderMathInElement(document.getElementById('micro-event-banner'), {
            delimiters: [{left: '$', right: '$', display: false}]
          });
        } catch(e){}
      }
    }

    function updateDetectorStatePill() {
      const pill = document.getElementById('detector-status-pill');
      const text = document.getElementById('detector-state-text');
      const scopeDead = document.getElementById('scope-deadtime-overlay');
      const scopeRec = document.getElementById('scope-recovery-overlay');

      const dtRemaining = Math.max(0, sim.deadTime_us - sim.stateTimer_us).toFixed(0);

      if (sim.voltage === 0) {
        pill.className = "w-[260px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-slate-700 bg-slate-900/80 text-slate-400 text-xs font-mono font-semibold";
        text.innerText = "NO APPLIED FIELD — NO COUNT";
        scopeDead.style.display = 'none';
        scopeRec.style.display = 'none';
        updatePhysicalStatusStrip('NO_FIELD');
        return;
      }

      if (sim.voltage < 580 && sim.state === 'READY') {
        pill.className = "w-[260px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-amber-600/50 bg-amber-950/40 text-amber-300 text-xs font-mono font-semibold";
        text.innerText = "NO AVALANCHE — NO COUNT";
        scopeDead.style.display = 'none';
        scopeRec.style.display = 'none';
        updatePhysicalStatusStrip('NO_AVALANCHE');
        return;
      }

      if (sim.state === 'READY') {
        pill.className = "w-[260px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-emerald-500/40 bg-emerald-950/40 text-emerald-400 text-xs font-mono font-semibold";
        text.innerText = currentTheme === 'rocketboys' 
          ? "APPARATUS: READY" 
          : (currentTheme === 'chernobyl' ? "● СИСТЕМА ГОТОВА / READY" : "STATE: READY");
        scopeDead.style.display = 'none';
        scopeRec.style.display = 'none';
        updatePhysicalStatusStrip('READY');
      } else if (sim.state === 'AVALANCHE') {
        pill.className = "w-[260px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-amber-500/60 bg-amber-950/60 text-amber-300 text-xs font-mono font-semibold animate-pulse";
        text.innerText = "AVALANCHE DETECTED — PULSE GENERATED";
      } else if (sim.state === 'DISCHARGE') {
        pill.className = "w-[260px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-cyan-500/40 bg-cyan-950/40 text-cyan-400 text-xs font-mono font-semibold";
        text.innerText = "GM EVENT — COUNT +1";
        scopeDead.style.display = 'none';
        scopeRec.style.display = 'none';
      } else if (sim.state === 'DEAD') {
        pill.className = "w-[240px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-rose-500/40 bg-rose-950/40 text-rose-400 text-xs font-mono font-semibold";
        text.innerText = currentTheme === 'rocketboys' 
          ? `DEAD TIME (${dtRemaining} μs)` 
          : (currentTheme === 'chernobyl' ? `● МЁРТВОЕ ВРЕМЯ (${dtRemaining} μs)` : `STATE: DEAD (${dtRemaining} μs)`);
        scopeDead.style.display = 'block';
        scopeRec.style.display = 'none';
        updatePhysicalStatusStrip('DEAD_TIME');
      } else if (sim.state === 'RECOVERY') {
        pill.className = "w-[240px] shrink-0 justify-center flex items-center gap-2 px-2.5 py-1 rounded-full border border-amber-500/40 bg-amber-950/40 text-amber-400 text-xs font-mono font-semibold";
        text.innerText = currentTheme === 'rocketboys' 
          ? "ION MIGRATION RECOVERY" 
          : (currentTheme === 'chernobyl' ? "● ВОССТАНОВЛЕНИЕ / RECOVERY" : "STATE: RECOVERING");
        scopeDead.style.display = 'none';
        scopeRec.style.display = 'block';
        updatePhysicalStatusStrip('RECOVERY');
      }
    }

    // Controlled Dead-Time Demonstration (Double Particle Injection Δt < τ_d)
    async function runDeadTimePairDemo() {
      particles.length = 0;
      ions.length = 0;
      uvPhotons.length = 0;
      sim.state = 'READY';
      updateDetectorStatePill();

      showMicroStep('DEMO: DOUBLE PULSE (PARTICLE 1)', 'Firing Particle 1 → creates ionization, avalanche and pulse.');
      // Launch Particle 1 (Above wire)
      particles.push(new Particle('beta', -1.1, -0.3, 0.9, 0.05));

      // Wait for Particle 1 to trigger discharge & enter DEAD state
      await new Promise(r => setTimeout(r, 600));

      // Now launch Particle 2 while detector is in DEAD state
      showMicroStep('DEMO: DOUBLE PULSE (PARTICLE 2)', 'Firing Particle 2 (during DEAD time) → event suppressed by space charge sheath!');
      particles.push(new Particle('beta', -1.1, -0.25, 0.9, -0.05));
    }

    // Resize canvases dynamically
    function resizeCanvases() {
      const rect = gmCanvas.parentElement.getBoundingClientRect();
      gmCanvas.width = rect.width;
      gmCanvas.height = rect.height;

      const sRect = scopeCanvas.parentElement.getBoundingClientRect();
      scopeCanvas.width = sRect.width;
      scopeCanvas.height = sRect.height;
    }
    window.addEventListener('resize', resizeCanvases);

    function positionHUDLabels(w, h, left, right, top, cy, tubeW, tubeH) {
      const anodeBadge = document.getElementById('hud-anode-label');
      const cathodeBadge = document.getElementById('hud-cathode-label');
      const windowBadge = document.getElementById('hud-window-label');

      cathodeBadge.style.display = 'block';
      windowBadge.style.display = 'block';

      const anodeX = Math.min(w - 120, Math.max(10, right - 130));
      anodeBadge.style.left = `${anodeX}px`;
      anodeBadge.style.top = `${cy - 24}px`;

      const cathodeX = Math.max(10, left + 15);
      const cathodeY = Math.max(6, top + 6);
      cathodeBadge.style.left = `${cathodeX}px`;
      cathodeBadge.style.top = `${cathodeY}px`;

      // Position rotated label vertically outside the chamber entrance window
      const windowX = Math.max(2, left - 6);
      // In Rocket Boys mode, the archival log slip reduces canvas height,
      // so shift the label much higher up (cy - 4px) to completely avoid overlapping the info panel.
      const windowY = currentTheme === 'rocketboys' ? (cy - 4) : (cy + tubeH * 0.18);
      windowBadge.style.left = `${windowX}px`;
      windowBadge.style.top = `${windowY}px`;
    }

    function drawGMChamber() {
      const w = gmCanvas.width;
      const h = gmCanvas.height;
      if (!w || !h) return;

      gmCtx.clearRect(0, 0, w, h);

      const maxW = w * 0.88;
      const maxH = h * 0.70;
      const targetAspect = 2.1;
      let tubeW, tubeH;
      if (maxW / maxH > targetAspect) {
        tubeH = maxH;
        tubeW = maxH * targetAspect;
      } else {
        tubeW = maxW;
        tubeH = maxW / targetAspect;
      }

      const cx = w * 0.5;
      const cy = h * 0.5;

      const left = cx - tubeW / 2;
      const right = cx + tubeW / 2;
      const top = cy - tubeH / 2;
      const bottom = cy + tubeH / 2;

      // Outer Cathode Shell
      if (currentTheme === 'rocketboys') {
        gmCtx.fillStyle = '#DDD5C4';
        gmCtx.strokeStyle = '#9A7845';
        gmCtx.lineWidth = 4;
        gmCtx.beginPath();
        gmCtx.roundRect(left, top, tubeW, tubeH, 4);
        gmCtx.fill();
        gmCtx.stroke();

        // Inner Gas Fill Region (Technical Blueprint Paper)
        gmCtx.fillStyle = '#F5F0E4';
        gmCtx.fillRect(left + 4, top + 4, tubeW - 8, tubeH - 8);

        // Technical drawing grid lines inside tube
        gmCtx.strokeStyle = 'rgba(40, 93, 122, 0.08)';
        gmCtx.lineWidth = 1;
        for (let gx = left + 20; gx < right - 20; gx += 30) {
          gmCtx.beginPath();
          gmCtx.moveTo(gx, top + 4);
          gmCtx.lineTo(gx, bottom - 4);
          gmCtx.stroke();
        }
      } else if (currentTheme === 'chernobyl') {
        gmCtx.fillStyle = '#2E302B';
        gmCtx.strokeStyle = '#4A4A43';
        gmCtx.lineWidth = 5;
        gmCtx.beginPath();
        gmCtx.rect(left, top, tubeW, tubeH);
        gmCtx.fill();
        gmCtx.stroke();

        // Inner Gas Fill Region (Soviet Dark Recess)
        gmCtx.fillStyle = '#10120F';
        gmCtx.fillRect(left + 4, top + 4, tubeW - 8, tubeH - 8);
      } else {
        gmCtx.fillStyle = '#1e293b';
        gmCtx.strokeStyle = '#475569';
        gmCtx.lineWidth = 6;
        gmCtx.beginPath();
        gmCtx.roundRect(left, top, tubeW, tubeH, 12);
        gmCtx.fill();
        gmCtx.stroke();

        // Inner Gas Fill Region
        const gasGrad = gmCtx.createRadialGradient(cx, cy, 10, cx, cy, tubeW / 2);
        gasGrad.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
        gasGrad.addColorStop(0.8, 'rgba(30, 41, 59, 0.85)');
        gasGrad.addColorStop(1, 'rgba(15, 23, 42, 0.98)');
        gmCtx.fillStyle = gasGrad;
        gmCtx.fillRect(left + 4, top + 4, tubeW - 8, tubeH - 8);
      }

      // Mica Window on Left Wall
      if (currentTheme === 'rocketboys') {
        gmCtx.fillStyle = 'rgba(183, 131, 50, 0.5)';
        gmCtx.strokeStyle = '#B78332';
        gmCtx.lineWidth = 2.5;
      } else if (currentTheme === 'chernobyl') {
        gmCtx.fillStyle = 'rgba(83, 107, 112, 0.6)';
        gmCtx.strokeStyle = '#B28A43';
        gmCtx.lineWidth = 2.5;
      } else {
        gmCtx.fillStyle = 'rgba(251, 191, 36, 0.4)';
        gmCtx.strokeStyle = '#f59e0b';
        gmCtx.lineWidth = 3;
      }
      gmCtx.beginPath();
      gmCtx.rect(left - 2, top + tubeH * 0.25, 6, tubeH * 0.5);
      gmCtx.fill();
      gmCtx.stroke();

      // Hide field lines in Step 1 to reduce visual clutter
      const hideFieldLinesForStep1 = (sim.guidedExperimentActive && sim.guidedExperimentStep === 1);
      const showField = document.getElementById('toggle-field-lines').checked && !hideFieldLinesForStep1;
      if (showField) {
        const numLines = 14;
        for (let i = 0; i < numLines; i++) {
          const frac = (i + 0.5) / numLines;
          const startY = top + 12 + frac * (tubeH - 24);
          const rDist = Math.abs(startY - cy);
          
          // Field intensity increases as radial distance to central wire decreases
          const intensity = Math.min(1.0, (tubeH * 0.45) / Math.max(6, rDist));
          
          if (currentTheme === 'rocketboys') {
            const alpha = 0.12 + intensity * 0.25;
            gmCtx.strokeStyle = `rgba(40, 93, 122, ${alpha})`;
            gmCtx.lineWidth = 0.7 + intensity * 0.6;
          } else if (currentTheme === 'chernobyl') {
            const alpha = 0.08 + intensity * 0.20;
            gmCtx.strokeStyle = `rgba(143, 175, 114, ${alpha})`;
            gmCtx.lineWidth = 0.7 + intensity * 0.6;
          } else {
            const alpha = 0.08 + intensity * 0.18;
            gmCtx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            gmCtx.lineWidth = 0.6 + intensity * 0.8;
          }
          gmCtx.beginPath();
          gmCtx.moveTo(left + 15, startY);
          gmCtx.lineTo(right - 15, cy);
          gmCtx.stroke();
        }
      }

      const showSheath = document.getElementById('toggle-space-charge').checked;
      if (showSheath && sim.spaceChargeCount > 0) {
        const sheathR = Math.max(6, sim.spaceChargeRadius_mm * (tubeH * 0.35));
        const sheathLeft = left + 20;
        const sheathWidth = tubeW - 40;

        if (currentTheme === 'rocketboys') {
          gmCtx.fillStyle = 'rgba(183, 131, 50, 0.15)';
          gmCtx.strokeStyle = 'rgba(183, 131, 50, 0.6)';
        } else if (currentTheme === 'chernobyl') {
          gmCtx.fillStyle = 'rgba(178, 138, 67, 0.15)';
          gmCtx.strokeStyle = 'rgba(178, 138, 67, 0.6)';
        } else {
          gmCtx.fillStyle = 'rgba(245, 158, 11, 0.15)';
          gmCtx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
        }
        gmCtx.lineWidth = 1.5;
        gmCtx.beginPath();
        gmCtx.roundRect(sheathLeft, cy - sheathR, sheathWidth, sheathR * 2, sheathR);
        gmCtx.fill();
        gmCtx.stroke();

        gmCtx.fillStyle = currentTheme === 'rocketboys' ? '#B78332' : (currentTheme === 'chernobyl' ? '#B28A43' : '#f59e0b');
        gmCtx.font = '10px JetBrains Mono';
        gmCtx.fillText(`+ Ion Sheath (${Math.round(sim.spaceChargeScreening * 100)}% E-choke)`, cx - 80, cy - sheathR - 4);
      }

      // Central Anode Wire (r = a)
      if (currentTheme === 'rocketboys') {
        gmCtx.strokeStyle = '#9B3D2E';
        gmCtx.lineWidth = 2.2;
        gmCtx.beginPath();
        gmCtx.moveTo(left + 4, cy);
        gmCtx.lineTo(right - 4, cy);
        gmCtx.stroke();
      } else if (currentTheme === 'chernobyl') {
        gmCtx.strokeStyle = '#C7C3B5';
        gmCtx.lineWidth = 2.2;
        gmCtx.beginPath();
        gmCtx.moveTo(left + 4, cy);
        gmCtx.lineTo(right - 4, cy);
        gmCtx.stroke();
      } else {
        gmCtx.strokeStyle = '#f59e0b';
        gmCtx.lineWidth = 3;
        gmCtx.shadowColor = '#f59e0b';
        gmCtx.shadowBlur = sim.state === 'DISCHARGE' ? 25 : 8;
        gmCtx.beginPath();
        gmCtx.moveTo(left + 4, cy);
        gmCtx.lineTo(right - 4, cy);
        gmCtx.stroke();
        gmCtx.shadowBlur = 0;
      }

      // Draw Collision Flash Points
      for (let i = collisionFlashes.length - 1; i >= 0; i--) {
        const cf = collisionFlashes[i];
        cf.life -= 0.02 * sim.timeDilation;
        const fx = cx + cf.x * (tubeW * 0.45);
        const fy = cy + cf.y * (tubeH * 0.45);

        gmCtx.strokeStyle = `rgba(56, 189, 248, ${cf.life * 0.7})`;
        gmCtx.lineWidth = 1;
        gmCtx.beginPath();
        gmCtx.arc(fx, fy, (1.0 - cf.life) * 8 + 2, 0, Math.PI * 2);
        gmCtx.stroke();

        if (cf.life <= 0) collisionFlashes.splice(i, 1);
      }

      const showUV = document.getElementById('toggle-photons').checked;
      for (let i = uvPhotons.length - 1; i >= 0; i--) {
        const uv = uvPhotons[i];
        if (!sim.guidedExperimentActive) {
          uv.x += uv.vx * 0.04;
          uv.y += uv.vy * 0.04;
          uv.life -= 0.03;
        }

        if (showUV) {
          const px = cx + uv.x * (tubeW * 0.45);
          const py = cy + uv.y * (tubeH * 0.45);

          gmCtx.fillStyle = '#a7f3d0';
          gmCtx.beginPath();
          gmCtx.arc(px, py, 2.5, 0, Math.PI * 2);
          gmCtx.fill();
        }

        if (uv.life <= 0) uvPhotons.splice(i, 1);
      }

      // DRAW PARTICLES & CLEAR INWARD ELECTRON ACCELERATION
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!sim.guidedExperimentActive) {
          p.update(0.08 * sim.timeDilation);
        }

        const px = cx + p.x * (tubeW * 0.45);
        const py = cy + p.y * (tubeH * 0.45);

        if (p.type === 'electron') {
          // Observable inward drift motion trail
          const prevPX = cx + (p.prevX || p.x) * (tubeW * 0.45);
          const prevPY = cy + (p.prevY || p.y) * (tubeH * 0.45);

          gmCtx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
          gmCtx.lineWidth = 1.5;
          gmCtx.beginPath();
          gmCtx.moveTo(prevPX, prevPY);
          gmCtx.lineTo(px, py);
          gmCtx.stroke();

          // Intense halo near anode wire (r < 0.25) to visually communicate "dense multiplication near anode"
          const r = Math.abs(p.y);
          if (r < 0.25) {
            gmCtx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            gmCtx.beginPath();
            gmCtx.arc(px, py, 8.0, 0, Math.PI * 2);
            gmCtx.fill();
          }

          gmCtx.fillStyle = '#38bdf8';
          gmCtx.shadowColor = '#38bdf8';
          gmCtx.shadowBlur = r < 0.25 ? 14 : 8;
          gmCtx.beginPath();
          gmCtx.arc(px, py, 3.5, 0, Math.PI * 2);
          gmCtx.fill();
          gmCtx.shadowBlur = 0;

          // Motion vector trail in Step 4
          if (sim.guidedExperimentActive && sim.guidedExperimentStep === 4) {
            gmCtx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
            gmCtx.lineWidth = 1.5;
            gmCtx.beginPath();
            gmCtx.moveTo(px, py);
            gmCtx.lineTo(px + 12, cy);
            gmCtx.stroke();
          }
        } else if (p.type === 'electron_suppressed') {
          gmCtx.fillStyle = '#f87171';
          gmCtx.shadowColor = '#ef4444';
          gmCtx.shadowBlur = 12;
          gmCtx.beginPath();
          gmCtx.arc(px, py, 4, 0, Math.PI * 2);
          gmCtx.fill();
          gmCtx.shadowBlur = 0;

          gmCtx.fillStyle = '#fca5a5';
          gmCtx.font = 'bold 9px JetBrains Mono';
          gmCtx.fillText('✖ SUPPRESSED (DEAD TIME)', px + 6, py - 6);
        } else if (p.type === 'beta') {
          gmCtx.fillStyle = '#f87171';
          gmCtx.shadowColor = '#f87171';
          gmCtx.shadowBlur = 10;
          gmCtx.beginPath();
          gmCtx.arc(px, py, 5, 0, Math.PI * 2);
          gmCtx.fill();
          gmCtx.shadowBlur = 0;

          // Guided Step 2: Draw dotted trajectory line above anode
          if (sim.guidedExperimentActive && sim.guidedExperimentStep === 2) {
            gmCtx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
            gmCtx.lineWidth = 1.5;
            gmCtx.setLineDash([4, 4]);
            gmCtx.beginPath();
            gmCtx.moveTo(left, py);
            gmCtx.lineTo(px, py);
            gmCtx.stroke();
            gmCtx.setLineDash([]);
          }
        } else if (p.type === 'gamma') {
          gmCtx.strokeStyle = '#34d399';
          gmCtx.setLineDash([3, 3]);
          gmCtx.beginPath();
          gmCtx.arc(px, py, 3, 0, Math.PI * 2);
          gmCtx.stroke();
          gmCtx.setLineDash([]);
        } else if (p.type === 'alpha') {
          gmCtx.fillStyle = '#fbbf24';
          gmCtx.strokeStyle = '#ef4444';
          gmCtx.lineWidth = 2;
          gmCtx.beginPath();
          gmCtx.arc(px, py, 5, 0, Math.PI * 2);
          gmCtx.fill();
          gmCtx.stroke();
        }

        if (!sim.guidedExperimentActive && (p.life <= 0 || p.x < -1.4 || p.x > 1.4 || Math.abs(p.y) > 1.3)) {
          particles.splice(i, 1);
        }
      }

      // OUTWARD ION DRIFT (drifts slowly from collision coordinates outward to cathode wall)
      for (let i = ions.length - 1; i >= 0; i--) {
        const ion = ions[i];
        if (!sim.guidedExperimentActive) {
          const dir = ion.driftDir || 1;
          ion.y += dir * 0.0018 * sim.timeDilation;
          ion.life -= 0.004 * sim.timeDilation;
        }

        const ix = cx + ion.x * (tubeW * 0.45);
        const iy = cy + ion.y * (tubeH * 0.45);

        if (ion.isQuenched) {
          gmCtx.fillStyle = '#c084fc';
          gmCtx.fillRect(ix - 2, iy - 2, 4, 4);
        } else {
          gmCtx.fillStyle = '#f59e0b';
          gmCtx.beginPath();
          gmCtx.arc(ix, iy, 3.5, 0, Math.PI * 2);
          gmCtx.fill();
        }

        if (!sim.guidedExperimentActive && (ion.life <= 0 || Math.abs(ion.y) >= 0.95)) {
          ions.splice(i, 1);
        }
      }

      // STEP 3: OFF-ANODE NEUTRAL ARGON ATOM AND COLLISION PRODUCING Ar+ AND e- AT THE SAME SITE ABOVE ANODE
      if (sim.guidedExperimentActive && sim.guidedExperimentStep === 3) {
        const atomX = cx - 0.2 * (tubeW * 0.45);
        const atomY = cy - 0.35 * (tubeH * 0.45); // OFF-ANODE at y = -0.35

        // Draw Neutral Argon Atom at collision point above anode
        gmCtx.fillStyle = 'rgba(148, 163, 184, 0.4)';
        gmCtx.strokeStyle = '#94a3b8';
        gmCtx.lineWidth = 1.5;
        gmCtx.setLineDash([2, 2]);
        gmCtx.beginPath();
        gmCtx.arc(atomX, atomY, 12, 0, Math.PI * 2);
        gmCtx.fill();
        gmCtx.stroke();
        gmCtx.setLineDash([]);

        gmCtx.fillStyle = '#e2e8f0';
        gmCtx.font = 'bold 9px JetBrains Mono';
        gmCtx.fillText('Ar Atom', atomX - 18, atomY - 16);

        const eP = particles.find(p => p.type === 'electron');
        const iP = ions[0];

        if (eP && iP) {
          const eX = cx + eP.x * (tubeW * 0.45);
          const eY = cy + eP.y * (tubeH * 0.45);
          const iX = cx + iP.x * (tubeW * 0.45);
          const iY = cy + iP.y * (tubeH * 0.45);

          // Leader Line 1: Blue Electron (cyan) -> Top Badge
          gmCtx.strokeStyle = '#38bdf8';
          gmCtx.lineWidth = 1.5;
          gmCtx.beginPath();
          gmCtx.moveTo(eX, eY);
          gmCtx.lineTo(eX + 35, eY - 25);
          gmCtx.stroke();

          gmCtx.fillStyle = 'rgba(15, 23, 42, 0.95)';
          gmCtx.strokeStyle = '#38bdf8';
          gmCtx.lineWidth = 1;
          gmCtx.beginPath();
          gmCtx.roundRect(eX + 35, eY - 40, 260, 24, 4);
          gmCtx.fill();
          gmCtx.stroke();

          gmCtx.fillStyle = '#38bdf8';
          gmCtx.font = 'bold 10px JetBrains Mono';
          gmCtx.fillText('BLUE ELECTRON (e⁻) → Attracted to Anode (+)', eX + 41, eY - 24);

          // Leader Line 2: Orange Argon Ion -> Bottom Badge
          gmCtx.strokeStyle = '#f59e0b';
          gmCtx.lineWidth = 1.5;
          gmCtx.beginPath();
          gmCtx.moveTo(iX, iY);
          gmCtx.lineTo(iX - 35, iY + 25);
          gmCtx.stroke();

          gmCtx.fillStyle = 'rgba(15, 23, 42, 0.95)';
          gmCtx.strokeStyle = '#f59e0b';
          gmCtx.lineWidth = 1;
          gmCtx.beginPath();
          gmCtx.roundRect(iX - 250, iY + 14, 270, 24, 4);
          gmCtx.fill();
          gmCtx.stroke();

          gmCtx.fillStyle = '#f59e0b';
          gmCtx.font = 'bold 10px JetBrains Mono';
          gmCtx.fillText('ORANGE ARGON ION (Ar⁺) → Attracted to Cathode (−)', iX - 244, iY + 30);
        }
      }

      // STEP 4: VECTOR ASYMMETRY DIRECTIONAL LABELS
      if (sim.guidedExperimentActive && sim.guidedExperimentStep === 4) {
        gmCtx.fillStyle = '#38bdf8';
        gmCtx.font = 'bold 10px JetBrains Mono';
        gmCtx.fillText('FAST ELECTRONS → ANODE (+)', cx - 60, cy - 35);

        gmCtx.fillStyle = '#f59e0b';
        gmCtx.font = 'bold 10px JetBrains Mono';
        gmCtx.fillText('SLOW POSITIVE IONS ← CATHODE (−)', cx - 80, cy + 45);
      }

      positionHUDLabels(w, h, left, right, top, cy, tubeW, tubeH);
    }

    function drawOscilloscope() {
      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      if (!w || !h) return;

      scopeCtx.clearRect(0, 0, w, h);

      const zeroY = h * 0.75;

      if (currentTheme === 'rocketboys') {
        scopeCtx.strokeStyle = 'rgba(120, 170, 120, 0.25)';
        scopeCtx.lineWidth = 1;
        scopeCtx.setLineDash([3, 3]);
        scopeCtx.beginPath();
        scopeCtx.moveTo(0, zeroY);
        scopeCtx.lineTo(w, zeroY);
        scopeCtx.stroke();
        scopeCtx.setLineDash([]);

        scopeCtx.strokeStyle = '#A9C98F';
        scopeCtx.lineWidth = 2.0;
        scopeCtx.shadowColor = '#A9C98F';
        scopeCtx.shadowBlur = 2; // Subtle phosphor, no neon bloom
      } else if (currentTheme === 'chernobyl') {
        scopeCtx.strokeStyle = 'rgba(143, 175, 114, 0.20)';
        scopeCtx.lineWidth = 1;
        scopeCtx.setLineDash([2, 2]);
        scopeCtx.beginPath();
        scopeCtx.moveTo(0, zeroY);
        scopeCtx.lineTo(w, zeroY);
        scopeCtx.stroke();
        scopeCtx.setLineDash([]);

        scopeCtx.strokeStyle = '#A5BE7A';
        scopeCtx.lineWidth = 1.8;
        scopeCtx.shadowColor = '#8FAF72';
        scopeCtx.shadowBlur = 3; // Dim analogue Soviet CRT
      } else {
        scopeCtx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
        scopeCtx.lineWidth = 1;
        scopeCtx.setLineDash([4, 4]);
        scopeCtx.beginPath();
        scopeCtx.moveTo(0, zeroY);
        scopeCtx.lineTo(w, zeroY);
        scopeCtx.stroke();
        scopeCtx.setLineDash([]);

        scopeCtx.strokeStyle = '#34d399';
        scopeCtx.lineWidth = 2.2;
        scopeCtx.shadowColor = '#10b981';
        scopeCtx.shadowBlur = 8;
      }
      scopeCtx.beginPath();

      const len = sim.scopeBuffer.length;
      const step = w / len;
      for (let i = 0; i < len; i++) {
        const bufIdx = (sim.scopeIndex + i) % len;
        const x = i * step;
        const v = sim.scopeBuffer[bufIdx];
        const y = zeroY - v * 14.0;
        if (i === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);

        if (!sim.guidedExperimentActive) {
          sim.scopeBuffer[bufIdx] *= 0.97;
        }
      }
      scopeCtx.stroke();
      scopeCtx.shadowBlur = 0;
    }

    // Continuous Poisson Stochastic Emission Loop
    let lastStochasticTime = performance.now();
    function processStochasticEmissions(timestamp) {
      const dt = (timestamp - lastStochasticTime) / 1000;
      lastStochasticTime = timestamp;

      // STEP 2 ANIMATED PARTICLE ENTRY LOOP (OFF-ANODE AT y = -0.35)
      if (sim.guidedExperimentActive && sim.guidedExperimentStep === 2 && sim.guidedStep2Animating) {
        sim.guidedStep2Progress += 0.025;
        const currentX = Math.min(-0.2, -1.2 + sim.guidedStep2Progress * 1.0);
        if (particles.length > 0) {
          particles[0].x = currentX;
          particles[0].y = -0.35; // OFF-ANODE TRAJECTORY ABOVE CENTRAL WIRE
        }
        if (currentX >= -0.2) {
          sim.guidedStep2Animating = false;
          const actionBtn = document.getElementById('btn-guided-action');
          if (actionBtn) actionBtn.innerText = '[ WATCH COLLISION ]';
        }
        return;
      }

      if (sim.guidedExperimentActive) return; // Suppress stochastic emissions in Guided Experiment Mode

      if (sim.state === 'DISCHARGE' || sim.state === 'DEAD' || sim.state === 'RECOVERY') {
        sim.stateTimer_us += dt * 1000000 * sim.timeDilation;

        sim.spaceChargeRadius_mm += 0.02 * sim.timeDilation;
        sim.spaceChargeScreening = Math.max(0, sim.spaceChargeScreening - 0.012 * sim.timeDilation);

        // Threshold-driven detector state logic (space-charge field screening determines state)
        if (sim.spaceChargeScreening > 0.40) {
          if (sim.state !== 'DEAD') {
            sim.state = 'DEAD';
            updateDetectorStatePill();
          }
        } else if (sim.spaceChargeScreening > 0.02) {
          if (sim.state !== 'RECOVERY') {
            sim.state = 'RECOVERY';
            updateDetectorStatePill();
          }
        } else {
          if (sim.state !== 'READY') {
            sim.state = 'READY';
            sim.spaceChargeCount = 0;
            sim.spaceChargeScreening = 0;
            updateDetectorStatePill();
          }
        }
      }

      if (sim.voltage >= 1450) {
        if (Math.random() < 0.6) {
          fireIncomingParticle();
          showMicroStep('CONTINUOUS BREAKDOWN', 'UNSAFE: Electric field exceeds gas dielectric breakdown. Quenching disabled.');
        }
      }

      // SOURCE MODE HANDLING: SINGLE BETA (MANUAL) vs NATURAL SAMPLE (STOCHASTIC)
      if (sim.sourceMode === 'single' || sim.manualSingleMode) {
        return;
      }

      // NATURAL SAMPLE STOCHASTIC ARRIVALS (Poisson Process based on disc solid angle 1/d²)
      const f_geom = getGeometricSolidAngle(sim.sourceDistance_cm);
      const meanRate = sim.radiationType === 'background' 
        ? 0.8 
        : (sim.sourceActivity_kBq * 1000 * f_geom * 0.008 + 0.8);

      const prob = 1.0 - Math.exp(-meanRate * dt);
      if (Math.random() < prob) {
        fireIncomingParticle();
      }

      const now = performance.now();
      sim.recentPulses = sim.recentPulses.filter(t => now - t <= 1000);
      const rawObservedRate = sim.recentPulses.length;

      // Add Poisson counting fluctuations: sigma = sqrt(N)
      const poissonFluctuation = rawObservedRate > 0 ? (Math.random() - 0.5) * Math.sqrt(rawObservedRate) * 0.3 : 0;
      const observedRate = Math.max(0, rawObservedRate + poissonFluctuation);
      
      const tau_sec = sim.deadTime_us * 1e-6;
      let trueRate = observedRate;
      if (observedRate * tau_sec < 0.95) {
        trueRate = observedRate / Math.max(0.01, (1.0 - observedRate * tau_sec));
      } else {
        trueRate = observedRate * 3.5;
      }

      document.getElementById('scaler-observed-rate').innerHTML = `${observedRate.toFixed(1)} <span class="text-[10px] font-normal">CPS</span>`;
      document.getElementById('scaler-cpm-text').innerText = `${Math.round(observedRate * 60)} CPM`;
      document.getElementById('scaler-true-rate').innerHTML = `${trueRate.toFixed(1)} <span class="text-[10px] font-normal">CPS</span>`;
      
      const lossPercent = trueRate > 0 ? Math.max(0, ((trueRate - observedRate) / trueRate) * 100) : 0;
      document.getElementById('dead-time-loss-percent').innerText = `Loss: ${lossPercent.toFixed(1)}%`;
    }

    function fireIncomingParticle() {
      // Stochastic entry variations: height y, velocity angle vy
      const startY = (Math.random() > 0.5 ? 1 : -1) * (0.15 + Math.random() * 0.40);
      const vy = (Math.random() - 0.5) * 0.12;
      let pType = sim.radiationType;
      if (pType === 'background') {
        pType = Math.random() < 0.7 ? 'beta' : 'gamma';
      }

      const p = new Particle(pType, -1.1, startY, 0.85, vy, 0);
      particles.push(p);
    }

    function setSourceMode(mode) {
      sim.sourceMode = mode;
      const btnSingle = document.getElementById('btn-mode-single');
      const btnNatural = document.getElementById('btn-mode-natural');
      const desc = document.getElementById('source-mode-desc');

      if (mode === 'single') {
        sim.manualSingleMode = true;
        btnSingle.className = "px-2 py-0.5 rounded bg-emerald-600 text-white font-bold transition";
        btnNatural.className = "px-2 py-0.5 rounded text-slate-400 hover:text-white transition";
        desc.innerHTML = `<span class="text-emerald-400 font-semibold">● SINGLE BETA MODE:</span> Chamber is idle. Click 'FIRE SINGLE STOCHASTIC PARTICLE' to launch one incoming particle and observe its interaction.`;
        updatePhysicalStatusStrip('READY');
      } else {
        sim.manualSingleMode = false;
        btnNatural.className = "px-2 py-0.5 rounded bg-cyan-600 text-white font-bold transition";
        btnSingle.className = "px-2 py-0.5 rounded text-slate-400 hover:text-white transition";
        desc.innerHTML = `<span class="text-cyan-400 font-semibold">● NATURAL SAMPLE ACTIVE:</span> Random radioactive decays arrive stochastically via Poisson distribution based on Activity (${sim.sourceActivity_kBq} kBq) and Distance (${sim.sourceDistance_cm.toFixed(1)} cm).`;
        updatePhysicalStatusStrip('READY');
      }
    }

    // Initialize Scientific Charts
    let plateauChart = null;
    let regionsChart = null;

    function initCharts() {
      const pCtx = document.getElementById('plateauChartCanvas').getContext('2d');
      plateauChart = new Chart(pCtx, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: 'Count Rate (CPS)',
            data: [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.2,
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#34d399'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              title: { display: true, text: 'Applied Voltage (V)', color: '#94a3b8', font: { size: 9 } },
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: { color: '#94a3b8', font: { size: 8 } }
            },
            y: {
              title: { display: true, text: 'Counts / sec', color: '#94a3b8', font: { size: 9 } },
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: { color: '#94a3b8', font: { size: 8 } }
            }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });

      const rCtx = document.getElementById('regionsChartCanvas').getContext('2d');
      regionsChart = new Chart(rCtx, {
        type: 'line',
        data: {
          labels: ['I:Recomb', 'II:IonChamb', 'III:Prop', 'IV:LimProp', 'V:Geiger', 'VI:Discharge'],
          datasets: [
            {
              label: 'Alpha Particle Track',
              data: [1, 2, 4, 6.5, 9, 11],
              borderColor: '#f59e0b',
              borderWidth: 2,
              tension: 0.3
            },
            {
              label: 'Beta Particle Track',
              data: [0.5, 1.2, 2.8, 5.5, 9, 11],
              borderColor: '#38bdf8',
              borderWidth: 2,
              tension: 0.3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 8 } } },
            y: { 
              title: { display: true, text: 'Log10 Ion Pairs Collected', color: '#94a3b8', font: { size: 8 } },
              grid: { color: 'rgba(255,255,255,0.05)' }, 
              ticks: { color: '#94a3b8', font: { size: 8 } } 
            }
          },
          plugins: {
            legend: { labels: { color: '#e2e8f0', font: { size: 9 } } }
          }
        }
      });
    }

    // Automated Plateau Scan
    let isScanningPlateau = false;
    async function runPlateauScan() {
      if (isScanningPlateau) return;
      isScanningPlateau = true;
      const btn = document.getElementById('btn-run-plateau-scan');
      btn.innerText = "SCANNING...";
      btn.classList.add('bg-amber-600');

      try {
        plateauChart.data.labels = [];
        plateauChart.data.datasets[0].data = [];
        plateauChart.update();

        const originalVoltage = sim.voltage;

        for (let v = 400; v <= 1400; v += 50) {
          sim.voltage = v;
          document.getElementById('input-voltage').value = v;
          updatePhysicalParameters();

          let expectedCPS = 0;
          if (v < 580) {
            expectedCPS = 0;
          } else if (v < 720) {
            // Rapid steep rise from 580V (Vs) to 720V (Vk - Knee)
            const t = (v - 580) / (720 - 580);
            expectedCPS = Math.pow(t, 1.4) * 100;
          } else if (v <= 1200) {
            // Stable Plateau Region (720V to 1200V) with 3.2% / 100V positive slope
            const vOffset = (v - 720) / 100;
            expectedCPS = 100 + vOffset * 3.2 + (Math.random() - 0.5) * 2.5;
          } else {
            // Continuous Breakdown Region (v > 1200V) curving upward cleanly
            const vOver = (v - 1200) / 100;
            expectedCPS = 115.36 + Math.pow(vOver, 1.7) * 35.0 + (Math.random() - 0.5) * 4.0;
          }

          plateauChart.data.labels.push(`${v}V`);
          plateauChart.data.datasets[0].data.push(Math.round(expectedCPS));
          plateauChart.update();

          await new Promise(r => setTimeout(r, 80));
        }

        sim.voltage = originalVoltage;
        document.getElementById('input-voltage').value = originalVoltage;
        updatePhysicalParameters();
      } finally {
        isScanningPlateau = false;
        btn.innerText = "AUTO-SCAN PLATEAU";
        btn.classList.remove('bg-amber-600');
      }
    }

    /* =========================================================================
       DEDICATED DETERMINISTIC GUIDED EXPERIMENT ENGINE
       ========================================================================= */
    const guidedSteps = [
      {
        step: 1,
        targetId: 'panel-gm-chamber',
        title: '1 / 7 — MEET THE DETECTOR',
        desc: 'Radiation enters through the <strong>Mica Window</strong> and ionizes the <strong>Argon Gas</strong>.<br><br>The central thin wire is the <strong class="text-amber-400">ANODE (+)</strong>.<br>The outer metal cylinder is the <strong class="text-blue-400">CATHODE (−)</strong>.<br><br>The electric field between them drives charged particles toward the electrodes.',
        actionBtnText: '[ NEXT: SEND IN PARTICLE ]',
        setup: () => {
          particles.length = 0;
          ions.length = 0;
          uvPhotons.length = 0;
          collisionFlashes.length = 0;
          sim.state = 'READY';
          updateDetectorStatePill();
        }
      },
      {
        step: 2,
        targetId: 'panel-gm-chamber',
        title: '2 / 7 — SEND IN ONE PARTICLE',
        desc: 'Watch the Beta particle enter through the mica window into the gas chamber <strong>above the central anode wire</strong>:<br><br><div class="grid grid-cols-2 gap-2 font-mono text-[10px] bg-slate-950 p-2 rounded border border-slate-800"><div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-400"></span><strong class="text-red-300">Beta (β⁻):</strong> Incident radiation (above wire)</div><div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span><strong class="text-cyan-300">Electron (e⁻):</strong> Fast negative charge</div><div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span><strong class="text-amber-300">Argon Ion (Ar⁺):</strong> Slow positive ion</div><div class="flex items-center gap-1.5"><span class="w-2 h-2 rotate-45 bg-emerald-400"></span><strong class="text-emerald-300">UV Photon (γ_uv):</strong> Discharge light</div></div>',
        actionBtnText: '[ ENTERING CHAMBER... ]',
        setup: () => {
          particles.length = 0;
          ions.length = 0;
          uvPhotons.length = 0;
          collisionFlashes.length = 0;
          sim.guidedStep2Animating = true;
          sim.guidedStep2Progress = 0;
          // Spawn Beta particle outside mica window ABOVE ANODE (y = -0.35)
          particles.push(new Particle('beta', -1.2, -0.35, 0, 0, 0));
        }
      },
      {
        step: 3,
        targetId: 'panel-gm-chamber',
        title: '3 / 7 — ONE COLLISION CREATES TWO CHARGES',
        desc: 'The Beta particle strikes an Argon atom <strong>on the exact same off-anode path</strong> above the wire:<br><br><span class="font-mono text-cyan-300 font-bold text-center block text-xs">Ar + radiation → Ar⁺ + e⁻</span><br>One collision creates <strong>ONE electron–ion pair</strong> above the anode.<br>Negative electron $e^-$ is attracted down toward the central wire.<br>Positive Argon ion $Ar^+$ is attracted up toward the cathode wall.',
        actionBtnText: '[ WATCH AVALANCHE ]',
        setup: () => {
          particles.length = 0;
          ions.length = 0;
          uvPhotons.length = 0;
          collisionFlashes.length = 0;
          // Deterministic primary collision pair originating at (-0.2, -0.35) above anode
          particles.push(new Particle('electron', -0.1, -0.25, 0, 0, 0));
          ions.push({ x: -0.3, y: -0.45, driftDir: 1, life: 1.0, isQuenched: false });
        }
      },
      {
        step: 4,
        targetId: 'panel-gm-chamber',
        title: '4 / 7 — ONE ELECTRON BECOMES AN AVALANCHE',
        desc: 'Now follow <strong>that exact electron</strong>.<br><br>As it accelerates toward the thin anode wire ($r = 0.05\\,\\text{mm}$), the electric field becomes intense, triggering an exponential cascade:<br><br><div class="bg-slate-950 p-1.5 rounded border border-cyan-500/40 text-cyan-400 font-mono font-bold text-center text-xs">1 → 2 → 4 → 8 → 16 → 32 → … Avalanche Gain: 3.4 × 10⁹</div>',
        actionBtnText: '[ SEE ELECTRICAL PULSE ]',
        setup: () => {
          particles.length = 0;
          ions.length = 0;
          uvPhotons.length = 0;
          collisionFlashes.length = 0;
          // Continuous avalanche multiplication snapshot
          for (let i = 0; i < 25; i++) {
            particles.push(new Particle('electron', (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.08, 0, 0, 1));
            ions.push({ x: (Math.random() - 0.5) * 0.35, y: Math.sign(Math.random()-0.5)*(0.2 + Math.random()*0.4), driftDir: 1, life: 1.0, isQuenched: false });
          }
        }
      },
      {
        step: 5,
        targetId: 'panel-oscilloscope',
        title: '5 / 7 — THE AVALANCHE BECOMES A COUNT',
        desc: 'Avalanche electrons hitting the anode wire deposit their charge, producing a sharp voltage pulse on the Tektronix Oscilloscope and incrementing the Canberra Scaler count to <strong>000001</strong>!<br><br><div class="bg-slate-950 p-1.5 rounded border border-emerald-500/40 text-emerald-400 font-mono font-bold text-center text-[10px]">Radiation → Ionization → Avalanche → Voltage Pulse → Count</div>',
        actionBtnText: '[ LEARN DEAD TIME ]',
        setup: () => {
          generateElectricalPulse(5.0);
        }
      },
      {
        step: 6,
        targetId: ['detector-status-pill', 'panel-oscilloscope'],
        title: '6 / 7 — WHY THE DETECTOR NEEDS TIME TO RECOVER',
        desc: 'Electrons vanish almost instantly, but positive Argon ions move ~800× slower. They linger around the anode, weakening the electric field.<br><br>The detector cycles: <span class="text-rose-400 font-mono font-bold">DISCHARGE → DEAD → RECOVERY → READY</span>.<br>Until ions reach the cathode wall, new radiation cannot trigger a pulse.',
        actionBtnText: '[ ENTER RESEARCH LABORATORY ]',
        setup: () => {
          sim.state = 'DEAD';
          sim.stateTimer_us = 0;
          updateDetectorStatePill();
        }
      },
      {
        step: 7,
        targetId: 'panel-controls',
        title: '7 / 7 — NOW RUN THE LAB',
        desc: 'You have mastered the complete physical detection chain!<br><br>Now explore the research laboratory: choose Single Beta or Natural Sample, adjust Voltage ($V_0$), Activity ($A$), Distance ($d$), Pressure ($P$), and Quench gas to analyze detector plateau characteristics.',
        actionBtnText: '[ EXPLORE THE LABORATORY ]',
        setup: () => {
          sim.guidedExperimentActive = false;
          updatePhysicalStatusStrip('READY');
        }
      }
    ];

    // Draggable Guided Card Setup
    let isDraggingGuidedCard = false;
    let guidedDragStartX = 0, guidedDragStartY = 0;
    let guidedInitialLeft = 0, guidedInitialTop = 0;

    function setupDraggableGuidedCard() {
      const cardHeader = document.getElementById('guided-card-header');
      const cardEl = document.getElementById('guided-card');

      cardHeader.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return;
        isDraggingGuidedCard = true;
        cardHeader.classList.replace('cursor-grab', 'cursor-grabbing');
        guidedDragStartX = e.clientX;
        guidedDragStartY = e.clientY;
        const rect = cardEl.getBoundingClientRect();
        guidedInitialLeft = rect.left;
        guidedInitialTop = rect.top;
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDraggingGuidedCard) return;
        e.preventDefault();
        const dx = e.clientX - guidedDragStartX;
        const dy = e.clientY - guidedDragStartY;
        const newLeft = Math.max(10, Math.min(window.innerWidth - cardEl.offsetWidth - 10, guidedInitialLeft + dx));
        const newTop = Math.max(10, Math.min(window.innerHeight - cardEl.offsetHeight - 10, guidedInitialTop + dy));
        cardEl.style.left = `${newLeft}px`;
        cardEl.style.top = `${newTop}px`;
      });

      window.addEventListener('mouseup', () => {
        if (isDraggingGuidedCard) {
          isDraggingGuidedCard = false;
          cardHeader.classList.replace('cursor-grabbing', 'cursor-grab');
        }
      });
    }

    // HIGHLIGHTING SUPPORT FOR SINGLE OR MULTIPLE TARGET IDS
    function applyGuidedHighlight(targetId) {
      document.querySelectorAll('.guided-highlight').forEach(el => el.classList.remove('guided-highlight'));
      document.querySelectorAll('.guided-parent-highlight').forEach(el => el.classList.remove('guided-parent-highlight'));

      const ids = Array.isArray(targetId) ? targetId : [targetId];
      let firstTargetEl = null;

      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          if (!firstTargetEl) firstTargetEl = el;
          el.classList.add('guided-highlight');
          let parentPanel = el.closest('.inspect-hoverable, main > section > div');
          if (parentPanel && parentPanel !== el) {
            parentPanel.classList.add('guided-parent-highlight');
          }
        }
      });

      return firstTargetEl;
    }

    function autoPositionGuidedCard(targetEl, stepNum) {
      const cardEl = document.getElementById('guided-card');
      const vWidth = window.innerWidth;
      const vHeight = window.innerHeight;
      
      cardEl.classList.remove('hidden');
      const cardW = cardEl.offsetWidth || 440;
      const cardH = cardEl.offsetHeight || 240;

      // STEP 5: POSITION CARD AT LOWER-LEFT SO OSCILLOSCOPE CRT IS 100% UNOBSTRUCTED
      if (stepNum === 5) {
        cardEl.style.left = `${Math.max(20, vWidth * 0.05)}px`;
        cardEl.style.top = `${Math.max(20, vHeight * 0.52)}px`;
        return;
      }

      // STEP 6: POSITION CARD AT TOP-LEFT SO BOTH CHAMBER AND OSCILLOSCOPE ARE VISIBLE
      if (stepNum === 6) {
        cardEl.style.left = `${Math.max(20, vWidth * 0.05)}px`;
        cardEl.style.top = `${Math.max(20, vHeight * 0.11)}px`;
        return;
      }

      if (!targetEl) {
        cardEl.style.left = `${(vWidth - cardW) / 2}px`;
        cardEl.style.top = `${(vHeight - cardH) / 2}px`;
        return;
      }

      const tRect = targetEl.getBoundingClientRect();

      if (tRect.left > vWidth * 0.4 && tRect.top > vHeight * 0.4) {
        cardEl.style.left = `${Math.max(20, vWidth * 0.06)}px`;
        cardEl.style.top = `${Math.max(20, vHeight * 0.12)}px`;
      } else if (tRect.left < vWidth * 0.5) {
        const leftPos = Math.min(vWidth - cardW - 20, Math.max(vWidth * 0.52, tRect.right + 20));
        cardEl.style.left = `${leftPos}px`;
        cardEl.style.top = `${Math.max(20, vHeight * 0.18)}px`;
      } else {
        cardEl.style.left = `${(vWidth - cardW) / 2}px`;
        cardEl.style.top = `${Math.max(20, vHeight * 0.1)}px`;
      }
    }

    function startGuidedExperiment(stepNum = 1) {
      sim.guidedExperimentActive = true;
      sim.guidedExperimentStep = stepNum;

      document.getElementById('micro-event-banner').style.opacity = '0';
      document.getElementById('guided-backdrop').classList.remove('hidden');

      renderGuidedStep(stepNum);
    }

    function renderGuidedStep(stepNum) {
      sim.guidedExperimentStep = stepNum;
      const stepObj = guidedSteps.find(s => s.step === stepNum);
      if (!stepObj) {
        exitGuidedExperiment();
        return;
      }

      const targetEl = applyGuidedHighlight(stepObj.targetId);
      autoPositionGuidedCard(targetEl, stepNum);

      document.getElementById('guided-step-badge').innerText = `EXPERIMENT STEP ${stepNum} / ${guidedSteps.length}`;
      document.getElementById('guided-title').innerText = stepObj.title;
      document.getElementById('guided-desc').innerHTML = stepObj.desc;

      const prevBtn = document.getElementById('btn-guided-prev');
      prevBtn.disabled = (stepNum === 1);

      document.getElementById('btn-guided-action').innerText = stepObj.actionBtnText;

      if (stepObj.setup) stepObj.setup();

      if (window.renderMathInElement) {
        try {
          renderMathInElement(document.getElementById('guided-card'), {
            delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
          });
        } catch(e){}
      }
    }

    function exitGuidedExperiment() {
      sim.guidedExperimentActive = false;

      document.getElementById('micro-event-banner').style.opacity = '1';
      document.querySelectorAll('.guided-highlight').forEach(el => el.classList.remove('guided-highlight'));
      document.querySelectorAll('.guided-parent-highlight').forEach(el => el.classList.remove('guided-parent-highlight'));
      document.getElementById('guided-backdrop').classList.add('hidden');
      document.getElementById('guided-card').classList.add('hidden');
      updatePhysicalStatusStrip('READY');
    }

    /* =========================================================================
       INFORMATION & THEORY MODAL CONTROLS
       ========================================================================= */
    function toggleInfoModal(show) {
      const backdrop = document.getElementById('info-modal-backdrop');
      if (show) {
        backdrop.classList.remove('hidden');
        if (window.renderMathInElement) {
          try {
            renderMathInElement(document.getElementById('info-modal'), {
              delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
            });
          } catch(e){}
        }
      } else {
        backdrop.classList.add('hidden');
      }
    }

    /* =========================================================================
       CONTEXTUAL INSPECTOR TOOL ("WHAT AM I LOOKING AT?")
       ========================================================================= */
    function toggleInspectorMode() {
      sim.inspectorActive = !sim.inspectorActive;
      const banner = document.getElementById('inspector-active-banner');
      const popover = document.getElementById('inspector-popover');

      if (sim.inspectorActive) {
        document.body.classList.add('inspector-mode-active');
        banner.classList.remove('hidden');
      } else {
        document.body.classList.remove('inspector-mode-active');
        banner.classList.add('hidden');
        popover.classList.add('hidden');
      }
    }

    function setupInspectorListeners() {
      document.querySelectorAll('.inspect-hoverable').forEach(el => {
        el.addEventListener('click', (e) => {
          if (!sim.inspectorActive) return;
          e.stopPropagation();
          const title = el.dataset.inspectTitle || "LABORATORY INSTRUMENT";
          const desc = el.dataset.inspectDesc || "Interactive simulation component.";

          const popover = document.getElementById('inspector-popover');
          document.getElementById('inspect-popover-title').innerText = title;
          document.getElementById('inspect-popover-desc').innerText = desc;
          popover.classList.remove('hidden');
        });
      });

      document.getElementById('btn-close-popover').addEventListener('click', () => {
        document.getElementById('inspector-popover').classList.add('hidden');
      });

      document.getElementById('btn-exit-inspector').addEventListener('click', toggleInspectorMode);
    }

    /* =========================================================================
       THEME ENGINE & INSPIRED SYNTHESIZED SOUNDTRACKS
       Standard Lab, Rocket Boys (1960s Atomic Science) & Chernobyl (1986 USSR)
       ========================================================================= */
    let currentTheme = 'standard';
    let isThemeMusicPlaying = false;
    let themeMusicTimer = null;
    let themeAudioNodes = [];

    function stopThemeMusic() {
      isThemeMusicPlaying = false;
      if (themeMusicTimer) {
        clearInterval(themeMusicTimer);
        themeMusicTimer = null;
      }
      themeAudioNodes.forEach(node => {
        try { node.stop(); } catch(e){}
        try { node.disconnect(); } catch(e){}
      });
      themeAudioNodes = [];
    }

    function playRocketBoysThemeMusic() {
      stopThemeMusic();
      if (!sim.audioEnabled) return;
      initAudio();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      isThemeMusicPlaying = true;

      // Achint / Rocket Boys Pure Acoustic Grand Piano Anthem:
      // Ambitious, Hopeful & Inspiring Indian D Major Theme (Two-Hand Grand Piano)
      // Crystal-clear acoustic hammer partials + singing patriotic melody + rich flowing arpeggios

      function playGrandPianoNote(freq, time, duration = 1.6, vel = 0.12, isLead = false) {
        if (!audioCtx || !isThemeMusicPlaying || currentTheme !== 'rocketboys') return;
        // Warm 3-harmonic acoustic grand piano model (pure, clean, non-abrasive)
        const harmonics = isLead ? [1.0, 2.0, 3.01] : [1.0, 2.0];
        harmonics.forEach((h, idx) => {
          try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();

            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq * h, time);

            filter.type = 'lowpass';
            // Warm wooden soundboard filter
            const cutoff = isLead ? Math.min(3800, freq * 4.5) : Math.min(2200, freq * 3.5);
            filter.frequency.setValueAtTime(cutoff, time);
            filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.2), time + duration);

            const hGain = vel * (1.0 / (idx * 1.2 + 1));
            gain.gain.setValueAtTime(0.0001, time);
            gain.gain.linearRampToValueAtTime(hGain, time + 0.012); // Clean piano hammer strike
            gain.gain.exponentialRampToValueAtTime(0.0001, time + duration); // Natural resonance decay

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(time);
            osc.stop(time + duration + 0.05);
            themeAudioNodes.push(osc, gain);
          } catch(e){}
        });
      }

      // Left Hand Flowing Arpeggio Pattern (250ms cadence)
      // Measures 1-4: D Major -> G Major -> B Minor -> A/D Major
      const leftHandArpeggios = [
        // D Major (0-4s)
        146.83, 220.00, 293.66, 369.99, 440.00, 587.33, 440.00, 369.99,
        293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 293.66, 220.00,
        // G Major (4-8s)
        98.00, 146.83, 196.00, 246.94, 293.66, 392.00, 293.66, 246.94,
        196.00, 246.94, 293.66, 392.00, 293.66, 246.94, 196.00, 146.83,
        // B Minor (8-12s)
        123.47, 185.00, 246.94, 293.66, 369.99, 493.88, 369.99, 293.66,
        246.94, 293.66, 369.99, 493.88, 369.99, 293.66, 246.94, 185.00,
        // A -> D Major Triumphant (12-16s)
        110.00, 164.81, 220.00, 277.18, 329.63, 440.00, 329.63, 277.18,
        146.83, 220.00, 293.66, 369.99, 440.00, 587.33, 440.00, 293.66
      ];

      // Deep Resonant Bass Notes on measure downbeats
      const bassNotes = [
        { timeOffset: 0.0, freq: 73.42 },  // D2
        { timeOffset: 4.0, freq: 98.00 },  // G2
        { timeOffset: 8.0, freq: 61.74 },  // B1
        { timeOffset: 12.0, freq: 110.00 }, // A2
        { timeOffset: 14.0, freq: 73.42 }   // D2
      ];

      // Right Hand Singing Patriotic Melody
      const rightHandMelody = [
        { timeOffset: 0.0, freq: 293.66, dur: 1.2, vel: 0.13 },  // D4 (Vision)
        { timeOffset: 0.75, freq: 369.99, dur: 1.2, vel: 0.14 }, // F#4
        { timeOffset: 1.5, freq: 440.00, dur: 1.4, vel: 0.15 },  // A4
        { timeOffset: 2.25, freq: 587.33, dur: 1.8, vel: 0.18 }, // D5 (Ascent)

        { timeOffset: 4.0, freq: 587.33, dur: 1.0, vel: 0.14 },  // D5
        { timeOffset: 4.75, freq: 659.25, dur: 1.0, vel: 0.15 }, // E5
        { timeOffset: 5.5, freq: 739.99, dur: 2.2, vel: 0.19 },  // F#5 (Triumphant Apex!)
        { timeOffset: 7.0, freq: 587.33, dur: 1.2, vel: 0.15 },  // D5

        { timeOffset: 8.0, freq: 783.99, dur: 1.0, vel: 0.16 },  // G5 (Exhilaration)
        { timeOffset: 8.75, freq: 739.99, dur: 1.0, vel: 0.15 }, // F#5
        { timeOffset: 9.5, freq: 659.25, dur: 1.2, vel: 0.14 },  // E5
        { timeOffset: 10.25, freq: 587.33, dur: 1.8, vel: 0.17 }, // D5

        { timeOffset: 12.0, freq: 440.00, dur: 0.9, vel: 0.14 }, // A4 (Pride)
        { timeOffset: 12.75, freq: 493.88, dur: 0.9, vel: 0.15 }, // B4
        { timeOffset: 13.5, freq: 587.33, dur: 1.2, vel: 0.17 }, // D5
        { timeOffset: 14.25, freq: 659.25, dur: 1.0, vel: 0.16 }, // E5
        { timeOffset: 15.0, freq: 587.33, dur: 2.4, vel: 0.20 }  // D5 (Grand Patriotic Resolution)
      ];

      function scheduleCycle(startBaseTime) {
        if (!isThemeMusicPlaying || currentTheme !== 'rocketboys') return;

        // 1. Deep Bass Foundations
        bassNotes.forEach(b => {
          const t = startBaseTime + b.timeOffset;
          playGrandPianoNote(b.freq, t, 3.6, 0.15, false);
        });

        // 2. Left Hand Flowing Arpeggios (Optimism & Forward Movement)
        leftHandArpeggios.forEach((freq, idx) => {
          const t = startBaseTime + idx * 0.25;
          const dynamicVel = (idx % 8 === 0) ? 0.09 : ((idx % 2 === 0) ? 0.07 : 0.045);
          playGrandPianoNote(freq, t, 1.4, dynamicVel, false);
        });

        // 3. Right Hand Singing Patriotic Melody
        rightHandMelody.forEach(m => {
          const t = startBaseTime + m.timeOffset;
          playGrandPianoNote(m.freq, t, m.dur, m.vel, true);
        });
      }

      // Initial cycle
      const cycleLength = 16.0; // 16-second complete loop
      let nextCycleTime = audioCtx.currentTime + 0.05;
      scheduleCycle(nextCycleTime);

      themeMusicTimer = setInterval(() => {
        if (!isThemeMusicPlaying || currentTheme !== 'rocketboys') return;
        const now = audioCtx.currentTime;
        if (now >= nextCycleTime - 2.0) {
          nextCycleTime += cycleLength;
          scheduleCycle(nextCycleTime);
        }
      }, 1000);
    }

    function playChernobylThemeMusic() {
      stopThemeMusic();
      if (!sim.audioEnabled) return;
      initAudio();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      isThemeMusicPlaying = true;

      // Deep eerie Soviet sub-drone (55 Hz / 110 Hz)
      try {
        const droneOsc = audioCtx.createOscillator();
        const droneGain = audioCtx.createGain();
        droneOsc.type = 'sawtooth';
        droneOsc.frequency.setValueAtTime(55.0, audioCtx.currentTime); // A1 sub

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(180, audioCtx.currentTime);

        droneGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        droneOsc.connect(filter);
        filter.connect(droneGain);
        droneGain.connect(audioCtx.destination);
        droneOsc.start();
        themeAudioNodes.push(droneOsc, droneGain);
      } catch(e){}

      // Ominous dissonant pulse (C2 / C#2 minor 2nd interval)
      const chernobylNotes = [65.41, 69.30, 65.41, 61.74, 55.00]; // C2, C#2, C2, B1, A1
      let step = 0;

      themeMusicTimer = setInterval(() => {
        if (!isThemeMusicPlaying || currentTheme !== 'chernobyl') return;
        try {
          const freq = chernobylNotes[step % chernobylNotes.length];
          step++;

          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

          gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start();
          osc.stop(audioCtx.currentTime + 1.3);
        } catch(e){}
      }, 1200);
    }

    function setTheme(themeName) {
      if (currentTheme === themeName && isThemeMusicPlaying) {
        stopThemeMusic();
        showMicroStep('THEME MUSIC PAUSED', 'Click theme button again to resume music.');
        return;
      }

      currentTheme = themeName;
      stopThemeMusic();

      const btnStd = document.getElementById('theme-btn-standard');
      const btnRb = document.getElementById('theme-btn-rocketboys');
      const btnCh = document.getElementById('theme-btn-chernobyl');
      const dropdownLabel = document.getElementById('theme-dropdown-current-label');
      const dropdownMenu = document.getElementById('theme-dropdown-menu');
      const dropdownArrow = document.getElementById('theme-dropdown-arrow');
      const headerBadge = document.getElementById('header-version-badge');
      const demoBtnBeta = document.getElementById('demo-beta');
      const demoBtnNoQuench = document.getElementById('demo-noquench');
      const scalerHeading = document.getElementById('scaler-heading-text');
      const scopeHeading = document.getElementById('scope-heading-text');

      // Close dropdown menu on selection
      if (dropdownMenu) dropdownMenu.classList.add('hidden');
      if (dropdownArrow) dropdownArrow.style.transform = 'rotate(0deg)';

      if (btnStd) btnStd.className = "w-full text-left px-2.5 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center justify-between";
      if (btnRb) btnRb.className = "w-full text-left px-2.5 py-1.5 rounded-md text-amber-300 hover:bg-amber-950/70 transition flex items-center justify-between border border-amber-900/40";
      if (btnCh) btnCh.className = "w-full text-left px-2.5 py-1.5 rounded-md text-emerald-400 hover:bg-emerald-950/70 transition flex items-center justify-between border border-emerald-900/40";

      if (themeName === 'standard') {
        if (btnStd) btnStd.className = "w-full text-left px-2.5 py-1.5 rounded-md bg-emerald-600 text-white font-bold transition flex items-center justify-between shadow-sm";
        if (dropdownLabel) dropdownLabel.innerHTML = '🎨 THEME: <strong class="text-emerald-400">STANDARD</strong>';
        document.body.dataset.theme = 'standard';
        if (headerBadge) headerBadge.innerText = "v2.7";
        if (demoBtnBeta) demoBtnBeta.innerText = "Single Beta (Manual)";
        if (demoBtnNoQuench) demoBtnNoQuench.innerText = "Runaway (Quench Off)";
        if (scalerHeading) scalerHeading.innerText = "NUCLEAR SCALER / RATEMETER";
        if (scopeHeading) scopeHeading.innerText = "TEKTRONIX DIGITAL STORAGE OSCILLOSCOPE";
        showMicroStep('STANDARD LAB MODE', 'Standard dark slate physics laboratory interface active.');
      } else if (themeName === 'rocketboys') {
        if (btnRb) btnRb.className = "w-full text-left px-2.5 py-1.5 rounded-md bg-[#174A6E] text-white font-bold transition flex items-center justify-between border border-[#9A7845] shadow-sm";
        if (dropdownLabel) dropdownLabel.innerHTML = '🚀 THEME: <strong class="text-[#174A6E]">ROCKET BOYS</strong>';
        document.body.dataset.theme = 'rocketboys';
        if (headerBadge) headerBadge.innerText = "D.A.E. / T.I.F.R. SPEC 1962";
        if (demoBtnBeta) demoBtnBeta.innerText = "THUMBA / ROHINI (Manual)";
        if (demoBtnNoQuench) demoBtnNoQuench.innerText = "Continuous Discharge (Quench Off)";
        if (scalerHeading) scalerHeading.innerText = "ANALOGUE PULSE INTEGRATOR / SCALER";
        if (scopeHeading) scopeHeading.innerText = "LABORATORY CATHODE-RAY OSCILLOGRAPH";
        playRocketBoysThemeMusic();
        showMicroStep('🚀 ROCKET BOYS (1962)', 'Ambitious & Triumphant Indian Scientific Era • Department of Atomic Energy & Thumba Rocket Launch!');
      } else if (themeName === 'chernobyl') {
        if (btnCh) btnCh.className = "w-full text-left px-2.5 py-1.5 rounded-md bg-[#34352F] text-[#8FAF72] font-bold transition flex items-center justify-between border border-[#8FAF72] shadow-sm";
        if (dropdownLabel) dropdownLabel.innerHTML = '☢️ THEME: <strong class="text-[#8FAF72]">CHERNOBYL</strong>';
        document.body.dataset.theme = 'chernobyl';
        if (headerBadge) headerBadge.innerText = "ЧАЭС ИМ. В.И. ЛЕНИНА • БЛОК 4";
        if (demoBtnBeta) demoBtnBeta.innerText = "Бета-источник (Manual)";
        if (demoBtnNoQuench) demoBtnNoQuench.innerText = "АЗ-5 / SCRAM (Quench Off)";
        if (scalerHeading) scalerHeading.innerText = "ИМПУЛЬСНЫЙ СЧЁТЧИК / SCALER";
        if (scopeHeading) scopeHeading.innerText = "ОСЦИЛЛОГРАФ УНИВЕРСАЛЬНЫЙ С1-65А";
        playChernobylThemeMusic();
        showMicroStep('☢️ CHERNOBYL (1986)', '1986 Soviet RBMK-1000 Control Room • Pripyat Dosimetry Unit active with inspired atmospheric soundscape!');
      }
      updateDetectorStatePill();
    }

    function playTactileUISound(type = 'switch') {
      if (!sim.audioEnabled || currentTheme !== 'chernobyl') return;
      try {
        initAudio();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        if (type === 'az5') {
          // Heavy industrial mechanical switch / relay actuation (deep metallic clunk)
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const filter = audioCtx.createBiquadFilter();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(85, now);
          osc.frequency.exponentialRampToValueAtTime(28, now + 0.14);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, now);

          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start(now);
          osc.stop(now + 0.16);
        } else if (type === 'switch') {
          // Dry Bakelite / mechanical relay switch click
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(1200, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.022);

          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.03);
        } else if (type === 'potentiometer') {
          // Subtle mechanical dial click
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(750, now);
          gain.gain.setValueAtTime(0.025, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.015);
        }
      } catch(e){}
    }

    // Setup UI Listeners
    function setupEventListeners() {
      // Collapsible Theme Dropdown Toggle
      const btnThemeDropdown = document.getElementById('btn-theme-dropdown');
      const themeDropdownMenu = document.getElementById('theme-dropdown-menu');
      const themeDropdownArrow = document.getElementById('theme-dropdown-arrow');

      if (btnThemeDropdown && themeDropdownMenu) {
        btnThemeDropdown.addEventListener('click', (e) => {
          e.stopPropagation();
          const isHidden = themeDropdownMenu.classList.contains('hidden');
          if (isHidden) {
            themeDropdownMenu.classList.remove('hidden');
            if (themeDropdownArrow) themeDropdownArrow.style.transform = 'rotate(180deg)';
          } else {
            themeDropdownMenu.classList.add('hidden');
            if (themeDropdownArrow) themeDropdownArrow.style.transform = 'rotate(0deg)';
          }
        });

        document.addEventListener('click', (e) => {
          if (!btnThemeDropdown.contains(e.target) && !themeDropdownMenu.contains(e.target)) {
            themeDropdownMenu.classList.add('hidden');
            if (themeDropdownArrow) themeDropdownArrow.style.transform = 'rotate(0deg)';
          }
        });
      }

      // Theme triggers inside dropdown
      document.getElementById('theme-btn-standard').addEventListener('click', () => setTheme('standard'));
      document.getElementById('theme-btn-rocketboys').addEventListener('click', () => setTheme('rocketboys'));
      document.getElementById('theme-btn-chernobyl').addEventListener('click', () => setTheme('chernobyl'));

      // Dev Notes modal triggers
      const btnDevNotes = document.getElementById('btn-open-devnotes');
      const devNotesBackdrop = document.getElementById('devnotes-modal-backdrop');
      const btnCloseDevNotes = document.getElementById('btn-close-devnotes');

      if (btnDevNotes && devNotesBackdrop) {
        btnDevNotes.addEventListener('click', () => {
          playTactileUISound('switch');
          devNotesBackdrop.classList.remove('hidden');
        });
      }

      if (btnCloseDevNotes && devNotesBackdrop) {
        btnCloseDevNotes.addEventListener('click', () => {
          playTactileUISound('switch');
          devNotesBackdrop.classList.add('hidden');
        });
      }

      if (devNotesBackdrop) {
        devNotesBackdrop.addEventListener('click', (e) => {
          if (e.target === devNotesBackdrop) {
            devNotesBackdrop.classList.add('hidden');
          }
        });
      }

      // Info modal triggers
      document.getElementById('btn-open-info').addEventListener('click', () => {
        playTactileUISound('switch');
        toggleInfoModal(true);
      });
      document.getElementById('btn-close-info').addEventListener('click', () => {
        playTactileUISound('switch');
        toggleInfoModal(false);
      });
      document.getElementById('info-modal-backdrop').addEventListener('click', (e) => {
        if (e.target === document.getElementById('info-modal-backdrop')) toggleInfoModal(false);
      });

      // Source Mode buttons
      document.getElementById('btn-mode-single').addEventListener('click', () => {
        playTactileUISound('switch');
        setSourceMode('single');
      });
      document.getElementById('btn-mode-natural').addEventListener('click', () => {
        playTactileUISound('switch');
        setSourceMode('natural');
      });

      document.getElementById('input-voltage').addEventListener('input', (e) => {
        playTactileUISound('potentiometer');
        sim.voltage = parseInt(e.target.value);
        updatePhysicalParameters();
      });

      document.getElementById('input-activity').addEventListener('input', (e) => {
        playTactileUISound('potentiometer');
        sim.sourceActivity_kBq = parseInt(e.target.value);
        updatePhysicalParameters();
      });

      document.getElementById('input-distance').addEventListener('input', (e) => {
        playTactileUISound('potentiometer');
        sim.sourceDistance_cm = parseFloat(e.target.value);
        updatePhysicalParameters();
      });

      document.getElementById('input-pressure').addEventListener('input', (e) => {
        playTactileUISound('potentiometer');
        sim.pressure_atm = parseFloat(e.target.value);
        updatePhysicalParameters();
      });

      document.getElementById('input-quench-conc').addEventListener('input', (e) => {
        playTactileUISound('potentiometer');
        sim.quenchFraction = parseInt(e.target.value) / 100;
        updatePhysicalParameters();
      });

      document.getElementById('select-radiation').addEventListener('change', (e) => {
        playTactileUISound('switch');
        sim.radiationType = e.target.value;
        updatePhysicalParameters();
      });

      document.getElementById('demo-noquench').addEventListener('click', () => {
        playTactileUISound('az5');
      });

      document.getElementById('select-quench-type').addEventListener('change', (e) => {
        sim.quenchType = e.target.value;
        if (sim.quenchType === 'none') {
          sim.quenchFraction = 0;
          document.getElementById('input-quench-conc').value = 0;
        }
        updatePhysicalParameters();
      });

      document.getElementById('btn-fire-single').addEventListener('click', () => {
        particles.length = 0;
        uvPhotons.length = 0;
        ions.length = 0;
        collisionFlashes.length = 0;
        fireIncomingParticle();
      });

      document.getElementById('btn-reset-scaler').addEventListener('click', () => {
        sim.totalCounts = 0;
        sim.recentPulses = [];
        sim.pulseHeight = 0;
        document.getElementById('scaler-total-counts').innerText = "000000";
        document.getElementById('scaler-observed-rate').innerHTML = `0.0 <span class="text-[10px] font-normal">CPS</span>`;
        document.getElementById('scaler-cpm-text').innerText = "0 CPM";
        document.getElementById('scaler-true-rate').innerHTML = `0.0 <span class="text-[10px] font-normal">CPS</span>`;
        document.getElementById('dead-time-loss-percent').innerText = "Loss: 0.0%";
        document.getElementById('metric-pulse-height').innerText = "0.00 V";
      });

      document.getElementById('btn-audio-toggle').addEventListener('click', () => {
        sim.audioEnabled = !sim.audioEnabled;
        const label = document.getElementById('audio-label');
        const icon = document.getElementById('icon-sound-on');
        if (label) label.innerText = sim.audioEnabled ? "AUDIO ON" : "AUDIO MUTED";
        if (icon) {
          icon.classList.toggle('text-emerald-400', sim.audioEnabled);
          icon.classList.toggle('text-slate-600', !sim.audioEnabled);
        }
      });

      document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.speed-btn').forEach(b => {
            b.classList.remove('bg-emerald-600', 'text-white', 'font-bold', 'active-speed');
            b.classList.add('text-slate-300', 'hover:text-white');
          });
          btn.classList.add('bg-emerald-600', 'text-white', 'font-bold', 'active-speed');
          btn.classList.remove('text-slate-300');
          sim.timeDilation = parseFloat(btn.dataset.speed);
        });
      });

      // Collapsible Demo Strip Listener
      const btnToggleDemos = document.getElementById('btn-toggle-demos');
      const demosContent = document.getElementById('panel-demos-content');
      const demosChevron = document.getElementById('demos-chevron');
      if (btnToggleDemos && demosContent) {
        btnToggleDemos.addEventListener('click', () => {
          const isHidden = demosContent.classList.toggle('hidden');
          demosChevron.innerHTML = isHidden ? '<span>▶ Expand Presets</span>' : '<span>▼ Collapse Presets</span>';
        });
      }

      // Collapsible Scaler Listener
      const btnToggleScaler = document.getElementById('btn-toggle-scaler');
      const scalerBody = document.getElementById('panel-scaler-body');
      const scalerChevron = document.getElementById('scaler-chevron');
      if (btnToggleScaler && scalerBody) {
        btnToggleScaler.addEventListener('click', () => {
          const isHidden = scalerBody.classList.toggle('hidden');
          scalerChevron.innerText = isHidden ? '▶' : '▼';
        });
      }

      const tabs = [
        { id: 'tab-lab', content: 'tab-content-lab' },
        { id: 'tab-plateau', content: 'tab-content-plateau' },
        { id: 'tab-regions', content: 'tab-content-regions' },
        { id: 'tab-advanced', content: 'tab-content-advanced' }
      ];

      tabs.forEach(t => {
        document.getElementById(t.id).addEventListener('click', () => {
          tabs.forEach(o => {
            document.getElementById(o.id).className = "tab-btn px-2.5 py-0.5 rounded text-slate-300 hover:text-white";
            document.getElementById(o.content).classList.add('hidden');
          });
          document.getElementById(t.id).className = "tab-btn active-tab px-2.5 py-0.5 rounded bg-emerald-600 text-white font-semibold shadow";
          document.getElementById(t.content).classList.remove('hidden');
        });
      });

      document.getElementById('btn-run-plateau-scan').addEventListener('click', runPlateauScan);

      // Guided Experiment Listeners
      document.getElementById('btn-start-guided').addEventListener('click', () => startGuidedExperiment(1));
      document.getElementById('btn-inspect-mode').addEventListener('click', toggleInspectorMode);

      document.getElementById('btn-guided-action').addEventListener('click', () => {
        if (sim.guidedExperimentStep < guidedSteps.length) {
          renderGuidedStep(sim.guidedExperimentStep + 1);
        } else {
          exitGuidedExperiment();
        }
      });

      document.getElementById('btn-guided-prev').addEventListener('click', () => {
        if (sim.guidedExperimentStep > 1) {
          renderGuidedStep(sim.guidedExperimentStep - 1);
        }
      });

      document.getElementById('btn-guided-skip').addEventListener('click', exitGuidedExperiment);
      document.getElementById('btn-close-guided').addEventListener('click', exitGuidedExperiment);

      // Demo presets
      document.getElementById('demo-beta').addEventListener('click', () => {
        setSourceMode('single');
        sim.radiationType = 'beta';
        document.getElementById('select-radiation').value = 'beta';
        sim.voltage = 900;
        document.getElementById('input-voltage').value = 900;
        updatePhysicalParameters();
        showMicroStep('DEMO: SINGLE BETA (MANUAL)', 'Chamber idle. Click "FIRE SINGLE STOCHASTIC PARTICLE" to launch.');
      });

      document.getElementById('demo-natural').addEventListener('click', () => {
        setSourceMode('natural');
        sim.radiationType = 'beta';
        document.getElementById('select-radiation').value = 'beta';
        sim.voltage = 900;
        document.getElementById('input-voltage').value = 900;
        updatePhysicalParameters();
        showMicroStep('DEMO: NATURAL SAMPLE', 'Continuous stochastic emission based on sample activity & geometry.');
      });

      document.getElementById('demo-deadtime-pair').addEventListener('click', runDeadTimePairDemo);

      document.getElementById('demo-gamma').addEventListener('click', () => {
        setSourceMode('natural');
        sim.radiationType = 'gamma';
        document.getElementById('select-radiation').value = 'gamma';
        updatePhysicalParameters();
        showMicroStep('DEMO: GAMMA WALL INTERACTION', 'Gamma passes through gas; releases photoelectron upon striking cathode metal wall.');
      });

      document.getElementById('demo-alpha').addEventListener('click', () => {
        setSourceMode('natural');
        sim.radiationType = 'alpha';
        document.getElementById('select-radiation').value = 'alpha';
        updatePhysicalParameters();
        showMicroStep('DEMO: ALPHA ATTENUATION', 'Alpha particle stopped at 1.5 mg/cm² mica window due to short range.');
      });

      document.getElementById('demo-noquench').addEventListener('click', () => {
        sim.quenchType = 'none';
        document.getElementById('select-quench-type').value = 'none';
        sim.quenchFraction = 0;
        document.getElementById('input-quench-conc').value = 0;
        updatePhysicalParameters();
        showMicroStep('DEMO: QUENCHING DISABLED', 'Without quench molecules, positive ions impact cathode and release runaway electrons!');
      });
    }

    // Main 60 FPS Physical Animation Loop
    function animationLoop(timestamp) {
      processStochasticEmissions(timestamp);
      drawGMChamber();
      drawOscilloscope();
      requestAnimationFrame(animationLoop);
    }

    // Initialize Everything on Load
    window.onload = function() {
      resizeCanvases();
      initCharts();
      setupEventListeners();
      setupInspectorListeners();
      setupDraggableGuidedCard();
      updatePhysicalParameters();
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]
        });
      }
      requestAnimationFrame(animationLoop);
    };
  