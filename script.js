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
