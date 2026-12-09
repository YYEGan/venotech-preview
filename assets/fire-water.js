'use strict';

(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const protection = document.querySelector('.fw-protection-stack');
  if (protection && !reduceMotion) {
    const head = protection.querySelector('.fw-protection-stack__head');
    const fire = protection.querySelector('.fw-protection--fire .fw-protection__inner');
    const waterPanel = protection.querySelector('.fw-protection--water');
    const waterTrack = protection.querySelector('.fw-protection-stack__water-track');
    const water = waterPanel.querySelector('.fw-protection__inner');

    protection.classList.add('fw-protection-stack--overlay');
    [fire, water].forEach(copy => {
      copy.querySelectorAll('[data-reveal]').forEach(item => item.removeAttribute('data-reveal'));
      head.append(copy);
    });

    gsap.set(water, { autoAlpha: 0 });
    gsap.fromTo(waterPanel, { '--protection-water-edge': '8%' }, {
      '--protection-water-edge': '0%',
      ease: 'none',
      scrollTrigger: {
        trigger: waterTrack,
        start: 'top bottom',
        end: 'top top',
        scrub: true
      }
    });

    gsap.timeline({
      defaults: { ease: 'sine.inOut', duration: 0.8 },
      scrollTrigger: {
        id: 'protection-copy',
        trigger: waterTrack,
        start: 'top 68%',
        end: 'top 32%',
        scrub: 0.18
      }
    })
      .to(fire, { autoAlpha: 0 }, 0)
      .to(water, { autoAlpha: 1 }, 0.2);
  }

  /* Access tabs + pinned scroll switching */
  const accessTabs = [...document.querySelectorAll('.fw-access__tab')];
  const accessDesc = document.querySelector('.fw-access__desc');
  const accessPhotos = [...document.querySelectorAll('.fw-access__photo img')];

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
          ease: 'power2.out'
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
          behavior: reduceMotion ? 'auto' : 'smooth'
        });
        return;
      }
      setAccessTab(index);
    });
  });

  gsap.matchMedia().add('(min-width: 1000px)', () => {
    const section = document.querySelector('.fw-access');
    if (!section) return;

    section.classList.add('fw-access--pinned');

    accessPin = ScrollTrigger.create({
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
      section.classList.remove('fw-access--pinned');
      setAccessTab(0, false);
    };
  });

  if (reduceMotion) return;

  const heroCopy = document.querySelector('.fw-hero__body');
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
    { trigger: '.fw-recognition__steps', items: '.fw-recognition__steps > li' },
    { trigger: '.fw-construction__stage', items: '.fw-construction__callout' }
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
