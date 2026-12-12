document.getElementById('yr').textContent = new Date().getFullYear();
const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
const setOpen = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
