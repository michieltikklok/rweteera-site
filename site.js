document.getElementById('yr').textContent = new Date().getFullYear();
const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
const setOpen = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });

// As each scrolls into view: pen headings are written in, body text fades in
// (see style.css), and photos are stuck down. The class is set in the page head only when motion is
// allowed; without it, or if anything here fails, everything is simply visible.
if (document.documentElement.classList.contains('js-anim')) {
  window.rcafAnim = true;
  try {
    const written = [...document.querySelectorAll('.paper p:not(.act), .paper h3, .paper li, .paper .hand, .prose h2')]
      .filter(el => !(el.matches('li') && (el.parentElement.closest('li') || el.closest('.programs'))));
    // Reveal one block: a clip region grows left to right along each line in turn.
    const write = (el, delay) => {
      el.classList.add('in');
      if (!el.animate) return 0;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 30;
      const n = Math.max(1, Math.round(el.offsetHeight / lh));
      const per = Math.min(700, 1000 / n), pad = lh * 0.3, frames = [];
      for (let i = 0; i < n; i++) {
        const top = -pad, y0 = i ? i * lh : top, y1 = (i + 1) * lh + (i === n - 1 ? pad : 0);
        const poly = x => `polygon(-3% ${top}px, 103% ${top}px, 103% ${y0}px, ${x} ${y0}px, ${x} ${y1}px, -3% ${y1}px)`;
        frames.push({ clipPath: poly('-3%'), offset: i / n }, { clipPath: poly('103%'), offset: (i + 1) / n });
      }
      el.animate(frames, { duration: n * per, delay, fill: 'backwards', easing: 'ease-out' });
      return n * per;
    };
    const io = new IntersectionObserver(entries => {
      let delay = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.matches('.glued, .gallery a')) { e.target.classList.add('in'); return; }
        if (e.target.matches('.hand, .prose h2')) write(e.target, delay);
        else { e.target.style.transitionDelay = delay + 'ms'; e.target.classList.add('in'); }
        delay = Math.min(delay + 70, 420);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    written.forEach(el => io.observe(el));
    document.querySelectorAll('.glued, .gallery a').forEach(el => io.observe(el));
  } catch (err) { document.documentElement.className = ''; }
}
