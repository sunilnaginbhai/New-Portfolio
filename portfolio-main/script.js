'use strict';

const root = document.documentElement;
const header = document.querySelector('.header');
const menu = header.querySelector('.menu');
const navLinks = [...header.querySelectorAll('nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const theme = header.querySelector('.theme');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

function updateTheme() {
  const dark = root.dataset.theme !== 'light';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  theme.textContent = dark ? 'Light mode' : 'Dark mode';
  theme.title = label;
  theme.setAttribute('aria-label', label);
  document.querySelector('meta[name="theme-color"]').content = dark ? '#171816' : '#f7f4eb';
}

theme.hidden = false;
updateTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme !== 'light' ? 'light' : 'dark';
  updateTheme();
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch { /* Keep the theme for this page load. */ }
});

menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'Menu';
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
matchMedia('(max-width: 850px)').addEventListener('change', closeMenu);

// Only collapse the gallery after its controls are available.
const projects = [...document.querySelectorAll('.project')];
const filters = document.querySelector('.filters');
const more = document.querySelector('.more');
const limit = 3;
let category = 'featured';

function renderProjects() {
  const expanded = category === 'all';
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  let count = 0;
  projects.forEach((project, index) => {
    const visible = category === 'featured'
      ? index < limit
      : expanded || project.dataset.category.split(' ').includes(category);
    project.hidden = !visible;
    if (visible) count++;
  });
  more.hidden = !['all', 'featured'].includes(category) || projects.length <= limit;
  more.setAttribute('aria-expanded', String(expanded));
  more.textContent = expanded ? 'Show fewer projects' : 'Show all ' + projects.length + ' projects';
  document.querySelector('#results').textContent = count + ' projects shown';
  requestAnimationFrame(updateNavigation);
}

filters.hidden = false;
filters.addEventListener('click', event => {
  const choice = event.target.closest('[data-filter]');
  if (!choice) return;
  category = choice.dataset.filter;
  renderProjects();
});

more.addEventListener('click', () => {
  const expanded = category === 'featured';
  category = expanded ? 'all' : 'featured';
  renderProjects();
  const target = expanded ? projects[limit] : document.querySelector('#work');
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
});

let activeIndex = -1;
function updateNavigation() {
  const marker = Math.min(240, innerHeight * .35);
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= marker) index = i;
  });
  if (scrollY + innerHeight >= root.scrollHeight - 2) index = sections.length - 1;
  if (index === activeIndex) return;
  activeIndex = index;
  navLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
renderProjects();
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', updateNavigation);

const copy = document.querySelector('.email button');
const email = document.querySelector('.email a');
const feedback = document.querySelector('#feedback');
let clearFeedback;
copy.hidden = false;
copy.addEventListener('click', async () => {
  clearTimeout(clearFeedback);
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    feedback.textContent = 'Email selected. Use Copy to save it.';
  }
  clearFeedback = setTimeout(() => { feedback.textContent = ''; }, 3500);
});

const clock = document.querySelector('.byline time');
const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit'
});
function tick() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = localTime.format(now);
  clock.hidden = false;
  setTimeout(tick, 60000 - Date.now() % 60000);
}
tick();

// Keep content visible if an observer is unavailable or a reveal is interrupted.
if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.project, .split, .certificates, .contact')
    .forEach(element => observer.observe(element));
}
