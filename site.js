document.getElementById('yr').textContent = new Date().getFullYear();
const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
const setOpen = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });

// Headings are written in and photos are stuck down as they scroll into view.
// The class is set in the page head only when motion is allowed; without it everything is simply visible.
if (document.documentElement.classList.contains('js-anim')) {
  window.rcafAnim = true;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.hand, .prose h2, .glued, .gallery a').forEach(el => io.observe(el));
}
