(() => {
  const ready = (fn) => (document.readyState !== 'loading')
    ? fn()
    : document.addEventListener('DOMContentLoaded', fn);

  ready(() => {
    // ------- Smooth scroll via Lenis (if available) -------
    let lenis = null;
    if (typeof Lenis !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        smoothTouch: false,
        gestureOrientation: 'vertical',
      });
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }

    // Anchor links smooth-scroll through Lenis
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = id ? document.getElementById(id) : document.body;
      if (!el) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(el, { offset: 0, duration: 1.2 });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // ------- Reveal pages on enter -------
    const pages = Array.from(document.querySelectorAll('.page'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    pages.forEach((p) => observer.observe(p));

    // Eagerly mark the first page so the loader-to-content handoff feels instant
    if (pages[0]) pages[0].classList.add('is-in');

    // ------- Side-nav active state -------
    const navLinks = Array.from(document.querySelectorAll('.sidenav a[data-target]'));
    const setActive = (id) => {
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.target === id));
    };
    const navObserver = new IntersectionObserver((entries) => {
      // Pick the entry closest to the top of viewport that's visible
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.25, 0.5, 1] });
    pages.forEach((p) => navObserver.observe(p));

    // ------- Loader: hide once first page image is loaded -------
    const firstImg = document.querySelector('#page-1 img');
    const hideLoader = () => document.body.classList.remove('is-loading');
    if (firstImg && firstImg.complete) {
      requestAnimationFrame(() => setTimeout(hideLoader, 350));
    } else if (firstImg) {
      firstImg.addEventListener('load', () => setTimeout(hideLoader, 350), { once: true });
      // Failsafe in case the image is cached and fires nothing
      setTimeout(hideLoader, 2500);
    } else {
      hideLoader();
    }

    // Keyboard navigation: PageUp/PageDown / J / K cycle through sections
    const order = pages.map((p) => p.id);
    const currentIndex = () => {
      const y = window.scrollY + window.innerHeight * 0.25;
      let idx = 0;
      pages.forEach((p, i) => { if (p.offsetTop <= y) idx = i; });
      return idx;
    };
    const jumpTo = (i) => {
      const t = Math.max(0, Math.min(order.length - 1, i));
      const target = document.getElementById(order[t]);
      if (lenis) lenis.scrollTo(target, { duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth' });
    };
    document.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case 'j':
          e.preventDefault();
          jumpTo(currentIndex() + 1);
          break;
        case 'ArrowUp':
        case 'PageUp':
        case 'k':
          e.preventDefault();
          jumpTo(currentIndex() - 1);
          break;
        case 'Home':
          e.preventDefault();
          jumpTo(0);
          break;
        case 'End':
          e.preventDefault();
          jumpTo(order.length - 1);
          break;
      }
    });
  });
})();
