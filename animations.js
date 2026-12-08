// Animation templates: see animations.css for the list of classes.
(function () {
  const TEXT = ['anim-fly', 'anim-snap', 'anim-type', 'anim-drop',
    'anim-bounce', 'anim-jelly', 'anim-glitch', 'anim-spin', 'anim-slam', 'anim-scramble'];
  const BLOCK = ['anim-fade', 'anim-pop', 'anim-rise', 'anim-zoom', 'anim-spring'];
  const ALL = TEXT.concat(BLOCK).map(c => '.' + c).join(',');
  const STEP = 350; // milliseconds between block items
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const rand = (a, b) => a + Math.random() * (b - a);
  const tf = p => 'translate(' + p.x + 'px, ' + p.y + 'px) rotate(' + p.r + 'deg)';

  // A random spot all around, with a random spin
  function scatter() {
    const angle = rand(0, Math.PI * 2), distance = rand(300, 800);
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, r: rand(-360, 360) };
  }
  // A random spot on a grid, with only 90 degree angles (rigid)
  function grid() {
    return {
      x: (Math.round(rand(0, 10)) - 5) * 100,
      y: (Math.round(rand(0, 6)) - 3) * 100,
      r: Math.floor(rand(0, 4)) * 90
    };
  }
  const STEPPED = 'steps(1, end)';
  const HOLD = 110; // snap: milliseconds spent at each spot going in
  const OUT_HOLD = 75; // ...and going out (quicker)

  // Stepped jitter frames. `count` random frames, then settle (`end` = 1) or vanish (0)
  function glitchFrames(count, end) {
    const frames = [];
    for (let k = 0; k < count; k++) {
      frames.push({
        transform: 'translate(' + rand(-25, 25) + 'px, ' + rand(-12, 12) + 'px) skewX(' + rand(-20, 20) + 'deg)',
        opacity: k === 0 ? 1 : (Math.random() < 0.3 ? 0 : 1),
        offset: k / (count + 1),
        easing: STEPPED
      });
    }
    frames.push({ transform: 'none', opacity: end, offset: count / (count + 1), easing: STEPPED });
    frames.push({ transform: 'none', opacity: end, offset: 1 });
    return frames;
  }

  // Each returns { kf: keyframes, opt: timing } for letter i of n
  const TEXT_IN = {
    'anim-fly': () => ({
      kf: [{ transform: tf(scatter()), opacity: 0 }, { transform: 'none', opacity: 1 }],
      opt: { duration: 1400, delay: rand(0, 500), easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    }),
    'anim-snap': (i) => ({
      kf: [
        { transform: tf(grid()), opacity: 1, offset: 0, easing: STEPPED },
        { transform: tf(grid()), opacity: 1, offset: 0.25, easing: STEPPED },
        { transform: tf(grid()), opacity: 1, offset: 0.5, easing: STEPPED },
        { transform: 'none', opacity: 1, offset: 0.75 },
        { transform: 'none', opacity: 1, offset: 1 }
      ],
      opt: { duration: 4 * HOLD, delay: i * 70 + rand(0, 150) }
    }),
    'anim-type': (i) => ({
      kf: [{ opacity: 0 }, { opacity: 1 }],
      opt: { duration: 1, delay: i * 60 }
    }),
    'anim-drop': (i) => ({
      kf: [{ transform: 'translateY(-400px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      opt: { duration: 700, delay: i * 60, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    }),
    // Hops up from below with two little bounces
    'anim-bounce': (i) => ({
      kf: [
        { transform: 'translateY(150px)', opacity: 0, offset: 0, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
        { transform: 'translateY(-45px)', opacity: 1, offset: 0.55, easing: 'ease-in' },
        { transform: 'none', opacity: 1, offset: 0.75, easing: 'ease-out' },
        { transform: 'translateY(-10px)', opacity: 1, offset: 0.88, easing: 'ease-in' },
        { transform: 'none', opacity: 1, offset: 1 }
      ],
      opt: { duration: 750, delay: i * 55 }
    }),
    // Pops in big and wobbles like jelly
    'anim-jelly': (i) => ({
      kf: [
        { transform: 'scale(0) rotate(-25deg)', opacity: 0, offset: 0 },
        { transform: 'scale(1.4) rotate(10deg)', opacity: 1, offset: 0.4 },
        { transform: 'scale(0.85) rotate(-6deg)', opacity: 1, offset: 0.6 },
        { transform: 'scale(1.1) rotate(3deg)', opacity: 1, offset: 0.8 },
        { transform: 'none', opacity: 1, offset: 1 }
      ],
      opt: { duration: 800, delay: i * 60 }
    }),
    // Digital jitter: flickers and slides around, then locks in
    'anim-glitch': (i) => ({
      kf: glitchFrames(5, 1),
      opt: { duration: 420, delay: i * 40 + rand(0, 120) }
    }),
    // Spins in from nothing
    'anim-spin': (i) => ({
      kf: [{ transform: 'rotate(-540deg) scale(0)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      opt: { duration: 800, delay: i * 60, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.3)' }
    }),
    // Slams down from huge, in rigid steps
    'anim-slam': (i) => ({
      kf: [{ transform: 'scale(4)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      opt: { duration: 240, delay: i * 70, easing: 'steps(4, end)' }
    })
  };

  const TEXT_OUT = {
    'anim-fly': () => ({
      kf: [{ transform: 'none', opacity: 1 }, { transform: tf(scatter()), opacity: 0 }],
      opt: { duration: 900, delay: rand(0, 200), easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' }
    }),
    'anim-snap': (i) => ({
      kf: [
        { transform: tf(grid()), opacity: 1, offset: 0, easing: STEPPED },
        { transform: tf(grid()), opacity: 1, offset: 1 / 3, easing: STEPPED },
        { transform: 'none', opacity: 0, offset: 2 / 3 },
        { transform: 'none', opacity: 0, offset: 1 }
      ],
      opt: { duration: 3 * OUT_HOLD, delay: i * 20 }
    }),
    'anim-type': (i, n) => ({
      kf: [{ opacity: 1 }, { opacity: 0 }],
      opt: { duration: 1, delay: (n - 1 - i) * 20 }
    }),
    'anim-drop': (i) => ({
      kf: [{ transform: 'none', opacity: 1 }, { transform: 'translateY(500px)', opacity: 0 }],
      opt: { duration: 600, delay: i * 30, easing: 'ease-in' }
    }),
    'anim-bounce': (i) => ({
      kf: [
        { transform: 'none', opacity: 1, offset: 0, easing: 'ease-out' },
        { transform: 'translateY(-40px)', opacity: 1, offset: 0.3, easing: 'ease-in' },
        { transform: 'translateY(400px)', opacity: 0, offset: 1 }
      ],
      opt: { duration: 600, delay: i * 25 }
    }),
    'anim-jelly': (i) => ({
      kf: [
        { transform: 'none', opacity: 1, offset: 0 },
        { transform: 'scale(1.3) rotate(8deg)', opacity: 1, offset: 0.3 },
        { transform: 'scale(0) rotate(-30deg)', opacity: 0, offset: 1 }
      ],
      opt: { duration: 450, delay: i * 25 }
    }),
    'anim-glitch': (i) => ({
      kf: glitchFrames(3, 0),
      opt: { duration: 280, delay: i * 25 }
    }),
    'anim-spin': (i) => ({
      kf: [{ transform: 'none', opacity: 1 }, { transform: 'rotate(360deg) scale(0)', opacity: 0 }],
      opt: { duration: 450, delay: i * 25, easing: 'ease-in' }
    }),
    'anim-slam': (i) => ({
      kf: [{ transform: 'none', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }],
      opt: { duration: 280, delay: i * 25, easing: 'steps(3, end)' }
    })
  };

  const BLOCK_IN = {
    'anim-fade': { kf: [{ opacity: 0 }, { opacity: 1 }], opt: { duration: 800, easing: 'ease' } },
    'anim-pop': { kf: [{ opacity: 0 }, { opacity: 1 }], opt: { duration: 1 } },
    'anim-rise': {
      kf: [{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }],
      opt: { duration: 800, easing: 'ease-out' }
    },
    'anim-zoom': {
      kf: [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'none' }],
      opt: { duration: 600, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    },
    // Springs in with a bouncy overshoot
    'anim-spring': {
      kf: [
        { opacity: 0, transform: 'scale(0.2)', offset: 0 },
        { opacity: 1, transform: 'scale(1.15)', offset: 0.55 },
        { opacity: 1, transform: 'scale(0.95)', offset: 0.78 },
        { opacity: 1, transform: 'none', offset: 1 }
      ],
      opt: { duration: 700 }
    }
  };

  const kindOf = (el, list) => list.find(c => el.classList.contains(c));
  const isText = el => !!kindOf(el, TEXT);

  // Wrap every letter in a span (keeps things like <em> inside the text)
  function splitLetters(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent.trim());

    (function walk(node) {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 1) { walk(child); return; }
        if (child.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'word';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach(ch => {
            const letter = document.createElement('span');
            letter.className = 'letter';
            letter.textContent = ch;
            letter.dataset.ch = ch;
            word.appendChild(letter);
          });
          frag.appendChild(word);
        });
        child.replaceWith(frag);
      });
    })(el);
  }

  function cancel(el) {
    el.getAnimations({ subtree: true }).forEach(a => a.cancel());
    // Undo anything anim-scramble did
    (el._timers || []).forEach(clearTimeout);
    el._timers = [];
    el.querySelectorAll('.letter').forEach(l => {
      if (l.dataset.ch !== undefined) l.textContent = l.dataset.ch;
      l.style.opacity = '';
      l.style.width = '';
    });
  }

  // Letters flip through random symbols, then land on the real letter
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01$%&';
  const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

  function scramble(el, phase, start) {
    const letters = [...el.querySelectorAll('.letter')];
    const TICK = phase === 'in' ? 45 : 35;
    const CYCLES = phase === 'in' ? 7 : 5;
    const GAP = phase === 'in' ? 60 : 20;
    const at = (fn, ms) => el._timers.push(setTimeout(fn, ms));
    el._timers = [];
    let end = 0;
    letters.forEach((letter, i) => {
      const width = letter.offsetWidth; // keeps the line from jiggling
      const begin = start + i * GAP;
      for (let k = 0; k < CYCLES; k++) {
        at(() => {
          letter.style.width = width + 'px';
          letter.style.opacity = '1';
          letter.textContent = randomGlyph();
        }, begin + k * TICK);
      }
      at(() => {
        letter.textContent = letter.dataset.ch;
        letter.style.width = '';
        letter.style.opacity = phase === 'in' ? '1' : '0';
      }, begin + CYCLES * TICK);
      end = Math.max(end, i * GAP + CYCLES * TICK);
    });
    return end;
  }

  // Plays one element. Returns how long it takes (ms), counted from `start`.
  function run(el, phase, start) {
    const fills = { fill: 'forwards' };
    if (isText(el)) {
      const kind = kindOf(el, TEXT);
      if (kind === 'anim-scramble') return scramble(el, phase, start);
      const make = (phase === 'in' ? TEXT_IN : TEXT_OUT)[kind];
      const letters = el.querySelectorAll('.letter');
      let end = 0;
      letters.forEach((letter, i) => {
        const { kf, opt } = make(i, letters.length);
        letter.animate(kf, Object.assign({}, opt, fills, { delay: start + (opt.delay || 0) }));
        end = Math.max(end, (opt.delay || 0) + opt.duration);
      });
      return end;
    }
    const kind = kindOf(el, BLOCK);
    if (phase === 'in') {
      const { kf, opt } = BLOCK_IN[kind];
      el.animate(kf, Object.assign({}, opt, fills, { delay: start }));
      return opt.duration;
    }
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    return 300;
  }

  function playIn(slide) {
    if (reduceMotion) return;
    let clock = 0;
    slide.querySelectorAll(ALL).forEach(el => {
      cancel(el);
      const custom = el.dataset.delay !== undefined ? Number(el.dataset.delay) : null;
      const start = custom === null ? clock : custom;
      const took = run(el, 'in', start);
      if (custom === null) clock = start + (isText(el) ? took : STEP);
    });
  }

  function playOut(slide) {
    if (reduceMotion) return;
    slide.querySelectorAll(ALL).forEach(el => {
      cancel(el);
      run(el, 'out', 0);
    });
  }

  function start() {
    document.querySelectorAll(ALL).forEach(el => { if (isText(el)) splitLetters(el); });
    // Splitting and font loading change text sizes, so let Reveal re-center
    if (Reveal.layout) Reveal.layout();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (Reveal.layout) Reveal.layout(); });
    }
    Reveal.on('slidechanged', event => {
      if (event.previousSlide && event.previousSlide !== event.currentSlide) playOut(event.previousSlide);
      if (event.currentSlide) playIn(event.currentSlide);
    });
    const slide = Reveal.getCurrentSlide();
    if (slide) playIn(slide);
  }

  if (Reveal.isReady && Reveal.isReady()) start();
  else Reveal.on('ready', start);
})();
