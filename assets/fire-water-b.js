'use strict';

(() => {
  const section = document.querySelector('.fw-b-protection');
  const canvas = section?.querySelector('canvas');
  const { gsap, ScrollTrigger } = window;
  if (!canvas || !gsap || !ScrollTrigger) return;

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return;

    const frameCount = Number(canvas.dataset.frameCount);
    const cursor = { frame: 0 };
    const frames = Array.from({ length: frameCount }, () => new Image());
    const directory = new URL('./protection-frames/', canvas.nextElementSibling.src);
    let painted = -1;
    let loading = false;

    function drawFrame() {
      const index = Math.round(cursor.frame);
      const frame = frames[index];
      if (index === painted || !frame.complete || !frame.naturalWidth) return;

      context.drawImage(frame, 0, 0, canvas.width, canvas.height);
      canvas.classList.add('is-ready');
      painted = index;
    }

    function loadFrames() {
      if (loading) return;
      loading = true;
      observer.disconnect();
      frames.forEach((frame, index) => {
        frame.addEventListener('load', drawFrame);
        frame.src = new URL(String(index).padStart(4, '0') + '.webp?v=2', directory);
      });
    }

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadFrames();
    }, { rootMargin: '100% 0px' });
    observer.observe(section);

    gsap.timeline({
      scrollTrigger: {
        id: 'firewater-sequence',
        trigger: section,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 1.65),
        pin: true,
        refreshPriority: 1,
        scrub: 0.28,
        onEnter: loadFrames,
        onEnterBack: loadFrames
      }
    })
      .to(cursor, { frame: frameCount - 1, duration: 1, ease: 'none', onUpdate: drawFrame }, 0.04)
      .to({}, { duration: 0.16 });

    return () => {
      observer.disconnect();
      frames.forEach(frame => frame.removeEventListener('load', drawFrame));
      canvas.classList.remove('is-ready');
    };
  });
})();
