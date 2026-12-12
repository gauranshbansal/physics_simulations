// Event handlers migrated from the page markup so the CSP can reject inline JavaScript.
(() => {
  const actions = [
    function (event) { isolateSystem('parallel')
    },
    function (event) { event.stopPropagation(); isolateSystem('parallel')
    },
    function (event) { isolateSystem('cylindrical')
    },
    function (event) { event.stopPropagation(); isolateSystem('cylindrical')
    },
    function (event) { isolateSystem('spherical')
    },
    function (event) { event.stopPropagation(); isolateSystem('spherical')
    },
    function (event) { isolateSystem('wedge')
    },
    function (event) { event.stopPropagation(); isolateSystem('wedge')
    },
    function (event) { isolateSystem('wires')
    },
    function (event) { event.stopPropagation(); isolateSystem('wires')
    },
    function (event) { isolateSystem('eccentric')
    },
    function (event) { event.stopPropagation(); isolateSystem('eccentric')
    },
    function (event) { isolateSystem('elliptic')
    },
    function (event) { event.stopPropagation(); isolateSystem('elliptic')
    },
    function (event) { isolateSystem('conical')
    },
    function (event) { event.stopPropagation(); isolateSystem('conical')
    },
    function (event) { isolateSystem('comb')
    },
    function (event) { event.stopPropagation(); isolateSystem('comb')
    },
    function (event) { closeIsolation()
    }
  ];
  const events = ["click"];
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
