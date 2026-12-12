// Event handlers migrated from the page markup so the CSP can reject inline JavaScript.
(() => {
  const actions = [
    function (event) { renderMathInElement(document.body, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}] });
    }
  ];
  const events = ["load"];
  for (const type of events) {
    document.addEventListener(type, event => {
      if (!(event.target instanceof Element)) return;
      const attribute = 'data-gbl-action-' + type;
      for (let target = event.target.closest('[' + attribute + ']'); target; target = target.parentElement?.closest('[' + attribute + ']')) {
        if (!event.bubbles && target !== event.target) break;
        const action = actions[Number(target.getAttribute(attribute))];
        if (action?.call(target, event) === false) event.preventDefault();
        if (event.cancelBubble) break;
      }
    }, ['load', 'error', 'focus', 'blur'].includes(type));
  }
})();
