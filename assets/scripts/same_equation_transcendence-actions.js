// Event handlers migrated from the page markup so the CSP can reject inline JavaScript.
(() => {
  const actions = [
    function (event) { switchRealm('representation')
    },
    function (event) { switchRealm('phase-space')
    },
    function (event) { switchRealm('symmetry-breaking')
    },
    function (event) { switchRealm('emergence')
    },
    function (event) { switchRealm('audio-visual')
    },
    function (event) { switchRealm('fourier-eigen')
    },
    function (event) { switchRealm('epistemology')
    },
    function (event) { toggleMatrixMusic()
    },
    function (event) { setRepresentation('real')
    },
    function (event) { setRepresentation('euler')
    },
    function (event) { setRepresentation('u1')
    },
    function (event) { toggleInvariantMode()
    },
    function (event) { setSymmetryRegime('perfect')
    },
    function (event) { setSymmetryRegime('damped')
    },
    function (event) { setSymmetryRegime('driven')
    },
    function (event) { setSymmetryRegime('duffing')
    },
    function (event) { updateSymParams()
    },
    function (event) { setParticleCount(10)
    },
    function (event) { setParticleCount(100)
    },
    function (event) { setParticleCount(1000)
    },
    function (event) { setParticleCount(5000)
    },
    function (event) { toggleAudio()
    },
    function (event) { setLissajousRatio(1, 1)
    },
    function (event) { setLissajousRatio(2, 1)
    },
    function (event) { setLissajousRatio(3, 2)
    },
    function (event) { setLissajousRatio(5, 4)
    },
    function (event) { toggleFourierDecompose()
    },
    function (event) { setEigenmode(1)
    },
    function (event) { setEigenmode(2)
    },
    function (event) { setEigenmode(3)
    },
    function (event) { setEigenmode(4)
    },
    function (event) { setCoordinateLens('cartesian')
    },
    function (event) { setCoordinateLens('polar')
    },
    function (event) { setCoordinateLens('fourier')
    },
    function (event) { setCoordinateLens('abstract')
    },
    function (event) { synthesizeUserWorld()
    }
  ];
  const events = ["click","input"];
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
