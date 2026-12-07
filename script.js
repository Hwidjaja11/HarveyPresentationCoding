Reveal.initialize({
  // Show or hide the bottom-right arrow controls
  controls: true,

  // Show a progress bar at the bottom
  progress: true,

  // Display the page number of the current slide
  slideNumber: true,

  // Enable keyboard shortcuts (left/right arrows)
  keyboard: true,

  // Transition style: 'none', 'fade', 'slide', 'convex', 'concave', 'zoom'
  transition: 'slide',

  // Speaker notes (press S) and code highlighting
  plugins: [RevealNotes, RevealHighlight]
});

// Multiple choice quiz: click an answer to check it
document.addEventListener('click', function (event) {
  const button = event.target.closest('.quiz button');
  if (!button) return;

  const quiz = button.closest('.quiz');
  quiz.querySelectorAll('button').forEach(b => b.classList.remove('right', 'wrong'));

  const isRight = button.hasAttribute('data-correct');
  button.classList.add(isRight ? 'right' : 'wrong');
  quiz.parentElement.querySelector('.quiz-result').textContent =
    isRight ? 'Correct!' : 'Not quite, try again.';

  // So the space bar goes to the next slide instead of re-clicking
  button.blur();
});

// Title animation: letters fly in from random directions and angles, then settle
function splitLetters(el) {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(' ').forEach((word, w, words) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word';
    wordSpan.setAttribute('aria-hidden', 'true');
    [...word].forEach(ch => {
      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = ch;
      wordSpan.appendChild(letter);
    });
    el.appendChild(wordSpan);
    if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
}

function playTitleAnimation(slide) {
  const title = slide.querySelector('.fly-in');
  if (!title) return;
  if (!title.querySelector('.letter')) splitLetters(title);

  const letters = title.querySelectorAll('.letter');
  const extras = slide.querySelectorAll('.title-extra');

  // Reset: put every letter at a random spot, angle and spin, with no animation
  title.classList.remove('landed', 'leaving');
  extras.forEach(e => e.classList.remove('show'));
  letters.forEach(letter => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 300 + Math.random() * 500;
    letter.style.setProperty('--x', Math.cos(angle) * distance + 'px');
    letter.style.setProperty('--y', Math.sin(angle) * distance + 'px');
    letter.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    letter.style.setProperty('--delay', Math.random() * 0.5 + 's');
  });
  void title.offsetWidth; // let the browser apply the reset

  // Fly into place
  title.classList.add('landed');
  extras.forEach((e, i) => setTimeout(() => e.classList.add('show'), 1800 + i * 400));
}

function checkTitleSlide() {
  const slide = Reveal.getCurrentSlide();
  if (!slide) return;
  if (slide.classList.contains('title-slide')) playTitleAnimation(slide);
  if (slide.classList.contains('snap-slide')) playSnapIn(slide);
}
Reveal.on('ready', checkTitleSlide);

// Rigid "teleporting" animation: letters jump between random spots with no
// smooth motion, at 90 degree angles, then snap into place
let snapTimers = [];
const HOP = 110; // milliseconds each letter stays at a spot

function later(fn, ms) { snapTimers.push(setTimeout(fn, ms)); }

function snapPos() {
  return {
    x: (Math.round(Math.random() * 10) - 5) * 100,
    y: (Math.round(Math.random() * 6) - 3) * 100,
    r: Math.floor(Math.random() * 4) * 90
  };
}

// state: 'final' (in place), 'hidden', or a position from snapPos()
function setLetter(letter, state) {
  letter.style.opacity = state === 'hidden' ? 0 : 1;
  letter.style.transform = (state === 'final' || state === 'hidden') ? 'none'
    : 'translate(' + state.x + 'px, ' + state.y + 'px) rotate(' + state.r + 'deg)';
}

function playSnapIn(slide) {
  snapTimers.forEach(clearTimeout);
  snapTimers = [];
  const title = slide.querySelector('.snap-in');
  if (!title.querySelector('.letter')) splitLetters(title);
  const letters = title.querySelectorAll('.letter');
  const extras = slide.querySelectorAll('.snap-extra');

  extras.forEach(e => e.classList.remove('snap-show'));
  letters.forEach((letter, i) => {
    setLetter(letter, 'hidden');
    const start = i * 70 + Math.random() * 150;
    for (let hop = 0; hop < 3; hop++) {
      later(() => setLetter(letter, snapPos()), start + hop * HOP);
    }
    later(() => setLetter(letter, 'final'), start + 3 * HOP);
  });
  later(() => extras.forEach(e => e.classList.add('snap-show')), letters.length * 70 + 900);
}

function playSnapOut(slide) {
  snapTimers.forEach(clearTimeout);
  snapTimers = [];
  const letters = slide.querySelectorAll('.snap-in .letter');
  slide.querySelectorAll('.snap-extra').forEach(e => e.classList.remove('snap-show'));
  letters.forEach((letter, i) => {
    const start = i * 30;
    for (let hop = 0; hop < 2; hop++) {
      later(() => setLetter(letter, snapPos()), start + hop * HOP);
    }
    later(() => setLetter(letter, 'hidden'), start + 2 * HOP);
  });
}

// Leaving the title slide: letters scatter off in random directions
function playTitleExit(slide) {
  const title = slide.querySelector('.fly-in');
  if (!title) return;
  title.querySelectorAll('.letter').forEach(letter => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 300 + Math.random() * 500;
    letter.style.setProperty('--x', Math.cos(angle) * distance + 'px');
    letter.style.setProperty('--y', Math.sin(angle) * distance + 'px');
    letter.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    letter.style.setProperty('--delay', Math.random() * 0.2 + 's');
  });
  slide.querySelectorAll('.title-extra').forEach(e => e.classList.remove('show'));
  title.classList.remove('landed');
  title.classList.add('leaving');
}

Reveal.on('slidechanged', function (event) {
  if (event.previousSlide && event.previousSlide.classList.contains('title-slide')) {
    playTitleExit(event.previousSlide);
  }
  if (event.previousSlide && event.previousSlide.classList.contains('snap-slide')) {
    playSnapOut(event.previousSlide);
  }
  checkTitleSlide();
});
