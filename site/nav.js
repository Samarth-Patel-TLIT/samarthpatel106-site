(() => {
  'use strict';
  // Shared by the homepage and the case study pages.
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  const isOpen = () => nav.classList.contains('open');
  function show(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => show(!isOpen()));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) show(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { show(false); menu.focus(); }
  });
  nav.addEventListener('focusout', e => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== menu) show(false);
  });
  document.addEventListener('focusin', e => {
    if(isOpen() && !menu.contains(e.target) && !nav.contains(e.target)) show(false);
  });
  // Runs before a dialog opens, so closing it returns focus to a visible control.
  nav.addEventListener('click', e => {
    if (isOpen() && e.target.closest('button')) { show(false); menu.focus(); }
  }, true);

  // Mark the section in the middle of the screen.
  const links = new Map();
  for (const link of nav.querySelectorAll('a[href^="#"]')) {
    const section = document.querySelector(link.hash);
    if (section) links.set(section, link);
  }
  if (!links.size || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) links.get(target).setAttribute('aria-current', 'true');
      else links.get(target).removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54% 0px' });
  for (const section of links.keys()) observer.observe(section);
})();

// Direct film links are deliberate play requests. Keep native controls if autoplay is unavailable.
if (location.hash === '#video') {
  document.querySelector('#video video')?.play().catch(()=>{});
}
