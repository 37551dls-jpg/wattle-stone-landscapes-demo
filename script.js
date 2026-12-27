// Wattle & Stone Landscapes — "the garden journal" behaviour

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Menu
const menu = $('.menu'), head = $('.head');
menu?.addEventListener('click', () => {
  const open = head.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});

// Reveal: fades and image wipes
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
}), { threshold: .15 }) : null;
$$('.fade, .wipe').forEach(el => io ? io.observe(el) : el.classList.add('on'));
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// Slow parallax on the feature photo
const feat = $('.feature img');
if (feat && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('scroll', () => {
    const y = Math.min(scrollY, innerHeight);
    feat.style.transform = `translateY(${y * 0.18}px)`;
  }, { passive: true });
}

// Before / after
$$('.ba').forEach(c => {
  const r = $('input', c);
  const set = () => c.style.setProperty('--pos', r.value + '%');
  r.addEventListener('input', set); set();
});

// Garden style finder
const styles = {
  coastal: { img: '1772553319772-ccaa832c786b', alt: 'Coastal garden beside the sea', text: 'Salt-tolerant natives, gravel paths and grasses that move in the sea breeze. Low water, low fuss, very bayside.', budget: '$25k – $60k' },
  courtyard: { img: '1715372389153-7bed24e232da', alt: 'Paved courtyard garden with potted trees', text: 'Paving, potted trees and a single feature tree. Made for small blocks and townhouses, easy to keep tidy.', budget: '$15k – $40k' },
  family: { img: '1656646549633-80ad4bd2ab40', alt: 'Timber deck with outdoor furniture', text: 'A deck for eating outside, tough lawn for the kids, and shade where it matters. Built to be used every day.', budget: '$35k – $80k' },
  cottage: { img: '1612806527197-42af2b64884a', alt: 'Stone path through a cottage garden with roses', text: 'Layered planting, roses and a meandering stone path. Romantic, abundant and full of seasonal change.', budget: '$20k – $50k' },
};
const fImg = $('#finder-img'), fText = $('#finder-text'), fBudget = $('#finder-budget'), fLink = $('#finder-link');
$$('.styles-list button').forEach(b => b.addEventListener('click', () => {
  const key = b.dataset.style, s = styles[key]; if (!s) return;
  $$('.styles-list button').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
  fImg.classList.add('fading');
  setTimeout(() => {
    fImg.src = `https://images.unsplash.com/photo-${s.img}?auto=format&fit=crop&w=1200&q=80`;
    fImg.alt = s.alt;
    fImg.onload = () => fImg.classList.remove('fading');
    setTimeout(() => fImg.classList.remove('fading'), 900);
  }, 250);
  fText.textContent = s.text;
  fBudget.textContent = s.budget;
  fLink.href = `contact.html?style=${key}`;
  fLink.textContent = `Talk to us about a ${b.firstChild.textContent.trim().toLowerCase()} garden`;
}));

// Consultation form
const form = $('#consult');
if (form) {
  const style = new URLSearchParams(location.search).get('style');
  const pre = style && form.querySelector(`input[name="style"][value="${style}"]`);
  if (pre) pre.checked = true;
  const rules = {
    name: v => v.trim().length >= 2 || 'Please add your name.',
    phone: v => /^(\+?61|0)[2-478]\d{8}$/.test(v.replace(/[\s()-]/g, '')) || 'Please add an Australian phone number.',
    suburb: v => v.trim().length >= 2 || 'Please add your suburb.',
  };
  const check = el => {
    const rule = rules[el.name]; if (!rule) return true;
    const r = rule(el.value), f = el.closest('.f');
    f.classList.toggle('bad', r !== true);
    if (r !== true) f.querySelector('.err').textContent = r;
    return r === true;
  };
  const fields = $$('input[name=name], input[name=phone], input[name=suburb]', form);
  fields.forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => el.closest('.f').classList.contains('bad') && check(el));
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!fields.map(check).every(Boolean)) { form.querySelector('.bad input')?.focus(); return; }
    // DEMO ONLY: nothing is sent. Connect to Netlify Forms or similar for a real client.
    $('#t-name').textContent = form.elements.name.value.trim().split(' ')[0];
    form.hidden = true;
    const t = $('#thanks'); t.classList.add('show'); t.focus();
  });
}
