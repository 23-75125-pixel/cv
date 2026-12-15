(() => {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const openingSound = new Audio('opening.mp3');
  openingSound.preload = 'auto';
  openingSound.volume = 0.5;
  let portalInteractionStarted = false;
  let portalOpenSoundPlayed = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => {
    addEventListener(type, () => { portalInteractionStarted = true; }, { passive: true, once: true });
  });
  const scriptUrl = document.currentScript ? document.currentScript.src : document.baseURI;
  const buttonClickSound = new Audio(new URL('tapbuttonclick.mp3?v=2', scriptUrl).href);
  buttonClickSound.preload = 'auto';
  document.addEventListener('click', event => {
    if (!event.target.closest('button')) return;
    const clickSound = buttonClickSound.cloneNode();
    clickSound.volume = 1;
    clickSound.play().catch(error => console.warn('Button click sound could not play:', error));
  }, true);

  const stages = [...document.querySelectorAll('.stage')];
  const statement = document.querySelector('.statement');
  const clamp = value => Math.max(0, Math.min(1, value));
  let scrollFrame = 0;

  const progress = element => {
    const rect = element.getBoundingClientRect();
    return clamp(-rect.top / (rect.height - innerHeight));
  };

  function renderScrollState() {
    scrollFrame = 0;
    stages.forEach((stage, index) => {
      const stageProgress = progress(stage);
      stage.style.setProperty('--p', stageProgress);
      if (index !== 0 || reducedMotion) return;
      if (portalInteractionStarted && stageProgress > 0.025 && !portalOpenSoundPlayed) {
        openingSound.currentTime = 0;
        openingSound.play().catch(() => {});
        portalOpenSoundPlayed = true;
      } else if (stageProgress <= 0.005) {
        portalOpenSoundPlayed = false;
      }
    });
    if (statement) statement.style.setProperty('--p', progress(statement));
  }

  function scheduleScrollRender() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScrollState);
  }

  addEventListener('scroll', scheduleScrollRender, { passive: true });
  addEventListener('resize', scheduleScrollRender);
  renderScrollState();

  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((element, index) => {
      element.style.setProperty('--d', `${index * 70}ms`);
      revealObserver.observe(element);
    });
  }

  const deck = document.getElementById('deck');
  const cards = [...document.querySelectorAll('.sleeve')];
  const dots = document.getElementById('dots');
  const previousButton = document.getElementById('prev');
  const nextButton = document.getElementById('next');

  if (!deck || !cards.length || !dots || !previousButton || !nextButton) return;

  let activeIndex = 0;
  let pointerStartX = 0;
  let dragDistance = 0;
  let isDragging = false;

  cards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show highlight ${index + 1}`);
    dot.addEventListener('click', () => {
      activeIndex = index;
      paintDeck();
    });
    dots.append(dot);
  });

  function paintDeck() {
    cards.forEach((card, index) => {
      const depth = (index - activeIndex + cards.length) % cards.length;
      card.style.zIndex = String(cards.length - depth);
      card.style.opacity = depth > 3 ? '0' : '1';
      card.style.transform = depth
        ? `translate(${22 * depth}px, ${-12 * depth}px) scale(${1 - 0.05 * depth}) rotate(${depth % 2 ? 3 : -4}deg)`
        : 'translate(0, 0) scale(1) rotate(0deg)';
    });

    [...dots.children].forEach((dot, index) => {
      dot.classList.toggle('active', index === activeIndex);
      dot.setAttribute('aria-current', String(index === activeIndex));
    });
  }

  function moveDeck(direction) {
    activeIndex = (activeIndex + direction + cards.length) % cards.length;
    paintDeck();
  }

  previousButton.addEventListener('click', () => moveDeck(-1));
  nextButton.addEventListener('click', () => moveDeck(1));

  deck.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveDeck(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveDeck(1);
    }
  });

  deck.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    isDragging = true;
    pointerStartX = event.clientX;
    dragDistance = 0;
    deck.setPointerCapture(event.pointerId);
    cards[activeIndex].style.transition = 'none';
  });

  deck.addEventListener('pointermove', event => {
    if (!isDragging) return;
    dragDistance = event.clientX - pointerStartX;
    cards[activeIndex].style.transform = `translate(${dragDistance}px, ${dragDistance * 0.02}px) rotate(${dragDistance * 0.08}deg) scale(1.03)`;
  });

  function finishDrag() {
    if (!isDragging) return;
    isDragging = false;
    cards[activeIndex].style.transition = '';
    if (Math.abs(dragDistance) > deck.clientWidth * 0.1) {
      moveDeck(dragDistance < 0 ? 1 : -1);
    } else {
      paintDeck();
    }
    dragDistance = 0;
  }

  deck.addEventListener('pointerup', finishDrag);
  deck.addEventListener('pointercancel', finishDrag);
  paintDeck();
})();
