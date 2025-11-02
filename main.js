document.addEventListener('DOMContentLoaded', function(){
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav){
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Simple form enhancement: mark required fields and announce errors
  document.querySelectorAll('form[novalidate]')?.forEach((form) => {
    form.addEventListener('submit', (e) => {
      const invalid = form.querySelector(':invalid');
      if (invalid){
        e.preventDefault();
        invalid.focus();
      }
    });
  });
});


