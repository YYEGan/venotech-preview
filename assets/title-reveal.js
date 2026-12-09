'use strict';

(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const buildLine = (nodes, align) => {
    const line = document.createElement('span');
    line.className = 't-reveal-line' + (align === 'center' ? ' t-reveal-line--center' : '');

    const text = document.createElement('span');
    text.className = 't-reveal-text';
    nodes.forEach((node) => text.appendChild(node));

    const mask = document.createElement('span');
    mask.className = 't-reveal-mask';
    mask.setAttribute('aria-hidden', 'true');

    line.append(text, mask);
    return { line, text, mask };
  };

  document.querySelectorAll('[data-image-reveal]').forEach((figure) => {
    const image = figure.querySelector('img');
    gsap.set(figure, { clipPath: 'inset(0% 100% 0% 0%)' });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: figure,
        start: 'top 86%',
        once: true
      }
    });

    timeline.to(figure, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.9,
      ease: 'power3.inOut'
    });

    if (image) {
      timeline.fromTo(image, { scale: 1.045 }, {
        scale: 1,
        duration: 1.2,
        ease: 'power3.out'
      }, 0);
    }
  });

  document.querySelectorAll('[data-title-reveal]').forEach((title) => {
    const align = getComputedStyle(title).textAlign;
    const lines = [];
    let buffer = [];

    const flush = () => {
      if (!buffer.some((node) => (node.textContent || '').trim())) {
        buffer = [];
        return;
      }
      lines.push(buildLine(buffer, align));
      buffer = [];
    };

    [...title.childNodes].forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
        flush();
        return;
      }
      buffer.push(node);
    });
    flush();

    if (!lines.length) return;

    title.replaceChildren(...lines.map((entry) => entry.line));

    const timeline = gsap.timeline({ paused: true });
    lines.forEach(({ text, mask }, index) => {
      const sweep = index * 0.16;
      const uncover = sweep + 0.23;
      const uncoverTiming = { duration: 0.4, ease: 'power3.inOut' };

      gsap.set(text, { clipPath: 'inset(0% 100% 0% 0%)' });
      timeline
        .to(mask, { scaleX: 1, duration: 0.2, ease: 'power2.out' }, sweep)
        .set(mask, { transformOrigin: 'right center' }, uncover)
        .to(mask, { ...uncoverTiming, scaleX: 0 }, uncover)
        .to(text, { ...uncoverTiming, clipPath: 'inset(0% 0% 0% 0%)' }, uncover);
    });

    const triggerSelector = title.dataset.titleTrigger;
    const trigger = triggerSelector ? document.querySelector(triggerSelector) : title;

    ScrollTrigger.create({
      trigger: trigger || title,
      start: 'top 88%',
      once: true,
      onEnter: () => timeline.play()
    });
  });
})();
