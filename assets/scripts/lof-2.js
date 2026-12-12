        let state = {
            alpha: -1.20,
            beta: 1.00,
            delta: 0.20,
            gamma: 0.37,
            omega: 1.20,
            maxIter: 60,
            density: 800,
            isPaused: false,
            activeTab: 'explore',
            bounds: { minX: -2.5, maxX: 2.5, minY: -2.5, maxY: 2.5 },
            hoverPoint: null
        };

        const canvas = document.getElementById('map-canvas');
        const reticle = document.getElementById('canvas-reticle');
        const tooltipOverlay = document.getElementById('tooltip-overlay');
        const tooltipX = document.getElementById('tooltip-x');
        const tooltipY = document.getElementById('tooltip-y');
        const tooltipFate = document.getElementById('tooltip-fate');
        const tooltipSteps = document.getElementById('tooltip-steps');

        const distRoot1El = document.getElementById('dist-root1');
        const distRoot2El = document.getElementById('dist-root2');
        const distRoot3El = document.getElementById('dist-root3');
        const distUnsettledEl = document.getElementById('dist-unsettled');
        const distEscapeEl = document.getElementById('dist-escape');
        const lyapunovStatEl = document.getElementById('stat-lyapunov');
        const unsettledAreaEl = document.getElementById('stat-unsettled-area');

        const bifurcationCanvas = document.getElementById('bifurcation-canvas');
        const lyapunovCanvas = document.getElementById('lyapunov-canvas');
        const orbitCanvas = document.getElementById('sample-orbit-canvas');
        const evolutionCanvas = document.getElementById('time-evolution-canvas');
        const evolutionFateEl = document.getElementById('evolution-point-fate');

        let gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        let useWebGL = !!gl;
        let programInfo = null;
        const ESCAPE_RADIUS = 4.0;
        const ESCAPE_RADIUS_SQ = ESCAPE_RADIUS * ESCAPE_RADIUS;

        function currentParams(overrides = {}) {
            return {
                alpha: state.alpha,
                beta: state.beta,
                delta: state.delta,
                gamma: state.gamma,
                omega: state.omega,
                maxIter: state.maxIter,
                ...overrides
            };
        }

        function realCbrt(x) {
            return Math.sign(x) * Math.pow(Math.abs(x), 1 / 3);
        }

        function cubicRoots(alpha = state.alpha, beta = state.beta) {
            const A = alpha - 1.0;
            const B = beta;
            const discriminant = 0.25 * B * B + (A * A * A) / 27.0;

            if (discriminant >= 0) {
                const s = Math.sqrt(discriminant);
                const u = realCbrt(0.5 * B + s);
                const v = realCbrt(0.5 * B - s);
                const pairReal = -0.5 * (u + v);
                const pairImag = (Math.sqrt(3) / 2) * (u - v);

                return [
                    { x: u + v, y: 0 },
                    { x: pairReal, y: pairImag },
                    { x: pairReal, y: -pairImag }
                ];
            }

            const radius = 2 * Math.sqrt(-A / 3);
            const arg = Math.max(-1, Math.min(1, (-3 * B / (2 * A)) * Math.sqrt(-3 / A)));
            const theta = Math.acos(arg) / 3;

            return [
                { x: radius * Math.cos(theta), y: 0 },
                { x: radius * Math.cos(theta - 2 * Math.PI / 3), y: 0 },
                { x: radius * Math.cos(theta - 4 * Math.PI / 3), y: 0 }
            ];
        }

        function cMul(a, b) {
            return { x: a.x * b.x - a.y * b.y, y: a.x * b.y + a.y * b.x };
        }

        function cSub(a, b) {
            return { x: a.x - b.x, y: a.y - b.y };
        }

        function cScale(a, scalar) {
            return { x: a.x * scalar, y: a.y * scalar };
        }

        function cDiv(a, b) {
            const denom = b.x * b.x + b.y * b.y + 1e-8;
            return {
                x: (a.x * b.x + a.y * b.y) / denom,
                y: (a.y * b.x - a.x * b.y) / denom
            };
        }

        function polynomial(z, params = currentParams()) {
            const A = params.alpha - 1.0;
            const z2 = cMul(z, z);
            const z3 = cMul(z2, z);
            return { x: z3.x + A * z.x - params.beta, y: z3.y + A * z.y };
        }

        function polynomialDerivative(z, params = currentParams()) {
            const A = params.alpha - 1.0;
            const z2 = cMul(z, z);
            return { x: 3 * z2.x + A, y: 3 * z2.y };
        }

        function mapStep(z, n, params = currentParams()) {
            const fz = polynomial(z, params);
            const dfz = polynomialDerivative(z, params);
            const newtonStep = cDiv(fz, dfz);
            const phase = params.omega * n;

            return {
                x: z.x - params.delta * newtonStep.x + params.gamma * Math.cos(phase),
                y: z.y - params.delta * newtonStep.y + params.gamma * Math.sin(phase)
            };
        }

        function mapDerivative(z, params = currentParams()) {
            const fz = polynomial(z, params);
            const dfz = polynomialDerivative(z, params);
            const d2fz = { x: 6 * z.x, y: 6 * z.y };
            const dfz2 = cMul(dfz, dfz);
            const numerator = cSub(dfz2, cMul(fz, d2fz));
            const quotientDerivative = cDiv(numerator, dfz2);

            return {
                x: 1 - params.delta * quotientDerivative.x,
                y: -params.delta * quotientDerivative.y
            };
        }

        function rootTolerance(params = currentParams()) {
            return Math.min(0.65, 0.05 + 1.25 * Math.abs(params.gamma));
        }

        function squaredDistance(a, b) {
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            return dx * dx + dy * dy;
        }

        function classifyOrbit(x0, y0, params = currentParams(), roots = cubicRoots(params.alpha, params.beta)) {
            let z = { x: x0, y: y0 };
            let steps = params.maxIter;
            let escaped = false;

            for (let n = 0; n < params.maxIter; n++) {
                z = mapStep(z, n, params);
                if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) {
                    steps = n + 1;
                    escaped = true;
                    break;
                }
            }

            const distances = roots.map(root => Math.sqrt(squaredDistance(z, root)));
            let nearestIndex = 0;
            if (distances[1] < distances[nearestIndex]) nearestIndex = 1;
            if (distances[2] < distances[nearestIndex]) nearestIndex = 2;

            let kind = 'unsettled';
            if (escaped) {
                kind = 'escape';
            } else if (distances[nearestIndex] <= rootTolerance(params)) {
                kind = `root${nearestIndex + 1}`;
            }

            return {
                kind,
                steps,
                final: z,
                nearestIndex,
                nearestDistance: distances[nearestIndex]
            };
        }

        function labelForKind(kind) {
            if (kind === 'root1') return 'Root 1 basin';
            if (kind === 'root2') return 'Root 2 basin';
            if (kind === 'root3') return 'Root 3 basin';
            if (kind === 'escape') return 'Escape / Diverge';
            return 'Unsettled';
        }

        function percent(count, total) {
            return `${((count / total) * 100).toFixed(1)}%`;
        }

        function estimateLyapunov(overrides = {}) {
            const params = currentParams(overrides);
            let z = { x: 0.37, y: 0.21 };
            let sum = 0;
            let count = 0;
            const burnIn = 20;
            const samples = 90;

            for (let n = 0; n < burnIn + samples; n++) {
                const derivative = mapDerivative(z, params);
                const stretch = Math.hypot(derivative.x, derivative.y);
                z = mapStep(z, n, params);

                if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) {
                    return Number.NaN;
                }

                if (n >= burnIn) {
                    sum += Math.log(Math.max(stretch, 1e-12));
                    count++;
                }
            }

            return count ? sum / count : Number.NaN;
        }

        function toCanvasX(x, width) {
            return ((x - state.bounds.minX) / (state.bounds.maxX - state.bounds.minX)) * width;
        }

        function toCanvasY(y, height) {
            return ((state.bounds.maxY - y) / (state.bounds.maxY - state.bounds.minY)) * height;
        }

        function drawRootMarkers(ctx, width, height, roots) {
            const colors = ['#ff3366', '#3388ff', '#00d17d'];
            roots.forEach((root, index) => {
                const x = toCanvasX(root.x, width);
                const y = toCanvasY(root.y, height);
                if (x < 0 || x > width || y < 0 || y > height) return;

                ctx.fillStyle = colors[index];
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, 2 * Math.PI);
                ctx.fill();
            });
        }

        const vsSource = `
            attribute vec2 position;
            varying vec2 uv;
            void main() {
                uv = position * 0.5 + 0.5;
                gl_Position = vec4(position, 0.0, 1.0);
            }
        `;

        const fsSource = `
            precision highp float;
            varying vec2 uv;

            uniform float u_alpha;
            uniform float u_beta;
            uniform float u_delta;
            uniform float u_gamma;
            uniform float u_omega;
            uniform int u_maxIter;
            uniform vec4 u_bounds; // minX, maxX, minY, maxY

            const float PI = 3.141592653589793;

            vec2 c_mul(vec2 a, vec2 b) {
                return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x);
            }

            vec2 c_div(vec2 a, vec2 b) {
                float denom = dot(b, b) + 1e-8;
                return vec2(dot(a, b), a.y*b.x - a.x*b.y) / denom;
            }

            float real_cbrt(float x) {
                return sign(x) * pow(abs(x), 1.0 / 3.0);
            }

            void cubic_roots(float A, float B, out vec2 r1, out vec2 r2, out vec2 r3) {
                float discriminant = 0.25 * B * B + (A * A * A) / 27.0;

                if (discriminant >= 0.0) {
                    float s = sqrt(discriminant);
                    float u = real_cbrt(0.5 * B + s);
                    float v = real_cbrt(0.5 * B - s);
                    float pairReal = -0.5 * (u + v);
                    float pairImag = 0.8660254037844386 * (u - v);

                    r1 = vec2(u + v, 0.0);
                    r2 = vec2(pairReal, pairImag);
                    r3 = vec2(pairReal, -pairImag);
                } else {
                    float radius = 2.0 * sqrt(-A / 3.0);
                    float arg = clamp((-3.0 * B / (2.0 * A)) * sqrt(-3.0 / A), -1.0, 1.0);
                    float theta = acos(arg) / 3.0;

                    r1 = vec2(radius * cos(theta), 0.0);
                    r2 = vec2(radius * cos(theta - 2.0 * PI / 3.0), 0.0);
                    r3 = vec2(radius * cos(theta - 4.0 * PI / 3.0), 0.0);
                }
            }

            void main() {
                float minX = u_bounds.x;
                float maxX = u_bounds.y;
                float minY = u_bounds.z;
                float maxY = u_bounds.w;

                vec2 z = vec2(minX + uv.x * (maxX - minX), minY + uv.y * (maxY - minY));
                vec2 z0 = z;

                float A = u_alpha - 1.0;
                float B = u_beta;
                vec2 root1;
                vec2 root2;
                vec2 root3;
                cubic_roots(A, B, root1, root2, root3);

                float minDist1 = 1e5;
                float minDist2 = 1e5;
                float minDist3 = 1e5;

                int finalN = u_maxIter;
                vec2 finalZ = z;
                bool escaped = false;

                for (int n = 0; n < 100; ++n) {
                    if (n >= u_maxIter) break;

                    vec2 z2 = c_mul(z, z);
                    vec2 fz = c_mul(z2, z) + A*z - vec2(B, 0.0);
                    vec2 dfz = 3.0*z2 + vec2(A, 0.0);
                    vec2 newtonStep = c_div(fz, dfz);

                    float phase = u_omega * float(n);
                    vec2 force = u_gamma * vec2(cos(phase), sin(phase));
                    vec2 nextZ = z - u_delta * newtonStep + force;

                    minDist1 = min(minDist1, distance(z, root1));
                    minDist2 = min(minDist2, distance(z, root2));
                    minDist3 = min(minDist3, distance(z, root3));

                    finalN = n + 1;
                    finalZ = nextZ;

                    if (dot(nextZ, nextZ) > 16.0) {
                        escaped = true;
                        break;
                    }

                    z = nextZ;
                }

                float d1 = distance(finalZ, root1);
                float d2 = distance(finalZ, root2);
                float d3 = distance(finalZ, root3);
                float nearest = min(d1, min(d2, d3));
                float rootTol = min(0.65, 0.05 + 1.25 * u_gamma);

                vec3 colorRoot1 = vec3(1.0, 0.15, 0.35);
                vec3 colorRoot2 = vec3(0.15, 0.5, 1.0);
                vec3 colorRoot3 = vec3(0.05, 0.85, 0.4);
                vec3 colorUnsettled = vec3(1.0, 0.7, 0.0);
                vec3 colorEscape = vec3(0.10, 0.12, 0.20);

                vec3 color = colorUnsettled;
                if (escaped) {
                    color = colorEscape;
                } else if (nearest <= rootTol) {
                    if (d1 <= d2 && d1 <= d3) {
                        color = colorRoot1;
                    } else if (d2 <= d1 && d2 <= d3) {
                        color = colorRoot2;
                    } else {
                        color = colorRoot3;
                    }
                }

                float smoothN = float(finalN);
                float distCenter = length(z0);
                float concentric = sin(distCenter * 16.0 - smoothN * 0.3) * 0.5 + 0.5;
                float traps = exp(-4.0 * minDist1) + exp(-4.0 * minDist2) + exp(-4.0 * minDist3);
                float settleShade = 0.45 + 0.55 * (1.0 - clamp(smoothN / float(u_maxIter), 0.0, 1.0));

                vec3 finalColor = color * settleShade
                                + vec3(0.3, 0.4, 0.8) * concentric * 0.10
                                + traps * 0.28 * color;

                gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
            }
        `;

        function initWebGL() {
            if (!useWebGL) return;

            const compileShader = (type, source) => {
                const shader = gl.createShader(type);
                gl.shaderSource(shader, source);
                gl.compileShader(shader);

                if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                    console.error(gl.getShaderInfoLog(shader));
                    useWebGL = false;
                    return null;
                }

                return shader;
            };

            const vs = compileShader(gl.VERTEX_SHADER, vsSource);
            const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
            if (!vs || !fs) return;

            const program = gl.createProgram();
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);

            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                console.error(gl.getProgramInfoLog(program));
                useWebGL = false;
                return;
            }

            programInfo = {
                program,
                attribs: {
                    position: gl.getAttribLocation(program, 'position')
                },
                uniforms: {
                    alpha: gl.getUniformLocation(program, 'u_alpha'),
                    beta: gl.getUniformLocation(program, 'u_beta'),
                    delta: gl.getUniformLocation(program, 'u_delta'),
                    gamma: gl.getUniformLocation(program, 'u_gamma'),
                    omega: gl.getUniformLocation(program, 'u_omega'),
                    maxIter: gl.getUniformLocation(program, 'u_maxIter'),
                    bounds: gl.getUniformLocation(program, 'u_bounds')
                }
            };

            const positionBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
                -1, -1,  1, -1, -1,  1,
                -1,  1,  1, -1,  1,  1
            ]), gl.STATIC_DRAW);
        }

        function initApp() {
            initWebGL();
            setQuality(800);
            bindEvents();
            runRenderLoop();
        }

        function bindEvents() {
            const bindSlider = (id, field, valueId) => {
                const el = document.getElementById(id);
                el.addEventListener('input', (e) => {
                    state[field] = parseFloat(e.target.value);
                    document.getElementById(valueId).innerText = state[field].toFixed(2);
                    requestAnimationFrame(drawAll);
                });
            };

            bindSlider('slider-alpha', 'alpha', 'val-alpha');
            bindSlider('slider-beta', 'beta', 'val-beta');
            bindSlider('slider-delta', 'delta', 'val-delta');
            bindSlider('slider-gamma', 'gamma', 'val-gamma');
            bindSlider('slider-omega', 'omega', 'val-omega');

            document.getElementById('btn-reset').addEventListener('click', resetParams);

            document.getElementById('btn-pause').addEventListener('click', () => {
                state.isPaused = !state.isPaused;
                document.getElementById('btn-pause').innerText = state.isPaused ? 'Play' : 'Pause';
            });

            document.getElementById('btn-randomize').addEventListener('click', randomizeParams);

            document.getElementById('btn-save-map').addEventListener('click', saveMapImage);

            canvas.addEventListener('mousemove', handleCanvasMove);
            canvas.addEventListener('mouseleave', handleCanvasLeave);

            canvas.addEventListener('touchstart', (e) => {
                if (e.touches.length > 0) {
                    handleCanvasMove({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
                }
            }, { passive: true });
            canvas.addEventListener('touchmove', (e) => {
                if (e.touches.length > 0) {
                    handleCanvasMove({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
                }
            }, { passive: true });
            canvas.addEventListener('touchend', handleCanvasLeave);
        }

        function setQuality(res) {
            state.density = res;
            canvas.width = res;
            canvas.height = res;
            document.getElementById('stat-resolution').innerText = `${res} × ${res}`;
            document.getElementById('stat-points').innerText = (res * res).toLocaleString();
            
            document.querySelectorAll('.qual-btn').forEach(btn => {
                const active = Number(btn.dataset.res) === res;
                btn.classList.toggle('border-blue-500', active);
                btn.classList.toggle('text-blue-300', active);
                btn.classList.toggle('bg-blue-900/20', active);
                btn.classList.toggle('border-space-700', !active);
                btn.classList.toggle('bg-space-950/50', !active);
            });
            
            requestAnimationFrame(drawAll);
        }

        function resetParams() {
            state.alpha = -1.20;
            state.beta = 1.00;
            state.delta = 0.20;
            state.gamma = 0.37;
            state.omega = 1.20;
            updateSlidersUI();
            requestAnimationFrame(drawAll);
        }

        function randomizeParams() {
            state.alpha = parseFloat((Math.random() * 4.0 - 2.0).toFixed(2));
            state.beta = parseFloat((Math.random() * 4.0 - 2.0).toFixed(2));
            state.delta = parseFloat((Math.random() * 0.9 + 0.1).toFixed(2));
            state.gamma = parseFloat((Math.random() * 0.8).toFixed(2));
            state.omega = parseFloat((Math.random() * 2.5 + 0.5).toFixed(2));
            updateSlidersUI();
            requestAnimationFrame(drawAll);
        }

        function updateSlidersUI() {
            const setVal = (id, field, valId) => {
                document.getElementById(id).value = state[field];
                document.getElementById(valId).innerText = state[field].toFixed(2);
            };
            setVal('slider-alpha', 'alpha', 'val-alpha');
            setVal('slider-beta', 'beta', 'val-beta');
            setVal('slider-delta', 'delta', 'val-delta');
            setVal('slider-gamma', 'gamma', 'val-gamma');
            setVal('slider-omega', 'omega', 'val-omega');
        }

        function drawAll() {
            if (state.activeTab !== 'explore') return;
            const startTime = performance.now();

            if (useWebGL && programInfo) {
                gl.viewport(0, 0, canvas.width, canvas.height);
                gl.useProgram(programInfo.program);

                gl.uniform1f(programInfo.uniforms.alpha, state.alpha);
                gl.uniform1f(programInfo.uniforms.beta, state.beta);
                gl.uniform1f(programInfo.uniforms.delta, state.delta);
                gl.uniform1f(programInfo.uniforms.gamma, state.gamma);
                gl.uniform1f(programInfo.uniforms.omega, state.omega);
                gl.uniform1i(programInfo.uniforms.maxIter, state.maxIter);
                gl.uniform4f(programInfo.uniforms.bounds, state.bounds.minX, state.bounds.maxX, state.bounds.minY, state.bounds.maxY);

                gl.enableVertexAttribArray(programInfo.attribs.position);
                gl.vertexAttribPointer(programInfo.attribs.position, 2, gl.FLOAT, false, 0, 0);

                gl.drawArrays(gl.TRIANGLES, 0, 6);
            } else {
                drawCpuMapFallback();
            }

            const endTime = performance.now();
            document.getElementById('stat-calc-time').innerText = (endTime - startTime).toFixed(1) + " ms";

            updateDistributionStats();
            drawBifurcation();
            drawLyapunovCurve();
            drawSampleOrbit();
            drawTimeEvolution();
        }

        function colorForKind(kind) {
            if (kind === 'root1') return '#ff3366';
            if (kind === 'root2') return '#3388ff';
            if (kind === 'root3') return '#00d17d';
            if (kind === 'escape') return '#1a1f36';
            return '#ffdd00';
        }

        function drawCpuMapFallback() {
            const ctx2D = canvas.getContext('2d');
            if (!ctx2D) return;

            const params = currentParams();
            const roots = cubicRoots(params.alpha, params.beta);
            const tile = Math.max(2, Math.ceil(canvas.width / 220));
            ctx2D.fillStyle = '#03050a';
            ctx2D.fillRect(0, 0, canvas.width, canvas.height);

            for (let py = 0; py < canvas.height; py += tile) {
                for (let px = 0; px < canvas.width; px += tile) {
                    const x = state.bounds.minX + (px / canvas.width) * (state.bounds.maxX - state.bounds.minX);
                    const y = state.bounds.maxY - (py / canvas.height) * (state.bounds.maxY - state.bounds.minY);
                    const result = classifyOrbit(x, y, params, roots);
                    ctx2D.fillStyle = colorForKind(result.kind);
                    ctx2D.fillRect(px, py, tile, tile);
                }
            }
        }

        function updateDistributionStats() {
            const sampleSize = 36;
            const params = currentParams();
            const roots = cubicRoots(params.alpha, params.beta);
            const counts = { root1: 0, root2: 0, root3: 0, unsettled: 0, escape: 0 };

            for (let row = 0; row < sampleSize; row++) {
                const y = state.bounds.maxY - ((row + 0.5) / sampleSize) * (state.bounds.maxY - state.bounds.minY);
                for (let col = 0; col < sampleSize; col++) {
                    const x = state.bounds.minX + ((col + 0.5) / sampleSize) * (state.bounds.maxX - state.bounds.minX);
                    counts[classifyOrbit(x, y, params, roots).kind]++;
                }
            }

            const total = sampleSize * sampleSize;
            distRoot1El.innerText = percent(counts.root1, total);
            distRoot2El.innerText = percent(counts.root2, total);
            distRoot3El.innerText = percent(counts.root3, total);
            distUnsettledEl.innerText = percent(counts.unsettled, total);
            distEscapeEl.innerText = percent(counts.escape, total);
            unsettledAreaEl.innerText = percent(counts.unsettled, total);

            const lyapunov = estimateLyapunov();
            lyapunovStatEl.innerText = Number.isFinite(lyapunov) ? lyapunov.toFixed(3) : 'escape';
        }

        function handleCanvasMove(e) {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            reticle.style.left = `${mouseX - 16}px`;
            reticle.style.top = `${mouseY - 16}px`;
            reticle.classList.remove('hidden');

            const cx = state.bounds.minX + (mouseX / rect.width) * (state.bounds.maxX - state.bounds.minX);
            const cy = state.bounds.maxY - (mouseY / rect.height) * (state.bounds.maxY - state.bounds.minY);
            const result = classifyOrbit(cx, cy);
            state.hoverPoint = { x: cx, y: cy };

            tooltipOverlay.classList.remove('hidden');
            tooltipOverlay.style.left = `${mouseX + 20}px`;
            tooltipOverlay.style.top = `${mouseY + 20}px`;

            tooltipX.innerText = cx.toFixed(5);
            tooltipY.innerText = cy.toFixed(5);
            tooltipSteps.innerText = result.steps;
            tooltipFate.innerText = labelForKind(result.kind);
            evolutionFateEl.innerText = labelForKind(result.kind);

            drawSampleOrbit();
            drawTimeEvolution();
        }

        function handleCanvasLeave() {
            reticle.classList.add('hidden');
            tooltipOverlay.classList.add('hidden');
            state.hoverPoint = null;
            evolutionFateEl.innerText = 'Hover coordinate';
            drawSampleOrbit();
            drawTimeEvolution();
        }

        function drawBifurcation() {
            const w = bifurcationCanvas.width = bifurcationCanvas.parentElement.clientWidth;
            const h = bifurcationCanvas.height = bifurcationCanvas.parentElement.clientHeight;
            const bCtx = bifurcationCanvas.getContext('2d');
            bCtx.fillStyle = '#03050a';
            bCtx.fillRect(0, 0, w, h);

            bCtx.fillStyle = 'rgba(51, 136, 255, 0.55)';

            for (let col = 0; col < w; col += 2) {
                const gamma = (col / Math.max(1, w - 1)) * 2.0;
                const params = currentParams({ gamma });
                let z = { x: 0.5, y: 0.0 };

                for (let i = 0; i < 36; i++) {
                    z = mapStep(z, i, params);
                    if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) break;
                }

                for (let i = 36; i < 72; i++) {
                    z = mapStep(z, i, params);
                    if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) break;

                    const sy = h / 2 - (z.x * (h / 5));
                    if (sy >= 0 && sy < h) bCtx.fillRect(col, sy, 1.4, 1.4);
                }
            }
        }

        function drawLyapunovCurve() {
            const w = lyapunovCanvas.width = lyapunovCanvas.parentElement.clientWidth;
            const h = lyapunovCanvas.height = lyapunovCanvas.parentElement.clientHeight;
            const lCtx = lyapunovCanvas.getContext('2d');
            lCtx.fillStyle = '#03050a';
            lCtx.fillRect(0, 0, w, h);

            lCtx.strokeStyle = 'rgba(255,255,255,0.15)';
            lCtx.beginPath();
            lCtx.moveTo(0, h/2);
            lCtx.lineTo(w, h/2);
            lCtx.stroke();

            let previous = null;
            for (let col = 0; col < w; col += 4) {
                const gamma = (col / Math.max(1, w - 1)) * 2.0;
                const lyapunov = estimateLyapunov({ gamma });
                const value = Number.isFinite(lyapunov) ? Math.max(-1, Math.min(1, lyapunov)) : 1;
                const point = { x: col, y: h / 2 - value * (h * 0.42) };

                if (previous) {
                    lCtx.strokeStyle = Number.isFinite(lyapunov)
                        ? (lyapunov > 0 ? '#ffdd00' : '#3388ff')
                        : '#64748b';
                    lCtx.beginPath();
                    lCtx.moveTo(previous.x, previous.y);
                    lCtx.lineTo(point.x, point.y);
                    lCtx.stroke();
                }

                previous = point;
            }
        }

        function drawSampleOrbit() {
            const w = orbitCanvas.width = orbitCanvas.parentElement.clientWidth;
            const h = orbitCanvas.height = orbitCanvas.parentElement.clientHeight;
            const oCtx = orbitCanvas.getContext('2d');
            const roots = cubicRoots();
            const params = currentParams();
            let z = state.hoverPoint ? { ...state.hoverPoint } : { x: 0.5, y: 0.5 };

            oCtx.fillStyle = '#03050a';
            oCtx.fillRect(0, 0, w, h);
            oCtx.strokeStyle = 'rgba(255,255,255,0.12)';
            oCtx.lineWidth = 1;
            oCtx.beginPath();
            oCtx.moveTo(0, toCanvasY(0, h));
            oCtx.lineTo(w, toCanvasY(0, h));
            oCtx.moveTo(toCanvasX(0, w), 0);
            oCtx.lineTo(toCanvasX(0, w), h);
            oCtx.stroke();
            drawRootMarkers(oCtx, w, h, roots);

            oCtx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
            oCtx.lineWidth = 1.5;
            oCtx.beginPath();

            for (let i = 0; i < 140; i++) {
                const px = toCanvasX(z.x, w);
                const py = toCanvasY(z.y, h);
                if (i === 0) oCtx.moveTo(px, py);
                else oCtx.lineTo(px, py);

                z = mapStep(z, i, params);
                if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) break;
            }

            oCtx.stroke();
        }

        function drawTimeEvolution() {
            const w = evolutionCanvas.width = evolutionCanvas.parentElement.clientWidth;
            const h = evolutionCanvas.height = evolutionCanvas.parentElement.clientHeight;
            const eCtx = evolutionCanvas.getContext('2d');
            const params = currentParams();
            let z = state.hoverPoint ? { ...state.hoverPoint } : { x: 0.5, y: 0.5 };

            eCtx.fillStyle = '#03050a';
            eCtx.fillRect(0, 0, w, h);
            eCtx.strokeStyle = 'rgba(255,255,255,0.16)';
            eCtx.beginPath();
            eCtx.moveTo(0, h / 2);
            eCtx.lineTo(w, h / 2);
            eCtx.stroke();

            eCtx.beginPath();
            eCtx.strokeStyle = '#a855f7';
            eCtx.lineWidth = 1.5;

            for (let step = 0; step < w; step++) {
                z = mapStep(z, step, params);
                const displayX = Math.max(state.bounds.minY, Math.min(state.bounds.maxY, z.x));
                const sy = toCanvasY(displayX, h);

                if (step === 0) eCtx.moveTo(step, sy);
                else eCtx.lineTo(step, sy);

                if (z.x * z.x + z.y * z.y > ESCAPE_RADIUS_SQ) break;
            }

            eCtx.stroke();
        }

        function loadPreset(key) {
            const presets = {
                continents: { alpha: -1.20, beta: 1.00, delta: 0.20, gamma: 0.05, omega: 1.20 },
                fractal: { alpha: -0.50, beta: 1.80, delta: 0.55, gamma: 0.25, omega: 0.80 },
                chaos: { alpha: -1.10, beta: 0.70, delta: 0.15, gamma: 0.95, omega: 1.80 }
            };
            const p = presets[key];
            if (p) {
                state.alpha = p.alpha; state.beta = p.beta; state.delta = p.delta;
                state.gamma = p.gamma; state.omega = p.omega;
                updateSlidersUI();
                switchTab('explore');
                requestAnimationFrame(drawAll);
            }
        }

        function switchTab(tabId) {
            state.activeTab = tabId;
            document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
            document.getElementById(`tab-${tabId}`).classList.remove('hidden');

            document.querySelectorAll('.tab-btn').forEach(btn => {
                const active = btn.id === `btn-tab-${tabId}`;
                btn.classList.toggle('bg-space-800', active);
                btn.classList.toggle('text-blue-400', active);
                btn.classList.toggle('border', active);
                btn.classList.toggle('border-blue-500/30', active);
                btn.classList.toggle('text-slate-400', !active);
            });

            if (tabId === 'explore') requestAnimationFrame(drawAll);
        }

        function saveMapImage() {
            const link = document.createElement('a');
            link.download = 'landscape-of-futures.png';
            link.href = canvas.toDataURL();
            link.click();
        }

        function runRenderLoop() {
            function loop() {
                if (!state.isPaused && state.activeTab === 'explore') {
                    drawSampleOrbit();
                }
                requestAnimationFrame(loop);
            }
            requestAnimationFrame(loop);
        }

        function toggleTVATheme() {
            document.body.classList.toggle('tva-theme');
            const btn = document.getElementById('btn-tva-theme');
            if (document.body.classList.contains('tva-theme')) {
                btn.innerHTML = '⏳ TVA Active (Sacred Timeline)';
                btn.classList.add('bg-amber-600/30', 'text-amber-300', 'border-amber-400');
            } else {
                btn.innerHTML = '⏳ Loki TVA Theme';
                btn.classList.remove('bg-amber-600/30', 'text-amber-300', 'border-amber-400');
            }
            if (typeof drawAll === 'function') drawAll();
        }

        window.onload = initApp;
    
