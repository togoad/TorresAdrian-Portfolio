(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let entryMode = '';
  try {
    entryMode = sessionStorage.getItem('portfolio-v2-entry') || '';
    sessionStorage.removeItem('portfolio-v2-entry');
  } catch (_) {}
  if (!reducedMotion && entryMode === 'zoom') document.documentElement.classList.add('enter-zoom');
  else if (!reducedMotion) document.documentElement.classList.add('enter-page');

  document.querySelectorAll('a[data-transition]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin || target.href === window.location.href) return;
      event.preventDefault();
      const mode = link.dataset.transition === 'zoom' ? 'zoom' : 'page';
      if (reducedMotion) {
        window.location.assign(target.href);
        return;
      }
      try { sessionStorage.setItem('portfolio-v2-entry', mode); } catch (_) {}
      document.documentElement.classList.add(mode === 'zoom' ? 'is-zoom-leaving' : 'is-page-leaving');
      window.setTimeout(() => window.location.assign(target.href), mode === 'zoom' ? 270 : 190);
    });
  });

  const cards = Array.from(document.querySelectorAll('.project-card'));
  const highlightCard = (active) => cards.forEach((card) => {
    card.classList.toggle('is-highlighted', card === active);
    card.classList.toggle('is-muted', Boolean(active) && card !== active);
  });
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => highlightCard(card));
    card.addEventListener('mouseleave', () => {
      if (!card.contains(document.activeElement)) highlightCard(null);
    });
    card.addEventListener('focusin', () => highlightCard(card));
    card.addEventListener('focusout', (event) => {
      if (!card.contains(event.relatedTarget) && !card.matches(':hover')) highlightCard(null);
    });
  });

  const contactForm = document.querySelector('[data-contact-form]');
  contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = document.querySelector('[data-contact-status]');
    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (!status || !submitButton) return;

    status.textContent = 'Enviando mensaje…';
    submitButton.disabled = true;
    try {
      const response = await fetch('https://formsubmit.co/ajax/atorgom3001@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm).entries()))
      });
      const result = await response.json();
      if (!response.ok || result.success !== 'true' && result.success !== true) {
        throw new Error('No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme directamente por correo.');
      }
      status.textContent = 'Mensaje enviado correctamente. Gracias por escribirme.';
      contactForm.reset();
    } catch (error) {
      status.textContent = error.message || 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme directamente por correo.';
    } finally {
      submitButton.disabled = false;
    }
  });

})();
