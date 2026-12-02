(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__rvReady = true;

  /* Year */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Mobile menu */
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  function setMenu(open) {
    mobileNav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuButton.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileNav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
  });
  document.addEventListener('click', event => {
    if (mobileNav.classList.contains('open') && !mobileNav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });

  /* Job form: writes an email to Rebotech in the visitor's own mail app, no backend needed */
  const jobForm = document.querySelector('.job-form');
  if (jobForm) {
    const note = jobForm.querySelector('.form-note');
    const defaultNote = note.textContent;
    jobForm.addEventListener('submit', event => {
      event.preventDefault();
      const field = id => document.getElementById(id);
      const job = field('job').value.trim();
      if (!job) {
        note.textContent = 'Tell us a little about the job first.';
        note.classList.add('is-error');
        field('job').focus();
        return;
      }
      note.textContent = defaultNote;
      note.classList.remove('is-error');
      const size = (jobForm.querySelector('input[name="size"]:checked') || {}).value || 'Not sure yet';
      const name = field('name').value.trim();
      const company = field('company').value.trim();
      const lines = ['Hi Rebotech,', '', 'Can you build this?', '', `Job: ${job}`, `Size: ${size}`];
      if (name) lines.push(`Name: ${name}`);
      if (company) lines.push(`Company: ${company}`);
      lines.push('', '(Drawings or photos attached if I have them.)');
      const subject = company ? `Can you build this? (${company})` : 'Can you build this?';
      window.location.href = `mailto:rebotech@rebotech.co.za?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
    });
  }

  /* Reveals: content travels in a short way and stops dead. Caption plates slide out on the photos. */
  const reveals = [...document.querySelectorAll('.rv, .captioned')];
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      let batch = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('rv')) el.style.setProperty('--d', `${Math.min(batch++, 6) * 90}ms`);
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  }
})();
