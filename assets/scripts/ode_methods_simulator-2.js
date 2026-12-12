        // --- Core Application State ---
        const state = {
            exprStr: 'x - y',
            x0: 0.0,
            y0: 1.0,
            h: 0.5,
            fn: null, // Compiled f(x, y) expression

            // Solved steps for each method: array of {x, y, data}
            sol: {
                euler: [],
                heun: [],
                rk4: []
            },
            currentStep: 0,
            maxSteps: 30,

            // Viewport mapping (World to Screen coordinates)
            view: {
                xCenter: 0,
                yCenter: 0,
                xRange: 6,
                yRange: 6,
                isDragging: false,
                lastPx: 0,
                lastPy: 0
            }
        };

        // DOM Elements
        const canvas = document.getElementById('sim-canvas');
        const ctx = canvas.getContext('2d', { alpha: false });
        
        const inputs = {
            fxy: document.getElementById('input-fxy'),
            x0: document.getElementById('input-x0'),
            y0: document.getElementById('input-y0'),
            h: document.getElementById('input-h'),
            method: document.getElementById('input-method'),
            maxSteps: document.getElementById('input-max-steps')
        };
        const checkboxes = {
            euler: document.getElementById('chk-euler'),
            heun: document.getElementById('chk-heun'),
            rk4: document.getElementById('chk-rk4')
        };
        const btns = {
            reset: document.getElementById('btn-reset'),
            next: document.getElementById('btn-next')
        };
        const displays = {
            formula: document.getElementById('formula-display'),
            history: document.getElementById('history-container'),
            error: document.getElementById('error-msg'),
            status: document.getElementById('status-overlay'),
            methodBadge: document.getElementById('method-badge'),
            stepsBadge: document.getElementById('steps-count-badge')
        };

        // Tab Elements
        const tabs = {
            btnConfig: document.getElementById('tab-btn-config'),
            btnSteps: document.getElementById('tab-btn-steps'),
            btnGuide: document.getElementById('tab-btn-guide'),
            contentConfig: document.getElementById('tab-content-config'),
            contentSteps: document.getElementById('tab-content-steps'),
            contentGuide: document.getElementById('tab-content-guide')
        };

        function switchTab(tabId) {
            // Reset active classes
            tabs.btnConfig.classList.remove('border-[#10b981]', 'text-white');
            tabs.btnSteps.classList.remove('border-[#10b981]', 'text-white');
            tabs.btnGuide.classList.remove('border-[#10b981]', 'text-white');
            tabs.btnConfig.classList.add('border-transparent');
            tabs.btnSteps.classList.add('border-transparent');
            tabs.btnGuide.classList.add('border-transparent');

            tabs.contentConfig.classList.add('hidden');
            tabs.contentSteps.classList.add('hidden');
            tabs.contentGuide.classList.add('hidden');

            if (tabId === 'config') {
                tabs.btnConfig.classList.add('border-[#10b981]', 'text-white');
                tabs.btnConfig.classList.remove('border-transparent');
                tabs.contentConfig.classList.remove('hidden');
            } else if (tabId === 'steps') {
                tabs.btnSteps.classList.add('border-[#10b981]', 'text-white');
                tabs.btnSteps.classList.remove('border-transparent');
                tabs.contentSteps.classList.remove('hidden');
            } else if (tabId === 'guide') {
                tabs.btnGuide.classList.add('border-[#10b981]', 'text-white');
                tabs.btnGuide.classList.remove('border-transparent');
                tabs.contentGuide.classList.remove('hidden');
            }
        }

        tabs.btnConfig.addEventListener('click', () => switchTab('config'));
        tabs.btnSteps.addEventListener('click', () => switchTab('steps'));
        tabs.btnGuide.addEventListener('click', () => switchTab('guide'));

        window.goToGuide = function(method) {
            switchTab('guide');
            const el = document.getElementById(`guide-${method}`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
                // Highlight with a subtle pulse/border flash
                el.classList.add('border-[#10b981]', 'bg-[#1a1a1a]');
                setTimeout(() => {
                    el.classList.remove('border-[#10b981]', 'bg-[#1a1a1a]');
                }, 1500);
            }
        };

        function mathHtml(tex) {
            const span = document.createElement('span');
            katex.render(tex, span, { throwOnError: false });
            return span.innerHTML;
        }

        function setMathStatus(prefix, tex, suffix = '') {
            displays.status.innerHTML = `${prefix}${mathHtml(tex)}${suffix}`;
        }

        // --- Viewport & Coordinate Mapping ---
        function updateViewportDimensions() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            
            if (width === 0 || height === 0) return;

            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.scale(dpr, dpr);

            // Maintain aspect ratio in world coordinates
            const aspect = width / height;
            state.view.yRange = state.view.xRange / aspect;
        }

        function toScreen(wx, wy) {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            const xMin = state.view.xCenter - state.view.xRange / 2;
            const xMax = state.view.xCenter + state.view.xRange / 2;
            const yMin = state.view.yCenter - state.view.yRange / 2;
            const yMax = state.view.yCenter + state.view.yRange / 2;

            return {
                x: ((wx - xMin) / (xMax - xMin)) * w,
                y: h - ((wy - yMin) / (yMax - yMin)) * h
            };
        }

        function toWorld(sx, sy) {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            const xMin = state.view.xCenter - state.view.xRange / 2;
            const xMax = state.view.xCenter + state.view.xRange / 2;
            const yMin = state.view.yCenter - state.view.yRange / 2;
            const yMax = state.view.yCenter + state.view.yRange / 2;

            return {
                x: xMin + (sx / w) * (xMax - xMin),
                y: yMin + ((h - sy) / h) * (yMax - yMin)
            };
        }

        // --- Math compilation and ODE Solvers ---
        function compileMath() {
            try {
                const expr = inputs.fxy.value;
                state.exprStr = expr;
                state.x0 = parseFloat(inputs.x0.value);
                state.y0 = parseFloat(inputs.y0.value);
                state.h = parseFloat(inputs.h.value);
                state.maxSteps = Math.min(100, Math.max(1, parseInt(inputs.maxSteps.value, 10) || 30));

                // Compile function f(x, y)
                const node = boundedExpression(expr, inputs.fxy ? ["x", "y"] : ["x"]);
                state.fn = node.compile();

                // Render KaTeX for UI
                const latexStr = `\\frac{dy}{dx} = ${node.toTex()}`;
                katex.render(latexStr, displays.formula, { throwOnError: false, displayMode: true });

                displays.error.classList.add('hidden');
                return true;
            } catch (err) {
                displays.error.textContent = "Error in equation: " + err.message;
                displays.error.classList.remove('hidden');
                return false;
            }
        }

        function f(x, y) {
            return state.fn.evaluate({ x: x, y: y });
        }

        function solveNextSteps() {
            // Solve Euler Step
            const ePrev = state.sol.euler[state.sol.euler.length - 1];
            const eSlope = f(ePrev.x, ePrev.y);
            const eNextY = ePrev.y + state.h * eSlope;
            state.sol.euler.push({
                x: ePrev.x + state.h,
                y: eNextY,
                data: { slope: eSlope }
            });

            // Solve Heun Step
            const hPrev = state.sol.heun[state.sol.heun.length - 1];
            const k1_h = f(hPrev.x, hPrev.y);
            const k2_h = f(hPrev.x + state.h, hPrev.y + state.h * k1_h);
            const hSlope = (k1_h + k2_h) / 2;
            const hNextY = hPrev.y + state.h * hSlope;
            state.sol.heun.push({
                x: hPrev.x + state.h,
                y: hNextY,
                data: { k1: k1_h, k2: k2_h, slope: hSlope }
            });

            // Solve RK4 Step
            const rPrev = state.sol.rk4[state.sol.rk4.length - 1];
            const k1 = f(rPrev.x, rPrev.y);
            const k2 = f(rPrev.x + state.h / 2, rPrev.y + (state.h / 2) * k1);
            const k3 = f(rPrev.x + state.h / 2, rPrev.y + (state.h / 2) * k2);
            const k4 = f(rPrev.x + state.h, rPrev.y + state.h * k3);
            const rSlope = (k1 + 2 * k2 + 2 * k3 + k4) / 6;
            const rNextY = rPrev.y + state.h * rSlope;
            state.sol.rk4.push({
                x: rPrev.x + state.h,
                y: rNextY,
                data: { k1, k2, k3, k4, slope: rSlope }
            });
        }

        function resetSimulation() {
            if (!compileMath()) return;

            state.currentStep = 0;
            state.sol.euler = [{ x: state.x0, y: state.y0, data: {} }];
            state.sol.heun = [{ x: state.x0, y: state.y0, data: {} }];
            state.sol.rk4 = [{ x: state.x0, y: state.y0, data: {} }];

            // Auto-center viewport to initial value
            state.view.xCenter = state.x0 + 1.5;
            state.view.yCenter = state.y0;

            let aspect = canvas.clientWidth / canvas.clientHeight;
            if (isNaN(aspect) || !isFinite(aspect) || aspect === 0) {
                aspect = 1.333;
            }

            state.view.xRange = Math.max(4.0, (state.h * 10));
            state.view.yRange = state.view.xRange / aspect;

            displays.history.innerHTML = '';
            displays.stepsBadge.textContent = '0';
            displays.methodBadge.textContent = inputs.method.value.toUpperCase() + " solver";
            setMathStatus("Initial condition: ", `(x_0, y_0) = (${state.x0}, ${state.y0})`);

            // Sync Legend opacities
            document.getElementById('legend-euler').style.opacity = checkboxes.euler.checked ? '1' : '0.3';
            document.getElementById('legend-heun').style.opacity = checkboxes.heun.checked ? '1' : '0.3';
            document.getElementById('legend-rk4').style.opacity = checkboxes.rk4.checked ? '1' : '0.3';

            updateViewportDimensions();
            drawFrame();
        }

        function stepNext() {
            if (state.currentStep >= state.maxSteps) return;

            try {
                solveNextSteps();
                state.currentStep++;

                // Build step logs in background
                updateStepHistory();
                displays.stepsBadge.textContent = state.currentStep;

                // Smart auto-fit to keep active trajectories on screen
                autoFitBounds();
                drawFrame();
            } catch (err) {
                displays.error.textContent = "Calculation error: " + err.message;
                displays.error.classList.remove('hidden');
            }
        }

        function updateStepHistory() {
            displays.history.innerHTML = '';
            const method = inputs.method.value;

            for (let s = 1; s <= state.currentStep; s++) {
                let stepDetails = "";
                const stepNum = s;

                if (method === "euler") {
                    const data = state.sol.euler[stepNum];
                    stepDetails = `
                        <div class="flex justify-between text-gray-400">
                            <span>f(x<sub>n</sub>, y<sub>n</sub>)</span> <span class="text-white">${data.data.slope.toFixed(4)}</span>
                        </div>
                        <div class="mt-1.5 pt-1.5 border-t border-[#333] flex justify-between font-semibold">
                            <span>y<sub>n+1</sub> = y<sub>n</sub> + h · f</span>
                            <span class="text-[#ef4444]">${data.y.toFixed(6)}</span>
                        </div>
                    `;
                } else if (method === "heun") {
                    const data = state.sol.heun[stepNum];
                    stepDetails = `
                        <div class="space-y-0.5 text-xs text-gray-400 font-mono">
                            <div>k1 = f(x, y) = ${data.data.k1.toFixed(4)}</div>
                            <div>k2 = f(x+h, y+h·k1) = ${data.data.k2.toFixed(4)}</div>
                            <div>Avg Slope: ${data.data.slope.toFixed(4)}</div>
                        </div>
                        <div class="mt-1.5 pt-1.5 border-t border-[#333] flex justify-between font-semibold">
                            <span>y<sub>n+1</sub> = y<sub>n</sub> + h · avg</span>
                            <span class="text-[#facc15]">${data.y.toFixed(6)}</span>
                        </div>
                    `;
                } else {
                    const data = state.sol.rk4[stepNum];
                    stepDetails = `
                        <div class="grid grid-cols-2 gap-1 text-[10px] text-gray-400 font-mono">
                            <div>k1: ${data.data.k1.toFixed(4)}</div>
                            <div>k2: ${data.data.k2.toFixed(4)}</div>
                            <div>k3: ${data.data.k3.toFixed(4)}</div>
                            <div>k4: ${data.data.k4.toFixed(4)}</div>
                        </div>
                        <div class="mt-1.5 pt-1 border-t border-[#333] flex justify-between text-xs font-semibold">
                            <span>Avg Slope:</span> <span class="text-gray-300">${data.data.slope.toFixed(4)}</span>
                        </div>
                        <div class="flex justify-between font-semibold text-sm">
                            <span>y<sub>n+1</sub></span> <span class="text-[#06b6d4]">${data.y.toFixed(6)}</span>
                        </div>
                    `;
                }

                const card = document.createElement('div');
                card.className = "bg-[#161616] border border-[#2a2a2a] rounded-lg p-4 animate-[fadeIn_0.3s_ease-out]";
                card.innerHTML = `
                    <div class="flex justify-between items-center border-b border-[#333] pb-1.5 mb-1.5">
                        <span class="text-xs font-bold text-gray-300">Step ${stepNum} (x = ${state.sol.rk4[stepNum].x.toFixed(2)})</span>
                        <span class="text-[10px] text-gray-400 font-mono">h = ${state.h}</span>
                    </div>
                    <div class="space-y-1 text-sm math-font tracking-wide">
                        ${stepDetails}
                    </div>
                `;
                displays.history.appendChild(card);
            }

            const currentData = state.sol[method][state.currentStep];
            if (currentData) {
                setMathStatus(`${method.toUpperCase()} Step ${state.currentStep}: `, `y_{${state.currentStep}} = ${currentData.y.toFixed(5)}`);
            }
        }

        function autoFitBounds() {
            let xMin = state.x0;
            let xMax = state.x0 + state.currentStep * state.h;
            
            // Find min/max y across all computed methods
            let yMin = state.y0;
            let yMax = state.y0;

            const methods = ['euler', 'heun', 'rk4'];
            methods.forEach(m => {
                if (checkboxes[m] && checkboxes[m].checked) {
                    state.sol[m].forEach(pt => {
                        if (pt.y < yMin) yMin = pt.y;
                        if (pt.y > yMax) yMax = pt.y;
                    });
                }
            });

            state.view.xCenter = (xMin + xMax) / 2;
            state.view.yCenter = (yMin + yMax) / 2;

            const dx = Math.max(2.0, (xMax - xMin) * 1.5);
            const dy = Math.max(2.0, (yMax - yMin) * 1.5);

            let aspect = canvas.clientWidth / canvas.clientHeight;
            if (isNaN(aspect) || !isFinite(aspect) || aspect === 0) {
                aspect = 1.333;
            }

            state.view.xRange = Math.max(dx, dy * aspect);
            state.view.yRange = state.view.xRange / aspect;
        }

        // --- Canvas Drawing Primitives ---
        function drawLine(wx1, wy1, wx2, wy2, color, width, dash = []) {
            const p1 = toScreen(wx1, wy1);
            const p2 = toScreen(wx2, wy2);
            ctx.beginPath();
            ctx.setLineDash(dash);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Shapes used for each trajectory point
        function drawPoint(wx, wy, color, radius = 5, shape = 'circle') {
            const p = toScreen(wx, wy);
            ctx.beginPath();
            ctx.fillStyle = color;
            if (shape === 'triangle') {
                ctx.moveTo(p.x, p.y - radius);
                ctx.lineTo(p.x + radius, p.y + radius);
                ctx.lineTo(p.x - radius, p.y + radius);
                ctx.closePath();
            } else if (shape === 'square') {
                ctx.rect(p.x - radius, p.y - radius, radius * 2, radius * 2);
            } else {
                ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            }
            ctx.fill();
        }

        function drawXTicks(xMin, xMax, axisColor, textColor, xStep, xPrecision) {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            for (let i = Math.ceil(xMin / xStep) * xStep; i <= xMax; i += xStep) {
                if (Math.abs(i) > 1e-9) {
                    const p = toScreen(i, 0);
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y - 4);
                    ctx.lineTo(p.x, p.y + 4);
                    ctx.strokeStyle = axisColor;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    ctx.fillText(i.toFixed(xPrecision), p.x, p.y + 6);
                }
            }
        }

        function drawYTicks(yMin, yMax, axisColor, textColor, yStep, yPrecision) {
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            for (let i = Math.ceil(yMin / yStep) * yStep; i <= yMax; i += yStep) {
                if (Math.abs(i) > 1e-9) {
                    const p = toScreen(0, i);
                    ctx.beginPath();
                    ctx.moveTo(p.x - 4, p.y);
                    ctx.lineTo(p.x + 4, p.y);
                    ctx.strokeStyle = axisColor;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    ctx.fillText(i.toFixed(yPrecision), p.x - 6, p.y);
                }
            }
        }

        function calculateTickStep(range) {
            if (range <= 0 || isNaN(range) || !isFinite(range)) return 1;
            const targetTicks = 6;
            const rawStep = range / targetTicks;
            const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
            const normalized = rawStep / magnitude;
            
            let step;
            if (normalized < 1.5) {
                step = 1;
            } else if (normalized < 3.5) {
                step = 2;
            } else if (normalized < 7.5) {
                step = 5;
            } else {
                step = 10;
            }
            
            return step * magnitude;
        }

        function drawAxes() {
            const axisColor = '#888888';
            const textColor = '#aaaaaa';

            const xMin = state.view.xCenter - state.view.xRange / 2;
            const xMax = state.view.xCenter + state.view.xRange / 2;
            const yMin = state.view.yCenter - state.view.yRange / 2;
            const yMax = state.view.yCenter + state.view.yRange / 2;

            ctx.font = '12px Inter';
            ctx.fillStyle = textColor;

            // Lines
            drawLine(xMin, 0, xMax, 0, axisColor, 1.5);
            drawLine(0, yMin, 0, yMax, axisColor, 1.5);

            // Ticks X
            const xStep = calculateTickStep(state.view.xRange);
            const xPrecision = Math.max(0, -Math.floor(Math.log10(xStep)));
            drawXTicks(xMin, xMax, axisColor, textColor, xStep, xPrecision);

            // Ticks Y
            const yStep = calculateTickStep(state.view.yRange);
            const yPrecision = Math.max(0, -Math.floor(Math.log10(yStep)));
            drawYTicks(yMin, yMax, axisColor, textColor, yStep, yPrecision);
        }

        function drawTrajectories() {
            // Euler: Red
            if (checkboxes.euler.checked) {
                drawTrajectoryPath(state.sol.euler, '#ef4444', 'circle');
            }
            
            // Heun: Yellow
            if (checkboxes.heun.checked) {
                drawTrajectoryPath(state.sol.heun, '#facc15', 'square');
            }
            
            // RK4: Cyan
            if (checkboxes.rk4.checked) {
                drawTrajectoryPath(state.sol.rk4, '#06b6d4', 'triangle');
            }
        }

        function drawTrajectoryPath(points, color, pointShape) {
            if (points.length < 1) return;

            // Draw connecting lines
            ctx.beginPath();
            const startP = toScreen(points[0].x, points[0].y);
            ctx.moveTo(startP.x, startP.y);
            for (let i = 1; i < points.length; i++) {
                const p = toScreen(points[i].x, points[i].y);
                ctx.lineTo(p.x, p.y);
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Draw points
            points.forEach((pt, i) => {
                drawPoint(pt.x, pt.y, color, i === 0 ? 6 : 4, i === 0 ? 'circle' : pointShape);
            });
        }

        function drawFrame() {
            // Fill background safely
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = '#050505';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();

            drawAxes();
            drawTrajectories();
        }

        // --- Event Binding ---
        const resizeObserver = new ResizeObserver(() => {
            updateViewportDimensions();
            drawFrame();
        });
        resizeObserver.observe(canvas);

        canvas.addEventListener('pointerdown', (e) => {
            state.view.isDragging = true;
            state.view.lastPx = e.clientX;
            state.view.lastPy = e.clientY;
            canvas.setPointerCapture(e.pointerId);
        });

        canvas.addEventListener('pointermove', (e) => {
            if (!state.view.isDragging) return;

            const dx = e.clientX - state.view.lastPx;
            const dy = e.clientY - state.view.lastPy;
            state.view.lastPx = e.clientX;
            state.view.lastPy = e.clientY;

            const worldDx = (dx / canvas.clientWidth) * state.view.xRange;
            const worldDy = (dy / canvas.clientHeight) * state.view.yRange;

            state.view.xCenter -= worldDx;
            state.view.yCenter += worldDy;

            drawFrame();
        });

        canvas.addEventListener('pointerup', (e) => {
            state.view.isDragging = false;
            canvas.releasePointerCapture(e.pointerId);
        });

        canvas.addEventListener('pointercancel', () => {
            state.view.isDragging = false;
        });

        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();

            const rect = canvas.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;

            const wxBefore = toWorld(px, py).x;
            const wyBefore = toWorld(px, py).y;

            const zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
            state.view.xRange *= zoomFactor;

            if (state.view.xRange < 0.05) state.view.xRange = 0.05;
            if (state.view.xRange > 5000) state.view.xRange = 5000;

            updateViewportDimensions();

            const w = canvas.clientWidth;
            const h = canvas.clientHeight;

            const newXMin = wxBefore - (px / w) * state.view.xRange;
            state.view.xCenter = newXMin + state.view.xRange / 2;

            const newYMin = wyBefore - ((h - py) / h) * state.view.yRange;
            state.view.yCenter = newYMin + state.view.yRange / 2;

            drawFrame();
        }, { passive: false });

        btns.reset.addEventListener('click', resetSimulation);
        btns.next.addEventListener('click', stepNext);

        inputs.method.addEventListener('change', () => {
            displays.methodBadge.textContent = inputs.method.value.toUpperCase() + " solver";
            updateStepHistory();
            drawFrame();
        });

        // Add checkbox toggles to trigger redraw/legend opacity shifts dynamically
        Object.keys(checkboxes).forEach(method => {
            checkboxes[method].addEventListener('change', () => {
                document.getElementById(`legend-${method}`).style.opacity = checkboxes[method].checked ? '1' : '0.3';
                drawFrame();
            });
        });

        // Initialize App
        window.onload = () => {
            const style = document.createElement('style');
            style.innerHTML = `@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`;
            document.head.appendChild(style);

            // Render solver guide formulas using KaTeX
            katex.render("y_{n+1} = y_n + h \\cdot f(x_n, y_n)", document.getElementById('formula-euler'), { displayMode: true, throwOnError: false });
            katex.render("k_1 = f(x_n, y_n) \\\\ k_2 = f(x_n + h, y_n + h \\cdot k_1) \\\\ y_{n+1} = y_n + h \\cdot \\frac{k_1 + k_2}{2}", document.getElementById('formula-heun'), { displayMode: true, throwOnError: false });
            katex.render("k_1 = f(x_n, y_n) \\\\ k_2 = f(x_n + \\frac{h}{2}, y_n + \\frac{h}{2} k_1) \\\\ k_3 = f(x_n + \\frac{h}{2}, y_n + \\frac{h}{2} k_2) \\\\ k_4 = f(x_n + h, y_n + h \\cdot k_3) \\\\ y_{n+1} = y_n + \\frac{h}{6} (k_1 + 2k_2 + 2k_3 + k_4)", document.getElementById('formula-rk4'), { displayMode: true, throwOnError: false });
            
            resetSimulation();
        };
    