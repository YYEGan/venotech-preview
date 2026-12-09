'use strict';

(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const accessTabs = [...document.querySelectorAll('.iw-access__tab')];
  const accessDesc = document.querySelector('.iw-access__desc');
  const accessPhotos = [...document.querySelectorAll('.iw-access__photo img')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let accessPin = null;
  let accessIndex = 0;

  const setAccessTab = (index, animate = true) => {
    const tab = accessTabs[index];
    if (!tab || index === accessIndex) return;

    accessIndex = index;
    accessTabs.forEach((item, itemIndex) => {
      const active = itemIndex === index;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    accessPhotos.forEach((photo, photoIndex) => {
      const active = photoIndex === index;
      photo.setAttribute('aria-hidden', String(!active));
      gsap.to(photo, {
        opacity: active ? 1 : 0,
        duration: animate && !reduceMotion ? 0.42 : 0,
        ease: 'sine.inOut',
        overwrite: 'auto'
      });
    });

    if (!accessDesc) return;
    gsap.killTweensOf(accessDesc);

    if (!animate || reduceMotion) {
      accessDesc.textContent = tab.dataset.desc;
      gsap.set(accessDesc, { clearProps: 'opacity,transform' });
      return;
    }

    gsap.to(accessDesc, {
      opacity: 0,
      y: -5,
      duration: 0.14,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => {
        accessDesc.textContent = tab.dataset.desc;
        gsap.fromTo(accessDesc, { opacity: 0, y: 5 }, {
          opacity: 0.8,
          y: 0,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: true
        });
      }
    });
  };

  accessTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      if (accessPin) {
        const progress = (index + 0.5) / accessTabs.length;
        window.scrollTo({
          top: accessPin.start + (accessPin.end - accessPin.start) * progress,
          behavior: 'instant'
        });
        return;
      }
      setAccessTab(index);
    });
  });

  const addReveal = (mediaQuery, pinned) => {
    gsap.matchMedia().add(mediaQuery, () => {
      const section = document.querySelector('.iw-recessed');
      if (!section) return;

      const painting = section.querySelector('.iw-recessed__painting');
      const title = section.querySelector('.iw-recessed__title');
      if (!painting) return;

      const reveal = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: pinned
          ? {
            trigger: section,
            start: () => 'top -' + Math.max(0, title.offsetTop - 34) + 'px',
            end: '+=126%',
            pin: true,
            refreshPriority: 2,
            scrub: 0.38,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
          : {
            trigger: section,
            start: 'top 72%',
            end: 'bottom 55%',
            scrub: true
          }
      });

      reveal.to(painting, { yPercent: -135, duration: 1 }, pinned ? 0.145 : 0);

      return () => {
        gsap.set(painting, { clearProps: 'transform' });
        ScrollTrigger.refresh();
      };
    });
  };

  if (!reduceMotion) {
    addReveal('(min-width: 1000px) and (min-height: 480px)', true);
    addReveal('(max-width: 999px), (max-height: 479px)', false);
  }

  const construction = document.querySelector('.iw-construction');
  if (construction && !reduceMotion) {
    const stage = construction.querySelector('.iw-construction__stage');
    const figure = stage.querySelector('.iw-construction__figure');
    const finalImage = stage.querySelector('.iw-construction__final');
    const diagram = stage.querySelector('.iw-construction__diagram');
    const backdrop = stage.querySelector('.iw-construction__backdrop');
    const canvas = figure.querySelector('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    const frameCount = Number(canvas.dataset.frameCount);

    if (context && frameCount > 1) {
      const cursor = { frame: 0 };
      const frames = Array.from({ length: frameCount }, () => new Image());
      const frameDirectory = new URL('./', figure.querySelector('img').src);
      const isCompact = window.matchMedia('(max-width: 899px)');
      let lastPainted = -1;

      function drawFrame() {
        const index = Math.round(cursor.frame);
        const frame = frames[index];
        if (index === lastPainted || !frame.complete || !frame.naturalWidth) return;
        context.drawImage(frame, 0, 0, canvas.width, canvas.height);
        canvas.classList.add('is-ready');
        lastPainted = index;
      }

      frames.forEach((frame, index) => {
        frame.onload = drawFrame;
        frame.src = new URL(String(index).padStart(3, '0') + '.webp', frameDirectory);
      });

      construction.classList.add('iw-construction--pinned');
      gsap.set(diagram, { autoAlpha: 0 });
      gsap.set([finalImage, backdrop], { opacity: 0 });

      gsap.timeline({
        scrollTrigger: {
          id: 'construction-sequence',
          trigger: construction,
          start: 'top top',
          end: () => '+=' + Math.round(stage.offsetHeight * 2.15),
          pin: true,
          refreshPriority: 1,
          scrub: 0.3,
          anticipatePin: 1,
          onLeave: trigger => trigger.getTween()?.progress(1),
          onLeaveBack: trigger => trigger.getTween()?.progress(1),
          invalidateOnRefresh: true
        }
      })
        .to(cursor, { frame: frameCount - 1, duration: 1.25, ease: 'none', onUpdate: drawFrame }, 0.18)
        .addLabel('door-open')
        .to(figure, {
          scale: () => isCompact.matches ? 1.16 : Math.max(
            stage.clientWidth / figure.offsetWidth,
            stage.clientHeight / figure.offsetHeight
          ),
          duration: 0.63,
          ease: 'sine.inOut'
        }, 'door-open+=0.08')
        .fromTo(finalImage, { scale: 1.12 }, { scale: 1, duration: 0.48, ease: 'sine.out' }, 'door-open+=0.42')
        .to(finalImage, { opacity: 1, duration: 0.3, ease: 'sine.inOut' }, 'door-open+=0.42')
        .to(figure, { opacity: 0, duration: 0.3, ease: 'sine.inOut' }, 'door-open+=0.42')
        .to(backdrop, { opacity: 1, duration: 0.3 }, 'door-open+=0.42')
        .to(diagram, { autoAlpha: 1, duration: 0.24, ease: 'power2.out' }, 'door-open+=0.68')
        .from(diagram.querySelectorAll('h2, .iw-construction__note'), {
          y: 8, opacity: 0, stagger: 0.045, duration: 0.27, ease: 'power2.out'
        }, 'door-open+=0.68')
        .to({}, { duration: 0.22 });
    }
  }

  gsap.matchMedia().add('(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
    const section = document.querySelector('.iw-access');
    if (!section) return;

    section.classList.add('iw-access--pinned');
    accessPin = ScrollTrigger.create({
      id: 'access-methods',
      trigger: section,
      start: 'top top',
      end: '+=180%',
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const progress = self.progress * accessTabs.length;
        const boundaryMargin = 0.06;
        if (progress >= accessIndex - boundaryMargin && progress < accessIndex + 1 + boundaryMargin) return;
        const index = Math.min(
          accessTabs.length - 1,
          Math.floor(progress)
        );
        setAccessTab(index);
      }
    });

    return () => {
      accessPin?.kill();
      accessPin = null;
      section.classList.remove('iw-access--pinned');
      setAccessTab(0, false);
    };
  });

  if (reduceMotion) return;

  const heroCopy = document.querySelector('.iw-hero__body');
  if (heroCopy) {
    gsap.from(heroCopy.querySelector('h1'), {
      y: 36,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out'
    });
  }

  gsap.utils.toArray('[data-reveal]').forEach((element) => {
    gsap.from(element, {
      y: 28,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 90%',
        once: true
      }
    });
  });

  const staggerGroups = [
    { trigger: '.iw-recognition__steps', items: '.iw-recognition__steps > li' }
  ];

  staggerGroups.forEach(({ trigger, items }) => {
    const triggerElement = document.querySelector(trigger);
    const targets = gsap.utils.toArray(items);
    if (!triggerElement || !targets.length) return;

    gsap.from(targets, {
      opacity: 0,
      scale: 0.97,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: triggerElement,
        start: 'top 78%',
        once: true
      }
    });
  });
})();
