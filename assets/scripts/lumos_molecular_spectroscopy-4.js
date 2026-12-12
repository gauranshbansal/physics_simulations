    /* ===== MOBILE CONTROLS: floating joystick (left), look-drag (right), tap-to-aim, action buttons ===== */
    (function () {
        if (!document.documentElement.classList.contains('is-mobile')) return;
        var $ = function (id) { return document.getElementById(id); };

        // Block pinch / double-tap zoom (iOS Safari ignores user-scalable=no)
        ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
            document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
        });

        // Controls DOM
        var root = document.createElement('div');
        root.id = 'mob-controls';
        root.className = 'mob-hidden';
        root.innerHTML =
            '<div id="mob-joy-base"></div><div id="mob-joy-knob"></div>' +
            '<button id="mob-read" class="mob-act arcane-panel arcane-btn font-cinzel" aria-label="Read scroll">READ</button>' +
            '<button id="mob-grab" class="mob-act arcane-panel arcane-btn font-cinzel">GRAB</button>';
        document.body.appendChild(root);
        var base = $('mob-joy-base'), knob = $('mob-joy-knob');

        function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

        // Mobile wording instead of keyboard hints
        function fixHtml(h) {
            return h
                .replace(/Hold <kbd>F<\/kbd> or the mouse to keep recording\./, 'Keep holding SHINE to record.')
                .replace(/hold <kbd>F<\/kbd>/, 'hold SHINE')
                .replace(/Press <kbd>E<\/kbd> or click to open the scroll\./, 'Tap READ to open the scroll.')
                .replace(/Press <kbd>R<\/kbd> to reveal it\./, 'Tap CAST REVELIO to reveal it.')
                .replace(/Done\. <kbd>Tab<\/kbd> changes compound, <kbd>M<\/kbd> changes mode\./, 'Done. Pick another compound or mode from the top menu.')
                .replace(/\(OR DROP <kbd>G<\/kbd>\)/, '(TAP TO DROP)')
                .replace(/<span class="mr-3">READ[\s\S]*PICK UP[\s\S]*<\/span>/, 'TAP TO PICK UP')
                .replace(/(\s*<kbd>[^<]*<\/kbd>\s*(\/|·)?)+/g, ' ')
                .replace(/\s+$/, '');
        }
        function watch(el) {
            if (!el) return;
            var busy = false;
            function run() {
                if (busy) return; busy = true;
                var h = el.innerHTML, n = fixHtml(h);
                if (n !== h) el.innerHTML = n;
                busy = false;
            }
            new MutationObserver(run).observe(el, { childList: true, characterData: true, subtree: true });
            run();
        }

        function init(app) {
            var cam = app.fpCamera, co = app.coordinator, canvas = app.renderer.domElement;

            ['tutorialText', 'targetActionBtn', 'shineTitle'].forEach(function (k) { watch(co[k]); });
            ['scroll-blank-prompt', 'cast-revelio-btn', 'close-scroll-btn'].forEach(function (id) {
                var el = $(id); if (el) el.innerHTML = fixHtml(el.innerHTML);
            });
            var help = document.querySelector('#intro-overlay p.mt-8');
            if (help) help.innerHTML = 'Left thumb &mdash; walk &nbsp;&bull;&nbsp; Right thumb &mdash; look<br>Tap an object to aim at it &nbsp;&bull;&nbsp; Hold SHINE on the molecule<br>Landscape works best';

            // Stop the legacy single-finger look handler; we handle touches ourselves (multi-touch aware)
            ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) {
                window.addEventListener(t, function (e) {
                    if (e.target === canvas) { e.stopPropagation(); if (e.cancelable && t !== 'touchend') e.preventDefault(); }
                }, { capture: true, passive: false });
            });

            // Joystick
            var JOY_R = 56;
            function placeIdle() {
                var l = 28 + 62 + (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sal')) || 0);
                base.style.left = knob.style.left = l + 'px';
                base.style.top = knob.style.top = (window.innerHeight - 28 - 62) + 'px';
            }
            placeIdle();
            window.addEventListener('resize', function () { if (!st.move) placeIdle(); });
            window.addEventListener('orientationchange', function () { setTimeout(placeIdle, 250); });

            var st = { move: null, look: null };
            var keys = cam.moveKeys;
            function setKeys(f, b, l, r) { keys.forward = f; keys.backward = b; keys.left = l; keys.right = r; }
            function clampLook() {
                cam.targetPitch = Math.max(-Math.PI * 0.38, Math.min(Math.PI * 0.44, cam.targetPitch));
                if (!cam.freeRoam) cam.targetYaw = Math.max(-Math.PI * 0.65, Math.min(Math.PI * 0.65, cam.targetYaw));
            }
            function releaseAll() {
                var pointers = [st.move, st.look];
                setKeys(false, false, false, false);
                st.move = st.look = null;
                pointers.forEach(function (pointer) {
                    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
                });
                co.releaseShine('btn');
                co.releaseShine('target');
                base.classList.remove('active'); placeIdle();
            }
            function joyUpdate(x, y) {
                var dx = x - st.move.sx, dy = y - st.move.sy;
                var d = Math.hypot(dx, dy);
                if (d > JOY_R) { dx *= JOY_R / d; dy *= JOY_R / d; }
                knob.style.left = (st.move.sx + dx) + 'px';
                knob.style.top = (st.move.sy + dy) + 'px';
                var nx = dx / JOY_R, ny = dy / JOY_R, T = 0.33;
                setKeys(ny < -T, ny > T, nx < -T, nx > T);
            }
            // Tap-to-aim: turn the view so the tapped point lands on the crosshair (aim is screen-centre)
            function tapAim(x, y) {
                var c = cam.camera, t = Math.tan(c.fov * Math.PI / 360);
                var nx = (x - innerWidth / 2) / (innerWidth / 2), ny = (y - innerHeight / 2) / (innerHeight / 2);
                cam.targetYaw -= Math.atan(nx * t * c.aspect);
                cam.targetPitch += Math.atan(-ny * t);
                clampLook();
            }

            canvas.addEventListener('pointerdown', function (e) {
                if (e.pointerType === 'mouse') return;
                if (cam.isInspectionPaused || root.classList.contains('mob-hidden')) return;
                e.preventDefault();
                var rec = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false };
                if (e.clientX < innerWidth * 0.45 && !st.move) {
                    st.move = rec;
                    base.style.left = knob.style.left = rec.sx + 'px';
                    base.style.top = knob.style.top = rec.sy + 'px';
                    base.classList.add('active');
                } else if (!st.look) {
                    st.look = rec;
                } else return;
                try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
            });
            canvas.addEventListener('pointermove', function (e) {
                if (e.pointerType === 'mouse') return;
                if (cam.isInspectionPaused) { releaseAll(); return; }
                var r = (st.move && st.move.id === e.pointerId) ? st.move : (st.look && st.look.id === e.pointerId) ? st.look : null;
                if (!r) return;
                e.preventDefault();
                if (!r.moved && Math.hypot(e.clientX - r.sx, e.clientY - r.sy) > 12) r.moved = true;
                if (r === st.move) {
                    if (r.moved) joyUpdate(e.clientX, e.clientY);
                } else if (r.moved) {
                    var k = 0.0046 * cam.sensitivity;
                    cam.targetYaw -= (e.clientX - r.lx) * k;
                    cam.targetPitch -= (e.clientY - r.ly) * k;
                    clampLook();
                }
                r.lx = e.clientX; r.ly = e.clientY;
            });
            function end(e) {
                if (e.pointerType === 'mouse') return;
                var r = (st.move && st.move.id === e.pointerId) ? st.move : (st.look && st.look.id === e.pointerId) ? st.look : null;
                if (!r) return;
                if (e.type === 'pointerup' && !r.moved && performance.now() - r.t < 300 && !cam.isInspectionPaused) tapAim(e.clientX, e.clientY);
                if (r === st.move) {
                    st.move = null; setKeys(false, false, false, false);
                    base.classList.remove('active'); placeIdle();
                } else st.look = null;
            }
            canvas.addEventListener('pointerup', end);
            canvas.addEventListener('pointercancel', end);
            canvas.addEventListener('lostpointercapture', end);
            window.addEventListener('blur', releaseAll);
            document.addEventListener('visibilitychange', function () { if (document.hidden) releaseAll(); });

            // Action buttons
            function press(el, fn) {
                el.addEventListener('pointerdown', function (e) {
                    e.preventDefault(); e.stopPropagation();
                    if (cam.isInspectionPaused || root.classList.contains('mob-hidden')) return;
                    buzz(12); fn();
                });
            }
            press($('mob-read'), function () {
                if (co.carriedScroll) { co.handleGrabOrPlaceAction(); return; }
                if (co.currentHoveredTarget === 'scroll' && co.currentHoveredScroll) { co.openDeliveredScroll(co.currentHoveredScroll); return; }
                if (co.hedwig && (co.hedwig.scrollLanded || co.hedwig.landedScrolls.length > 0)) co.openDeliveredScroll();
            });
            var grab = $('mob-grab');
            co.onCarriedScrollChange = function (scroll) {
                grab.textContent = scroll ? 'PLACE' : 'GRAB';
                grab.setAttribute('aria-label', scroll ? 'Place scroll' : 'Grab scroll');
            };
            co.onCarriedScrollChange(co.carriedScroll);
            press(grab, function () { co.handleGrabOrPlaceAction(); });
            // Haptic tick when SHINE is pressed
            if (co.shineBtn) co.shineBtn.addEventListener('pointerdown', function () { buzz(15); });

            // Show controls only while exploring (not on intro / scroll / puzzle-complete screens)
            var puzzleModal = $('puzzle-complete-modal');
            function syncControls() {
                var puzzleOpen = !puzzleModal.classList.contains('hidden') && !puzzleModal.classList.contains('hidden-overlay');
                var hide = !co.hasEnteredChamber || co._isScrollModalOpen() || puzzleOpen;
                if (hide && !root.classList.contains('mob-hidden')) releaseAll();
                root.classList.toggle('mob-hidden', hide);
            }
            var overlayObserver = new MutationObserver(syncControls);
            [co.introOverlay, co.scrollModal, puzzleModal].forEach(function (overlay) {
                overlayObserver.observe(overlay, { attributes: true, attributeFilter: ['class'] });
            });
            syncControls();
        }

        (function wait() {
            var a = window.lumosApp;
            if (a && a.coordinator && a.fpCamera) init(a); else setTimeout(wait, 100);
        })();
    })();
    