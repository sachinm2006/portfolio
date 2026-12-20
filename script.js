const menuButton = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');

function setMenuOpen(open) {
  if (!menuButton || !primaryNav) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  primaryNav.classList.toggle('is-open', open);
}

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
});

primaryNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && primaryNav?.classList.contains('is-open')) {
    setMenuOpen(false);
    menuButton?.focus();
  }
});

document.addEventListener('click', (event) => {
  if (!primaryNav?.classList.contains('is-open')) return;
  if (primaryNav.contains(event.target) || menuButton?.contains(event.target)) return;
  setMenuOpen(false);
});

const desktopNav = window.matchMedia('(min-width: 681px)');
desktopNav.addEventListener?.('change', (event) => {
  if (event.matches) setMenuOpen(false);
});

/* Project category filtering */
const filterButtons = document.querySelectorAll('.filter-pill');
const projectGrid = document.querySelector('.project-grid');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    projectGrid?.classList.toggle('is-filtered-software', filter === 'software');

    projectCards.forEach((card) => {
      const matches =
        filter === 'all' ||
        (filter === 'software' && card.classList.contains('project-software')) ||
        (filter === 'circuit' && card.classList.contains('project-circuit'));
      card.hidden = !matches;
    });
    recomputeLayoutMetrics();
  });
});

/* Project preview lightbox */
const lightbox = document.querySelector('#preview-lightbox');
const lightboxImage = lightbox?.querySelector('.lightbox-image');
const lightboxTitle = lightbox?.querySelector('.lightbox-title');
const lightboxClose = lightbox?.querySelector('.lightbox-close');

function openLightbox(trigger) {
  if (!lightbox || !lightboxImage || !lightboxTitle) return;
  const img = trigger.querySelector('.project-preview-image');
  if (!img) return;
  lightboxImage.src = img.currentSrc || img.src;
  lightboxImage.alt = img.alt || trigger.dataset.previewTitle || 'Project preview';
  lightboxTitle.textContent = trigger.dataset.previewTitle || 'Project preview';
  if (typeof lightbox.showModal === 'function') {
    lightbox.showModal();
  }
}

document.querySelectorAll('.project-visual.is-zoomable').forEach((visual) => {
  visual.addEventListener('click', () => openLightbox(visual));
  visual.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox(visual);
    }
  });
});

lightboxClose?.addEventListener('click', () => lightbox?.close());
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

/* Copy email action */
const copyEmailButton = document.querySelector('.copy-email-btn');
let copyResetTimer;

copyEmailButton?.addEventListener('click', async () => {
  const email = copyEmailButton.dataset.email || 'SACHINNAGARAJ28@GMAIL.COM';
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const temp = document.createElement('textarea');
    temp.value = email;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    temp.remove();
  }
  copyEmailButton.textContent = 'Copied ✓';
  copyEmailButton.classList.add('is-copied');
  clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(() => {
    copyEmailButton.textContent = 'Copy email';
    copyEmailButton.classList.remove('is-copied');
  }, 2000);
});

/* Active nav link & subtle section reveal (cached metrics + rAF scroll) */
const navLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
const trackedTargets = navLinks
  .map((link) => {
    const id = link.getAttribute('href')?.slice(1);
    const target = id ? document.getElementById(id) : null;
    return target ? { link, target, top: 0 } : null;
  })
  .filter(Boolean);

const scrollProgressBar = document.querySelector('.scroll-progress');
let cachedMaxScroll = 1;
let activeNavLink = null;
let scrollScheduled = false;

function recomputeLayoutMetrics() {
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  for (const item of trackedTargets) {
    item.top = item.target.offsetTop;
  }
  updateActiveNav();
}

function updateActiveNav() {
  scrollScheduled = false;
  const y = window.scrollY;
  const progress = Math.min(1, Math.max(0, y / cachedMaxScroll));
  scrollProgressBar?.style.setProperty('--scroll-progress', progress.toFixed(4));

  const offset = y + 140;
  let current = trackedTargets[0];
  for (const item of trackedTargets) {
    if (item.top <= offset) current = item;
  }
  const nextLink = current && !current.link.classList.contains('nav-cta') ? current.link : null;
  if (nextLink !== activeNavLink) {
    activeNavLink?.classList.remove('is-active');
    nextLink?.classList.add('is-active');
    activeNavLink = nextLink;
  }
}

window.addEventListener(
  'scroll',
  () => {
    if (!scrollScheduled) {
      scrollScheduled = true;
      requestAnimationFrame(updateActiveNav);
    }
  },
  { passive: true }
);

let resizeScheduled = false;
window.addEventListener(
  'resize',
  () => {
    if (!resizeScheduled) {
      resizeScheduled = true;
      requestAnimationFrame(() => {
        resizeScheduled = false;
        recomputeLayoutMetrics();
      });
    }
  },
  { passive: true }
);

document.querySelector('.more-hackathons')?.addEventListener('toggle', recomputeLayoutMetrics);
window.addEventListener('load', recomputeLayoutMetrics);
recomputeLayoutMetrics();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll('.portfolio-stats, .projects-section, .interests-section, .journey-section, .contact-section');

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
  );

  revealTargets.forEach((el) => {
    el.classList.add('reveal-section');
    observer.observe(el);
  });

  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        heroSection.classList.toggle('is-offscreen', !entries[0].isIntersecting);
      },
      { threshold: 0 }
    );
    heroObserver.observe(heroSection);
  }
}
