(() => {
  'use strict';
  const root = document.querySelector('#film-grid');
  const collections = [...root.querySelectorAll('.collection')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  root.classList.add('orbit-collections');
  document.querySelector('.filterbar').hidden = true;

  function layout(section) {
    const cards = [...section.querySelectorAll('.film-card')];
    const stage = section.querySelector('.film-grid');
    const open = section === active;
    const width = stage.clientWidth;
    const columns = width < 550 ? 2 : width < 850 ? 3 : 4;
    const gap = width < 550 ? 18 : 32;
    const cellWidth = (width - gap * (columns - 1)) / columns;
    const rowHeight = width < 550 ? 200 : 245;
    stage.style.height = open ? `${Math.ceil(cards.length / columns) * rowHeight + 24}px` : '230px';
    cards.forEach((card, i) => {
      const button = card.querySelector('button');
      const ratio = button.style.getPropertyValue('--film-ratio').split('/').map(Number);
      const aspect = ratio[0] / ratio[1];
      const maxHeight = rowHeight - 38;
      const cardWidth = open ? Math.min(cellWidth, maxHeight * aspect) : 72;
      const cardHeight = cardWidth / aspect;
      const angle = i / cards.length * Math.PI * 2 - Math.PI / 2;
      const x = open ? (i % columns) * (cellWidth + gap) + cellWidth / 2 : width / 2 + Math.cos(angle) * 75;
      const y = open ? Math.floor(i / columns) * rowHeight + rowHeight / 2 : 115 + Math.sin(angle) * 60;
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
      card.style.setProperty('--tilt', `${open ? Math.sin(i * 2.3) * 4 : Math.cos(angle) * 12}deg`);
      card.style.width = `${cardWidth}px`;
      card.style.height = `${cardHeight}px`;
      card.style.setProperty('--delay', `${i * 25}ms`);
      button.tabIndex = open ? 0 : -1;
      button.inert = !open;
    });
  }
  function toggle(section) {
    active = active === section ? null : section;
    root.classList.toggle('has-open', !!active);
    collections.forEach(item => {
      const open = item === active;
      item.classList.toggle('is-open', open);
      item.querySelector('.orbit-trigger').setAttribute('aria-expanded', String(open));
      item.querySelector('.orbit-hint').textContent = open ? 'TAP OUTSIDE TO GATHER' : 'TAP TO EXPLORE';
      layout(item);
    });
    document.dispatchEvent(new Event('collectionschange'));
    if (active) active.scrollIntoView({behavior: motion.matches ? 'instant' : 'smooth', block:'start'});
  }
  collections.forEach((section, index) => {
    const title = section.querySelector('h3');
    const stage = section.querySelector('.film-grid');
    stage.id = `orbit-stage-${index}`;
    const trigger = document.createElement('button');
    trigger.className = 'orbit-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', stage.id);
    trigger.innerHTML = `<span class="orbit-number">0${index + 1} / COLLECTION</span><span class="orbit-title">${section.dataset.genre}</span><span class="orbit-hint">TAP TO EXPLORE</span>`;
    section.querySelector('.collection-head').hidden = true;
    section.prepend(trigger);
    trigger.addEventListener('click', () => toggle(section));
    stage.addEventListener('click', event => { if (section !== active) {event.stopPropagation();toggle(section);} });
    section.addEventListener('pointermove', event => {
      if (motion.matches || event.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      section.style.setProperty('--rx', `${-(event.clientY - rect.top - rect.height / 2) / rect.height * 8}deg`);
      section.style.setProperty('--ry', `${(event.clientX - rect.left - rect.width / 2) / rect.width * 10}deg`);
    }, {passive:true});
    section.addEventListener('pointerleave', () => {section.style.setProperty('--rx','0deg');section.style.setProperty('--ry','0deg');});
    layout(section);
  });
  document.dispatchEvent(new Event('collectionschange'));
  document.addEventListener('click', event => {
    if (!active || event.target.closest('.orbit-trigger, .film-card, dialog')) return;
    toggle(active);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active && !document.querySelector('dialog[open]')) {
      const trigger = active.querySelector('.orbit-trigger'); toggle(active);trigger.focus();
    }
  });
  new ResizeObserver(() => collections.forEach(layout)).observe(root);

  const spotlight = document.querySelector('#spotlight');
  if (spotlight) {
    let pending = false;
    const update = () => {
      pending = false;
      const rect = spotlight.getBoundingClientRect();
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight * .85)));
      spotlight.style.setProperty('--reveal', progress);
    };
    const schedule = () => {if (!pending) {pending = true;requestAnimationFrame(update);}};
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
  }
})();
