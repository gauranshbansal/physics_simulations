    // ╔══════════════════════════════════════════════════════════════╗
    // ║                                                              ║
    // ║   SIMULATIONS LIBRARY: CONFIGURATION                         ║
    // ║                                                              ║
    // ║   To add a new simulation, just copy one of the objects      ║
    // ║   below and fill in the fields. Everything else is           ║
    // ║   automatic: the hero, the row, the stats, the count.        ║
    // ║                                                              ║
    // ╚══════════════════════════════════════════════════════════════╝

    const CONFIG = {
      developerName: "Gauransh Bansal",
      initials: "GB",
    };

    const simulations = [
      {
        title: "LUMOS: MOLECULAR SPECTROSCOPY LABORATORY",
        subtitle: "Rotational Microwave & Vibrational Infrared Quantum Transitions",
        badge: "Quantum Chemistry & Spectroscopy",
        description: "An immersive first-person 3D alchemical laboratory where students wield a magical wand to interrogate diatomic molecules (¹H³⁵Cl, ¹H⁷⁹Br, ¹H¹²⁷I, ¹²C¹⁶O), reveal blackboard derivations, decode Hedwig's experimental parchment scrolls, and solve the 4-compound archive vault puzzle.",
        image: "./lumos_molecular_spectroscopy.png",
        url: "./lumos_molecular_spectroscopy.html",
        featured: true,
        tags: ["Quantum Chemistry", "Molecular Spectroscopy", "Three.js", "Microwave & IR", "Quantum States"],
        category: "Quantum Chemistry",
        year: "2026"
      },
      {
        title: "SAME EQUATION, DIFFERENT REALITY",
        subtitle: "One mathematical structure. Different physical realizations.",
        badge: "Universal Systems Lab",
        description: "An interactive laboratory demonstrating how mechanical, electrical, quantum, acoustic, biological, and economic systems share the exact same differential equation.",
        image: "./same eqn difff reality.png",
        url: "./same_equation_different_reality.html",
        featured: true,
        tags: ["Physics", "Harmonic Oscillator", "Multiverse", "Matrix Theme"],
        category: "Universal Dynamics",
        year: "2026"
      },
      {
        title: "THE WORLD OF CAPACITORS",
        subtitle: "From Canonical Geometries to Unconventional Quantum Realities",
        badge: "Electrostatics & Nanotechnology",
        description: "An interactive laboratory exploring parallel plate, cylindrical, and spherical capacitors with step-by-step Gauss-Laplace derivations, plus 6 unconventional frontiers: MEMS comb drives, Hilbert fractals, EDLC quantum capacitance, ferroelectric negative capacitance, liquid metal morphing, and Casimir vacuum cavities.",
        image: "./world_of_capacitors.png",
        url: "./unconventional_capacitors.html",
        featured: true,
        tags: ["Electrostatics", "Field Theory", "Nanotechnology", "KaTeX Derivations"],
        category: "Universal Dynamics",
        year: "2026"
      },
      {
        title: "GEIGER-MÜLLER VIRTUAL LABORATORY",
        subtitle: "Coupled Electrostatics, Townsend Avalanches, Space Charge & Detection Physics",
        badge: "Nuclear & Plasma Physics",
        description: "An interactive laboratory demonstrating radiation detection, track primary ionization, Townsend avalanche multiplication, space charge dead time dynamics, oscilloscope pulse waveforms, and voltage plateau characteristics.",
        image: "./geiger_muller_laboratory.jpeg",
        url: "./geiger_muller_laboratory.html",
        featured: false,
        tags: ["Nuclear Physics", "Detector Physics", "Townsend Avalanche", "Space Charge"],
        category: "Nuclear Physics",
        year: "2026"
      },
      {
        title: "Airwave Simulator",
        subtitle: "Mix music with hand gestures",
        badge: "Interactive Audio",
        description: "Load an audio file or try the demo beat. Use one hand to select an effect and the other to shape the sound while the page reacts to the mix.",
        image: "./airwave_simulator.png",
        url: "./airwave_simulator.html",
        featured: false,
        tags: ["Web Audio", "Hand Tracking", "Audio Effects", "Audio Visualization"],
        category: "Interactive Audio",
        year: "2026"
      },
      {
        title: "CHAOS AS MUSIC",
        subtitle: "Hear the logistic map become rhythm, melody, timbre, and dissonance",
        badge: "Scientific Instrument",
        description: "An interactive music-production instrument where the actual dynamics of the logistic map drive pitch, rhythm, timbre, waveform structure, and harmonic tension.",
        image: "./chaos_as_music.png",
        imageClass: "object-contain bg-[#05070d] p-3",
        url: "./chaos_as_music.html",
        featured: false,
        tags: ["Chaos", "Music", "Sonification"],
        category: "Non-linear Dynamics",
        year: "2026"
      },
      {
        title: "LANDSCAPE OF FUTURES",
        subtitle: "Explore how initial conditions shape destiny",
        badge: "WebGL Ultra Edition",
        description: "A visual exploration of chaotic systems, demonstrating how microscopic changes in starting conditions cascade into entirely different destinies.",
        image: "./Screenshot.png",
        url: "./lof.html",
        featured: false,
        tags: ["WebGL", "Chaos Theory", "Interactive"],
        category: "Non-linear Dynamics",
        year: "2025"
      },
      {
        title: "PHASE SPACE LAB",
        subtitle: "Interactive phase portraits, nullclines, equilibria, and RK4 trajectories",
        badge: "Dynamical Systems Lab",
        description: "A scientific 2D phase-plane simulator for exploring vector fields, trajectories, fixed points, trace-determinant analysis, and local linearization.",
        image: "./phase_space_lab.png",
        url: "./phase_space_lab.html",
        featured: false,
        tags: ["Dynamical Systems", "Phase Plane", "RK4"],
        category: "Dynamical Systems",
        year: "2026"
      },
      {
        title: "GLACIAL OUTBURST SIMULATOR",
        subtitle: "Interactive 3D simulation of a rock-ice avalanche and flood surge",
        badge: "Environmental Geophysics",
        description: "An interactive 3D laboratory simulating the impact of rock-ice avalanches on glacial lakes, triggering moraine dam breaches and downstream flooding surges.",
        image: "./glacier_outburst_simulation.png",
        url: "./glacier_outburst_simulation.html",
        featured: false,
        tags: ["Three.js", "Geohazards", "3D Simulation"],
        category: "Environmental Physics",
        year: "2026"
      },
      {
        title: "ODE METHODS SIMULATOR",
        subtitle: "Step through Euler, Heun, and RK4 numerical solvers",
        badge: "Numerical Methods",
        description: "An interactive laboratory for comparing numerical methods (Euler, Heun, and RK4) for solving ordinary differential equations with step-by-step calculations.",
        image: "./ode_methods_simulator.png",
        url: "./ode_methods_simulator.html",
        featured: false,
        tags: ["Numerical Methods", "Calculus", "ODEs"],
        category: "Numerical Methods",
        year: "2026"
      },
      {
        title: "NEWTON-RAPHSON SIMULATOR",
        subtitle: "Step through tangent-line root finding with live graph feedback",
        badge: "Numerical Methods",
        description: "An interactive Newton-Raphson lab for visualizing iterations, tangents, convergence, and how the initial guess shapes the path to a root.",
        image: "./newton_raphson_simulator.png",
        url: "./newton_raphson_simulator.html",
        featured: false,
        tags: ["Numerical Methods", "Root Finding", "Calculus"],
        category: "Numerical Methods",
        year: "2026"
      },
      {
        title: "AETHERIA: LIVING DIGITAL TERRARIUM",
        subtitle: "Autonomous artificial life, genetic evolution, and real-time synthesized soundscapes",
        badge: "Emergence & Sonification",
        description: "An autonomous digital terrarium featuring emergent evolutionary boids with DNA inheritance, sinusoidal spine leviathans, god-mode gravity singularities, and real-time polyphonic ambient soundscapes.",
        image: "./aetheria_terrarium_2d.png",
        url: "./aetheria_terrarium_2d.html",
        featured: false,
        tags: ["Artificial Life", "Boids", "Generative Audio", "Evolutionary Genetics", "Canvas2D"],
        category: "Artificial Life & Audio",
        year: "2026"
      },
      {
        title: "AETHERIA 3D: THE INFINITE COSMOS",
        subtitle: "Volumetric stardust, 3D leviathans, emergent flocking, and spatial soundscapes",
        badge: "WebGL & 3D Spatial Audio",
        description: "An immersive three-dimensional cosmos built with Three.js featuring undulating 3D leviathans, 3D flocking boids with genetic inheritance, multiple camera flight perspectives, and spatialized procedural Web Audio synthesis.",
        image: "./aetheria_cosmos_3d.png",
        url: "./aetheria_cosmos_3d.html",
        featured: false,
        tags: ["Three.js", "Artificial Life", "Web Audio", "Spatial Synthesis", "3D Boids"],
        category: "Artificial Life & Audio",
        year: "2026"
      },
      {
        title: "4D MANIFOLD PROJECTION & RELATIVISTIC DYNAMICS",
        subtitle: "Higher-dimensional stereographic projections, geodesic particle flows, and phase-space sonification",
        badge: "Differential Geometry & Relativity",
        description: "A real-time four-dimensional dynamical systems simulator projecting Riemannian hypercubes, Hopf fibrations, and Schwarzschild event horizon geodesics with 12,000 relativistic nodes, 4K snapshot export, and Web Audio synthesis.",
        image: "./manifold_working.png",
        url: "./manifold_4d_projection.html",
        featured: false,
        tags: ["4D Geometry", "Differential Geometry", "General Relativity", "Web Audio API", "Singularities"],
        category: "Differential Geometry & Relativity",
        year: "2026"
      }
    ];

    // Setup state
    let activeCategory = 'all';
    let searchQuery = '';
    let viewMode = 'row'; // 'row' or 'grid'

    // Initial setup of static values
    document.getElementById('sim-count-badge').textContent = `${simulations.length} Simulation${simulations.length !== 1 ? 's' : ''}`;

    const uniqueCategories = new Set(simulations.map(s => s.category).filter(Boolean));

    const hero = document.getElementById('featured');
    const gallery = document.getElementById('hero-content');
    const artwork = document.getElementById('hero-image');
    const gate = document.getElementById('welcomeScreen');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const cycleDuration = 12000;
    let active = 0;
    let visible = false;
    let timer;

    // Stack the descriptions so the longest one determines the section height.
    const slides = simulations.map(featured => {
      const tagsHtml = featured.tags.map(t =>
        `<span class="tag-pill px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase text-neutral-300">${t}</span>`
      ).join('');

      const slide = document.createElement('div');
      slide.className = 'hero-slide';
      slide.innerHTML = `
          <h1 class="font-serif hero-title text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[0.9] mb-5">${featured.title}</h1>
          <p class="font-serif italic text-neutral-300 text-xl md:text-2xl max-w-2xl leading-relaxed mb-2">${featured.subtitle}</p>
          <p class="text-sm text-neutral-500 font-light leading-relaxed mb-6 max-w-lg">${featured.description}</p>
          <div class="flex flex-wrap items-center gap-2 mb-8">
            ${tagsHtml}
            <span class="text-neutral-700 text-[10px]">·</span>
            <span class="text-[10px] font-mono tracking-wider text-neutral-500">${featured.year}</span>
          </div>
          <div class="flex items-center gap-4">
            <a href="${featured.url}" class="px-8 py-4 bg-white text-black text-sm font-semibold tracking-wide rounded-full shadow-button-physical hover:scale-105 hover:-translate-y-1 transition-all duration-spring inline-flex items-center gap-2.5">
              <iconify-icon icon="lucide:play" width="16"></iconify-icon>
              Launch Simulation
            </a>
          </div>
      `;
      gallery.append(slide);
      return slide;
    });

    function showSlide(index) {
      active = index;
      slides.forEach((slide,i) => {
        slide.inert = i !== active;
        slide.classList.toggle('current',i === active);
      });
      const sim = simulations[active];
      artwork.alt = sim.title;
      artwork.src = window.collectionUI.thumbnail(sim,false);
    }

    function schedule() {
      clearTimeout(timer);
      if (gate.style.display !== 'none' || !visible || document.hidden ||
          motion.matches || hero.matches(':focus-within')) return;
      timer = setTimeout(() => {
        showSlide((active+1) % slides.length);
        schedule();
      },cycleDuration);
    }

    showSlide(0);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .3;
      schedule();
    },{threshold:.3}).observe(hero);
    const entered = new MutationObserver(() => {
      if (gate.style.display !== 'none') return;
      entered.disconnect();
      schedule();
    });
    entered.observe(gate,{attributes:true,attributeFilter:['style']});
    document.addEventListener('visibilitychange',schedule);
    motion.addEventListener('change',schedule);
    hero.addEventListener('focusin',schedule);
    hero.addEventListener('focusout',()=>setTimeout(schedule,0));

    // Function to render category filter tabs
    function renderFilterTabs() {
      const tabsContainer = document.getElementById('filter-tabs');
      const categories = ['all', ...uniqueCategories];

      tabsContainer.innerHTML = categories.map(cat => {
        const isActive = activeCategory === cat;
        const displayName = cat === 'all' ? 'All Topics' : cat;
        const activeClass = isActive
          ? 'bg-white text-black font-semibold border-white'
          : 'text-neutral-400 hover:text-white border-white/5 hover:border-white/10 bg-white/[0.02]';

        return `
          <button data-gbl-action-click="3" data-gbl-arg0="${encodeURIComponent(String(cat))}" class="px-4 py-2 text-xs rounded-full border transition-all duration-300 ${activeClass}">
            ${displayName}
          </button>
        `;
      }).join('');
    }

    // Function to change current category
    window.setCategory = function(category) {
      activeCategory = category;
      renderFilterTabs();
      const tabs = document.getElementById('filter-tabs');
      if (tabs.scrollWidth > tabs.clientWidth) {
        const selected = tabs.children[['all', ...uniqueCategories].indexOf(category)];
        selected?.scrollIntoView({block:'nearest', inline:'center'});
      }
      renderSimulations();
    };

    // Function to toggle between horizontal row and grid layouts
    window.toggleViewMode = function() {
      viewMode = viewMode === 'grid' ? 'row' : 'grid';
      const icon = document.getElementById('view-toggle-icon');
      if (viewMode === 'grid') {
        icon.setAttribute('icon', 'lucide:list');
      } else {
        icon.setAttribute('icon', 'lucide:grid');
      }
      renderSimulations();
    };

    // Main render function for simulation cards
    function renderSimulations() {
      const row = document.getElementById('sim-row');
      row.innerHTML = '';

      const filtered = simulations.filter(sim => {
        const matchesCategory = activeCategory === 'all' || sim.category === activeCategory;
        const matchesSearch = !searchQuery ||
          sim.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sim.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (sim.description && sim.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          sim.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

        return matchesCategory && matchesSearch;
      });

      const isGrid = viewMode !== 'row';
      window.collectionUI?.update(row, viewMode);

      // Update visibility of navigation controls based on layout mode
      const rowArrows = document.querySelectorAll('.row-arrow');
      rowArrows.forEach(arrow => {
        if (isGrid) {
          arrow.classList.add('hidden');
        } else {
          arrow.classList.remove('hidden');
        }
      });

      const scrollLeftBtn = document.getElementById('scroll-left-btn');
      const scrollRightBtn = document.getElementById('scroll-right-btn');
      if (scrollLeftBtn && scrollRightBtn) {
        if (isGrid) {
          scrollLeftBtn.classList.add('hidden');
          scrollRightBtn.classList.add('hidden');
        } else {
          scrollLeftBtn.classList.remove('hidden');
          scrollRightBtn.classList.remove('hidden');
        }
      }

      // Re-apply layout class
      if (isGrid) {
        row.className = 'sim-row grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-6 max-w-7xl mx-auto transition-all duration-500';
      } else {
        row.className = 'sim-row scrollbar-hide flex gap-5 overflow-x-auto px-6 transition-all duration-500';
      }

      if (filtered.length === 0) {
        row.innerHTML = `
          <div class="flex items-center justify-center w-full py-20 col-span-full">
            <div class="text-center">
              <iconify-icon icon="lucide:flask-conical" width="40" class="text-neutral-700 mb-4 mx-auto block"></iconify-icon>
              <p class="text-sm text-neutral-500 font-light italic">No simulations found matching your criteria.</p>
            </div>
          </div>
        `;
        return;
      }

      if (viewMode === 'orbit') {
        window.collectionUI.orbit(row, filtered);
        return;
      }
      filtered.forEach((sim, i) => {
        const card = document.createElement('a');
        card.href = sim.url;

        // Use full width in grid mode, fixed width in row mode
        const widthClasses = isGrid ? 'w-full' : 'flex-shrink-0 w-[300px] sm:w-[340px] lg:w-[380px]';
        card.className = `sim-card relative ${widthClasses} rounded-2xl overflow-hidden border border-white/10 hover:border-white/25 bg-[#0a0d18]/50 backdrop-blur-md hover:bg-[#0f1424]/70 shadow-glass-edge-subtle cursor-pointer group transition-all duration-tactile opacity-0 animate-fade-in-up flex flex-col justify-between`;
        card.style.animationDelay = `${100 + i * 50}ms`;



        card.innerHTML = `
          <div>
            <div class="relative aspect-video overflow-hidden bg-brand-gray">
              <img src="${window.collectionUI?.thumbnail(sim, isGrid) || sim.image}" alt="${sim.title}" class="w-full h-full ${sim.imageClass || 'object-cover'} transition-transform duration-700 group-hover:scale-105" loading="lazy" decoding="async" data-gbl-action-error="4">

              <div class="card-overlay absolute inset-0 bg-black/40 flex items-center justify-center">
                <div class="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-button-physical transform scale-75 group-hover:scale-100 transition-transform duration-tactile">
                  <iconify-icon icon="lucide:play" width="22" class="text-black ml-0.5"></iconify-icon>
                </div>
              </div>
            </div>
            <div class="p-5">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-[9px] font-mono text-neutral-600 tracking-wider uppercase">${sim.badge}</span>
                <span class="text-neutral-700">·</span>
                <span class="text-[9px] font-mono text-neutral-600 tracking-wider">${sim.year}</span>
                ${sim.category ? `<span class="text-neutral-700">·</span><span class="text-[9px] font-mono text-indigo-400/80 tracking-wider uppercase">${sim.category}</span>` : ''}
              </div>
              <h3 class="font-serif text-base font-medium tracking-tight mb-1.5 text-white sm:text-neutral-200 sm:group-hover:text-white transition-colors">${sim.title}</h3>
              <p class="text-xs text-neutral-500 font-light leading-relaxed line-clamp-2">${sim.subtitle}</p>
            </div>
          </div>
          <div class="p-5 pt-0">
            <div class="flex flex-wrap gap-1.5 mt-3">
              ${sim.tags.slice(0, 3).map((t, ti) => `<span class="text-[9px] font-medium tracking-wider uppercase text-neutral-600">${t}</span>${ti < Math.min(sim.tags.length, 3) - 1 ? '<span class="text-neutral-700 text-[9px]">·</span>' : ''}`).join('')}
            </div>
          </div>
        `;

        row.appendChild(window.collectionUI && !isGrid ? window.collectionUI.decorate(card, sim) : card);
      });
    }

    window.scrollRow = function(direction) {
      const r = document.getElementById('sim-row');
      r.scrollBy({ left: direction * 400, behavior: 'smooth' });
    };

    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const target = document.getElementById(this.hash.slice(1));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Wire up search input listener
    document.getElementById('search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderSimulations();
    });

    // Initial load
    renderFilterTabs();
    renderSimulations();
