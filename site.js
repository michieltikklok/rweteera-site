document.getElementById('yr').textContent = new Date().getFullYear();
const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
const setOpen = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });

// As each scrolls into view: all text on the ruled pages is written in, line by
// line and left to right, and photos are stuck down. The class is set in the page head only when motion is
// allowed; without it, or if anything here fails, everything is simply visible.
if (document.documentElement.classList.contains('js-anim')) {
  window.rcafAnim = true;
  try {
    const written = [...document.querySelectorAll('.paper p:not(.act), .paper h3, .paper li, .paper .hand, .prose h2')]
      .filter(el => !(el.matches('li') && (el.parentElement.closest('li') || el.closest('.programs'))));
    // Reveal one block: a clip region grows left to right along each line in turn.
    const write = (el, delay, k) => {
      el.classList.add('in');
      if (!el.animate) return 0;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 30;
      const n = Math.max(1, Math.round(el.offsetHeight / lh));
      const head = el.matches('.hand, .prose h2');
      const per = (head ? Math.min(420, 760 / n) : Math.min(200, 1600 / n)) / k, pad = lh * 0.3, frames = [];
      for (let i = 0; i < n; i++) {
        const top = -pad, y0 = i ? i * lh : top, y1 = (i + 1) * lh + (i === n - 1 ? pad : 0);
        const poly = x => `polygon(-3% ${top}px, 103% ${top}px, 103% ${y0}px, ${x} ${y0}px, ${x} ${y1}px, -3% ${y1}px)`;
        frames.push({ clipPath: poly('-3%'), offset: i / n }, { clipPath: poly('103%'), offset: (i + 1) / n });
      }
      // One-line headings use the simpler inset() shape, which every browser animates smoothly.
      const one = [{ clipPath: 'inset(-30% 103% -30% -3%)' }, { clipPath: 'inset(-30% -3% -30% -3%)' }];
      el.animate(n === 1 ? one : frames, { duration: n * per, delay, fill: 'backwards', easing: 'linear' });
      return n * per;
    };
    // Everything waiting to appear goes through one queue, revealed strictly top to
    // bottom (then left to right). Each one starts only when the one before it has
    // fully finished. A long queue (fast scrolling) runs faster, still one at a time.
    const waiting = new Set([...written, ...document.querySelectorAll('.glued, .gallery a')]);
    const pending = new Set();
    let timer = null;
    // Position on the page ignoring tilt and other transforms, so photos in one row tie.
    const place = el => { let t = 0, l = 0; for (let n = el; n; n = n.offsetParent) { t += n.offsetTop; l += n.offsetLeft; } return [t, l]; };
    const first = () => {
      let best = null, bp = null;
      pending.forEach(el => { const p = place(el); if (!best || p[0] - bp[0] < 0 || (p[0] === bp[0] && p[1] < bp[1])) { best = el; bp = p; } });
      return [best, bp];
    };
    const reveal = el => {
      const k = Math.min(4, Math.max(1, pending.size / 4));
      if (!el.matches('.glued, .gallery a')) return write(el, 0, k);   // all text is written in
      const d = 420 / k;                                               // photos are stuck down
      el.style.setProperty('--d', d + 'ms');
      el.classList.add('in');
      return d;
    };
    const tick = () => {
      timer = null;
      while (pending.size) {
        // Anything still hidden on screen that sits before the next one goes first.
        const np = first()[1];
        waiting.forEach(el => {
          if (pending.has(el)) return;
          const p = place(el);
          if (p[0] < np[0] || (p[0] === np[0] && p[1] < np[1])) {
            const r = el.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight) pending.add(el);
          }
        });
        const next = first()[0];
        pending.delete(next); waiting.delete(next); io.unobserve(next);
        // Already scrolled out of sight: show it at once and spend no time on it.
        const r = next.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) { next.classList.add('in'); continue; }
        timer = setTimeout(tick, reveal(next));
        return;
      }
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting && waiting.has(e.target)) pending.add(e.target); });
      if (!timer) tick();
    }, { rootMargin: '0px 0px -8% 0px' });
    waiting.forEach(el => io.observe(el));
  } catch (err) { document.documentElement.className = ''; }
}
