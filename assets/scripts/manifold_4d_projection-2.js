  (() => {
    const buttons = document.querySelectorAll('.preset-btn');
    const sync = () => buttons.forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('bg-cyan-500/20'))));
    const observer = new MutationObserver(sync);
    buttons.forEach(button => observer.observe(button, {attributes:true, attributeFilter:['class']}));
    sync();
    const speed = document.getElementById('speedSlider');
    const badge = document.querySelector('.live-badge');
    const syncSpeed = () => { badge.textContent = Number(speed.value) === 0 ? 'PAUSED' : 'RUNNING'; };
    speed.addEventListener('input', syncSpeed);
    syncSpeed();

    // Native mathematical typography: no font-renderer/CDN dependency.
    function mathMarkup(raw) {
      return String(raw).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/\\+sigma/g,'σ').replace(/\\+rho/g,'ρ').replace(/\\+beta/g,'β').replace(/\\+in\b/g,'∈')
        .replace(/R_\{([A-Z]{2})\}/g,'<span class="math-symbol">R<sub>$1</sub></span>')
        .replace(/\b(g)_(tt|rr)\b/g,'<span class="math-symbol">$1<sub>$2</sub></span>')
        .replace(/\b(r)_s\b/g,'<span class="math-symbol">$1<sub>s</sub></span>')
        .replace(/\b(z)_([12])\b/g,'<span class="math-symbol">$1<sub>$2</sub></span>')
        .replace(/\bS\^?([123])\b/g,'S<sup>$1</sup>')
        .replace(/\^2\b/g,'<sup>2</sup>').replace(/-&gt;/g,'→');
    }
    const mathematicalNodes = ['matrixDisplay','metricHeader','invariantVal','dimLabel'].map(id=>document.getElementById(id));
    const renderedMarkup = new WeakMap();
    const typesetReadouts = () => mathematicalNodes.forEach(node => {
      if(renderedMarkup.has(node) && node.innerHTML === renderedMarkup.get(node))return;
      const formatted=mathMarkup(node.textContent || node.innerText || '');
      renderedMarkup.set(node,formatted);
      if(node.innerHTML!==formatted)node.innerHTML=formatted;
    });
    const mathObserver=new MutationObserver(typesetReadouts);
    mathematicalNodes.forEach(node=>mathObserver.observe(node,{childList:true,characterData:true,subtree:true}));
    typesetReadouts();
  })();
