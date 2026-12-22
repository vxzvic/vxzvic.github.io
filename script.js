// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', false);
}));

// Nav background on scroll
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll (staggered)
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 80}ms`;
    el.classList.add('in');
    setTimeout(() => (el.style.transitionDelay = ''), 900);
    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Active nav link
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...navLinks.querySelectorAll('a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    let id = entry.target.id;
    if (id === 'contact') return;
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => spy.observe(s));

// Counters
const counters = document.querySelectorAll('[data-count]');
const countIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target, target = +el.dataset.count, suffix = el.dataset.suffix || '';
    const dur = 1200, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
});
counters.forEach(c => countIO.observe(c));

// Cursor-follow shine on glass cards
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Category chips: highlight the category in view
const chips = [...document.querySelectorAll('.filters .chip')];
const catIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  chips.forEach(c => {
    const on = c.getAttribute('href') === '#' + e.target.id;
    c.classList.toggle('active', on);
    if (on) { const bar = c.parentElement; bar.scrollTo({ left: c.offsetLeft - bar.clientWidth / 2 + c.clientWidth / 2, behavior: 'smooth' }); }
  });
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('.work-cat').forEach(c => catIO.observe(c));
const works = [...document.querySelectorAll('.work')];

// Lightbox
const lb = document.getElementById('lightbox');
document.body.appendChild(lb); // keep the viewer above the fixed header
const lbImg = lb.querySelector('img');
const lbVid = lb.querySelector('.lb-video');
const lbCap = lb.querySelector('figcaption');
let current = 0;
let group = works;
const visibleWorks = () => group;
function openLb(i) {
  const list = visibleWorks();
  current = (i + list.length) % list.length;
  const w = list[current], img = w.querySelector('img'), vid = w.querySelector('video');
  if (vid) {
    lbImg.hidden = true; lbImg.removeAttribute('src');
    lbVid.hidden = false; lbVid.poster = vid.poster;
    if (lbVid.getAttribute('src') !== vid.dataset.src) lbVid.src = vid.dataset.src;
    lbVid.setAttribute('aria-label', vid.getAttribute('aria-label'));
    lbVid.play().catch(() => {});
  } else {
    lbVid.pause(); lbVid.hidden = true; lbVid.removeAttribute('src'); lbVid.load();
    lbImg.hidden = false; lbImg.src = img.src; lbImg.alt = img.alt;
  }
  lbCap.innerHTML = `${w.querySelector('b').textContent}<small>${w.querySelector('small').textContent}</small>`;
  lb.classList.remove('single');
  lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeLb() { lb.classList.remove('single'); lbVid.pause(); lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
works.forEach(w => {
  if (w.classList.contains('has-video')) return; // website previews link straight to the live site
  w.tabIndex = 0;
  const open = () => { group = [...w.closest('.work-cat').querySelectorAll('.work')].filter(x => !x.closest('[hidden]') && !x.classList.contains('has-video')); openLb(group.indexOf(w)); };
  w.addEventListener('click', e => { if (!e.target.closest('.visit')) open(); });
  w.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
});
lb.querySelector('.lb-close').addEventListener('click', closeLb);
lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); openLb(current - 1); });
lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); openLb(current + 1); });
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (lb.classList.contains('single')) { if (e.key === 'Escape') closeLb(); return; }
  if (e.key === 'ArrowLeft') openLb(current - 1);
  if (e.key === 'ArrowRight') openLb(current + 1);
});

// Copy email
const emailBtn = document.getElementById('emailCopy');
emailBtn.addEventListener('click', async () => {
  const label = emailBtn.querySelector('span');
  try { await navigator.clipboard.writeText('victorlacanienta2@gmail.com'); label.textContent = 'Copied!'; }
  catch { label.textContent = 'Select & copy'; }
  setTimeout(() => (label.textContent = 'Copy'), 1800);
});

// Subtle parallax on portrait
const visual = document.querySelector('.hero-visual');
if (visual && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const frame = visual.querySelector('.portrait');
  window.addEventListener('pointermove', (e) => {
    const x = (e.clientX / innerWidth - 0.5) * 10;
    const y = (e.clientY / innerHeight - 0.5) * 10;
    frame.style.transform = `perspective(900px) rotateY(${x * 0.6}deg) rotateX(${-y * 0.6}deg)`;
  }, { passive: true });
}

// Website previews: still until hovered, then scroll through the site.
// Touch screens and reduced-motion users see the still preview; tapping opens the site.
(() => {
  const vids = document.querySelectorAll('video.site-video');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!vids.length || !canHover || reduce) return;
  const load = v => { if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; } };
  // Fetch each video shortly before it scrolls into view so hover starts instantly
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }
    }), { rootMargin: '400px 0px' });
    vids.forEach(v => io.observe(v));
  }
  vids.forEach(v => {
    const card = v.closest('.work');
    const start = () => { load(v); v.play().catch(() => {}); };
    const stop = () => { v.pause(); try { v.currentTime = 0; } catch (_) {} };
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focusin', start);
    card.addEventListener('focusout', stop);
  });
})();

// "Show all" toggle for curated galleries
document.querySelectorAll('.show-more').forEach(btn => {
  const gallery = document.getElementById(btn.getAttribute('aria-controls'));
  const extras = [...gallery.querySelectorAll('.poster-extra')];
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    extras.forEach(r => { r.hidden = !open; r.classList.toggle('is-revealed', open); });
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.textContent = (open ? btn.dataset.less : btn.dataset.more) + ' ';
    if (!open) gallery.closest('.work-cat').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Video editing reels: only one plays at a time
document.querySelectorAll('video.reel-video').forEach(v => {
  v.addEventListener('play', () => {
    document.querySelectorAll('video.reel-video').forEach(o => { if (o !== v) o.pause(); });
  });
});

// Experience cards: bullet details hidden until "Show more"
document.querySelectorAll('.t-more').forEach(btn => {
  const list = document.getElementById(btn.getAttribute('aria-controls'));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    list.hidden = !open;
    list.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.textContent = open ? 'Show less ' : 'Show more ';
  });
});

// Certificates: open the certificate image in the viewer
document.querySelectorAll('.cert.has-cert').forEach(card => {
  const show = () => {
    lbVid.pause(); lbVid.hidden = true; lbVid.removeAttribute('src');
    lbImg.hidden = false; lbImg.src = card.dataset.cert; lbImg.alt = card.dataset.title + ' certificate';
    lbCap.innerHTML = `${card.dataset.title}<small>${card.dataset.meta}</small>`;
    lb.classList.add('open', 'single'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  card.addEventListener('click', e => { if (!e.target.closest('.cert-verify')) show(); });
  card.addEventListener('keydown', e => { if (e.target !== card) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
});
