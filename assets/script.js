// Hamburger menu functionaliteit
const toggle = document.getElementById('navToggle');
const nav = document.querySelector('nav.main-nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('open');
    nav.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('header')) {
      toggle.classList.remove('open');
      nav.classList.remove('open');
    }
  });
}

// Slider functionaliteit (enkel uitvoeren op de fotos-pagina waar sliderTrack aanwezig is)
const track = document.getElementById('sliderTrack');
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsContainer = document.getElementById('sliderDots');

if (track && slides.length > 0) {
  let currentIndex = 0;
  const slideIntervalTime = 4000; // Tijd in ms (4 seconden per slide)
  let autoSlideInterval;

  // Dynamisch navigatiepuntjes aanmaken
  slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(index));
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll('.dot');

  function updateSlider() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlider();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlider();
  }

  function goToSlide(index) {
    currentIndex = index;
    updateSlider();
    resetTimer();
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetTimer();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetTimer();
    });
  }

  function startTimer() {
    autoSlideInterval = setInterval(nextSlide, slideIntervalTime);
  }

  function resetTimer() {
    clearInterval(autoSlideInterval);
    startTimer();
  }

  // Automatisch roteren starten
  startTimer();

  // Pauzeren tijdens muis-hover
  const sliderContainer = document.querySelector('.slider-container');
  if (sliderContainer) {
    sliderContainer.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
    sliderContainer.addEventListener('mouseleave', startTimer);
  }
}

// Taalkeuze popup + header switcher functionaliteit
const LANG_STORAGE_KEY = 'bsar_language';
const SUPPORTED_LANGS = ['nl', 'fr', 'en'];

function getCurrentLangFromPath() {
  const path = window.location.pathname.replace(/\\/g, '/');
  if (/(?:^|\/)fr(?:\/|$)/.test(path)) return 'fr';
  if (/(?:^|\/)en(?:\/|$)/.test(path)) return 'en';
  return 'nl';
}

function getCurrentPageFile() {
  const parts = window.location.pathname.replace(/\\/g, '/').split('/').filter(Boolean);
  const last = parts[parts.length - 1] || 'index.html';
  return last.endsWith('.html') ? last : 'index.html';
}

function getTargetLangUrl(targetLang) {
  const currentLang = getCurrentLangFromPath();
  const pageFile = getCurrentPageFile();

  // Base-prefix t.o.v. de root ('' op root, '../' in fr/ of en/)
  const rootPrefix = currentLang === 'nl' ? '' : '../';

  if (targetLang === 'nl') return `${rootPrefix}${pageFile}`;
  return `${rootPrefix}${targetLang}/${pageFile}`;
}

function syncLangSwitcherUI(activeLang) {
  document.documentElement.lang = activeLang;
  document.querySelectorAll('.lang-switch-btn').forEach((btn) => {
    const isActive = btn.dataset.lang === activeLang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function switchLanguage(chosenLang, { closeModal = false } = {}) {
  if (!SUPPORTED_LANGS.includes(chosenLang)) return;

  localStorage.setItem(LANG_STORAGE_KEY, chosenLang);
  syncLangSwitcherUI(chosenLang);

  const currentLang = getCurrentLangFromPath();
  if (chosenLang === currentLang) {
    if (closeModal && langModal) {
      langModal.classList.remove('show');
      langModal.setAttribute('aria-hidden', 'true');
    }
    return;
  }

  window.location.href = getTargetLangUrl(chosenLang);
}

const langModal = document.getElementById('langModal');
const popupLangButtons = document.querySelectorAll('#langModal .lang-btn');
const headerLangButtons = document.querySelectorAll('.lang-switch-btn');

const currentPageLang = getCurrentLangFromPath();
const savedLang = localStorage.getItem(LANG_STORAGE_KEY);

// Altijd de taal van de huidige pagina markeren in de header
syncLangSwitcherUI(currentPageLang);

if (langModal && popupLangButtons.length > 0) {
  if (!savedLang) {
    langModal.classList.add('show');
    langModal.setAttribute('aria-hidden', 'false');
  }

  popupLangButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchLanguage(btn.getAttribute('data-lang'), { closeModal: true });
    });
  });
}

headerLangButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    switchLanguage(btn.getAttribute('data-lang'), { closeModal: true });
  });
});

// Huidige pagina automatisch markeren in de navigatie
(function markActiveNavLink() {
  const navLinks = document.querySelectorAll('nav.main-nav a[href]');
  if (!navLinks.length) return;

  const currentFile = getCurrentPageFile().toLowerCase();
  const currentHash = window.location.hash;

  navLinks.forEach((link) => {
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });

  let matched = null;

  navLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('#')) {
      if (currentHash && href === currentHash) matched = link;
      return;
    }

    const cleanHref = href.split('#')[0].split('/').pop().toLowerCase();
    if (cleanHref === currentFile) {
      matched = link;
    }
  });

  if (!matched && currentFile === 'index.html') {
    matched = document.querySelector('nav.main-nav a[href$="index.html"]');
  }

  if (matched) {
    matched.classList.add('active');
    matched.setAttribute('aria-current', 'page');
  }
})();

// Bel-dropdown op homepagina
const contactWrap = document.getElementById('contactDropdownWrap');
const contactBtn = document.getElementById('contactDropdownBtn');

if (contactWrap && contactBtn) {
  contactBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = contactWrap.classList.toggle('open');
    contactBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#contactDropdownWrap')) {
      contactWrap.classList.remove('open');
      contactBtn.setAttribute('aria-expanded', 'false');
    }
  });
}