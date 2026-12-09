'use strict';

const intro = document.querySelector('.intro');
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

function makeTitleReveal(lines) {
  const reveal = gsap.timeline({ paused: true }).timeScale(0.68);

  lines.forEach((line, index) => {
    const text = line.querySelector('.reveal-text');
    const mask = line.querySelector('.reveal-mask');
    const sweep = index * 0.16;
    const uncover = sweep + 0.23;
    const uncoverTiming = { duration: 0.4, ease: 'power3.inOut' };

    gsap.set(text, { clipPath: 'inset(0% 100% 0% 0%)' });
    reveal
      .to(mask, { scaleX: 1, duration: 0.2, ease: 'power2.out' }, sweep)
      .set(mask, { transformOrigin: 'right center' }, uncover)
      .to(mask, { ...uncoverTiming, scaleX: 0 }, uncover)
      .to(text, { ...uncoverTiming, clipPath: 'inset(0% 0% 0% 0%)' }, uncover);
  });

  return reveal;
}

if (intro && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const hand = intro.querySelector('.intro-hand');
    const lock = intro.querySelector('.intro-lock');
    const sensor = intro.querySelector('.intro-sensor');
    const scene = intro.querySelector('.intro-scene');
    const lines = intro.querySelectorAll('.reveal-line');
    const introDetails = intro.querySelectorAll('.intro-copy p, .intro-copy .button');

    const reveal = makeTitleReveal(lines);
    reveal.fromTo(introDetails, { y: 12, opacity: 0 }, {
      y: 0,
      opacity: 1,
      duration: 0.42,
      stagger: 0.08,
      ease: 'power2.out'
    }, 0.59);

    const showCopy = () => reveal.play();
    intro.addEventListener('focusin', showCopy);

    gsap.set(lock, { xPercent: 12, opacity: 0.38 });
    gsap.set(hand, { x: 0, y: 0, xPercent: -30, yPercent: 7, opacity: 0 });

    const approachStart = 0.16;
    const approachDuration = 0.37 / 0.6;
    const contactStart = approachStart + approachDuration;
    const timelineDuration = contactStart + 0.47;

    gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        pin: true,
        start: 'top top',
        end: () => '+=' + Math.round(intro.offsetHeight * 1.43 * timelineDuration),
        scrub: 0.36,
        anticipatePin: 1,
        onEnter: showCopy,
        onEnterBack: showCopy
      }
    })
      .addLabel('arrival')
      .to(lock, { xPercent: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, 'arrival')
      .addLabel('approach', approachStart)
      .to(hand, { opacity: 1, duration: 0.14, ease: 'power1.out' }, 'approach')
      .to(hand, {
        xPercent: 1.7,
        yPercent: 1.5,
        duration: approachDuration + 0.25,
        ease: 'sine.inOut'
      }, 'approach')
      .addLabel('contact', contactStart)
      .to(scene, { scale: 1.055, duration: 0.34, ease: 'sine.inOut' }, 'contact')
      .to(sensor, { opacity: 0.85, duration: 0.08, ease: 'power2.out' }, 'contact+=0.25')
      .to(sensor, { opacity: 0.18, duration: 0.14, ease: 'sine.out' });

    return () => intro.removeEventListener('focusin', showCopy);
  });
}

const scan = document.querySelector('.scan');

