/* ==========================================================================
   Dexva Dream — Shared Interactive Scripts (Synora-Matched Mechanics)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 0. Sticky Header State (the golden scroll-progress line lives in scroll-progress.js)
  const siteHeader = document.querySelector('.site-header');
  const handleScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
    }
  };
  window.addEventListener('scroll', handleScrollUI, { passive: true });
  handleScrollUI();

  // 0b. Hero Design 9 Spotlight Reveal & Subtle 3D DD Tilt (Desktop + Mobile Touch/Sweep)
  const heroSection = document.querySelector('.hero');
  const heroDD = document.getElementById('heroDD');
  if (heroSection) {
    let lastInteract = 0;
    const updateSpot = (clientX, clientY) => {
      const r = heroSection.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      heroSection.style.setProperty('--hx', `${x}px`);
      heroSection.style.setProperty('--hy', `${y}px`);
      if (heroDD) {
        const nx = (x / r.width - 0.5) * 2;
        const ny = (y / r.height - 0.5) * 2;
        heroDD.style.transform = `rotateY(${nx * 16}deg) rotateX(${-ny * 12}deg) translate(${nx * 6}px, ${ny * 5}px)`;
      }
      lastInteract = Date.now();
    };
    heroSection.addEventListener('pointermove', (e) => updateSpot(e.clientX, e.clientY));
    heroSection.addEventListener('pointerdown', (e) => updateSpot(e.clientX, e.clientY));
    heroSection.addEventListener('touchstart', (e) => {
      if (e.touches[0]) updateSpot(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    heroSection.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updateSpot(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    heroSection.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        heroSection.style.setProperty('--hx', '50%');
        heroSection.style.setProperty('--hy', '44%');
        if (heroDD) heroDD.style.transform = '';
      }
    });

    // Ambient mobile/touch spotlight sweep so DEXVA DREAM + DD glow smoothly without needing hover
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrNarrow = () => window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth <= 900;
    if (!prefersReduced) {
      let t = 0;
      const sweep = () => {
        if (isTouchOrNarrow() && Date.now() - lastInteract > 2200) {
          t += 0.022;
          const hx = 50 + Math.sin(t) * 24;
          const hy = 42 + Math.cos(t * 0.7) * 8;
          heroSection.style.setProperty('--hx', `${hx.toFixed(1)}%`);
          heroSection.style.setProperty('--hy', `${hy.toFixed(1)}%`);
          if (heroDD) {
            const nx = Math.sin(t) * 0.45;
            const ny = Math.cos(t * 0.7) * 0.35;
            heroDD.style.transform = `rotateY(${nx * 12}deg) rotateX(${-ny * 8}deg)`;
          }
        }
        requestAnimationFrame(sweep);
      };
      requestAnimationFrame(sweep);
    }
  }

  // 0c. Site-Wide Floating DD Glass Tiles Backdrop (#6) with Pointer + Scroll Parallax
  if (!document.querySelector('.dd-float-backdrop')) {
    const backdrop = document.createElement('div');
    backdrop.className = 'dd-float-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const layer = document.createElement('div');
    layer.className = 'dd-float-layer';

    const ddSvgMarkup = `<svg viewBox="0 0 260 150"><path d="M26 24 H84 C112 24 128 43 128 75 C128 107 112 126 84 126 H26 Z M58 52 V98 H78 C91 98 98 89 98 75 C98 61 91 52 78 52 Z" fill="none" stroke="#e2ac00" stroke-width="3.2"/><path d="M104 126 L138 24 H188 C218 24 234 43 234 75 C234 107 216 126 184 126 H134 L148 96 H180 C193 96 200 88 200 75 C200 61 193 52 178 52 H158 L134 126 Z" fill="none" stroke="#faf6ed" stroke-width="2.4"/></svg>`;

    const tiles = [
      { top: '10%', left: '5%', w: '148px', h: '94px', rot: '-14deg', blur: true },
      { top: '16%', right: '6%', w: '176px', h: '110px', rot: '12deg', blur: false },
      { top: '44%', left: '8%', w: '188px', h: '116px', rot: '8deg', blur: false },
      { top: '52%', right: '8%', w: '144px', h: '90px', rot: '-9deg', blur: true },
      { top: '76%', left: '6%', w: '162px', h: '102px', rot: '-11deg', blur: false },
      { top: '78%', right: '12%', w: '170px', h: '106px', rot: '14deg', blur: true }
    ];

    tiles.forEach(t => {
      const tile = document.createElement('div');
      tile.className = 'dd-glass-tile' + (t.blur ? ' dd-glass-tile--blur' : '');
      tile.style.top = t.top;
      if (t.left) tile.style.left = t.left;
      if (t.right) tile.style.right = t.right;
      tile.style.width = t.w;
      tile.style.height = t.h;
      tile.style.transform = `rotate(${t.rot})`;
      tile.innerHTML = ddSvgMarkup;
      layer.appendChild(tile);
    });

    backdrop.appendChild(layer);
    document.body.prepend(backdrop);

    let px = 0, py = 0, sy = 0;
    const applyLayerTransform = () => {
      layer.style.transform = `translate3d(${px}px, ${py + sy}px, 0)`;
    };
    window.addEventListener('pointermove', (e) => {
      const nx = e.clientX / (window.innerWidth || 1) - 0.5;
      const ny = e.clientY / (window.innerHeight || 1) - 0.5;
      px = nx * -26;
      py = ny * -18;
      applyLayerTransform();
    }, { passive: true });
    window.addEventListener('scroll', () => {
      sy = -((window.scrollY || 0) * 0.04) % 40;
      applyLayerTransform();
    }, { passive: true });
  }

  // 1. Mobile Navigation Drawer
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => mobileDrawer.classList.remove('open'));
    });
  }

  // 2. Contact Modal (open triggers + close + auto-draft saving)
  const contactModal = document.getElementById('contactModal');
  const openModalBtns = document.querySelectorAll('[data-open-contact]');
  const closeModalBtn = document.getElementById('closeContactModal');

  const openModal = () => {
    if (contactModal) {
      contactModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  };
  const closeModal = () => {
    if (contactModal) {
      contactModal.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (contactModal) {
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeModal();
    });
  }

  // 3. Lead-Capture Form Draft Auto-Save & Submit Handler
  document.querySelectorAll('.dexva-lead-form').forEach(form => {
    const formKey = form.dataset.formId || 'dexva_contact_draft';
    const fields = form.querySelectorAll('input, textarea, select');

    try {
      const saved = JSON.parse(localStorage.getItem(formKey) || '{}');
      fields.forEach(field => {
        if (field.name && saved[field.name] !== undefined) {
          field.value = saved[field.name];
        }
      });
    } catch (_) {}

    fields.forEach(field => {
      field.addEventListener('input', () => {
        try {
          const data = {};
          fields.forEach(f => { if (f.name) data[f.name] = f.value; });
          localStorage.setItem(formKey, JSON.stringify(data));
        } catch (_) {}
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      const successBox = form.querySelector('.form-success');
      const formData = new FormData(form);
      formData.append('page', window.location.pathname);

      const getVal = (k) => String(formData.get(k) || '').trim();
      const firstLast = [getVal('firstName'), getVal('lastName')].filter(Boolean).join(' ');
      const name = getVal('name') || firstLast;
      const phone = [getVal('countryCode') || getVal('country_code'), getVal('phone')].filter(Boolean).join(' ').trim();
      const email = getVal('email');
      const service = getVal('service');
      const aboutBrand = getVal('aboutBrand');
      const message = getVal('supportMsg') || getVal('message');

      const summaryLines = [
        'Hi Dexva Dream, new project enquiry:',
        name ? `Name: ${name}` : '',
        phone ? `Phone: ${phone}` : '',
        email ? `Email: ${email}` : '',
        service ? `Service: ${service}` : '',
        aboutBrand ? `Brand: ${aboutBrand}` : '',
        message ? `Message: ${message}` : ''
      ].filter(Boolean).join('\n');

      const waUrl = `https://wa.me/916385326300?text=${encodeURIComponent(summaryLines)}`;
      const mailUrl = `mailto:connect@dexvadream.com?subject=${encodeURIComponent(`Website Enquiry from ${name || 'Visitor'}`)}&body=${encodeURIComponent(summaryLines)}`;

      const prevText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      let delivered = false;
      const endpoint = form.getAttribute('data-endpoint') || window.DEXVA_FORM_ENDPOINT || 'contact.php';
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData
        });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const json = await res.json();
          delivered = Boolean(json && json.ok);
        }
      } catch (_) {
        delivered = false;
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }

      if (successBox) {
        successBox.innerHTML = '';
        const msgEl = document.createElement('span');
        msgEl.textContent = delivered
          ? 'Thank you! Your enquiry has been received. Our Coimbatore team will reach out shortly. '
          : 'Enquiry prepared! Send it straight to our team via WhatsApp or Email: ';
        successBox.appendChild(msgEl);

        const waLink = document.createElement('a');
        waLink.href = waUrl;
        waLink.target = '_blank';
        waLink.rel = 'noopener';
        waLink.textContent = 'Send via WhatsApp →';
        waLink.style.cssText = 'color:#e2ac00;font-weight:600;text-decoration:underline;margin-right:12px;display:inline-block;';
        successBox.appendChild(waLink);

        if (!delivered) {
          const mailLink = document.createElement('a');
          mailLink.href = mailUrl;
          mailLink.textContent = 'Email Us →';
          mailLink.style.cssText = 'color:#faf6ed;font-weight:600;text-decoration:underline;display:inline-block;';
          successBox.appendChild(mailLink);
        }

        successBox.style.display = 'block';
      }

      localStorage.removeItem(formKey);
      form.reset();
    });
  });

  // 4. Synora Split-Word Headings ([data-split])
  document.querySelectorAll('[data-split]').forEach(el => {
    let idx = 0;
    const nodes = Array.from(el.childNodes);
    el.innerHTML = '';
    nodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.trim().split(/\s+/).filter(Boolean);
        parts.forEach((word, i) => {
          const span = document.createElement('span');
          span.className = 'w';
          span.style.setProperty('--i', idx++);
          span.textContent = word;
          el.appendChild(span);
          if (i < parts.length - 1 || node.nextSibling) el.appendChild(document.createTextNode(' '));
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(true);
        clone.classList.add('w', 'w--whole');
        clone.style.setProperty('--i', idx++);
        el.appendChild(clone);
      }
    });
  });

  // 5. Synora Scroll-Words Progressive Reveal ([data-scroll-words])
  const scrollWordItems = [];
  const wrapWordsInEl = (el) => {
    el.classList.add('is-scroll-words');
    const rawWords = el.textContent.trim().split(/\s+/);
    el.innerHTML = '';
    const spans = [];
    rawWords.forEach((w, i) => {
      const span = document.createElement('span');
      span.className = 'sw';
      span.textContent = w;
      el.appendChild(span);
      spans.push(span);
      if (i < rawWords.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return spans;
  };

  document.querySelectorAll('.intro-copy').forEach(group => {
    const paras = Array.from(group.querySelectorAll('[data-scroll-words]'));
    if (!paras.length) return;
    const words = paras.flatMap(wrapWordsInEl);
    scrollWordItems.push({ container: group, words });
  });

  document.querySelectorAll('.service-keywords[data-scroll-words]').forEach(el => {
    const words = wrapWordsInEl(el);
    scrollWordItems.push({ container: el, words });
  });

  const updateScrollWords = () => {
    const vh = window.innerHeight || 800;
    scrollWordItems.forEach(({ container, words }) => {
      const rect = container.getBoundingClientRect();
      const raw = (vh * 0.82 - rect.top) / (vh * 0.3 + rect.height);
      const p = Math.max(0, Math.min(1, raw));
      const litCount = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < litCount));
    });
  };
  if (scrollWordItems.length) {
    window.addEventListener('scroll', updateScrollWords, { passive: true });
    updateScrollWords();
  }

  // 5b. Pause Off-Screen Logo Marquees (initMarquees)
  const marqueeRows = document.querySelectorAll('[data-marquee]');
  if ('IntersectionObserver' in window && marqueeRows.length) {
    const mObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-paused', !entry.isIntersecting);
      });
    }, { rootMargin: '300px 0px' });
    marqueeRows.forEach(row => mObs.observe(row));
  }

  // 6. Synora Animated Stat Counters (1500ms ease-out expo)
  const animateCounter = (statEl) => {
    const dataEl = statEl.querySelector('data[data-count]');
    if (!dataEl || statEl.dataset.counted === '1') return;
    statEl.dataset.counted = '1';
    statEl.classList.add('is-counting');
    const target = parseInt(dataEl.getAttribute('value') || dataEl.textContent, 10) || 0;
    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
      dataEl.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // 7. Synora Services Carousel (Snap Track + Edge Fades + Drag-to-Scroll + Prev/Next)
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const wrapper = carousel.querySelector('.method-carousel');
    const track = carousel.querySelector('[data-carousel-track]');
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    if (!track || !prevBtn || !nextBtn) return;

    const getStep = () => {
      const cards = track.querySelectorAll('.method-card');
      if (cards.length >= 2) {
        return cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      }
      return cards[0] ? cards[0].getBoundingClientRect().width + 24 : 340;
    };

    const syncButtonsAndFades = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth - 4);
      const atStart = track.scrollLeft <= 4;
      const atEnd = track.scrollLeft >= maxScroll;
      prevBtn.setAttribute('aria-disabled', atStart ? 'true' : 'false');
      nextBtn.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
      if (wrapper) {
        wrapper.classList.toggle('is-scrolled', !atStart);
        wrapper.classList.toggle('is-end', atEnd);
      }
    };

    prevBtn.addEventListener('click', () => {
      if (prevBtn.getAttribute('aria-disabled') === 'true') return;
      track.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      if (nextBtn.getAttribute('aria-disabled') === 'true') return;
      track.scrollBy({ left: getStep(), behavior: 'smooth' });
    });

    track.addEventListener('scroll', syncButtonsAndFades, { passive: true });
    window.addEventListener('resize', syncButtonsAndFades);
    syncButtonsAndFades();

    // Pointer Drag-to-Scroll
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let draggedAt = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      isDown = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) draggedAt = Date.now();
      track.scrollLeft = startScroll - dx;
    });

    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    });

    track.addEventListener('click', (e) => {
      if (Date.now() - draggedAt < 350) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  });

  // 8. Synora Circular Reviews Carousel ([data-reviews])
  document.querySelectorAll('[data-reviews]').forEach(carousel => {
    const slidesWrap = carousel.querySelector('.review-slides');
    const slides = Array.from(carousel.querySelectorAll('.review-slide'));
    const dots = Array.from(carousel.querySelectorAll('.review-dots button'));
    if (!slides.length) return;

    const total = slides.length;
    let current = 0;
    let manual = false;
    let timer = null;

    const placeOffset = (i) => {
      let off = (i - current) % total;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      return off;
    };

    const render = (instant = false) => {
      slides.forEach((slide, i) => {
        const prev = parseFloat(slide.style.getPropertyValue('--off') || '0');
        const off = placeOffset(i);
        if (!instant && Math.abs(off - prev) > 1) {
          slide.classList.add('no-anim');
          void slide.offsetWidth;
        }
        slide.style.setProperty('--off', off);
        slide.classList.toggle('is-current', off === 0);
        slide.classList.toggle('is-side', Math.abs(off) === 1);
        slide.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        if (slide.classList.contains('no-anim')) {
          requestAnimationFrame(() => slide.classList.remove('no-anim'));
        }
      });
      dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current ? 'true' : 'false'));
    };

    const goTo = (idx, isUser = true) => {
      current = ((idx % total) + total) % total;
      if (isUser) {
        manual = true;
        clearInterval(timer);
        if (slidesWrap) slidesWrap.setAttribute('aria-live', 'polite');
      }
      render();
    };

    dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i, true)));
    slides.forEach((slide, i) => {
      slide.addEventListener('click', () => {
        if (slide.classList.contains('is-side')) goTo(i, true);
      });
    });

    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') goTo(current + 1, true);
      if (e.key === 'ArrowLeft') goTo(current - 1, true);
    });

    // Pointer swipe
    if (slidesWrap) {
      let down = false;
      let startX = 0;
      let dx = 0;
      slidesWrap.addEventListener('pointerdown', (e) => {
        down = true;
        startX = e.clientX;
        dx = 0;
        slidesWrap.classList.add('is-dragging');
      });
      window.addEventListener('pointermove', (e) => {
        if (!down) return;
        dx = e.clientX - startX;
        slides.forEach(s => s.style.setProperty('--drag', `${dx}px`));
      });
      window.addEventListener('pointerup', () => {
        if (!down) return;
        down = false;
        slidesWrap.classList.remove('is-dragging');
        slides.forEach(s => s.style.removeProperty('--drag'));
        if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1), true);
      });
    }

    // Gentle Auto-Advance when in view
    if ('IntersectionObserver' in window) {
      const rObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          clearInterval(timer);
          if (entry.isIntersecting && !manual) {
            timer = setInterval(() => {
              if (!carousel.matches(':hover') && !manual) goTo(current + 1, false);
            }, 3500);
          }
        });
      }, { threshold: 0.25 });
      rObs.observe(carousel);
    }

    render(true);
  });

  // 9. Synora 2-Column FAQ Accordion + .faq-more Toggle
  document.querySelectorAll('[data-faq]').forEach(box => {
    const items = Array.from(box.querySelectorAll('.faq-item'));
    items.forEach((item, idx) => {
      if (idx >= 4) item.classList.add('faq-extra');
      const btn = item.querySelector('button');
      if (btn) {
        btn.addEventListener('click', () => {
          const isOpen = item.classList.contains('open');
          items.forEach(other => {
            other.classList.remove('open');
            const ob = other.querySelector('button');
            if (ob) ob.setAttribute('aria-expanded', 'false');
          });
          if (!isOpen) {
            item.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
          }
        });
      }
    });

    if (items.length > 4) {
      box.classList.add('has-more');
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'faq-more';
      moreBtn.setAttribute('aria-controls', box.id || 'faq-box-1');
      moreBtn.setAttribute('aria-expanded', 'false');
      moreBtn.textContent = 'View more questions';
      box.insertAdjacentElement('afterend', moreBtn);

      moreBtn.addEventListener('click', () => {
        const expanded = box.classList.toggle('is-all');
        moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        moreBtn.textContent = expanded ? 'Show fewer questions' : 'View more questions';
        if (expanded) {
          items.slice(4).forEach(el => el.classList.add('is-in'));
        }
      });
    }
  });

  // 9b. Hide Floating WhatsApp when Footer Bottom enters viewport (initFloatContact)
  const floatBtn = document.querySelector('.whatsapp-fab');
  const footerBottom = document.querySelector('.footer-bottom');
  if (floatBtn && footerBottom && 'IntersectionObserver' in window) {
    const fObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => floatBtn.classList.toggle('is-away', entry.isIntersecting));
    }, { threshold: 0.05 });
    fObs.observe(footerBottom);
  }

  // 9c. Strip non-digits from phone inputs
  document.querySelectorAll('input[type="tel"]').forEach(tel => {
    tel.addEventListener('input', () => {
      tel.value = tel.value.replace(/[^\d\s+-]/g, '');
    });
  });

  // 9d. Services Hub Interactive Slideshows ([data-frame])
  document.querySelectorAll('[data-frame]').forEach(frame => {
    const slides = Array.from(frame.querySelectorAll('.frame-slide'));
    const dots = Array.from(frame.querySelectorAll('.frame-dots button'));
    const pauseBtn = frame.querySelector('.frame-pause');
    if (slides.length < 2) return;

    const delay = parseInt(frame.dataset.frameDelay || '2200', 10);
    let idx = 0;
    let paused = false;
    let onScreen = true;
    let timer = null;

    const show = (nextIdx) => {
      idx = ((nextIdx % slides.length) + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-on', i === idx));
      dots.forEach((d, i) => d.setAttribute('aria-current', i === idx ? 'true' : 'false'));
    };

    const run = () => {
      clearTimeout(timer);
      if (paused || !onScreen || document.hidden) return;
      timer = setTimeout(() => {
        show(idx + 1);
        run();
      }, delay);
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        show(i);
        run();
      });
    });

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pauseBtn.setAttribute('aria-label', paused ? 'Play the slideshow' : 'Pause the slideshow');
        run();
      });
    }

    if ('IntersectionObserver' in window) {
      const fObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          onScreen = entry.isIntersecting;
          run();
        });
      }, { threshold: 0.25 });
      fObs.observe(frame);
    }

    document.addEventListener('visibilitychange', run);
    run();
  });

  // 10. Synora-Matched Blog Category & Tag Filtering
  const blogGrid = document.querySelector('[data-posts]');
  const filterBanner = document.querySelector('[data-filter]');
  const filterNameEl = document.querySelector('[data-filter-name]');
  const filterClear = document.querySelector('[data-filter-clear]');
  const catLinks = Array.from(document.querySelectorAll('.blog-cats a[data-cat]'));
  const tagLinks = Array.from(document.querySelectorAll('.blog-tags a[data-tag]'));

  if (blogGrid) {
    const cards = Array.from(blogGrid.querySelectorAll('.blog-card'));

    const applyFilter = (type, value, label) => {
      const isAll = !value || value === 'all';
      blogGrid.classList.toggle('is-filtered', !isAll);

      cards.forEach(card => {
        if (isAll) {
          card.hidden = false;
        } else if (type === 'cat') {
          card.hidden = card.dataset.cat !== value;
        } else {
          const tags = (card.dataset.tags || '').split(/\s+/);
          card.hidden = !tags.includes(value);
        }
        if (!card.hidden) card.classList.add('is-in', 'visible');
      });

      catLinks.forEach(a => a.setAttribute('aria-current', (type === 'cat' && a.dataset.cat === value) || (isAll && a.dataset.cat === 'all') ? 'page' : 'false'));
      tagLinks.forEach(a => a.setAttribute('aria-current', type === 'tag' && a.dataset.tag === value ? 'true' : 'false'));

      if (filterBanner && filterNameEl) {
        filterBanner.hidden = isAll;
        if (!isAll) filterNameEl.textContent = label;
      }
    };

    catLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        applyFilter('cat', link.dataset.cat, link.textContent.trim());
        const articlesSec = document.getElementById('articles');
        if (articlesSec && link.dataset.cat !== 'all') {
          articlesSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    tagLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const label = link.childNodes[0] ? link.childNodes[0].textContent.trim() : link.textContent.trim();
        applyFilter('tag', link.dataset.tag, label);
        const articlesSec = document.getElementById('articles');
        if (articlesSec) articlesSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (filterClear) {
      filterClear.addEventListener('click', (e) => {
        e.preventDefault();
        applyFilter('cat', 'all', '');
      });
    }
  }

  // 10b. Homepage Services Bento Filter Tabs ([data-svc-filter])
  const svcFilterBtns = document.querySelectorAll('[data-svc-filter]');
  const svcBentoCards = document.querySelectorAll('.service-bento-card[data-svc-group]');
  if (svcFilterBtns.length && svcBentoCards.length) {
    svcFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        svcFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.svcFilter;
        svcBentoCards.forEach(card => {
          card.hidden = target !== 'all' && card.dataset.svcGroup !== target;
        });
      });
    });
  }

  // 11. Unified Reveal Observer (.reveal, [data-split], [data-reveal], .flip-card, .stat)
  const revealTargets = document.querySelectorAll('.reveal, [data-split], [data-reveal], .flip-card, .stat, .service-row');
  const markVisible = (el) => {
    el.classList.add('visible', 'is-in');
    if (el.classList.contains('stat')) animateCounter(el);
  };
  const checkAboveFold = () => {
    revealTargets.forEach(el => {
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.96) {
        markVisible(el);
      }
    });
  };
  if ('IntersectionObserver' in window && revealTargets.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          markVisible(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    revealTargets.forEach(el => observer.observe(el));
    window.addEventListener('scroll', checkAboveFold, { passive: true });
    checkAboveFold();
  } else {
    revealTargets.forEach(markVisible);
  }

  // 12. Tap-to-Flip Service Cards on Touch / Mobile Viewports
  const flipCards = document.querySelectorAll('.flip-card');
  if (flipCards.length) {
    const isTouchFlip = () => window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth <= 900;
    flipCards.forEach(card => {
      card.addEventListener('click', (e) => {
        if (!isTouchFlip()) return;
        if (!card.classList.contains('is-flipped')) {
          e.preventDefault();
          flipCards.forEach(other => {
            if (other !== card) other.classList.remove('is-flipped');
          });
          card.classList.add('is-flipped');
        }
      });
    });
  }
});
