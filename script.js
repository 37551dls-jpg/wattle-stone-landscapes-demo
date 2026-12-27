// Ironbark Plumbing — demo site behaviour

// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
}

// Header shadow + mobile call bar appear once the visitor scrolls
const header = document.querySelector('.header');
const mobileCall = document.querySelector('.mobile-call');
const onScroll = () => {
  const y = window.scrollY;
  header?.classList.toggle('scrolled', y > 10);
  mobileCall?.classList.toggle('show', y > 400);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade elements in as they scroll into view
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

// Footer year
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

// Quote forms: validate, then show a success message.
// DEMO ONLY: nothing is sent anywhere. For a real client, point the form's
// action at a form service (e.g. Formspree, Netlify Forms) or their own backend.
document.querySelectorAll('form[data-quote-form]').forEach(form => {
  const success = form.parentElement.querySelector('.form-success');

  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    phone: v => /^(\+?61|0)[2-478](\s?\d){8}$/.test(v.replace(/[\s()-]/g, '')) || 'Please enter a valid Australian phone number.',
    email: v => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.',
    suburb: v => v.trim().length >= 2 || 'Please enter your suburb.',
    service: v => v !== '' || 'Please choose a service.',
  };

  const check = input => {
    const rule = rules[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest('.field');
    const err = field.querySelector('.error');
    if (result === true) { field.classList.remove('invalid'); return true; }
    field.classList.add('invalid');
    if (err) err.textContent = result;
    return false;
  };

  form.querySelectorAll('input, select, textarea').forEach(input => {
    input.addEventListener('blur', () => check(input));
    input.addEventListener('input', () => {
      if (input.closest('.field')?.classList.contains('invalid')) check(input);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const inputs = [...form.querySelectorAll('input, select, textarea')];
    const allValid = inputs.map(check).every(Boolean);
    if (!allValid) {
      form.querySelector('.invalid input, .invalid select, .invalid textarea')?.focus();
      return;
    }
    const name = form.elements.name.value.trim().split(' ')[0];
    if (success) {
      success.querySelector('[data-name]').textContent = name;
      form.style.display = 'none';
      form.parentElement.querySelectorAll('[data-hide-on-success]').forEach(el => { el.style.display = 'none'; });
      success.classList.add('show');
      success.focus();
    }
  });
});