if (scan && gsap && ScrollTrigger) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const title = scan.querySelector('.scan-title');
    const titleReveal = makeTitleReveal(title.querySelectorAll('.reveal-line'));
    ScrollTrigger.create({
      trigger: title,
      start: 'top 76%',
      once: true,
      onEnter: () => titleReveal.play()
    });

    const pin = scan.querySelector('.scan-pin');
    const art = scan.querySelector('.scan-art');
    const sweep = scan.querySelector('.scan-sweep');
    const handEntranceExtension = 0.37;
    const sequence = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        id: 'palm-scan',
        trigger: pin,
        pin: true,
        start: () => pin.offsetHeight > window.innerHeight
          ? 'bottom bottom'
          : 'center center',
        end: () => '+=' + Math.round(window.innerHeight * 2.04),
        scrub: 0.42,
        invalidateOnRefresh: true
      }
    });

    sequence
      .from(scan.querySelector('.scan-hand'), { opacity: 0, y: 15, duration: 1.05, ease: 'sine.inOut' }, 0.08)
      .to(sweep, { opacity: 1, duration: 0.16 }, 0.82 + handEntranceExtension)
      .to(sweep, { y: () => art.clientHeight * 0.807, duration: 1.32, ease: 'none' }, 0.82 + handEntranceExtension)
      .to(sweep, { opacity: 0, duration: 0.19, ease: 'power2.in' }, 1.95 + handEntranceExtension)
      .from(scan.querySelector('.scan-veins'), { opacity: 0, duration: 0.63 }, 2.15 + handEntranceExtension)
      .from(scan.querySelector('.scan-focus'), { opacity: 0, duration: 0.56 }, 2.17 + handEntranceExtension)
      .from(scan.querySelector('.scan-area'), { opacity: 0, duration: 0.37 }, 2.7 + handEntranceExtension);

    scan.querySelectorAll('.scan-note').forEach((note, index) => {
      const connector = scan.querySelectorAll('.scan-line')[index];
      const start = 3.25 + handEntranceExtension + index * 0.32;
      sequence
        .fromTo(connector, {
          clipPath: index === 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)'
        }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.42,
          ease: 'sine.inOut'
        }, start)
        .fromTo(note.querySelector('.scan-tag'), {
          clipPath: 'inset(0% 100% 0% 0%)'
        }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.36,
          ease: 'sine.inOut'
        }, start + 0.07)
        .from(note, {
          opacity: 0,
          y: 8,
          duration: 0.52,
          ease: 'sine.inOut'
        }, start + 0.13);
    });
    sequence.to({}, { duration: 0.72 });
  });
}

const technology = document.querySelector('.technology');

if (technology && gsap && ScrollTrigger) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 480px)', () => {
    const track = technology.querySelector('.technology-track');
    const cardRail = track.querySelector('.technology-rail');
    const reel = technology.querySelector('.technology-reel');
    const cards = [...track.querySelectorAll('.technology-card')];
    let positions;
    let activeCard;

    function updateActiveCard() {
      const position = -Number(gsap.getProperty(cardRail, 'x'));
      let nextCard = cards[0];
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const distance = Math.abs(position - positions[index]);
        if (distance < closestDistance) {
          closestDistance = distance;
          nextCard = card;
        }
      });

      if (nextCard === activeCard) return;

      activeCard?.classList.remove('is-active');
      nextCard?.classList.add('is-active');
      activeCard = nextCard;
    }

    const measureCards = () => {
      const firstOffset = cards[0].offsetLeft;
      positions = cards.map(card => card.offsetLeft - firstOffset);
    };

    technology.classList.add('technology--pinned');
    measureCards();
    track.scrollLeft = 0;
    updateActiveCard();

    const rail = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: updateActiveCard,
      scrollTrigger: {
        id: 'technology-cards',
        trigger: technology,
        start: 'top top',
        end: () => '+=' + Math.round(Math.max(technology.clientHeight * 1.65, positions.at(-1))),
        pin: true,
        anticipatePin: 1,
        scrub: 0.32,
        snap: {
          snapTo: 'labels',
          inertia: false,
          delay: 0.16,
          duration: { min: 0.22, max: 0.48 },
          ease: 'sine.inOut'
        },
        invalidateOnRefresh: true,
        onRefreshInit: measureCards
      }
    });

    const travelDuration = cards.length - 1;
    cards.forEach((card, index) => {
      rail.addLabel(`card-${index + 1}`, index);
    });
    rail
      .to(cardRail, { force3D: true, x: () => -positions.at(-1), duration: travelDuration }, 0)
      .to(reel, { yPercent: -38, duration: travelDuration }, 0);

    return () => {
      technology.classList.remove('technology--pinned');
      activeCard?.classList.remove('is-active');
      track.scrollLeft = 0;
    };
  });
}

document.querySelectorAll('.technology-card[data-href]').forEach((card) => {
  const go = () => { window.location.href = card.dataset.href; };

  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    go();
  });

  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    go();
  });
});

