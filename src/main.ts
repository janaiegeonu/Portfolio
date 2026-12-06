import { initJanaiBot } from './robot';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const setRobotMode = initJanaiBot();
const transitionWash = document.querySelector<HTMLElement>('#transition-wash');
const transitionLabel = document.querySelector<HTMLElement>('#transition-label');
const mobileMenu = document.querySelector<HTMLElement>('#mobile-menu');
const menuToggle = document.querySelector<HTMLButtonElement>('#menu-toggle');
const progressBar = document.querySelector<HTMLElement>('#scroll-progress');
const portraitImage = document.querySelector<HTMLImageElement>('#portrait-image');
const portraitFrame = document.querySelector<HTMLElement>('#portrait-frame');
const canvas = document.querySelector<HTMLCanvasElement>('#ambient-canvas');

const sectionLabels: Record<string, string> = {
  home: 'Back to the beginning',
  about: 'A little about me',
  skills: 'Tools & technologies',
  work: 'Selected work',
  journey: 'Learning & growth',
  contact: 'Let’s connect',
};

function closeMobileMenu(): void {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
  document.body.classList.remove('menu-open');
}

function updateActiveNavigation(sectionId: string): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((link) => {
    const isActive = link.dataset.nav === sectionId;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function animateNavigationState(sectionId: string): void {
  if (!reducedMotion.matches && typeof document.startViewTransition === 'function') {
    try {
      document.startViewTransition(() => updateActiveNavigation(sectionId));
      return;
    } catch {
      // Older browser implementations may expose the API without supporting this update.
    }
  }
  updateActiveNavigation(sectionId);
}

function animateSectionArrival(target: HTMLElement): void {
  if (reducedMotion.matches || typeof target.animate !== 'function') return;
  const heading = target.querySelector<HTMLElement>('h1, h2');
  if (!heading) return;
  heading.animate(
    [
      { opacity: 0.72, filter: 'blur(3px)' },
      { opacity: 1, filter: 'blur(0px)' },
    ],
    { duration: 620, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
  );
}

function performSectionNavigation(sectionId: string): void {
  const target = document.getElementById(sectionId);
  if (!target) return;

  closeMobileMenu();
  animateNavigationState(sectionId);
  setRobotMode(sectionId);

  if (reducedMotion.matches || !transitionWash || !transitionLabel) {
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    return;
  }

  transitionLabel.textContent = sectionLabels[sectionId] ?? 'Exploring';
  transitionWash.classList.remove('is-active');
  // Force a style calculation so a second click can replay the same lens animation.
  void transitionWash.offsetWidth;
  transitionWash.classList.add('is-active');

  window.setTimeout(() => {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 155);

  window.setTimeout(() => {
    animateSectionArrival(target);
    transitionWash.classList.remove('is-active');
  }, 940);
}

document.querySelectorAll<HTMLAnchorElement>('a[data-nav]').forEach((link) => {
  link.addEventListener('click', (event: MouseEvent) => {
    const sectionId = link.dataset.nav;
    if (!sectionId) return;
    event.preventDefault();
    performSectionNavigation(sectionId);
    if (history.replaceState) history.replaceState(null, '', `#${sectionId}`);
  });
});

menuToggle?.addEventListener('click', () => {
  if (!mobileMenu) return;
  const willOpen = Boolean(mobileMenu.hidden);
  mobileMenu.hidden = !willOpen;
  menuToggle.setAttribute('aria-expanded', String(willOpen));
  menuToggle.setAttribute('aria-label', willOpen ? 'Close navigation menu' : 'Open navigation menu');
  document.body.classList.toggle('menu-open', willOpen);
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeMobileMenu();
});

// Reveal sections only as they approach the viewport. Content remains visible for reduced-motion users.
const revealElements = document.querySelectorAll<HTMLElement>('.reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Track the current section for the floating navigation state.
const observedSections = document.querySelectorAll<HTMLElement>('main section[id]');
if ('IntersectionObserver' in window) {
  let lastSectionForRobot = '';
  const intersectingSections = new Map<string, IntersectionObserverEntry>();
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) intersectingSections.set((entry.target as HTMLElement).id, entry);
      else intersectingSections.delete((entry.target as HTMLElement).id);
    });
    const visible = [...intersectingSections.values()]
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    const sectionId = (visible?.target as HTMLElement | undefined)?.id;
    if (sectionId) {
      updateActiveNavigation(sectionId);
      if (sectionId !== lastSectionForRobot) {
        lastSectionForRobot = sectionId;
        setRobotMode(sectionId);
      }
    }
  }, { rootMargin: '-28% 0px -58% 0px', threshold: [0, 0.15, 0.35, 0.6] });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

function updateScrollProgress(): void {
  if (!progressBar) return;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight)) : 0;
  progressBar.style.width = `${progress * 100}%`;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();

