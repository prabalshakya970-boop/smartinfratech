(() => {
  'use strict';

  const WHATSAPP_NUMBER = '9779857046310';
  const $ = (selector) => document.querySelector(selector);

  /* Header: solid background after scrolling, and the mobile menu */
  const header = $('[data-header]');
  const menuToggle = $('[data-menu-toggle]');
  const nav = $('[data-nav]');

  const updateHeader = () => header.classList.toggle('is-solid', window.scrollY > 40);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const setMenu = (open) => {
    header.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };
  menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  /* Hero video: skipped for reduced motion or data saver, smaller file on small screens */
  const video = $('[data-hero-video]');
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  if (!lessMotion && !saveData) {
    const play = () => video.play().catch(() => { /* autoplay blocked: the poster image stays */ });

    video.addEventListener('playing', () => video.classList.add('is-playing'));

    video.src = window.matchMedia('(max-width: 800px)').matches ? video.dataset.srcSmall : video.dataset.srcLarge;

    // Play only while the hero is on screen
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) play(); else video.pause();
    }).observe(video);
  }

  /* Services: the highlight moves down the list on its own. Pointing at a service opens it and pauses;
     a click or tap opens it and stops the movement. Timing is the CSS animation "service-progress",
     so reduced motion (no animation) also means no automatic movement. */
  const services = $('[data-services]');
  const items = [...services.querySelectorAll('.service')];

  const showService = (active) => items.forEach((item) => {
    item.classList.toggle('is-active', item === active);
    item.querySelector('h3 button').setAttribute('aria-expanded', String(item === active));
  });

  items.forEach((item, index) => {
    const title = item.querySelector('h3');
    // Only real mouse movement counts, so scrolling the list under a still pointer changes nothing
    title.addEventListener('pointermove', (event) => {
      const moved = event.movementX || event.movementY;
      if (event.pointerType === 'mouse' && moved && !item.classList.contains('is-active')) showService(item);
    });
    title.addEventListener('click', () => {
      services.classList.remove('is-auto');
      showService(item);
      // On phones the photo card sits above the list: bring it back if it has scrolled off
      if (item.querySelector('.service__panel').getBoundingClientRect().top < header.offsetHeight) services.scrollIntoView();
    });
    title.addEventListener('animationend', () => showService(items[(index + 1) % items.length]));
  });

  showService(items[0]);
  services.classList.add('is-live', 'is-offscreen');
  if (!lessMotion) services.classList.add('is-auto');
  new IntersectionObserver(([entry]) => {
    services.classList.toggle('is-offscreen', !entry.isIntersecting);
  }, { threshold: 0.3 }).observe(services);

  /* FAQs: on phones every answer starts closed, to keep the page short */
  if (window.matchMedia('(max-width: 639px)').matches) {
    document.querySelectorAll('.faqs details[open]').forEach((item) => { item.open = false; });
  }

  /* Service links: fill in the form with the chosen service */
  const form = $('[data-quote-form]');
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      form.elements.service.value = link.dataset.service;
      if (!form.elements.message.value.trim() || form.elements.message.dataset.auto) {
        form.elements.message.value = `I would like to know more about ${link.dataset.topic}.`;
        form.elements.message.dataset.auto = 'true';
      }
    });
  });
  form.elements.message.addEventListener('input', () => { delete form.elements.message.dataset.auto; });

  /* Quote form: opens WhatsApp with the details written out.
     To use email or a CRM later, replace this handler with a request to your server. */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (name) => String(data.get(name) || '').trim();
    const text = [
      'Quote request from the website',
      `Name: ${value('name')}`,
      `Phone: ${value('phone')}`,
      `Service: ${value('service')}`,
      `Site: ${value('location')}`,
      value('message') && `Message: ${value('message')}`
    ].filter(Boolean).join('\n');

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    $('[data-form-status]').textContent = 'WhatsApp should now be open. If it is not, please call +977 9857046310.';
  });

  $('[data-year]').textContent = new Date().getFullYear();
})();
