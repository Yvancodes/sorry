/* ==========================================================================
   A Quiet Offering — Interactive Botanical Bouquet & Opening Apology Letter
   Pure Vanilla JavaScript (Procedural SVG Florals + 3D Envelope + Petal Canvas)
   ========================================================================== */

(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Choose bouquet palette before uploading: 'crimson' | 'blush' | 'peach' | 'lavender'
  const BOUQUET_PALETTE = 'crimson';

  /* ------------------------------------------------------------------------
     Botanical Color Palettes
     ------------------------------------------------------------------------ */

  const PALETTES = {
    crimson: {
      roseA: { core: '#5A0E1B', inner: '#8C1D30', mid: '#B9344A', outer: '#DF6C7D', edge: '#F6BAC3' },
      roseB: { core: '#8A3044', inner: '#BA576B', mid: '#DB8394', outer: '#F0B6C0', edge: '#FCE4E8' },
      peony: { core: '#D49A78', inner: '#F2C5B6', mid: '#F9DDD3', outer: '#FFF1EA', edge: '#FFFBF7' },
      tulip: { base: '#8B2235', mid: '#C94B5F', tip: '#F09AA6', sheen: '#FAD5DB' },
      accent: { dark: '#7D638F', mid: '#A88EBE', light: '#D8C9E6' },
      ribbon: ['#A63245', '#7D1E2E', '#59121F', '#C54A5E', '#8B2335', '#601522'],
      wax: ['#BA3E52', '#871E30', '#530E1A'],
      petals: ['#B9344A', '#DF6C7D', '#F3B7BC', '#FBE5E2']
    },
    blush: {
      roseA: { core: '#9E3D53', inner: '#C76177', mid: '#E38D9F', outer: '#F6C0CA', edge: '#FFF0F3' },
      roseB: { core: '#B66F75', inner: '#D8969B', mid: '#EEBEC1', outer: '#F9DCE0', edge: '#FFF7F8' },
      peony: { core: '#DCA676', inner: '#F5D6BE', mid: '#FBE8D9', outer: '#FFF6EE', edge: '#FFFDFA' },
      tulip: { base: '#B55568', mid: '#DE8496', tip: '#F8C4CE', sheen: '#FFEBF0' },
      accent: { dark: '#9B7C8E', mid: '#C4A5B7', light: '#EADBE4' },
      ribbon: ['#C76A7C', '#9E4759', '#752D3D', '#DC8596', '#AE5467', '#7F3445'],
      wax: ['#CF7284', '#A3485B', '#6E2837'],
      petals: ['#D8788B', '#EEABB8', '#F9D6DC', '#FFF0F2']
    },
    peach: {
      roseA: { core: '#8E3220', inner: '#BF4E36', mid: '#DF7458', outer: '#F3A88F', edge: '#FDE0D4' },
      roseB: { core: '#B5633B', inner: '#D98659', mid: '#F0AF85', outer: '#F9D3B6', edge: '#FFF2E6' },
      peony: { core: '#D49A4A', inner: '#F2C98A', mid: '#FAE1B6', outer: '#FFF3DC', edge: '#FFFDF6' },
      tulip: { base: '#AE472F', mid: '#DC7552', tip: '#F6B898', sheen: '#FFE6D6' },
      accent: { dark: '#9C7B5C', mid: '#C9A989', light: '#EFE1CF' },
      ribbon: ['#C9684B', '#9D462E', '#702C1B', '#DF8365', '#B0543A', '#7C3320'],
      wax: ['#D16E50', '#A34930', '#6E2B1A'],
      petals: ['#D96D4E', '#F0A482', '#FAD3B4', '#FFF0DF']
    },
    lavender: {
      roseA: { core: '#4B3261', inner: '#72518D', mid: '#9A79B5', outer: '#C6AED9', edge: '#ECE1F5' },
      roseB: { core: '#7C587A', inner: '#A67FA4', mid: '#CAAAC8', outer: '#E5D1E4', edge: '#F8EFF7' },
      peony: { core: '#C8A17A', inner: '#EAE0EE', mid: '#F4EEF7', outer: '#FBF8FD', edge: '#FFFFFF' },
      tulip: { base: '#62447C', mid: '#9170AD', tip: '#CBB4DE', sheen: '#EFE5F7' },
      accent: { dark: '#544070', mid: '#8069A3', light: '#C4B5DC' },
      ribbon: ['#8B6CA3', '#66497D', '#472E5B', '#A688BE', '#76588E', '#513666'],
      wax: ['#9373AC', '#6B4D82', '#462D59'],
      petals: ['#8D6CA8', '#BCA1D1', '#DFD0EC', '#F6EFFB']
    }
  };

  /* ------------------------------------------------------------------------
     State & DOM References
     ------------------------------------------------------------------------ */

  let envelopeStatus = 'closed'; // 'closed' | 'opening' | 'open' | 'closing'
  let transitionTimers = [];
  let soundEnabled = true;

  const dom = {
    body: document.body,
    petalCanvas: document.getElementById('petalCanvas'),
    bouquetSvg: document.getElementById('bouquetSvg'),
    dynamicDefs: document.getElementById('dynamicDefs'),
    foliageBackLayer: document.getElementById('foliageBackLayer'),
    midFlowersLayer: document.getElementById('midFlowersLayer'),
    heroFlowersLayer: document.getElementById('heroFlowersLayer'),
    frontAccentLayer: document.getElementById('frontAccentLayer'),
    flowerWhisper: document.getElementById('flowerWhisper'),
    flowerWhisperText: document.getElementById('flowerWhisperText'),

    letterPanel: document.querySelector('.letter-panel'),
    envelope: document.getElementById('envelope'),
    letterSheet: document.getElementById('letterSheet'),
    letterDate: document.getElementById('letterDate'),
    letterBody: document.getElementById('letterBody'),
    closeLetterBtn: document.getElementById('closeLetterBtn'),
    forgiveBtn: document.getElementById('forgiveBtn'),
    needTimeBtn: document.getElementById('needTimeBtn'),
    responseNote: document.getElementById('responseNote'),

    petalShowerBtn: document.getElementById('petalShowerBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn')
  };

  /* ------------------------------------------------------------------------
     Gentle Web Audio Harp / Music-Box Chime Synthesizer
     ------------------------------------------------------------------------ */

  const ChimeAudio = (() => {
    let ctx = null;
    const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 major pentatonic

    function ensureContext() {
      if (!soundEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playNote(freq, delay = 0, duration = 1.4, volume = 0.036) {
      const audio = ensureContext();
      if (!audio) return;

      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const overtone = audio.createOscillator();
      const gain = audio.createGain();
      const overtoneGain = audio.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.linearRampToValueAtTime(volume * 0.16, now + 0.02);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(audio.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.05);
      overtone.stop(now + duration + 0.05);
    }

    return {
      playBloom() {
        const freq = SCALE[Math.floor(Math.random() * SCALE.length)];
        playNote(freq, 0, 1.15, 0.03);
      },
      playUnseal() {
        playNote(523.25, 0, 1.4, 0.034);
        playNote(659.25, 0.14, 1.5, 0.03);
        playNote(783.99, 0.28, 1.8, 0.032);
      },
      playLetterReveal() {
        playNote(587.33, 0, 1.5, 0.026);
        playNote(880.0, 0.14, 1.9, 0.032);
        playNote(1046.5, 0.3, 2.2, 0.028);
      },
      playFold() {
        playNote(783.99, 0, 1.0, 0.026);
        playNote(587.33, 0.15, 1.2, 0.024);
      },
      playWarmChord() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playNote(f, i * 0.1, 2.3, 0.03);
        });
      }
    };
  })();

  /* ------------------------------------------------------------------------
     SVG Helper & Procedural Botanical Bouquet Builder
     ------------------------------------------------------------------------ */

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function createRadialGradient(id, stops, cx = '45%', cy = '38%', r = '68%') {
    const grad = svgEl('radialGradient', { id, cx, cy, r });
    stops.forEach(([offset, color, opacity]) => {
      const attrs = { offset, 'stop-color': color };
      if (opacity !== undefined) attrs['stop-opacity'] = opacity;
      grad.appendChild(svgEl('stop', attrs));
    });
    return grad;
  }

  function createLinearGradient(id, stops, x1 = '0%', y1 = '0%', x2 = '0%', y2 = '100%') {
    const grad = svgEl('linearGradient', { id, x1, y1, x2, y2 });
    stops.forEach(([offset, color, opacity]) => {
      const attrs = { offset, 'stop-color': color };
      if (opacity !== undefined) attrs['stop-opacity'] = opacity;
      grad.appendChild(svgEl('stop', attrs));
    });
    return grad;
  }

  function buildDynamicGradients(palette) {
    dom.dynamicDefs.innerHTML = '';

    // Rose A petal gradients (outer -> mid -> inner)
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseAOuter', [
        ['0%', palette.roseA.mid],
        ['65%', palette.roseA.outer],
        ['100%', palette.roseA.edge]
      ], '50%', '72%', '75%')
    );
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseAMid', [
        ['0%', palette.roseA.inner],
        ['68%', palette.roseA.mid],
        ['100%', palette.roseA.outer]
      ], '50%', '74%', '74%')
    );
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseAInner', [
        ['0%', palette.roseA.core],
        ['62%', palette.roseA.inner],
        ['100%', palette.roseA.mid]
      ], '50%', '65%', '72%')
    );

    // Rose B petal gradients
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseBOuter', [
        ['0%', palette.roseB.mid],
        ['66%', palette.roseB.outer],
        ['100%', palette.roseB.edge]
      ], '50%', '72%', '76%')
    );
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseBMid', [
        ['0%', palette.roseB.inner],
        ['68%', palette.roseB.mid],
        ['100%', palette.roseB.outer]
      ], '50%', '72%', '74%')
    );
    dom.dynamicDefs.appendChild(
      createRadialGradient('roseBInner', [
        ['0%', palette.roseB.core],
        ['62%', palette.roseB.inner],
        ['100%', palette.roseB.mid]
      ], '50%', '66%', '72%')
    );

    // Peony gradients
    dom.dynamicDefs.appendChild(
      createRadialGradient('peonyOuter', [
        ['0%', palette.peony.mid],
        ['64%', palette.peony.outer],
        ['100%', palette.peony.edge]
      ], '50%', '75%', '76%')
    );
    dom.dynamicDefs.appendChild(
      createRadialGradient('peonyInner', [
        ['0%', palette.peony.core],
        ['42%', palette.peony.inner],
        ['85%', palette.peony.mid],
        ['100%', palette.peony.outer]
      ], '50%', '76%', '75%')
    );

    // Tulip satin gradient
    dom.dynamicDefs.appendChild(
      createLinearGradient('tulipGrad', [
        ['0%', palette.tulip.tip],
        ['55%', palette.tulip.mid],
        ['100%', palette.tulip.base]
      ])
    );
    dom.dynamicDefs.appendChild(
      createLinearGradient('tulipCenterGrad', [
        ['0%', palette.tulip.sheen],
        ['38%', palette.tulip.tip],
        ['85%', palette.tulip.mid],
        ['100%', palette.tulip.base]
      ])
    );

    // Accent sprig gradient
    dom.dynamicDefs.appendChild(
      createLinearGradient('accentSprigGrad', [
        ['0%', palette.accent.light],
        ['58%', palette.accent.mid],
        ['100%', palette.accent.dark]
      ])
    );

    // Foliage gradients
    dom.dynamicDefs.appendChild(
      createLinearGradient('eucLeafGrad', [
        ['0%', '#9EB89F'],
        ['55%', '#749579'],
        ['100%', '#55755B']
      ], '0%', '0%', '100%', '100%')
    );
    dom.dynamicDefs.appendChild(
      createLinearGradient('roseLeafGrad', [
        ['0%', '#628466'],
        ['55%', '#44654B'],
        ['100%', '#2E4935']
      ], '0%', '0%', '100%', '100%')
    );

    // Update ribbon & wax seal static gradient stops
    const ribbonIds = ['ribbonStop1', 'ribbonStop2', 'ribbonStop3', 'ribbonLight1', 'ribbonLight2', 'ribbonLight3'];
    ribbonIds.forEach((id, idx) => {
      const stop = document.getElementById(id);
      if (stop) stop.setAttribute('stop-color', palette.ribbon[idx]);
    });

    ['waxStop1', 'waxStop2', 'waxStop3'].forEach((id, idx) => {
      const stop = document.getElementById(id);
      if (stop) stop.setAttribute('stop-color', palette.wax[idx]);
    });
  }

  /**
   * Silver-dollar Eucalyptus sprig along a quadratic Bezier stem
   */
  function createEucalyptusSprig(x0, y0, cx, cy, x1, y1, pairs = 6, scale = 1, swayDur = 6.8) {
    const g = svgEl('g', {
      class: 'foliage-sway',
      style: `--sway-dur:${swayDur}s;--sway-delay:${(-Math.random() * 4).toFixed(2)}s;`
    });

    // Stem curve
    g.appendChild(
      svgEl('path', {
        d: `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`,
        fill: 'none',
        stroke: '#5C7B61',
        'stroke-width': 2.2 * scale,
        'stroke-linecap': 'round'
      })
    );

    // Sample leaf pairs along upper portion of curve
    for (let i = 1; i <= pairs; i++) {
      const t = 0.28 + (i / (pairs + 0.5)) * 0.68;
      const omt = 1 - t;
      const px = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const py = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;

      // Tangent angle
      const dx = 2 * omt * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * omt * (cy - y0) + 2 * t * (y1 - cy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const leafSize = (15.5 - i * 1.15) * scale;

      [-1, 1].forEach((side) => {
        const leafAngle = angle + side * (56 - i * 2.5);
        const lg = svgEl('g', {
          transform: `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${leafAngle.toFixed(1)})`
        });

        // Rounded silver-dollar eucalyptus blade
        lg.appendChild(
          svgEl('path', {
            d: `M 0 0 C ${leafSize * 0.35} ${-leafSize * 0.72}, ${leafSize * 1.45} ${-leafSize * 0.72}, ${leafSize * 1.6} 0 C ${leafSize * 1.45} ${leafSize * 0.72}, ${leafSize * 0.35} ${leafSize * 0.72}, 0 0 Z`,
            fill: 'url(#eucLeafGrad)',
            stroke: '#4C6B52',
            'stroke-width': 0.55,
            opacity: 0.94
          })
        );

        // Soft silvery vein
        lg.appendChild(
          svgEl('path', {
            d: `M 1 0 Q ${leafSize * 0.8} ${side * 1.2} ${leafSize * 1.35} 0`,
            fill: 'none',
            stroke: '#C5DBC5',
            'stroke-width': 0.7,
            opacity: 0.55
          })
        );

        g.appendChild(lg);
      });
    }

    // Small terminal tip leaf
    const tipAngle = (Math.atan2(y1 - cy, x1 - cx) * 180) / Math.PI;
    const tipSize = 9.5 * scale;
    const tip = svgEl('g', {
      transform: `translate(${x1.toFixed(1)}, ${y1.toFixed(1)}) rotate(${tipAngle.toFixed(1)})`
    });
    tip.appendChild(
      svgEl('ellipse', {
        cx: tipSize * 0.6,
        cy: 0,
        rx: tipSize * 0.72,
        ry: tipSize * 0.48,
        fill: '#8EAB90',
        stroke: '#55755B',
        'stroke-width': 0.5
      })
    );
    g.appendChild(tip);

    return g;
  }

  /**
   * Deep green pointed rose leaf (with midrib & lateral veins)
   */
  function createRoseLeaf(x, y, angleDeg, length = 54, width = 24) {
    const g = svgEl('g', {
      transform: `translate(${x}, ${y}) rotate(${angleDeg})`
    });

    g.appendChild(
      svgEl('path', {
        d: `M 0 0 C ${length * 0.25} ${-width}, ${length * 0.78} ${-width * 0.85}, ${length} 0 C ${length * 0.78} ${width * 0.85}, ${length * 0.25} ${width}, 0 0 Z`,
        fill: 'url(#roseLeafGrad)',
        stroke: '#294230',
        'stroke-width': 0.7
      })
    );

    // Midrib and gentle veins
    g.appendChild(
      svgEl('path', {
        d: `M 2 0 Q ${length * 0.5} -1 ${length * 0.92} 0`,
        fill: 'none',
        stroke: '#8EB091',
        'stroke-width': 0.9,
        opacity: 0.45
      })
    );
    [0.3, 0.55, 0.75].forEach((f) => {
      g.appendChild(
        svgEl('path', {
          d: `M ${length * f} 0 L ${length * (f + 0.14)} ${-width * 0.42} M ${length * f} 0 L ${length * (f + 0.14)} ${width * 0.42}`,
          fill: 'none',
          stroke: '#8EB091',
          'stroke-width': 0.55,
          opacity: 0.32
        })
      );
    });

    return g;
  }

  /**
   * Delicate Baby's Breath (Gypsophila) branching cluster
   */
  function createBabysBreath(baseX, baseY, spreadAngle, radius = 48, florets = 11) {
    const g = svgEl('g', {
      class: 'foliage-sway',
      style: `--sway-dur:${(5.5 + Math.random() * 2).toFixed(1)}s;--sway-delay:${(-Math.random() * 3).toFixed(2)}s;`
    });

    const baseRad = (spreadAngle * Math.PI) / 180;
    const midX = baseX + Math.cos(baseRad) * (radius * 0.55);
    const midY = baseY + Math.sin(baseRad) * (radius * 0.55);

    g.appendChild(
      svgEl('path', {
        d: `M ${baseX} ${baseY} Q ${(baseX + midX) / 2} ${(baseY + midY) / 2 - 4} ${midX} ${midY}`,
        fill: 'none',
        stroke: '#7A997E',
        'stroke-width': 1.15,
        'stroke-linecap': 'round'
      })
    );

    for (let i = 0; i < florets; i++) {
      const a = baseRad + ((i / (florets - 1)) - 0.5) * 1.55 + (Math.sin(i * 4.1) * 0.14);
      const dist = radius * (0.42 + ((i * 37) % 10) / 15);
      const fx = midX + Math.cos(a) * dist;
      const fy = midY + Math.sin(a) * dist;

      g.appendChild(
        svgEl('path', {
          d: `M ${midX.toFixed(1)} ${midY.toFixed(1)} Q ${((midX + fx) / 2).toFixed(1)} ${((midY + fy) / 2 - 3).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`,
          fill: 'none',
          stroke: '#8BA88E',
          'stroke-width': 0.75,
          opacity: 0.85
        })
      );

      // Tiny airy 5-petal white gypsophila floret
      const r = 2.6 + (i % 3) * 0.85;
      const fg = svgEl('g', { transform: `translate(${fx.toFixed(1)}, ${fy.toFixed(1)})` });
      for (let p = 0; p < 5; p++) {
        const pa = (p * 72 * Math.PI) / 180;
        fg.appendChild(
          svgEl('circle', {
            cx: (Math.cos(pa) * r * 0.55).toFixed(2),
            cy: (Math.sin(pa) * r * 0.55).toFixed(2),
            r: (r * 0.62).toFixed(2),
            fill: '#FFFDF9',
            stroke: '#ECE2D2',
            'stroke-width': 0.3
          })
        );
      }
      fg.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: (r * 0.32).toFixed(2),
          fill: '#F1DFAF'
        })
      );
      g.appendChild(fg);
    }

    return g;
  }

  /**
   * Slender Lavender / Botanical Accent Sprig for graceful vertical height
   */
  function createAccentSprig(x0, y0, x1, y1, title, meaning, delay = 0.25) {
    const g = svgEl('g', {
      class: 'bloom-interactive bloom-enter',
      'data-flower-title': title,
      'data-flower-meaning': meaning,
      style: `animation-delay:${delay}s;`
    });

    const cx = (x0 + x1) / 2 + (x1 < x0 ? -12 : 12);
    const cy = (y0 + y1) / 2;

    g.appendChild(
      svgEl('path', {
        d: `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`,
        fill: 'none',
        stroke: '#5C7B62',
        'stroke-width': 2.2,
        'stroke-linecap': 'round'
      })
    );

    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const t = 0.44 + (i / (steps - 1)) * 0.55;
      const omt = 1 - t;
      const px = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const py = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
      const dx = 2 * omt * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * omt * (cy - y0) + 2 * t * (y1 - cy);
      const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const budScale = 1.08 - (i / steps) * 0.45;

      [-1, 1].forEach((side) => {
        const bg = svgEl('g', {
          transform: `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${(baseAngle + side * 38).toFixed(1)})`
        });
        bg.appendChild(
          svgEl('ellipse', {
            cx: (6.5 * budScale).toFixed(1),
            cy: 0,
            rx: (6.2 * budScale).toFixed(1),
            ry: (3.4 * budScale).toFixed(1),
            fill: 'url(#accentSprigGrad)',
            stroke: 'rgba(255,255,255,0.28)',
            'stroke-width': 0.5
          })
        );
        g.appendChild(bg);
      });
    }

    return g;
  }

  /**
   * Graceful Satin Tulip on curved stem
   */
  function createTulip(stemX, stemY, headX, headY, tiltDeg, scale, title, meaning, delay = 0.2) {
    const g = svgEl('g', {
      class: 'bloom-interactive bloom-enter',
      'data-flower-title': title,
      'data-flower-meaning': meaning,
      style: `animation-delay:${delay}s;`,
      filter: 'url(#softShadow)'
    });

    const cx = (stemX + headX) / 2 + (tiltDeg < 0 ? -18 : 18);
    const cy = (stemY + headY) / 2;

    g.appendChild(
      svgEl('path', {
        d: `M ${stemX} ${stemY} Q ${cx} ${cy} ${headX} ${headY}`,
        fill: 'none',
        stroke: '#54785A',
        'stroke-width': 3.6 * scale,
        'stroke-linecap': 'round'
      })
    );

    const head = svgEl('g', {
      transform: `translate(${headX}, ${headY}) rotate(${tiltDeg}) scale(${scale})`
    });

    // Left outer cupped petal
    head.appendChild(
      svgEl('path', {
        d: 'M 0 2 C -26 -2, -32 -36, -13 -60 C -4 -44, 0 -22, 0 2 Z',
        fill: 'url(#tulipGrad)',
        stroke: 'rgba(255,255,255,0.28)',
        'stroke-width': 0.7
      })
    );

    // Right outer cupped petal
    head.appendChild(
      svgEl('path', {
        d: 'M 0 2 C 26 -2, 32 -36, 13 -60 C 4 -44, 0 -22, 0 2 Z',
        fill: 'url(#tulipGrad)',
        stroke: 'rgba(255,255,255,0.28)',
        'stroke-width': 0.7
      })
    );

    // Center luminous satin petal
    head.appendChild(
      svgEl('path', {
        d: 'M 0 4 C -19 -4, -22 -42, 0 -66 C 22 -42, 19 -4, 0 4 Z',
        fill: 'url(#tulipCenterGrad)',
        stroke: 'rgba(255,255,255,0.36)',
        'stroke-width': 0.8
      })
    );

    // Subtle specular sheen along center petal
    head.appendChild(
      svgEl('path', {
        d: 'M -4 -14 Q -8 -36 -1 -54',
        fill: 'none',
        stroke: '#FFFFFF',
        'stroke-width': 1.4,
        'stroke-linecap': 'round',
        opacity: 0.34
      })
    );

    g.appendChild(head);
    return g;
  }

  /**
   * Sculpted Multi-Layered English Garden Rose (24 organic Bezier petals + spiral velvet heart)
   */
  function createGardenRose(x, y, radius, variant, palette, title, meaning, delay = 0.15) {
    const g = svgEl('g', {
      class: 'bloom-interactive bloom-enter',
      'data-flower-title': title,
      'data-flower-meaning': meaning,
      style: `animation-delay:${delay}s;`,
      filter: 'url(#bloomShadow)'
    });

    const roseGroup = svgEl('g', {
      transform: `translate(${x}, ${y})`
    });

    const prefix = variant === 'A' ? 'roseA' : 'roseB';
    const colors = variant === 'A' ? palette.roseA : palette.roseB;

    // 4 concentric layers of organically cupped rose petals (outer -> inner)
    const layers = [
      { count: 7, r: radius * 1.0, w: radius * 0.62, fill: `url(#${prefix}Outer)`, stroke: colors.edge, rotOffset: 12 },
      { count: 6, r: radius * 0.81, w: radius * 0.54, fill: `url(#${prefix}Mid)`, stroke: colors.outer, rotOffset: 38 },
      { count: 6, r: radius * 0.61, w: radius * 0.44, fill: `url(#${prefix}Mid)`, stroke: colors.mid, rotOffset: 16 },
      { count: 5, r: radius * 0.42, w: radius * 0.33, fill: `url(#${prefix}Inner)`, stroke: colors.outer, rotOffset: 48 }
    ];

    layers.forEach((layer, layerIdx) => {
      for (let i = 0; i < layer.count; i++) {
        const angle = layer.rotOffset + (i * 360) / layer.count + Math.sin(i * 2.7 + layerIdx) * 6;
        const h = layer.r * (0.96 + Math.sin(i * 3.1 + layerIdx) * 0.05);
        const w = layer.w * (0.95 + Math.cos(i * 2.3) * 0.06);

        // Organic cupped rose petal silhouette with softly ruffled rim
        const d = [
          `M 0 ${(h * 0.16).toFixed(1)}`,
          `C ${(-w * 0.92).toFixed(1)} ${(-h * 0.08).toFixed(1)},`,
          `${(-w * 1.06).toFixed(1)} ${(-h * 0.88).toFixed(1)},`,
          `${(-w * 0.24).toFixed(1)} ${(-h * 1.02).toFixed(1)}`,
          `Q 0 ${(-h * 0.94).toFixed(1)}, ${(w * 0.24).toFixed(1)} ${(-h * 1.02).toFixed(1)}`,
          `C ${(w * 1.06).toFixed(1)} ${(-h * 0.88).toFixed(1)},`,
          `${(w * 0.92).toFixed(1)} ${(-h * 0.08).toFixed(1)},`,
          `0 ${(h * 0.16).toFixed(1)} Z`
        ].join(' ');

        roseGroup.appendChild(
          svgEl('path', {
            d,
            transform: `rotate(${angle.toFixed(1)})`,
            fill: layer.fill,
            stroke: layer.stroke,
            'stroke-width': layerIdx === 0 ? 0.65 : 0.75,
            'stroke-opacity': layerIdx === 0 ? 0.55 : 0.42
          })
        );
      }

      // Soft warm shadow ring separating petal tiers for rich 3D cupping
      if (layerIdx < 3) {
        roseGroup.appendChild(
          svgEl('circle', {
            cx: 0,
            cy: 0,
            r: (layer.r * 0.54).toFixed(1),
            fill: colors.core,
            opacity: 0.16 + layerIdx * 0.05
          })
        );
      }
    });

    // Velvety tightly furled rosebud heart spiral
    const heartR = radius * 0.26;
    roseGroup.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r: heartR.toFixed(1),
        fill: colors.core
      })
    );

    // Sculpted spiral fold petals inside the heart
    const spiralPaths = [
      `M ${(-heartR * 0.75).toFixed(1)} ${(heartR * 0.2).toFixed(1)} C ${(-heartR * 0.65).toFixed(1)} ${(-heartR * 0.85).toFixed(1)}, ${(heartR * 0.75).toFixed(1)} ${(-heartR * 0.85).toFixed(1)}, ${(heartR * 0.7).toFixed(1)} ${(heartR * 0.28).toFixed(1)}`,
      `M ${(heartR * 0.52).toFixed(1)} ${(-heartR * 0.15).toFixed(1)} C ${(heartR * 0.4).toFixed(1)} ${(heartR * 0.65).toFixed(1)}, ${(-heartR * 0.55).toFixed(1)} ${(heartR * 0.6).toFixed(1)}, ${(-heartR * 0.45).toFixed(1)} ${(-heartR * 0.25).toFixed(1)}`,
      `M ${(-heartR * 0.25).toFixed(1)} ${(-heartR * 0.12).toFixed(1)} C 0 ${(-heartR * 0.42).toFixed(1)}, ${(heartR * 0.34).toFixed(1)} ${(-heartR * 0.15).toFixed(1)}, ${(heartR * 0.12).toFixed(1)} ${(heartR * 0.22).toFixed(1)}`
    ];

    spiralPaths.forEach((d, idx) => {
      roseGroup.appendChild(
        svgEl('path', {
          d,
          fill: 'none',
          stroke: idx === 0 ? colors.outer : colors.edge,
          'stroke-width': (radius * 0.055 - idx * 0.45).toFixed(1),
          'stroke-linecap': 'round',
          opacity: 0.72 - idx * 0.1
        })
      );
    });

    g.appendChild(roseGroup);
    return g;
  }

  /**
   * Lush Scalloped Peony / Ranunculus with golden pollen stamen center
   */
  function createPeony(x, y, radius, palette, title, meaning, delay = 0.24) {
    const g = svgEl('g', {
      class: 'bloom-interactive bloom-enter',
      'data-flower-title': title,
      'data-flower-meaning': meaning,
      style: `animation-delay:${delay}s;`,
      filter: 'url(#bloomShadow)'
    });

    const pg = svgEl('g', { transform: `translate(${x}, ${y})` });

    const rings = [
      { count: 10, r: radius * 1.0, w: radius * 0.45, fill: 'url(#peonyOuter)', rot: 8 },
      { count: 9, r: radius * 0.78, w: radius * 0.39, fill: 'url(#peonyInner)', rot: 26 },
      { count: 8, r: radius * 0.56, w: radius * 0.31, fill: 'url(#peonyOuter)', rot: 14 }
    ];

    rings.forEach((ring, rIdx) => {
      for (let i = 0; i < ring.count; i++) {
        const angle = ring.rot + (i * 360) / ring.count + Math.cos(i * 3.3) * 5;
        const h = ring.r * (0.94 + Math.sin(i * 2.5 + rIdx) * 0.06);
        const w = ring.w;

        // Soft scalloped cloud-like peony petal
        const d = [
          `M 0 ${(h * 0.12).toFixed(1)}`,
          `C ${(-w * 0.95).toFixed(1)} ${(-h * 0.15).toFixed(1)},`,
          `${(-w * 1.02).toFixed(1)} ${(-h * 0.84).toFixed(1)},`,
          `${(-w * 0.36).toFixed(1)} ${(-h * 0.96).toFixed(1)}`,
          `Q 0 ${(-h * 1.08).toFixed(1)}, ${(w * 0.36).toFixed(1)} ${(-h * 0.96).toFixed(1)}`,
          `C ${(w * 1.02).toFixed(1)} ${(-h * 0.84).toFixed(1)},`,
          `${(w * 0.95).toFixed(1)} ${(-h * 0.15).toFixed(1)},`,
          `0 ${(h * 0.12).toFixed(1)} Z`
        ].join(' ');

        pg.appendChild(
          svgEl('path', {
            d,
            transform: `rotate(${angle.toFixed(1)})`,
            fill: ring.fill,
            stroke: palette.peony.inner,
            'stroke-width': 0.6,
            'stroke-opacity': 0.55
          })
        );
      }
    });

    // Warm golden stamen crown at the center
    const coreR = radius * 0.25;
    pg.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r: coreR.toFixed(1),
        fill: '#D79E54',
        opacity: 0.78
      })
    );

    const stamenCount = 14;
    for (let s = 0; s < stamenCount; s++) {
      const a = (s * 360 * Math.PI) / (180 * stamenCount);
      const dist = coreR * (0.45 + (s % 2) * 0.48);
      pg.appendChild(
        svgEl('circle', {
          cx: (Math.cos(a) * dist).toFixed(1),
          cy: (Math.sin(a) * dist).toFixed(1),
          r: (radius * 0.042).toFixed(1),
          fill: s % 2 === 0 ? '#FCE3A4' : '#E7B665'
        })
      );
    }

    g.appendChild(pg);
    return g;
  }

  /**
   * Assemble the entire layered botanical flower bouquet inside the SVG
   */
  function renderBouquet(paletteKey) {
    const palette = PALETTES[paletteKey] || PALETTES.crimson;
    dom.body.setAttribute('data-palette', paletteKey);
    buildDynamicGradients(palette);

    dom.foliageBackLayer.innerHTML = '';
    dom.midFlowersLayer.innerHTML = '';
    dom.heroFlowersLayer.innerHTML = '';
    dom.frontAccentLayer.innerHTML = '';

    // 1. Back Foliage: Tall silver-dollar eucalyptus sprays & dark rose leaves
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(262, 410, 178, 280, 108, 174, 7, 1.0, 7.2));
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(298, 410, 386, 286, 452, 180, 7, 0.98, 6.6));
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(272, 396, 224, 236, 196, 112, 6, 0.9, 7.6));
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(288, 396, 336, 238, 366, 118, 6, 0.88, 7.0));
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(256, 415, 168, 355, 112, 312, 5, 0.82, 6.2));
    dom.foliageBackLayer.appendChild(createEucalyptusSprig(304, 415, 396, 355, 446, 306, 5, 0.82, 6.4));

    // Rich dark rose leaves behind hero blooms for botanical depth & contrast
    const backLeaves = [
      [196, 318, -148, 64, 24],
      [182, 276, -124, 58, 22],
      [226, 212, -104, 56, 22],
      [278, 186, -86, 52, 20],
      [332, 212, -62, 56, 22],
      [374, 272, -40, 60, 23],
      [366, 326, -24, 62, 24],
      [224, 344, -162, 54, 20],
      [336, 348, -12, 54, 20]
    ];
    backLeaves.forEach(([x, y, ang, l, w]) => {
      dom.foliageBackLayer.appendChild(createRoseLeaf(x, y, ang, l, w));
    });

    // 2. Mid-Layer Flowers: Graceful Accent Sprigs, Satin Tulips & Baby's Breath
    dom.midFlowersLayer.appendChild(
      createAccentSprig(
        262, 360, 236, 124,
        'Lavender Sprig',
        'Peace, calm, and a gentle new beginning',
        0.18
      )
    );
    dom.midFlowersLayer.appendChild(
      createAccentSprig(
        298, 360, 326, 128,
        'Evening Sprig',
        'Quiet devotion that stays steady through storms',
        0.22
      )
    );

    // Three graceful satin tulips framing the upper arch
    dom.midFlowersLayer.appendChild(
      createTulip(
        250, 385, 162, 234, -30, 0.95,
        'Satin Tulip',
        'Hoping to earn back the warmth of your smile',
        0.2
      )
    );
    dom.midFlowersLayer.appendChild(
      createTulip(
        286, 380, 316, 178, 14, 0.92,
        'Garden Tulip',
        'Deep, unhurried forgiveness and tenderness',
        0.26
      )
    );
    dom.midFlowersLayer.appendChild(
      createTulip(
        308, 385, 404, 248, 34, 0.94,
        'Blush Tulip',
        'A promise to listen with an open heart',
        0.3
      )
    );

    // Airy Baby's Breath clouds tucked throughout the bouquet
    dom.midFlowersLayer.appendChild(createBabysBreath(176, 304, -152, 54, 11));
    dom.midFlowersLayer.appendChild(createBabysBreath(234, 198, -112, 48, 10));
    dom.midFlowersLayer.appendChild(createBabysBreath(342, 204, -58, 52, 11));
    dom.midFlowersLayer.appendChild(createBabysBreath(388, 302, -26, 54, 11));
    dom.midFlowersLayer.appendChild(createBabysBreath(280, 178, -90, 44, 9));

    // 3. Hero Focal Blooms (Multi-Layered Garden Roses & Lush Peonies)
    // Back-top crown rose
    dom.heroFlowersLayer.appendChild(
      createGardenRose(
        270, 194, 37, 'B', palette,
        'Crown Rosebud',
        'Looking forward to our next game — uninterrupted, just you and me',
        0.16
      )
    );
    // Upper-left garden rose
    dom.heroFlowersLayer.appendChild(
      createGardenRose(
        204, 234, 46, 'B', palette,
        'Blush Garden Rose',
        'Thank you for making time for me, even when I fell short',
        0.22
      )
    );
    // Upper-right lush peony
    dom.heroFlowersLayer.appendChild(
      createPeony(
        352, 240, 48, palette,
        'Cream Peony',
        'I hate that our plans kept getting cancelled — I want to make it up to you',
        0.26
      )
    );
    // Lower-left lush peony
    dom.heroFlowersLayer.appendChild(
      createPeony(
        186, 316, 47, palette,
        'Soft Peony',
        'Sincere regret for every cancelled game and every moment I disappointed you',
        0.3
      )
    );
    // Lower-right deep velvet rose
    dom.heroFlowersLayer.appendChild(
      createGardenRose(
        366, 318, 46, 'A', palette,
        'Velvet Rose',
        'You are never an afterthought — our time together means everything to me',
        0.34
      )
    );
    // Lower-center bloom resting above the linen cuff
    dom.heroFlowersLayer.appendChild(
      createGardenRose(
        276, 344, 44, 'B', palette,
        'Heart Rose',
        'A promise to protect our time together and show up for you properly',
        0.38
      )
    );
    // Centerpiece Hero Garden Rose (rendered topmost for depth)
    dom.heroFlowersLayer.appendChild(
      createGardenRose(
        278, 268, 58, 'A', palette,
        'Velvet Garden Rose',
        'I am truly sorry for letting you down — you always matter to me',
        0.12
      )
    );

    // 4. Foreground Wisps tucked delicately over the front paper cuff
    dom.frontAccentLayer.appendChild(createRoseLeaf(216, 358, 152, 42, 15));
    dom.frontAccentLayer.appendChild(createRoseLeaf(344, 360, 26, 42, 15));
    dom.frontAccentLayer.appendChild(createBabysBreath(222, 366, 138, 34, 7));
    dom.frontAccentLayer.appendChild(createBabysBreath(342, 364, 42, 34, 7));

    bindFlowerInteractions();
  }

  function bindFlowerInteractions() {
    const blooms = dom.bouquetSvg.querySelectorAll('.bloom-interactive');
    blooms.forEach((bloom) => {
      bloom.setAttribute('tabindex', '0');
      bloom.setAttribute('role', 'button');
      const title = bloom.getAttribute('data-flower-title') || 'Flower';
      const meaning = bloom.getAttribute('data-flower-meaning') || '';
      bloom.setAttribute('aria-label', `${title}: ${meaning}`);

      // Release entrance fill-mode transform lock once revealed so hover & pulse scale freely
      bloom.addEventListener(
        'animationend',
        (ev) => {
          if (ev.animationName === 'bloomReveal') {
            bloom.classList.remove('bloom-enter');
            bloom.style.animationDelay = '';
          }
        }
      );

      const triggerBloom = (ev) => {
        bloom.classList.remove('bloom-enter');
        showFlowerWhisper(title, meaning);
        ChimeAudio.playBloom();

        bloom.classList.remove('is-pulsing');
        // Force reflow to restart animation smoothly
        void bloom.getBoundingClientRect();
        bloom.classList.add('is-pulsing');

        const rect = bloom.getBoundingClientRect();
        const cx = ev && ev.clientX ? ev.clientX : rect.left + rect.width / 2;
        const cy = ev && ev.clientY ? ev.clientY : rect.top + rect.height / 2;
        PetalCanvas.burst(cx, cy, 8);
      };

      bloom.addEventListener('click', triggerBloom);
      bloom.addEventListener('mouseenter', () => showFlowerWhisper(title, meaning));
      bloom.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerBloom(null);
        }
      });
    });
  }

  let whisperResetTimer = null;
  function showFlowerWhisper(title, meaning) {
    dom.flowerWhisperText.innerHTML = `<strong>${escapeHtml(title)}</strong> — ${escapeHtml(meaning)}`;
    dom.flowerWhisper.classList.add('is-active');
    clearTimeout(whisperResetTimer);
    whisperResetTimer = setTimeout(() => {
      dom.flowerWhisper.classList.remove('is-active');
    }, 5200);
  }

  /* ------------------------------------------------------------------------
     Floating Rose Petals Ambient Canvas
     ------------------------------------------------------------------------ */

  const PetalCanvas = (() => {
    const canvas = dom.petalCanvas;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let petals = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function currentColors() {
      return (PALETTES[BOUQUET_PALETTE] || PALETTES.crimson).petals;
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(opts = {}) {
      const colors = currentColors();
      return {
        x: opts.x !== undefined ? opts.x : Math.random() * width,
        y: opts.y !== undefined ? opts.y : -20 - Math.random() * height * 0.6,
        vx: opts.vx !== undefined ? opts.vx : (Math.random() - 0.35) * 0.55,
        vy: opts.vy !== undefined ? opts.vy : 0.45 + Math.random() * 0.65,
        size: opts.size !== undefined ? opts.size : 6.5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.014 + Math.random() * 0.018,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.025,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: opts.alpha !== undefined ? opts.alpha : 0.42 + Math.random() * 0.34,
        temporary: Boolean(opts.temporary)
      };
    }

    function init() {
      resize();
      window.addEventListener('resize', resize);
      if (reducedMotion) return;

      const ambientCount = width < 640 ? 10 : 16;
      for (let i = 0; i < ambientCount; i++) {
        petals.push(createPetal({ y: Math.random() * height }));
      }
      requestAnimationFrame(tick);
    }

    function burst(originX, originY, count = 12) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const speed = 0.8 + Math.random() * 2.4;
        petals.push(
          createPetal({
            x: originX + (Math.random() - 0.5) * 24,
            y: originY + (Math.random() - 0.5) * 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed * 0.65 + 0.55,
            size: 6 + Math.random() * 7.5,
            alpha: 0.65 + Math.random() * 0.25,
            temporary: true
          })
        );
      }
      // Keep particle cap smooth
      if (petals.length > 90) {
        petals = petals.slice(-90);
      }
    }

    function shower(count = 24) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        petals.push(
          createPetal({
            x: Math.random() * width,
            y: -15 - Math.random() * 140,
            vx: (Math.random() - 0.3) * 1.1,
            vy: 0.85 + Math.random() * 1.0,
            alpha: 0.55 + Math.random() * 0.3,
            temporary: true
          })
        );
      }
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const scaleX = 0.45 + Math.abs(Math.cos(p.flipPhase)) * 0.55;
      ctx.scale(scaleX, 1);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;

      // Soft cupped rose petal shape
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.6);
      ctx.bezierCurveTo(-s * 0.9, s * 0.15, -s * 0.85, -s * 0.85, 0, -s * 0.95);
      ctx.bezierCurveTo(s * 0.85, -s * 0.85, s * 0.9, s * 0.15, 0, s * 0.6);
      ctx.closePath();
      ctx.fill();

      // Subtle inner glow
      ctx.globalAlpha = Math.max(0, p.alpha * 0.3);
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.ellipse(-s * 0.15, -s * 0.25, s * 0.22, s * 0.38, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.flipPhase += p.flipSpeed;
        p.rot += p.rotSpeed;

        // Soft breeze acceleration damping for burst petals
        if (p.temporary) {
          p.vx *= 0.992;
          p.vy = Math.min(p.vy + 0.015, 1.85);
        }

        p.x += p.vx + Math.sin(p.swayPhase) * 0.48;
        p.y += p.vy;

        if (p.y > height + 36 || p.x < -50 || p.x > width + 50) {
          if (p.temporary) {
            petals.splice(i, 1);
            continue;
          } else {
            p.x = Math.random() * width;
            p.y = -24;
          }
        }

        drawPetal(p);
      }

      requestAnimationFrame(tick);
    }

    return { init, burst, shower };
  })();

  /* ------------------------------------------------------------------------
     3D Envelope Opening & Letter Folding Choreography
     ------------------------------------------------------------------------ */

  function clearTransitionTimers() {
    transitionTimers.forEach((id) => clearTimeout(id));
    transitionTimers = [];
  }

  function scheduleStep(fn, ms) {
    const id = setTimeout(fn, ms);
    transitionTimers.push(id);
  }

  function startSealedEntrance() {
    dom.envelope.classList.remove('is-idle', 'is-unsealing', 'is-open', 'flap-behind', 'is-rising');
    dom.envelope.classList.add('is-arriving');

    const activateIdle = () => {
      if (envelopeStatus !== 'closed') return;
      dom.envelope.classList.remove('is-arriving');
      dom.envelope.classList.add('is-idle');
    };

    dom.envelope.addEventListener(
      'animationend',
      (ev) => {
        if (ev.animationName === 'envelopeArrive') {
          activateIdle();
        }
      },
      { once: true }
    );

    // Fallback in case reduced-motion short-circuits CSS animation
    scheduleStep(activateIdle, 1650);
  }

  function openEnvelope() {
    if (envelopeStatus !== 'closed') return;
    clearTransitionTimers();
    envelopeStatus = 'opening';

    // Stop pre-open arrival/idle animations cleanly before opening
    dom.envelope.classList.remove('is-arriving', 'is-idle');

    // Reset any prior response text
    dom.responseNote.textContent = '';
    dom.responseNote.classList.remove('is-visible');

    // Step 1: Unseal the wax stamp
    dom.envelope.classList.add('is-unsealing');
    dom.envelope.setAttribute('aria-expanded', 'true');
    ChimeAudio.playUnseal();

    const envRect = dom.envelope.getBoundingClientRect();
    PetalCanvas.burst(envRect.left + envRect.width / 2, envRect.top + envRect.height * 0.5, 14);

    // Step 2: Swing open the 3D triangular flap
    scheduleStep(() => {
      dom.envelope.classList.add('is-open');
    }, 240);

    // Step 3: Tuck flap behind rising paper halfway through rotation
    scheduleStep(() => {
      dom.envelope.classList.add('flap-behind');
    }, 580);

    // Step 4: Slide folded letter slip high out of the envelope pocket
    scheduleStep(() => {
      dom.envelope.classList.add('is-rising');
      PetalCanvas.shower(18);
    }, 700);

    // Step 5: Smoothly unfold the full readable apology letter sheet
    scheduleStep(() => {
      dom.letterPanel.classList.add('letter-is-open');
      dom.letterSheet.setAttribute('aria-hidden', 'false');
      ChimeAudio.playLetterReveal();
      envelopeStatus = 'open';

      // On phones/tablets, gently scroll the newly unfolded letter into comfortable view
      if (window.innerWidth <= 920) {
        setTimeout(() => {
          dom.letterSheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 220);
      }
    }, 1520);
  }

  function closeEnvelope() {
    if (envelopeStatus !== 'open') return;
    clearTransitionTimers();
    envelopeStatus = 'closing';

    ChimeAudio.playFold();

    // Step 1: Fold letter sheet away, bringing open envelope back
    dom.letterPanel.classList.remove('letter-is-open');
    dom.letterSheet.setAttribute('aria-hidden', 'true');

    // Step 2: Tuck slip back into pocket
    scheduleStep(() => {
      dom.envelope.classList.remove('is-rising');
    }, 340);

    // Step 3: Close flap smoothly
    scheduleStep(() => {
      dom.envelope.classList.remove('flap-behind');
      dom.envelope.classList.remove('is-open');
    }, 760);

    // Step 4: Re-seal wax stamp and resume gentle pre-open idle animation
    scheduleStep(() => {
      dom.envelope.classList.remove('is-unsealing');
      dom.envelope.setAttribute('aria-expanded', 'false');
      envelopeStatus = 'closed';
      dom.envelope.classList.add('is-idle');
    }, 1220);
  }

  /* ------------------------------------------------------------------------
     Letter Date & Paragraph Reveal Setup
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrentDate() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }).format(new Date());
    } catch {
      return '';
    }
  }

  function prepareLetter() {
    dom.letterDate.textContent = formatCurrentDate();
    const paragraphs = dom.letterBody.querySelectorAll('p');
    paragraphs.forEach((p, index) => {
      p.style.setProperty('--para-delay', `${(0.18 + index * 0.16).toFixed(2)}s`);
    });
  }

  /* ------------------------------------------------------------------------
     Event Bindings & Initialization
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Open envelope on click or Enter/Space
    dom.envelope.addEventListener('click', openEnvelope);
    dom.envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openEnvelope();
      }
    });

    // Fold letter back into envelope
    dom.closeLetterBtn.addEventListener('click', closeEnvelope);

    // Sincere response buttons inside the letter
    dom.forgiveBtn.addEventListener('click', () => {
      dom.responseNote.textContent =
        'Thank you for forgiving me. Next time we play, I promise — no cancellations, just us.';
      dom.responseNote.classList.add('is-visible');

      ChimeAudio.playWarmChord();
      PetalCanvas.shower(34);

      dom.body.classList.remove('bouquet-celebrate');
      void dom.body.offsetWidth;
      dom.body.classList.add('bouquet-celebrate');

      const bRect = dom.bouquetSvg.getBoundingClientRect();
      PetalCanvas.burst(bRect.left + bRect.width * 0.5, bRect.top + bRect.height * 0.42, 18);
    });

    dom.needTimeBtn.addEventListener('click', () => {
      dom.responseNote.textContent =
        "Take all the time you need. There's no rush — these flowers and I will still be right here whenever you're ready.";
      dom.responseNote.classList.add('is-visible');
      ChimeAudio.playBloom();
    });

    // Top bar actions
    dom.petalShowerBtn.addEventListener('click', () => {
      PetalCanvas.shower(24);
      ChimeAudio.playBloom();
    });

    dom.soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      dom.soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
      if (soundEnabled) {
        ChimeAudio.playBloom();
      }
    });
  }

  function init() {
    prepareLetter();
    renderBouquet(BOUQUET_PALETTE);
    PetalCanvas.init();
    bindEvents();
    startSealedEntrance();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
