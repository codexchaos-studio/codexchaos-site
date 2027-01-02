// Motion made with GSAP (js/vendor, free standard license): the name assembles itself out of thread crossings,
// headings rise out of a mask, text and pictures come in as they scroll into view, links flicker when pointed at.
// Nothing here moves when the visitor asks for reduced motion, and without GSAP the page simply stays still.
const gsap = window.gsap, CHARS = '+×/\\|·';
const splits = new Set();

export function settle() {                                     // before the language changes: put split headings back together
  splits.forEach(s => s.revert()); splits.clear();
}

export function start() {
  if (!gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

  // 1. The name: every plain letter runs through thread crossings and lands, the Θ and Φ stay still from the start.
  const letters = [];
  const title = document.querySelector('.title');
  const walk = n => n.childNodes.forEach(c => {
    if (c.nodeType === 3 && c.textContent.trim()) { const s = document.createElement('span'); s.textContent = c.textContent; c.replaceWith(s); letters.push(s); }
    else if (c.nodeType === 1 && !c.classList.contains('sign')) walk(c);
  });
  walk(title);
  document.fonts.ready.then(() => {
  letters.forEach(s => { s.style.display = 'inline-block'; s.style.width = s.getBoundingClientRect().width + 'px'; });   // fixed width: the name does not jitter
  gsap.timeline({ delay: .35 }).to(letters, {
    duration: 1.5, stagger: .12, ease: 'none',
    scrambleText: { text: '{original}', chars: CHARS, revealDelay: .45, speed: .5 },
    onComplete() { letters.forEach(s => { s.style.display = s.style.width = ''; }); }
  }).from('.under p', { opacity: 0, y: 12, duration: .9, ease: 'power2.out' }, '-=.6');
  });

  // 2. Headings: line by line out of a mask, once, when they come into view.
  document.querySelectorAll('#works h2, #about h2, #contact h2').forEach(h => {
    ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter() {
      const s = SplitText.create(h, { type: 'lines', mask: 'lines' }); splits.add(s);
      gsap.from(s.lines, { yPercent: 110, duration: 1.1, stagger: .12, ease: 'expo.out', onComplete() { s.revert(); splits.delete(s); } });
    } });
  });

  // 3. Text and the round pictures: a soft rise, a few at a time, as they enter.
  const rise = (sel, from) => {
    gsap.set(sel, from);
    ScrollTrigger.batch(sel, { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, scale: 1, duration: .9, stagger: .07, ease: 'power3.out', clearProps: 'all' }) });
  };
  rise('#about p, #about h3, #about li, #contact p, #contact #mail, #contact #copy', { opacity: 0, y: 24 });
  rise('#list li', { opacity: 0, y: 18, scale: .8 });

  // 4. Menu and e-mail: a short flicker of thread crossings when pointed at, and when the address is copied.
  const flicker = e => { if (!gsap.isTweening(e)) gsap.to(e, { duration: .5, scrambleText: { text: e.textContent, chars: CHARS, speed: .8 } }); };
  document.querySelectorAll('nav a, #mail').forEach(e => e.addEventListener('pointerenter', () => flicker(e)));
  document.querySelector('#copy').addEventListener('click', () => flicker(document.querySelector('#mail')));

  addEventListener('load', () => ScrollTrigger.refresh());     // pictures and fonts change where things are
}
