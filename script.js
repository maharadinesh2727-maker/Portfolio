// ============================================
// THEME TOGGLE (light / dark / system)
// ============================================
// On load: use the saved choice if there is one, otherwise follow the
// system's prefers-color-scheme (handled automatically by the CSS media
// query, so no attribute needs to be set for that case).
const THEME_KEY = 'portfolio-theme';
const savedTheme = localStorage.getItem(THEME_KEY);

if (savedTheme === 'light' || savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', savedTheme);
}

const themeToggle = document.getElementById('themeToggle');
const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)');

function currentTheme() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit) return explicit;
  return systemPrefersLight.matches ? 'light' : 'dark';
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  });
}

// If the visitor never explicitly chose a theme, keep following the
// system setting live (e.g. their OS switches to dark mode at sunset).
if (typeof systemPrefersLight.addEventListener === 'function') {
  systemPrefersLight.addEventListener('change', () => {
    if (!localStorage.getItem(THEME_KEY)) {
      document.documentElement.removeAttribute('data-theme');
    }
  });
}

// ============================================
// MOBILE NAV TOGGLE
// ============================================
const navToggle = document.getElementById('navToggle');
const railNav = document.getElementById('railNav');
const railBottom = document.querySelector('.rail-bottom');

if (navToggle && railNav && railBottom) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    railNav.classList.toggle('open');
    railBottom.classList.toggle('open');
  });
}

// Close mobile nav after clicking a link
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      navToggle.setAttribute('aria-expanded', 'false');
      railNav.classList.remove('open');
      railBottom.classList.remove('open');
    }
  });
});

// ============================================
// SCROLL-SPY: highlight the nav link for the section in view
// ============================================
const sections = document.querySelectorAll('.section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const setActiveLink = (id) => {
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
  });
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      setActiveLink(entry.target.id);
    }
  });
}, {
  rootMargin: '-40% 0px -50% 0px', // trigger when section is roughly centered
  threshold: 0
});

sections.forEach(section => observer.observe(section));

// ============================================
// SCROLL PROGRESS AND BACK-TO-TOP
// ============================================
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');
let scrollUpdatePending = false;

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${progress}%`;
  if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 700);
  scrollUpdatePending = false;
}

window.addEventListener('scroll', () => {
  if (!scrollUpdatePending) {
    window.requestAnimationFrame(updateScrollUI);
    scrollUpdatePending = true;
  }
}, { passive: true });

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

updateScrollUI();

// ============================================
// SCROLL REVEALS
// ============================================
document.body.classList.add('reveal-ready');

const revealElements = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.08
  });

  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('revealed'));
}

// ============================================
// HERO PROJECT PREVIEW
// ============================================
const heroPortrait = document.querySelector('.hero-portrait');
const portraitFrame = document.querySelector('.portrait-frame');
const portraitCursor = document.querySelector('.portrait-cursor');
const projectImages = document.querySelectorAll('[data-project-image]');
let projectPreviewTimer = null;
let activeProjectIndex = 0;

function showProjectPreview(index) {
  projectImages.forEach((image, imageIndex) => {
    image.classList.toggle('active', imageIndex === index);
  });
}

function startProjectPreview() {
  if (!heroPortrait || !projectImages.length) return;
  heroPortrait.classList.add('project-preview');
  activeProjectIndex = 0;
  showProjectPreview(activeProjectIndex);

  projectPreviewTimer = window.setInterval(() => {
    activeProjectIndex = (activeProjectIndex + 1) % projectImages.length;
    showProjectPreview(activeProjectIndex);
  }, 1800);
}

function stopProjectPreview() {
  if (projectPreviewTimer) {
    window.clearInterval(projectPreviewTimer);
    projectPreviewTimer = null;
  }
  heroPortrait?.classList.remove('project-preview');
  projectImages.forEach(image => image.classList.remove('active'));
  if (portraitCursor) {
    portraitCursor.style.left = '50%';
    portraitCursor.style.top = '50%';
  }
}

if (heroPortrait && portraitFrame) {
  heroPortrait.addEventListener('pointerenter', startProjectPreview);
  heroPortrait.addEventListener('pointerleave', stopProjectPreview);

  portraitFrame.addEventListener('pointermove', event => {
    const rect = portraitFrame.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (portraitCursor) {
      portraitCursor.style.left = `${x}px`;
      portraitCursor.style.top = `${y}px`;
    }
  });
}