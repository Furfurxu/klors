const root = document.documentElement;
const progress = document.querySelector('.page-progress span');
const heroImage = document.querySelector('.hero-image');
const sideLinks = [...document.querySelectorAll('.side-index a')];
const sideIndicator = document.querySelector('.side-line i');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const storedTheme = localStorage.getItem('klors-home-theme');
if (storedTheme) root.dataset.theme = storedTheme;
const themeToggle = document.querySelector('.theme-toggle');
themeToggle?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('klors-home-theme', root.dataset.theme);
});

function updateScroll() {
  const max = root.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  document.querySelector('.site-header')?.classList.toggle('scrolled', scrollY > 18);
  if (!reducedMotion && scrollY < innerHeight * 1.2) {
    heroImage.style.transform = `scale(1.04) translate3d(0, ${scrollY * .09}px, 0)`;
  }
}
addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

document.querySelectorAll('[style*="--delay"]').forEach(el => {
  if (el.classList.contains('reveal')) el.style.transitionDelay = el.style.getPropertyValue('--delay');
});

if (!reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -45px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
}

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const index = sideLinks.findIndex(link => link.dataset.section === entry.target.id);
    if (index < 0) return;
    sideLinks.forEach(link => link.classList.remove('active'));
    sideLinks[index].classList.add('active');
    sideIndicator.style.transform = `translateY(${index * 32}px)`;
  });
}, { rootMargin: '-38% 0px -55%', threshold: 0 });
document.querySelectorAll('[data-observe]').forEach(section => sectionObserver.observe(section));

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  if (open) return closeMenu();
  menuButton.setAttribute('aria-expanded', 'true');
  mobileMenu.setAttribute('aria-hidden', 'false');
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
});
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

if (!reducedMotion && matchMedia('(pointer:fine)').matches) {
  const glow = document.querySelector('.cursor-glow');
  let targetX = innerWidth / 2, targetY = innerHeight / 2;
  let currentX = targetX, currentY = targetY;
  addEventListener('pointermove', event => {
    targetX = event.clientX;
    targetY = event.clientY;
  }, { passive: true });
  const moveGlow = () => {
    currentX += (targetX - currentX) * .09;
    currentY += (targetY - currentY) * .09;
    glow.style.transform = `translate3d(${currentX - 210}px,${currentY - 210}px,0)`;
    requestAnimationFrame(moveGlow);
  };
  moveGlow();

  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .12;
      const y = (event.clientY - rect.top - rect.height / 2) * .18;
      button.style.transform = `translate(${x}px,${y}px)`;
    });
    button.addEventListener('pointerleave', () => button.style.transform = '');
  });
}
