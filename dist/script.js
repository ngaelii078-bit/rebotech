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

  /* Demo assistant. It answers only from Rebotech's public information (see TASTE.md,
     "Facts and sources"), so it can never make anything up about the business. */
  const chat = document.querySelector('.chat');
  const chatToggle = document.querySelector('.dock-ask');
  if (chat && chatToggle) {
    const chatBody = chat.querySelector('.chat-body');
    const chatInput = document.getElementById('chat-input');
    const email = '<a href="mailto:rebotech@rebotech.co.za">rebotech@rebotech.co.za</a>';
    const setChat = open => {
      chat.hidden = !open;
      chatToggle.setAttribute('aria-expanded', String(open));
      // On phones, don't throw the keyboard up over the panel the moment it opens
      if (open) (matchMedia('(pointer: fine)').matches ? chatInput : chat.querySelector('.chat-close')).focus();
    };
    chatToggle.addEventListener('click', () => setChat(chat.hidden));
    chat.querySelector('.chat-close').addEventListener('click', () => { setChat(false); chatToggle.focus(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !chat.hidden) { setChat(false); chatToggle.focus(); } });

    // Most specific topics first. Every answer is a fact that is already on the page.
    const answers = [
      [/price|cost|quote|how much|rate|charge/, `Every job is different, so the best way to get a price is to email the job details, with drawings or photos if you have them, to ${email}.`],
      [/final drive|dropbox|drop box|differential|diff\b|driveline|gearbox|rebuild/, `Yes. We are a complete rebuild centre for drivelines. Final drives, dropboxes and differentials come into the workshop to be repaired and rebuilt. Email the details of the unit to ${email}.`],
      [/where|address|location|located|based|directions|map|kempton|spartan/, 'Our factory is at 16 Grader Road, Spartan Ext 3, Kempton Park, Gauteng, 1619. It is open Monday to Friday, 08:00 to 16:30.'],
      [/hour|open|clos|time|weekend|saturday|sunday|when are you|public holiday/, 'The workshop is open Monday to Friday, 08:00 to 16:30. It is closed on Saturday and Sunday.'],
      [/since|history|how long|how old|years|1979|establish|founded|been around|when did (you|rebotech) (start|begin|open)|start(ed)? (the |your )?(business|company)/, 'Rebotech has been in engineering since 1979. Today the business trades as Rebotech Engineering CC, from its own factory in Spartan, Kempton Park.'],
      [/compressor|compressed air|energy|electricity|power tool|vsd/, 'The factory runs on a 22 kW Pinnacle VSD screw compressor. It replaced an older 55 kW fixed-speed unit and was installed and commissioned by Power Tool Traders. It matches motor speed to the air demand, so pressure stays steady while it uses less electricity.'],
      [/small|little|one part|single|one-off|once off|quick|minor|short run/, `Yes. As well as the big builds, we take on one-off parts, repairs and short runs. Small jobs get the same workshop as the big ones. Email a description to ${email}.`],
      [/pipe|fitting|bend|flang|thread|reducer|lobster|t-piece|y-piece/, 'We make pipework and fittings, including flanging, threading, reducers, T- and Y-pieces and lobster-back bends.'],
      [/steel|plate|stainless|thick|mm\b|carbon/, 'We work in carbon and stainless steel, with platework from 3 to 40 mm.'],
      [/metallurg|consult|troubleshoot|structural|assess|fail|crack/, 'Our engineering side offers metallurgical engineering consulting, mechanical engineering consulting, troubleshooting and structural engineering assessments. Send finished drawings, or bring us the problem first.'],
      [/stair|ladder|chute|hopper|tank|kiln|conveyor|gantr|truss|frame/, 'Yes, that is the kind of work we build: machines and machine frames, chutes, hoppers and tanks, kilns and conveyor-belt modules, crane gantries and roof trusses, and staircases and cat ladders.'],
      [/gold|mine|mining|plant equipment/, 'Machinery for gold mining is our speciality. We build machines, plant equipment and steel structures to order, and assemble them in our own factory.'],
      [/who|client|customer|work for|contractor|engineering firm/, 'We build for mines and plants directly, and as the workshop behind engineering firms and contractors who need their designs built.'],
      [/contact|email|phone|call|number|whatsapp|reach|talk/, `Email ${email}, or call 011 392 1011 or 011 392 6490. You can also use the green WhatsApp button.`],
      [/build|make|fabricat|can you|machine|custom|design|drawing|what do you do|services|offer/, `We build machinery and plant equipment for gold mining, rebuild drivelines, fabricate steel and pipework, and consult on metallurgical and mechanical engineering. Everything is built to order, to your drawings and specifications. Email the job to ${email} and we'll let you know if it's one for us.`],
      [/hello|^hi\b|^hey|good (morning|afternoon)|howzit/, `Hi there. Ask me what we build, about drivelines, our factory, or how to reach us.`],
    ];
    const answer = question => {
      const q = question.toLowerCase();
      const hit = answers.find(([pattern]) => pattern.test(q));
      return hit ? hit[1] : `I can only answer from Rebotech's public information, and I don't have that one. Email ${email} or call 011 392 1011 and the workshop will help.`;
    };
    const bubble = (cls, html) => {
      const el = document.createElement('div');
      el.className = cls;
      if (html === null) el.innerHTML = '<span class="typing" aria-label="Typing"><i></i><i></i><i></i></span>';
      else el.innerHTML = html;
      chatBody.append(el);
      chatBody.scrollTop = chatBody.scrollHeight;
      return el;
    };
    const sendQuestion = value => {
      const question = value.trim();
      if (!question) return;
      const quick = chatBody.querySelector('.quick-questions');
      if (quick) quick.remove();
      bubble('user-message', '').textContent = question;
      chatInput.value = '';
      const reply = bubble('bot-message', null);
      setTimeout(() => { reply.innerHTML = answer(question); chatBody.scrollTop = chatBody.scrollHeight; }, reduced ? 0 : 650);
    };
    chat.querySelector('.chat-form').addEventListener('submit', event => { event.preventDefault(); sendQuestion(chatInput.value); });
    chat.querySelectorAll('.quick-questions button').forEach(button => button.addEventListener('click', () => sendQuestion(button.textContent)));

    /* Tuck the floating buttons away while the contact form is on screen, so they never cover a field */
    const dock = document.querySelector('.dock');
    const contact = document.getElementById('contact');
    if (dock && contact && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const hide = entry.isIntersecting && chat.hidden;
        dock.classList.toggle('is-away', hide);
        dock.toggleAttribute('inert', hide);
      }, { threshold: .15 }).observe(contact);
    }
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