if (gsap && ScrollTrigger) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    makeTitleReveal(document.querySelectorAll('.hero .reveal-line')).play();

    const showcase = document.querySelector('.showcase');
    const products = showcase.querySelectorAll('.showcase-lock, .showcase-safe');
    const wordmarks = showcase.querySelectorAll('.showcase-wordmark, .showcase-safe-wordmark');

    gsap.set(wordmarks, { clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(products, { opacity: 0, '--showcase-lift': '18px' });

    gsap.timeline({
      scrollTrigger: {
        id: 'showcase-entrance',
        trigger: showcase,
        start: 'top 12%',
        once: true
      }
    })
      .to(wordmarks, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.48,
        ease: 'power3.out'
      })
      .to(products, {
        opacity: 1,
        '--showcase-lift': '0px',
        duration: 0.46,
        ease: 'power3.out'
      }, 0.08);

    const cards = '.product-grid .product, .about-grid article';
    const blocks = '.review, .review-indicators, .loyalty-grid > img, .footer-logo';

    gsap.set(cards + ', ' + blocks, { opacity: 0, y: 18 });
    ScrollTrigger.batch(cards + ', ' + blocks, {
      start: 'top 88%',
      once: true,
      interval: 0.07,
      onEnter: batch => gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.58,
        stagger: 0.08,
        ease: 'power2.out',
        overwrite: 'auto'
      })
    });
  });
}

const showcase = document.querySelector('.showcase');

if (showcase) {
  const tabs = [...showcase.querySelectorAll('.showcase-nav button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  let activeIndex = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');

  function selectCategory(index, direction = Math.sign(index - activeIndex)) {
    if (index === activeIndex) return;
    const outgoing = panels[activeIndex];
    const incoming = panels[index];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeIndex = index;

    showcase.querySelectorAll('.showcase-product.is-visible').forEach((popover) => {
      popover.classList.remove('is-visible');
    });
    showcase.querySelectorAll('.showcase-safe[aria-expanded="true"]').forEach((safe) => {
      safe.setAttribute('aria-expanded', 'false');
    });

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-pressed', String(selected));
      panels[tabIndex].getAnimations().forEach(animation => animation.cancel());
      panels[tabIndex].inert = !selected;
      panels[tabIndex].hidden = !selected && (reducedMotion || panels[tabIndex] !== outgoing);
    });

    if (reducedMotion) return;
    const timing = { duration: 300, easing: 'cubic-bezier(.22,.61,.36,1)' };
    incoming.animate([
      { opacity: 0, transform: `translateX(${direction * 20}px)` },
      { opacity: 1, transform: 'translateX(0)' }
    ], timing);
    outgoing.animate([
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: `translateX(${direction * -12}px)` }
    ], timing).onfinish = () => {
      outgoing.hidden = true;
    };
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => selectCategory(index)));
  document.querySelectorAll('a[href="#door-locks"]').forEach(link => {
    link.addEventListener('click', () => selectCategory(1));
  });
  showcase.querySelectorAll('.showcase-arrow').forEach(button => {
    const direction = button.matches('.showcase-arrow--prev') ? -1 : 1;
    button.addEventListener('click', () => {
      selectCategory((activeIndex + direction + tabs.length) % tabs.length, direction);
    });
  });

  showcase.querySelectorAll('.showcase-panel').forEach((panel) => {
    const trigger = panel.querySelector('.showcase-safe');
    const product = panel.querySelector('.showcase-product');
    if (!trigger || !product) return;

    let hideTimer;

    const show = () => {
      window.clearTimeout(hideTimer);
      product.classList.add('is-visible');
      trigger.setAttribute('aria-expanded', 'true');
    };

    const hide = () => {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        product.classList.remove('is-visible');
        trigger.setAttribute('aria-expanded', 'false');
      }, 140);
    };

    trigger.addEventListener('mouseenter', show);
    trigger.addEventListener('mouseleave', hide);
    trigger.addEventListener('focus', show);
    trigger.addEventListener('blur', hide);
    product.addEventListener('mouseenter', show);
    product.addEventListener('mouseleave', hide);
    product.addEventListener('focusin', show);
    product.addEventListener('focusout', (event) => {
      if (!panel.contains(event.relatedTarget)) hide();
    });
    trigger.addEventListener('click', () => {
      if (!window.matchMedia('(hover: none)').matches) return;
      if (product.classList.contains('is-visible')) {
        product.classList.remove('is-visible');
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        show();
      }
    });
  });
}
