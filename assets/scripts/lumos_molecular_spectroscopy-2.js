    /* Mobile detection (runs before first paint). Add ?mobile=1 to force mobile UI, ?mobile=0 to force desktop. */
    (function () {
        var q = new URLSearchParams(location.search).get('mobile');
        var touch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
        var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
        var ua = /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent || '') ||
                 (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var mobile = q === '1' || (q !== '0' && touch && (coarse || ua));
        if (mobile) document.documentElement.classList.add('is-mobile');
    })();
    