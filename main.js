(function () {
  const D = PORTFOLIO;
  const $ = (id) => document.getElementById(id);

  // Small helper: build elements safely (text is never parsed as HTML)
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v);
    });
    kids.flat().forEach((k) => k && n.append(k));
    return n;
  }
  const chips = (items) => el('div', { class: 'chips' }, items.map((t) => el('span', { class: 'chip', text: t })));

  // Page text
  document.title = `${D.name} | ${D.role}`;
  $('brandName').textContent = D.name;
  $('heroHello').textContent = D.hello + ' 👋';
  $('heroName').textContent = D.name;
  $('heroIntro').textContent = D.intro;
  $('heroPhoto').src = D.photo;
  $('heroPhoto').alt = `Portrait of ${D.name}`;
  $('footerText').textContent = `© ${new Date().getFullYear()} ${D.name}. Built with HTML, CSS and JavaScript.`;

  // Typing effect for the role (static text if reduced motion is on)
  const roleEl = $('heroRole');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) roleEl.textContent = D.role;
  else { let i = 0; (function type() { roleEl.textContent = D.role.slice(0, ++i); if (i < D.role.length) setTimeout(type, 55); })(); }

  // Hero buttons
  $('heroButtons').append(
    el('a', { class: 'btn primary', href: '#projects', text: 'View my projects' }),
    el('a', { class: 'btn ghost', href: '#contact', text: 'Contact me' })
  );

  // Navigation
  const sections = [['home','Home'],['about','About'],['education','Education'],['skills','Skills'],['projects','Projects'],['certifications','Certifications'],['achievements','Achievements'],['contact','Contact']];
  const nav = $('nav');
  sections.forEach(([id, label]) => nav.append(el('a', { href: '#' + id, 'data-id': id, text: label })));
  $('menuToggle').addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    $('menuToggle').setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', () => { nav.classList.remove('open'); $('menuToggle').setAttribute('aria-expanded', false); });

  // Highlight the current section in the nav
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) nav.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.dataset.id === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(([id]) => io.observe($(id)));

  // About, coursework
  D.about.forEach((p) => $('aboutText').append(el('p', { text: p })));
  D.coursework.forEach((c) => $('coursework').append(el('li', { text: c })));

  // Education
  D.education.forEach((e) => $('educationList').append(
    el('li', {}, el('h3', { text: e.school }), el('p', { text: e.program }), el('span', { class: 'result', text: e.result }))
  ));

  // Skills
  D.skills.forEach((s) => $('skillsGrid').append(el('div', { class: 'card' }, el('h3', { text: s.title }), chips(s.items))));

  // Projects + technology filter
  const grid = $('projectsGrid');
  D.projects.forEach((p) => {
    const thumb = p.image
      ? el('div', { class: 'thumb' }, el('img', { src: p.image, alt: `${p.title} screenshot`, loading: 'lazy' }))
      : el('div', { class: 'thumb', 'aria-hidden': 'true', text: p.title });
    const links = el('div', { class: 'links' },
      p.github && el('a', { href: p.github, target: '_blank', rel: 'noopener', text: 'Source code' }),
      p.demo && el('a', { href: p.demo, target: '_blank', rel: 'noopener', text: 'Live demo' }));
    const card = el('article', { class: 'project', 'data-tech': p.tech.join('|') },
      thumb,
      el('div', { class: 'project-body' },
        el('p', { class: 'meta', text: `${p.type}, ${p.date}` }),
        el('h3', { text: p.title }),
        el('p', { text: p.description }),
        el('h4', { text: 'Key features' }),
        el('ul', {}, p.features.map((f) => el('li', { text: f }))),
        chips(p.tech),
        (p.github || p.demo) && links));
    grid.append(card);
  });
  const techs = ['All', ...new Set(D.projects.flatMap((p) => p.tech || []))];
  techs.forEach((t, i) => $('filters').append(el('button', { class: 'filter', type: 'button', 'aria-pressed': i === 0, text: t })));
  $('filters').addEventListener('click', (e) => {
    const b = e.target.closest('.filter'); if (!b) return;
    $('filters').querySelectorAll('.filter').forEach((x) => x.setAttribute('aria-pressed', x === b));
    grid.querySelectorAll('.project').forEach((c) => { c.hidden = b.textContent !== 'All' && !c.dataset.tech.split('|').includes(b.textContent); });
  });

  // Certifications, achievements
  D.certifications.forEach((c) => $('certGrid').append(el('div', { class: 'card' }, el('h3', { text: c.title }), el('p', { text: c.issuer }))));
  D.achievements.forEach((a) => $('achGrid').append(el('div', { class: 'card' }, el('div', { class: 'icon', text: a.icon }), el('h3', { text: a.title }), el('p', { text: a.detail }))));

  // Contact
  const C = D.contact;
  $('contactText').textContent = C.text;
  const contactCard = (label, value, href) => el(href ? 'a' : 'div', Object.assign({ class: 'card' }, href ? { href, target: href.startsWith('http') ? '_blank' : '_self', rel: 'noopener' } : {}),
    el('div', { class: 'label', text: label }), el('div', { class: 'value', text: value }));
  $('contactGrid').append(
    contactCard('Email', C.email, 'mailto:' + C.email),
    contactCard('LinkedIn', 'View LinkedIn profile ↗', C.linkedin),
    contactCard('GitHub', 'View GitHub profile ↗', C.github),
    contactCard('Location', C.location)
  );

  // Theme toggle (saved in the browser)
  $('themeToggle').addEventListener('click', () => {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = isDark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();
