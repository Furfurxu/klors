const root = document.documentElement;
const body = document.body;
const header = document.querySelector('.site-header');
const progressBar = document.querySelector('.reading-progress span');
const glow = document.querySelector('.cursor-glow');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme
const savedTheme = localStorage.getItem('field-notes-theme');
if (savedTheme) root.dataset.theme = savedTheme;
document.querySelector('.theme-toggle').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('field-notes-theme', root.dataset.theme);
});

// Header and page progress
let previousScroll = window.scrollY;
const updateScrollUI = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
  header.classList.toggle('scrolled', y > 18);
  header.classList.toggle('header-hidden', y > previousScroll && y > 420 && !body.classList.contains('menu-open'));
  previousScroll = y;
};
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

// Mobile menu
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const closeMenu = () => {
  menuButton.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  mobileMenu.classList.remove('open');
  body.classList.remove('menu-open');
};
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  if (isOpen) return closeMenu();
  menuButton.setAttribute('aria-expanded', 'true');
  mobileMenu.setAttribute('aria-hidden', 'false');
  mobileMenu.classList.add('open');
  body.classList.add('menu-open');
});
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

// Scroll reveal
document.querySelectorAll('[data-delay]').forEach(el => el.style.setProperty('--delay', `${el.dataset.delay}ms`));
if (!reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -45px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
}

// Cursor-follow ambient light
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  let targetX = innerWidth / 2, targetY = innerHeight / 2, currentX = targetX, currentY = targetY;
  window.addEventListener('pointermove', event => { targetX = event.clientX; targetY = event.clientY; }, { passive: true });
  const moveGlow = () => {
    currentX += (targetX - currentX) * .09;
    currentY += (targetY - currentY) * .09;
    glow.style.transform = `translate3d(${currentX - 180}px, ${currentY - 180}px, 0)`;
    requestAnimationFrame(moveGlow);
  };
  moveGlow();
}

// Small magnetic interaction
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .14;
      const y = (event.clientY - rect.top - rect.height / 2) * .18;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener('pointerleave', () => button.style.transform = '');
  });

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const rx = ((event.clientY - rect.top) / rect.height - .5) * -3;
      const ry = ((event.clientX - rect.left) / rect.width - .5) * 3;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });
}

// Article filters
const filterButtons = document.querySelectorAll('.filter-button');
const cards = document.querySelectorAll('.article-card');
filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  cards.forEach(card => card.classList.add('filtering'));
  window.setTimeout(() => {
    cards.forEach(card => {
      card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      card.classList.remove('filtering');
    });
  }, reduceMotion ? 0 : 220);
}));

// Search command palette
const articles = [
  { id: 'stm32', title: '第一次点亮 STM32：从时钟树到 GPIO 的完整思路', category: '单片机 · 2026.08.08' },
  { id: 'pointer', title: '指针终于不再“指哪打哪”', category: 'C 语言 · 2026.08.01' },
  { id: 'i2c', title: 'I²C 总线：两根线上的默契', category: '通信协议 · 2026.07.24' },
  { id: 'growth', title: '大三了，我决定认真记录那些“还不会”的时刻', category: '大学成长 · 2026.07.12' },
  { id: 'makefile', title: '写给新手的 Makefile', category: 'Linux · 2026.06.28' },
  { id: 'scope', title: '示波器到底在看什么？', category: '调试 · 2026.06.16' }
];
const searchDialog = document.querySelector('.search-dialog');
const searchInput = searchDialog.querySelector('input');
const searchResults = searchDialog.querySelector('.search-results');
let selectedResult = 0;