// The portrait has a real file slot; until the file is supplied, the designed monogram placeholder is shown.
portraitImage?.addEventListener('load', () => portraitFrame?.classList.add('has-image'));
portraitImage?.addEventListener('error', () => portraitFrame?.classList.remove('has-image'));
if (portraitImage?.complete && portraitImage.naturalWidth > 0) portraitFrame?.classList.add('has-image');

// Optional project screenshots fade in over their hand-crafted visual fallbacks.
document.querySelectorAll<HTMLImageElement>('.image-slot img').forEach((image) => {
  const slot = image.closest<HTMLElement>('.image-slot');
  image.addEventListener('load', () => slot?.classList.add('has-image'));
  image.addEventListener('error', () => slot?.classList.remove('has-image'));
  if (image.complete && image.naturalWidth > 0) slot?.classList.add('has-image');
});

// Lightweight pointer parallax on the portrait composition; disabled on touch and reduced-motion devices.
const heroVisual = document.querySelector<HTMLElement>('.hero-visual');
if (heroVisual && window.matchMedia('(pointer: fine)').matches && !reducedMotion.matches) {
  heroVisual.addEventListener('pointermove', (event: PointerEvent) => {
    const bounds = heroVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroVisual.style.setProperty('--pointer-x', `${x * 8}px`);
    heroVisual.style.setProperty('--pointer-y', `${y * 8}px`);
    const shell = heroVisual.querySelector<HTMLElement>('.portrait-shell');
    if (shell) shell.style.transform = `rotate(${1.5 - x * 1.8}deg) translate3d(${x * 5}px, ${y * 5}px, 0)`;
  });
  heroVisual.addEventListener('pointerleave', () => {
    const shell = heroVisual.querySelector<HTMLElement>('.portrait-shell');
    if (shell) shell.style.transform = '';
    heroVisual.style.removeProperty('--pointer-x');
    heroVisual.style.removeProperty('--pointer-y');
  });
}

// Ambient canvas: a few slow, fine-grained points add depth without turning the page into a particle demo.
function initialiseAmbientCanvas(): void {
  if (!canvas || reducedMotion.matches) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  type Light = { x: number; y: number; radius: number; phase: number; speed: number; drift: number };
  let width = 0;
  let height = 0;
  let frame = 0;
  let animationFrame = 0;
  const lights: Light[] = [];
  const count = window.innerWidth < 700 ? 8 : 16;
  const frameInterval = 1000 / 30;
  let lastFrameTime = 0;

  const resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  for (let index = 0; index < count; index += 1) {
    lights.push({
      x: Math.random(),
      y: Math.random(),
      radius: 0.45 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.00012 + Math.random() * 0.00022,
      drift: 0.004 + Math.random() * 0.012,
    });
  }

  const draw = (timestamp: number): void => {
    animationFrame = 0;
    if (document.hidden) return;
    if (timestamp - lastFrameTime < frameInterval) {
      animationFrame = window.requestAnimationFrame(draw);
      return;
    }
    lastFrameTime = timestamp;
    context.clearRect(0, 0, width, height);
    frame += 1;
    lights.forEach((light, index) => {
      const movement = frame * light.speed;
      const x = light.x * width + Math.sin(movement + light.phase) * width * light.drift;
      const y = light.y * height + Math.cos(movement * 0.8 + light.phase) * height * light.drift;
      const pulse = 0.35 + (Math.sin(movement * 3 + light.phase) + 1) * 0.17;
      context.beginPath();
      context.arc(x, y, light.radius, 0, Math.PI * 2);
      context.fillStyle = index % 5 === 0 ? `rgba(198, 222, 169, ${pulse})` : `rgba(211, 220, 202, ${pulse * 0.6})`;
      context.fill();
    });
    animationFrame = window.requestAnimationFrame(draw);
  };

  resize();
  animationFrame = window.requestAnimationFrame(draw);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!reducedMotion.matches && !animationFrame) {
      lastFrameTime = 0;
      animationFrame = window.requestAnimationFrame(draw);
    }
  });
}

initialiseAmbientCanvas();

const year = document.querySelector<HTMLElement>('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

// Keep the initial hash and active tab in sync when a visitor opens a deep link.
const initialSection = window.location.hash.replace('#', '');
if (initialSection && document.getElementById(initialSection)) {
  updateActiveNavigation(initialSection);
  setRobotMode(initialSection);
} else {
  setRobotMode('home');
}