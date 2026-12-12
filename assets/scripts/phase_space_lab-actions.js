// Event handlers migrated from the page markup so the CSP can reject inline JavaScript.
(() => {
  const actions = [
    function (event) { switchTab('explore')
    },
    function (event) { switchTab('presets')
    },
    function (event) { switchTab('analysis')
    },
    function (event) { switchTab('about')
    },
    function (event) { toggleQuickSetting('vectors')
    },
    function (event) { toggleQuickSetting('nullclines')
    },
    function (event) { toggleQuickSetting('fixedPoints')
    },
    function (event) { toggleQuickSetting('streamlines')
    },
    function (event) { zoomView(0.8)
    },
    function (event) { zoomView(1.25)
    },
    function (event) { resetViewBounds()
    },
    function (event) { fitSystemView()
    },
    function (event) { zoomToEquilibria()
    },
    function (event) { zoomToTrajectories()
    },
    function (event) { clearAllTrajectories()
    },
    function (event) { applyCustomEquations(event)
    },
    function (event) { resetToDefaultPendulum()
    },
    function (event) { updateDisplayOptions()
    },
    function (event) { updateVectorParams()
    },
    function (event) { updateIntegrationParams()
    },
    function (event) { toggleTrajectoryAnimation()
    },
    function (event) { setAnimSpeed(0.25)
    },
    function (event) { setAnimSpeed(0.5)
    },
    function (event) { setAnimSpeed(1.0)
    },
    function (event) { setAnimSpeed(2.0)
    },
    function (event) { setAnimSpeed(4.0)
    },
    function (event) { recalculateEquilibria()
    },
    function (event) { event.stopPropagation(); toggleTrajectoryVisibility(Number(decodeURIComponent(this.dataset.gblArg0)))
    },
    function (event) { event.stopPropagation(); deleteTrajectory(Number(decodeURIComponent(this.dataset.gblArg0)))
    },
    function (event) { loadPreset(decodeURIComponent(this.dataset.gblArg0))
    }
  ];
  const events = ["click","submit","change","input"];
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
