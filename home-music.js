(() => {
  "use strict";

  // The score comes from the standalone GBLabs loop audition player.
  function createScore() {
    const groups = {
      Drift: { color: "#9b9eff", detail: "Slow pads and distant harmonics." },
      Orbit: { color: "#63e5d5", detail: "Steady, understated motion." },
      Discovery: { color: "#ffd193", detail: "Warm keys and small melodic turns." },
      Signal: { color: "#eea2db", detail: "Cool textures and irregular pulses." }
    };

    // Scale degrees are zero-indexed. Each harmony lasts two bars.
    const modes = {
      lyd: [0,2,4,6,7,9,11], maj: [0,2,4,5,7,9,11],
      dor: [0,2,3,5,7,9,10], min: [0,2,3,5,7,8,10],
      mix: [0,2,4,5,7,9,10]
    };
    const harmonies = {
      a: [[0,2,4,8],[5,7,9,11],[1,3,5,7],[0,2,4,6]],
      b: [[0,2,4,6],[3,5,7,9],[5,7,9,12],[4,6,8,11]],
      c: [[0,2,4,8],[6,8,10,12],[3,5,7,9],[4,7,8,11]],
      d: [[0,1,4,6],[1,3,5,8],[5,7,9,11],[3,5,7,8]],
      e: [[0,2,4,6],[2,4,6,8],[3,5,7,9],[1,3,5,7]],
      f: [[0,2,4,8],[4,6,8,11],[5,7,9,12],[3,5,7,10]],
      g: [[0,2,4,6],[3,5,7,8],[2,4,6,9],[6,8,10,12]],
      h: [[0,1,4,5],[5,7,9,12],[3,5,7,8],[1,3,5,7]]
    };

    const rows = [
      ["Open Sky","Drift",66,50,"lyd","a","felt","halo","long","Wide pads, soft piano and a slow lift.",[0,2,4,8,6,4,2,1]],
      ["Cold Horizon","Drift",58,45,"dor","e","glass","veil","trace","High glass notes over a cool, steady bed.",[4,8,6,4,2,4,1,0]],
      ["Quiet Manifold","Drift",72,48,"mix","d","reed","bloom","long","Breathy tones with suspended harmony.",[1,2,5,7,5,4,2,1]],
      ["Dark Adaptation","Drift",61,47,"min","h","bell","veil","trace","A low drone with occasional bell overtones.",[0,4,2,7,4,2,1,4]],
      ["Afterimage","Drift",75,53,"maj","f","felt","veil","still","Sparse keys, warm chords and long decays.",[6,4,2,1,2,4,6,8]],
      ["Blue Hour Lab","Drift",64,46,"lyd","g","reed","halo","still","An airy upper line over a soft low register.",[2,4,9,8,4,5,3,2]],
      ["Stable Orbit","Orbit",94,45,"dor","a","pluck","halo","step","Round bass and a gently syncopated arpeggio.",[0,4,1,4,2,4,6,4]],
      ["Transfer Window","Orbit",104,48,"lyd","e","glass","veil","skip","Bright upbeats with a light kick and soft hats.",[0,2,4,6,8,6,4,2]],
      ["Vector Field","Orbit",89,50,"min","c","pluck","bloom","motor","A low repeating figure with a brushed backbeat.",[0,2,0,4,1,4,2,6]],
      ["Orbital Dawn","Orbit",97,53,"maj","b","bell","halo","step","An ascending bell figure with a restrained pulse.",[2,4,7,6,4,8,6,2]],
      ["Resonance Map","Orbit",108,46,"mix","g","reed","bloom","skip","A rounded bass ostinato and a hollow lead.",[0,4,6,7,4,2,6,4]],
      ["Clockwork Ring","Orbit",83,52,"dor","h","felt","veil","motor","Muted keys against an even, low electronic beat.",[1,4,2,6,4,2,1,0]],
      ["First Observation","Discovery",84,48,"maj","a","felt","bloom","phrase","Gentle piano with a small upward turn.",[2,4,8,7,4,6,8,9]],
      ["Small Worlds","Discovery",102,55,"lyd","f","marimba","veil","hop","Rounded mallets with a playful, uneven step.",[0,4,6,4,2,7,6,4]],
      ["Terrarium Light","Discovery",77,50,"mix","b","marimba","bloom","phrase","Wooden mallets and a warm, unhurried bass.",[4,2,1,2,5,4,2,0]],
      ["Landmark at Dawn","Discovery",70,47,"lyd","e","felt","halo","answer","Low piano phrases that open into higher harmony.",[0,2,4,6,5,4,8,6]],
      ["Field Notes","Discovery",96,51,"dor","g","pluck","veil","hop","A clean plucked hook with scattered rim taps.",[2,0,4,6,4,1,2,5]],
      ["Pocket Cosmos","Discovery",91,54,"maj","d","bell","bloom","answer","High, soft bells over a bouncy bass response.",[4,8,6,4,2,6,4,2]],
      ["Weak Signal","Signal",68,45,"min","e","glass","veil","scatter","Faint glass pings and filtered noise.",[0,7,4,6,2,4,9,6]],
      ["Nullcline","Signal",82,49,"dor","d","reed","halo","odd","A three-accent pulse under a hovering tone.",[1,4,2,5,4,1,6,2]],
      ["Photon Rain","Signal",106,51,"lyd","a","bell","veil","scatter","Short, high flickers with a quiet tick underneath.",[4,8,7,4,9,6,8,2]],
      ["Phase Shift","Signal",92,46,"min","h","pluck","bloom","odd","Interlocking plucks with a slow-moving pad.",[0,2,4,0,5,4,6,2]],
      ["Deep Scan","Signal",62,43,"dor","c","glass","halo","still","Low sine tones and widely spaced returns.",[0,4,8,4,2,6,4,2]],
      ["Event Boundary","Signal",74,48,"mix","g","reed","veil","scatter","A dim pulse with granular ticks and a soft bell tail.",[2,4,2,7,6,3,4,1]]
    ];
    const tracks = rows.map(([name, group, bpm, root, mode, harmony, voice, pad, rhythm, detail, motif], id) =>
      ({ id, name, group, bpm, root, mode, harmony, voice, pad, rhythm, detail, motif }));

    const patterns = {
      long:    [[0,2.2],[3,1.25],[6.5,1.25]],
      trace:   [[1.5,1.15],[4.75,1.6],[7.25,.65]],
      still:   [[0.5,2.1],[5,2.4]],
      step:    [[0,.55],[1.5,.46],[2.5,.48],[3.25,.38],[4,.52],[5.5,.48],[6.25,.42],[7,.48]],
      skip:    [[.5,.42],[1.25,.4],[2.75,.36],[3.5,.34],[4.25,.48],[5,.45],[6.5,.38],[7.5,.38]],
      motor:   [[0,.6],[.75,.33],[2,.55],[3.5,.4],[4,.58],[4.75,.34],[6,.58],[7.25,.42]],
      phrase:  [[0,1.05],[1.5,.6],[2.5,.75],[4.25,.9],[5.75,.55],[6.5,.85]],
      hop:     [[0,.44],[1,.4],[1.75,.42],[3,.41],[4,.57],[5.5,.42],[6.25,.4],[7,.47]],
      answer:  [[0,1.55],[2,.6],[3,.85],[5,.7],[6.25,1.28]],
      scatter: [[.75,.26],[2.25,.4],[3.75,.24],[5.5,.44],[7.125,.27]],
      odd:     [[0,.65],[1.5,.37],[3,.57],[4.5,.4],[6,.58],[7.25,.33]]
    };

    const sampleRate = 44100;
    const tau = Math.PI * 2;
    const tableSize = 4096;
    const tableMask = tableSize - 1;
    const sine = new Float32Array(tableSize);
    for (let i = 0; i < tableSize; i++) sine[i] = Math.sin(tau * i / tableSize);
    function sin(phase) {
      const index = phase | 0;
      const fraction = phase - index;
      const a = sine[index & tableMask];
      return a + fraction * (sine[(index + 1) & tableMask] - a);
    }
    const tones = {
      halo: { attack:.47, release:.68, decay:0, partials:[[1,.76],[1.003,.31],[2,.12],[3,.047]] },
      veil: { attack:.64, release:.74, decay:0, partials:[[1,.73],[.998,.26],[2,.072],[4,.027]] },
      bloom:{ attack:.31, release:.52, decay:0, partials:[[1,.68],[1.004,.24],[2,.18],[3,.08],[5,.035]] },
      felt: { attack:.012, release:.3, decay:1.65, partials:[[1,.84],[2,.32],[3,.16],[4.004,.062],[6.01,.04]] },
      glass:{ attack:.035, release:.35, decay:1.75, partials:[[1,.80],[2.004,.21],[3.01,.12],[5.43,.044]] },
      reed: { attack:.084, release:.24, decay:.88, partials:[[1,.78],[2,.15],[3,.23],[5,.082],[7,.029]] },
      bell: { attack:.017, release:.31, decay:2.55, partials:[[1,.82],[2.003,.25],[2.98,.17],[4.12,.086],[6.77,.034]] },
      pluck:{ attack:.008, release:.19, decay:3.25, partials:[[1,.79],[2,.27],[3,.16],[4,.071],[5,.046]] },
      marimba:{ attack:.007, release:.17, decay:3.6, partials:[[1,.92],[3.99,.25],[9.07,.049]] },
      bass: { attack:.065, release:.28, decay:.38, partials:[[1,.85],[2,.22],[3,.047]] }
    };

    function renderTrack(track) {
      const frames = Math.round(32 * 60 / track.bpm * sampleRate);
      const beat = frames / (32 * sampleRate);
      const left = new Float32Array(frames), right = new Float32Array(frames);
      const send = new Float32Array(frames);
      let state = Math.imul(track.id + 1, 82651);
      function random() {
        state = (Math.imul(1664525,state) + 1013904223) | 0;
        return (state >>> 0) / 4294967296;
      }
      const scale = modes[track.mode];
      const chordSet = harmonies[track.harmony];
      const midi = degree => track.root + scale[(degree + 70) % 7] + 12 * Math.floor(degree / 7);

      function note(voice, pitch, at, duration, gain, pan, wet) {
        const {attack, release, decay, partials} = tones[voice];
        const count = Math.round(duration * beat * sampleRate);
        const length = count + Math.round(release * sampleRate);
        const attackLength = Math.round(attack * sampleRate);
        const step = 440 * 2 ** ((pitch - 69) / 12) * tableSize / sampleRate;
        const partialSteps = partials.map(([ratio]) => ratio * step);
        const phases = partials.map(() => random() * tableSize);
        const weights = partials.map(([, amplitude]) => amplitude);
        const damping = partials.map((_, i) => Math.exp(-decay * (1 + .7 * i) / sampleRate));
        const lg = Math.cos((1 + pan) * Math.PI / 4) * gain;
        const rg = Math.sin((1 + pan) * Math.PI / 4) * gain;
        let pos = (Math.round(at * beat * sampleRate) + frames) % frames;
        for (let i = 0; i < length; i++) {
          let value = 0;
          for (let p = 0; p < phases.length; p++) {
            value += sin(phases[p]) * weights[p];
            phases[p] = (phases[p] + partialSteps[p]) % tableSize;
            weights[p] *= damping[p];
          }
          const edge = Math.min(1, i / attackLength, (length - i) / (length - count));
          value *= edge * edge * (3 - 2 * edge);
          left[pos] += value * lg;
          right[pos] += value * rg;
          send[pos] += value * wet * gain;
          if (++pos === frames) pos = 0;
        }
      }

      function percussion(kind, at, gain, pan) {
        const duration = {kick:.31, hat:.085, brush:.17, tick:.043}[kind];
        const length = Math.round(duration * sampleRate);
        let pos = Math.round(at * beat * sampleRate) % frames;
        let previous = 0, low = 0, phase = 0;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          const noise = random() * 2 - 1;
          low += .085 * (noise - low);
          const bright = (noise - previous) * .48;
          previous = noise;
          phase += (49 + 76 * Math.exp(-t * 37)) * tableSize / sampleRate;
          let value;
          if (kind === "kick") value = sin(phase) * Math.exp(-t * 15);
          else if (kind === "brush") value = (low * 2.1 + .15 * bright) * Math.exp(-t * 25);
          else value = bright * Math.exp(-t * (kind === "hat" ? 49 : 96));
          value *= gain * Math.min(1, i / 72, (length - i) / 160);
          left[pos] += value * (.71 - pan * .25);
          right[pos] += value * (.71 + pan * .25);
          if (++pos === frames) pos = 0;
        }
      }

      const isDrift = track.group === "Drift";
      const isOrbit = track.group === "Orbit";
      const isSignal = track.group === "Signal";
      const isDiscovery = track.group === "Discovery";
      for (let block = 0; block < 4; block++) {
        const at = block * 8;
        const chord = chordSet[block];
        const pans = [-.38,.25,-.13,.43];
        for (let j = 0; j < chord.length; j++) {
          const degree = chord[j] > 7 ? chord[j] - 7 : chord[j];
          note(track.pad, midi(degree) + (j === 3 ? 12 : 0), at - .42 + j * .09,
            7.64 - j * .13, (isDrift ? .083 : .058) * (1 - j * .10), pans[j], .27);
        }
        const bass = midi(chord[0] % 7) - 12;
        if (isDrift || track.name === "Deep Scan") {
          note("bass", bass, at - .06, 6.8, .098, 0, .06);
        } else {
          const hits = isOrbit ? [0, 2.5, 4, 6.25] : isDiscovery ? [0, 3.5, 5.5] : [0, 3, 6];
          hits.forEach((hit, j) => note("bass", j === hits.length - 1 && block % 2 === 0 ? midi(chord[2] % 7) - 12 : bass,
            at + hit, j === 0 ? 1.52 : .95, (isSignal ? .108 : .13) * (j === 0 ? 1 : .73), 0, .05));
        }

        patterns[track.rhythm].forEach(([offset,duration], j) => {
          const choice = track.motif[(j + block * 2) % track.motif.length];
          const register = isSignal && track.voice !== "reed" ? 12 : track.voice === "felt" && isDrift ? 0 : 12;
          const nearestChordTone = chord[choice % chord.length] % 7 + (choice >= 7 ? 7 : 0);
          const degree = j === 0 || j % 3 === 2 ? nearestChordTone : choice;
          const level = (isDrift ? .104 : isSignal ? .086 : .13) * (.76 + random() * .24);
          const pan = (j % 2 === 0 ? -.23 : .23) + (random() - .5) * .24;
          note(track.voice, midi(degree) + register, at + offset, duration, level, pan, isSignal ? .62 : .42);
          if (isDiscovery && (j === 1 || j === 4) && block % 2 === 1) {
            note("felt", midi(chord[(j + 1) % 4] % 7), at + offset + .05, .85, .07, -pan, .22);
          }
        });

        if (isOrbit) {
          const motor = track.rhythm === "motor";
          const kicks = motor ? [0,2,4,6] : [0,2.75,4,6.5];
          kicks.forEach(hit => percussion("kick", at + hit, motor ? .14 : .125, 0));
          [1,3,5,7].forEach((hit, j) => percussion("brush", at + hit + .025, .047 + j * .003, -.13));
          for (let j = 0; j < 8; j++) {
            percussion("hat", at + j + .52, j % 2 ? .041 : .025, j % 2 ? .34 : -.22);
          }
        } else if (isDiscovery && track.rhythm === "hop") {
          [1.5,3,5.5,7].forEach(hit => percussion("tick", at + hit + .018, .055, .33));
        } else if (isSignal && track.name !== "Deep Scan") {
          const pulses = track.rhythm === "odd" ? [0,1.5,3,4.5,6,7.5] : [.25,1.125,3.5,4.75,6.375];
          pulses.forEach((hit,j) => percussion(j % 3 === 0 ? "brush" : "tick", at + hit, .036, j % 2 ? -.45 : .45));
        }
      }

      // Circular delays preserve the space and tails across the loop boundary.
      const taps = [.44,.75,1.2,1.54,2.21,2.88].map((offset,i) => ({
        delay: Math.round(offset * beat * sampleRate), level:[.42,.29,.19,.14,.083,.05][i]
      }));
      let peak = 0, energy = 0;
      for (let i = 0; i < frames; i++) {
        for (let j = 0; j < taps.length; j++) {
          const {delay,level} = taps[j];
          const source = (i + frames - delay) % frames;
          const echo = (send[source] + send[(source + frames - 19) % frames]) * .5 * level;
          left[i] += echo * (j % 2 ? .35 : .92);
          right[i] += echo * (j % 2 ? .92 : .35);
        }
        peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
        energy += left[i] ** 2 + right[i] ** 2;
      }
      const gain = Math.min((isDrift ? .108 : .128) / Math.sqrt(energy / (frames * 2)), .68 / peak);
      for (let i = 0; i < frames; i++) {
        left[i] *= gain;
        right[i] *= gain;
      }
      return { left, right, frames };
    }

    return { tracks, renderTrack, sampleRate };
  }

  const script = document.currentScript;
  const floating = script.hasAttribute("data-sim-music");
  const directory = new URL(".", script.src);
  const storageKey = `gblabs:music:${directory.href}`;
  function readSession() {
    try {
      const state = JSON.parse(sessionStorage.getItem(storageKey));
      return Number.isInteger(state?.track) && state.track >= 0 ? state : null;
    } catch {
      return null;
    }
  }

  function mount(saved) {
    let player = document.querySelector("#home-music");
    if (floating) {
      const template = document.createElement("template");
      template.innerHTML = "<div id=\"home-music\" class=\"home-music\" data-playing=\"false\">\r\n          <button type=\"button\" class=\"home-music-trigger\" aria-label=\"Homepage music\"\r\n            aria-expanded=\"false\" aria-controls=\"home-music-panel\">\r\n            <span class=\"home-music-disc\" aria-hidden=\"true\"></span>\r\n          </button>\r\n          <section id=\"home-music-panel\" class=\"home-music-panel\" aria-label=\"Homepage music\" inert>\r\n            <div class=\"home-music-moods\" role=\"group\" aria-label=\"Choose a mood\"></div>\r\n            <p class=\"home-music-status\" role=\"status\"></p>\r\n          </section>\r\n        </div>";
      player = template.content.firstElementChild;
      player.classList.add("home-music-floating");
      player.hidden = true;
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = new URL("home-music.css", directory);
      stylesheet.onload = () => { player.hidden = false; };
      document.head.append(stylesheet);
      document.body.append(player);
    }
    if (!player) return;
    const trigger = player.querySelector(".home-music-trigger");
    const panel = player.querySelector(".home-music-panel");
    const moods = player.querySelector(".home-music-moods");
    const status = player.querySelector(".home-music-status");
    const { tracks, renderTrack, sampleRate } = createScore();

    let pinned = false;
    let closeTimer;
    let selected = tracks[saved?.track] ?? tracks[0];
    let audio, volume, playing, cached;
    let offset = Math.max(0, Number(saved?.offset) || 0) % (1920 / selected.bpm);
    let activated = Boolean(saved);
    let wantsPlayback = saved?.playing === true;
    let collapsed = saved?.collapsed === true;
    let revision = 0;
    let loading = false;
    let openMood;
    const buttons = [];

    function saveSession() {
      if (!activated) return;
      const position = playing ? (offset + Math.max(0, audio.currentTime - playing.started)) % playing.source.buffer.duration : offset;
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({
          track: selected.id, offset: position, playing: wantsPlayback, collapsed
        }));
      } catch {
        // Playback still works when the browser blocks session storage.
      }
    }

    let transport;
    if (floating) {
      function control(className, label, action) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = className;
        button.textContent = label;
        button.addEventListener("click", action);
        player.append(button);
        return button;
      }
      transport = control("home-music-transport", "Resume", () => toggle(selected));
      const hide = control("home-music-hide", "Hide", () => {
        collapsed = true;
        player.dataset.collapsed = "true";
        menu(false);
        saveSession();
        retrieve.focus();
      });
      hide.setAttribute("aria-label", "Hide music widget");
      const retrieve = control("home-music-retrieve", "♫", () => {
        collapsed = false;
        player.dataset.collapsed = "false";
        saveSession();
        trigger.focus();
      });
      retrieve.setAttribute("aria-label", "Show music widget");
      player.dataset.collapsed = String(collapsed);
    }

    function menu(open) {
      clearTimeout(closeTimer);
      trigger.setAttribute("aria-expanded", String(open));
      panel.inert = !open;
      if (!open) pinned = false;
    }

    trigger.addEventListener("click", () => {
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        pinned = !pinned;
        menu(pinned);
      } else {
        menu(panel.inert);
      }
    });

    player.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && (!floating || !collapsed)) menu(true);
    });
    player.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse" || pinned || panel.contains(document.activeElement)) return;
      closeTimer = setTimeout(() => menu(false), 160);
    });
    player.addEventListener("focusout", event => {
      if (!player.contains(event.relatedTarget)) menu(false);
    });
    document.addEventListener("pointerdown", event => {
      if (!player.contains(event.target)) menu(false);
    });
    player.addEventListener("keydown", event => {
      if (event.key !== "Escape" || panel.inert) return;
      event.preventDefault();
      trigger.focus();
      menu(false);
    });
    document.querySelector("#mobile-menu-btn")?.addEventListener("click", () => menu(false));
    trigger.addEventListener("click", () => {
      if (!panel.inert) document.querySelector("#mobile-menu")?.classList.add("hidden");
    });

    for (const mood of new Set(tracks.map(track => track.group))) {
      const moodButton = document.createElement("button");
      moodButton.type = "button";
      moodButton.textContent = mood;
      moodButton.setAttribute("aria-expanded", "false");

      const list = document.createElement("ul");
      list.id = `home-music-${mood.toLowerCase()}`;
      list.className = "home-music-tracks";
      list.setAttribute("aria-label", `${mood} tracks`);
      list.hidden = true;
      moodButton.setAttribute("aria-controls", list.id);
      moods.append(moodButton);
      panel.append(list);
      moodButton.addEventListener("click", () => {
        const wasOpen = openMood?.list === list;
        if (openMood) {
          openMood.list.hidden = true;
          openMood.button.setAttribute("aria-expanded", "false");
          openMood = undefined;
        }
        if (!wasOpen) {
          list.hidden = false;
          list.scrollTop = 0;
          moodButton.setAttribute("aria-expanded", "true");
          openMood = { list, button: moodButton };
        }
      });

      tracks.filter(track => track.group === mood).forEach((track, i) => {
        const link = document.createElement("li");
        link.className = "home-music-link";
        link.style.setProperty("--drop-index", i);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "home-music-track";
        const name = document.createElement("span");
        name.textContent = track.name;
        const duration = document.createElement("small");
        duration.textContent = `${Math.round(1920 / track.bpm)} s`;
        button.append(name, duration);
        button.addEventListener("click", () => toggle(track));
        link.append(button);
        list.append(link);
        buttons[track.id] = button;
      });
    }

    function update(message) {
      const audible = Boolean(playing) && audio.state === "running";
      player.dataset.playing = String(audible);
      status.textContent = message || (audible ? `Playing ${selected.name}` : `${selected.name} paused`);
      status.classList.toggle("home-music-error", Boolean(message) && !loading);
      if (transport) {
        transport.textContent = loading ? "Cancel" : playing ? "Pause" : "Resume";
        transport.setAttribute("aria-label", `${transport.textContent} ${selected.name}`);
      }
      buttons.forEach((button, i) => {
        const isSelected = i === selected.id;
        button.setAttribute("aria-pressed", String(isSelected && audible));
        button.dataset.loading = String(isSelected && loading);
        const action = isSelected && loading ? "Cancel" : isSelected && playing ? "Pause" : "Play";
        button.setAttribute("aria-label", `${action} ${tracks[i].name}`);
      });
    }

    function halt() {
      if (!playing) return;
      const { source, envelope, started } = playing;
      const now = audio.currentTime;
      offset = (offset + Math.max(0, now - started)) % source.buffer.duration;
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setValueAtTime(Math.max(0, Math.min(1, (now - started) / .015)), now);
      envelope.gain.linearRampToValueAtTime(0, now + .015);
      source.stop(now + .017);
      playing = null;
    }

    async function toggle(track, restoring = false) {
      const token = ++revision;
      const shouldPause = !restoring && track === selected && (playing || loading);
      halt();
      loading = false;
      activated = true;
      wantsPlayback = !shouldPause;
      if (shouldPause) {
        update();
        saveSession();
        return;
      }
      if (track !== selected) offset = 0;
      selected = track;
      loading = true;
      saveSession();
      update(`Loading ${track.name}…`);
      try {
        if (!audio) {
          const AudioEngine = window.AudioContext || window.webkitAudioContext;
          audio = new AudioEngine();
          volume = audio.createGain();
          volume.gain.value = .42;
          volume.connect(audio.destination);
          audio.addEventListener("statechange", () => {
            if (!loading) update();
          });
        }
        const resumed = audio.resume();
        if (restoring && audio.state !== "running") {
          await Promise.race([resumed, new Promise(resolve => setTimeout(resolve, 250))]);
          if (token !== revision) return;
          if (audio.state !== "running") {
            loading = false;
            update();
            return;
          }
        } else {
          await resumed;
        }
        if (token !== revision) return;
        if (cached?.track !== track) {
          await new Promise(resolve => setTimeout(resolve, 30));
          if (token !== revision) return;
          const sample = renderTrack(track);
          const buffer = audio.createBuffer(2, sample.frames, sampleRate);
          buffer.copyToChannel(sample.left, 0);
          buffer.copyToChannel(sample.right, 1);
          cached = { track, buffer };
        }
        const source = audio.createBufferSource();
        const envelope = audio.createGain();
        source.buffer = cached.buffer;
        source.loop = true;
        source.connect(envelope);
        envelope.connect(volume);
        source.onended = () => { source.disconnect(); envelope.disconnect(); };
        const started = audio.currentTime + .02;
        envelope.gain.setValueAtTime(0, started);
        envelope.gain.linearRampToValueAtTime(1, started + .015);
        source.start(started, offset);
        playing = { source, envelope, started };
        loading = false;
        update();
      } catch (error) {
        if (token !== revision) return;
        console.error("Homepage music:", error);
        loading = false;
        update(restoring ? undefined : "Couldn’t play. Try again.");
      }
    }

    window.addEventListener("pagehide", () => {
      saveSession();
      ++revision;
      halt();
      loading = false;
    });
    window.addEventListener("pageshow", event => {
      if (!event.persisted) return;
      const latest = readSession();
      if (!latest) return;
      activated = true;
      selected = tracks[latest.track] ?? tracks[0];
      offset = Math.max(0, Number(latest.offset) || 0) % (1920 / selected.bpm);
      collapsed = latest.collapsed === true;
      wantsPlayback = latest.playing === true;
      if (floating) player.dataset.collapsed = String(collapsed);
      if (wantsPlayback) toggle(selected, true);
      else update();
    });

    update();
    if (wantsPlayback) toggle(selected, true);
  }

  const saved = readSession();
  if (!floating || saved) mount(saved);
  else window.addEventListener("pageshow", function activateOnReturn(event) {
    if (!event.persisted) return;
    const latest = readSession();
    if (!latest) return;
    window.removeEventListener("pageshow", activateOnReturn);
    mount(latest);
  });
})();