function renderResults(query = '') {
  const keyword = query.trim().toLowerCase();
  const filtered = articles.filter(article => `${article.title}${article.category}`.toLowerCase().includes(keyword));
  selectedResult = Math.min(selectedResult, Math.max(filtered.length - 1, 0));
  if (!filtered.length) {
    searchResults.innerHTML = '<p class="search-empty">没有找到相关记录，换个关键词试试。</p>';
    return;
  }
  searchResults.innerHTML = filtered.map((article, index) => `<button class="search-item ${index === selectedResult ? 'active' : ''}" type="button" data-article="${article.id}"><div><b>${article.title}</b><small>${article.category}</small></div><span>↗</span></button>`).join('');
  searchResults.querySelectorAll('.search-item').forEach(item => item.addEventListener('click', () => {
    searchDialog.close();
    openArticle(item.dataset.article);
  }));
}
function openSearch() {
  renderResults();
  searchDialog.showModal();
  window.setTimeout(() => searchInput.focus(), 30);
}
document.querySelector('.search-trigger').addEventListener('click', openSearch);
document.querySelector('.dialog-close').addEventListener('click', () => searchDialog.close());
searchInput.addEventListener('input', () => renderResults(searchInput.value));
searchInput.addEventListener('keydown', event => {
  const items = [...searchResults.querySelectorAll('.search-item')];
  if (event.key === 'ArrowDown') { event.preventDefault(); selectedResult = Math.min(selectedResult + 1, items.length - 1); renderResults(searchInput.value); }
  if (event.key === 'ArrowUp') { event.preventDefault(); selectedResult = Math.max(selectedResult - 1, 0); renderResults(searchInput.value); }
  if (event.key === 'Enter' && items[selectedResult]) items[selectedResult].click();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); openSearch(); }
});
searchDialog.addEventListener('click', event => { if (event.target === searchDialog) searchDialog.close(); });

// Article previews; replace these with real article pages later.
const articleDialog = document.querySelector('.article-dialog');
const articleContent = articleDialog.querySelector('.article-dialog-content');
const articleCopy = {
  stm32: ['单片机 · 8 MIN', '第一次点亮 STM32：从时钟树到 GPIO 的完整思路', '点亮一颗 LED 也许只需要几行代码，但理解复位时钟控制、GPIO 工作模式和寄存器之间的关系，才是嵌入式学习真正的开始。'],
  pointer: ['C 语言 · 6 MIN', '指针终于不再“指哪打哪”', '如果把内存想成一排有编号的储物柜，指针保存的并不是物品，而是柜门上的编号。顺着这个模型，数组、字符串与二级指针会清楚很多。'],
  i2c: ['通信协议 · 7 MIN', 'I²C 总线：两根线上的默契', 'SCL 负责节拍，SDA 负责信息。在起始与停止之间，主机、从机、地址和应答共同完成了一次井然有序的对话。'],
  growth: ['大学成长 · 5 MIN', '大三了，我决定认真记录那些“还不会”的时刻', '真正值得留下的，不只是项目完成的截图，还有调试到凌晨仍然不明白的那个问题，以及第二天突然想通时的开心。'],
  makefile: ['Linux · 6 MIN', '写给新手的 Makefile', '从 gcc main.c -o main 开始，把编译、链接、依赖和增量构建拆开看，Makefile 其实是一份关于项目如何被构建的说明书。'],
  scope: ['调试 · 7 MIN', '示波器到底在看什么？', '万用表给你一个数，示波器给你一段时间。电压如何变化、边沿是否干净、通信是否如预期，都能在这条时间轴上找到答案。']
};
function openArticle(id) {
  const copy = articleCopy[id] || articleCopy.stm32;
  articleContent.innerHTML = `<div class="article-meta"><span>${copy[0]}</span><span>LEARNING LOG</span></div><h2 id="article-dialog-title">${copy[1]}</h2><p class="lead">${copy[2]}</p><p class="preview-note">这是首页中的文章预览。后续可以把这里接入 Markdown 或独立文章页面，继续扩展成完整博客系统。</p>`;
  articleDialog.showModal();
}
document.querySelectorAll('[data-article]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); openArticle(link.dataset.article); }));
document.querySelector('.article-close').addEventListener('click', () => articleDialog.close());
articleDialog.addEventListener('click', event => { if (event.target === articleDialog) articleDialog.close(); });

// Keyboard activation for cards
cards.forEach(card => card.addEventListener('keydown', event => {
  if (event.key === 'Enter') card.querySelector('[data-article]')?.click();
}));

// Floating section index
const embeddedIndexLinks = [...document.querySelectorAll('.embedded-side-index a')];
const embeddedIndexIndicator = document.querySelector('.embedded-side-line i');
if (embeddedIndexLinks.length && embeddedIndexIndicator) {
  const embeddedSectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const index = embeddedIndexLinks.findIndex(link => link.dataset.section === entry.target.id);
      if (index < 0) return;
      embeddedIndexLinks.forEach(link => link.classList.remove('active'));
      embeddedIndexLinks[index].classList.add('active');
      embeddedIndexIndicator.style.transform = `translateY(${index * 32}px)`;
    });
  }, { rootMargin: '-38% 0px -55%', threshold: 0 });
  document.querySelectorAll('[data-observe]').forEach(section => embeddedSectionObserver.observe(section));
}
