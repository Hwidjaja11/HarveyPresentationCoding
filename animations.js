// Animation templates: see animations.css for the list of classes.
(function () {
  const TEXT = ['anim-fly', 'anim-snap', 'anim-type', 'anim-drop'];
  const BLOCK = ['anim-fade', 'anim-pop', 'anim-rise', 'anim-zoom'];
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
  }

  // Plays one element. Returns how long it takes (ms), counted from `start`.
  function run(el, phase, start) {
    const fills = { fill: 'forwards' };
    if (isText(el)) {
      const kind = kindOf(el, TEXT);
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
