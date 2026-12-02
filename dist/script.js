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

  /* Scroll motion (GSAP). Text is fully readable without it: the page only hides
     text while this script is running, and shows everything if motion is off. */
  const root = document.documentElement;
  if (reduced || !window.gsap || !window.ScrollTrigger || !window.SplitText) {
    root.classList.remove('js');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const ease = 'power3.out';
  const hero = document.querySelector('.hero');
  const outsideHero = el => !hero.contains(el);
  // Plays when the text enters, and also if a jump link skips past it, so nothing stays hidden.
  const playOnce = trigger => ({ trigger, start: 'top 88%', toggleActions: 'play play play none' });
  const splitLines = (el, animate) => SplitText.create(el, {
    type: 'lines', linesClass: 'ln', mask: 'lines', autoSplit: true,
    onSplit(self) { gsap.set(el, { opacity: 1 }); return animate(self.lines); }
  });

  /* Hero, on load: the photo settles, the headline rises line by line, then the copy and the facts */
  gsap.from('.hero-figure img', { scale: 1.08, duration: 1.8, ease });
  hero.querySelectorAll('h1 > span').forEach((span, i) => {
    gsap.set(span.parentElement, { opacity: 1 });
    splitLines(span, lines => gsap.from(lines, { yPercent: 105, duration: 1.1, ease, stagger: .08, delay: .15 + i * .18 }));
  });
  gsap.fromTo('.hero .kicker', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, ease, delay: .05 });
  gsap.fromTo(['.hero .lede', '.hero .actions'], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, ease, stagger: .1, delay: .55 });
  gsap.set('.hero .plate', { opacity: 1 });
  gsap.from('.hero .plate > div', { opacity: 0, y: 16, duration: .9, ease, stagger: .08, delay: .8 });

  /* Headings: each line rises out of its own mask as it scrolls into view */
  gsap.utils.toArray('.rv-lines').filter(outsideHero).forEach(el => {
    splitLines(el, lines => gsap.from(lines, { yPercent: 105, duration: 1.1, ease, stagger: .08, scrollTrigger: playOnce(el) }));
  });

  /* Paragraphs, tags and fact blocks: fade up together, a beat apart */
  const blocks = gsap.utils.toArray('.rv').filter(outsideHero);
  gsap.set(blocks, { opacity: 0, y: 24 });
  const show = els => gsap.to(els, { opacity: 1, y: 0, duration: .9, ease, stagger: .1, overwrite: 'auto' });
  ScrollTrigger.batch(blocks, { start: 'top 90%', onEnter: show, onLeave: show, onEnterBack: show });

  /* Service lists: items step in one after another */
  gsap.utils.toArray('.rv-list').forEach(list => {
    gsap.fromTo(list.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8, ease, stagger: .07, scrollTrigger: playOnce(list) });
  });

  /* The 1979 story: words fill in from faint to full as you scroll past */
  gsap.utils.toArray('.rv-words').forEach(el => {
    SplitText.create(el, {
      type: 'words', autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(self.words, { opacity: .16 }, {
          opacity: 1, ease: 'none', stagger: .1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: .4 }
        });
      }
    });
  });

  /* Trigger positions are only right once fonts and photos have loaded */
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
