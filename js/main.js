/**
 * Eco Dialogue — Main JavaScript
 * Plain vanilla JS for mobile menu, smooth interactions, active state,
 * dynamic year, scroll reveal, project filtering, video muting controller,
 * and Formspree contact form submission.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Auto-update Footer Copyright Year
     ------------------------------------------------------------------------ */
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. Highlight Active Navigation Link Based on URL
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-link');
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Menu Toggle with Accessible Attributes
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      siteNav.classList.toggle('is-open');

      if (!isExpanded) {
        const firstLink = siteNav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    const linksInsideNav = siteNav.querySelectorAll('a');
    linksInsideNav.forEach((link) => {
      link.addEventListener('click', () => {
        if (siteNav.classList.contains('is-open')) {
          siteNav.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
          navToggle.focus();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Smooth Scroll for In-Page Anchors
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        targetElement.setAttribute('tabindex', '-1');
        targetElement.focus({ preventScroll: true });
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Progressive Enhancement & Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealElements.length > 0) {
    document.documentElement.classList.add('js-loaded');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        threshold: 0.08,
        rootMargin: '0px 0px 60px 0px'
      }
    );

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('is-revealed');
      }
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     6. Count-Up Animation for "794+" Instagram Community Stat
     ------------------------------------------------------------------------ */
  const statCounter = document.getElementById('stat-counter-followers');

  if (statCounter) {
    const targetCount = 794;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      statCounter.textContent = `${targetCount}+`;
    } else {
      let countStarted = false;

      const countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !countStarted) {
              countStarted = true;
              const duration = 1400;
              const startTime = performance.now();

              const updateCount = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeOut = 1 - (1 - progress) * (1 - progress);
                const currentVal = Math.floor(easeOut * targetCount);

                statCounter.textContent = `${currentVal}+`;

                if (progress < 1) {
                  requestAnimationFrame(updateCount);
                } else {
                  statCounter.textContent = `${targetCount}+`;
                }
              };

              requestAnimationFrame(updateCount);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );

      countObserver.observe(statCounter);
    }
  }

  /* ------------------------------------------------------------------------
     7. Projects Category Filter Navigation
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectGroups = document.querySelectorAll('.project-group');

  if (filterBtns.length > 0 && projectGroups.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-category');

        filterBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });

        projectGroups.forEach((group) => {
          const groupCat = group.getAttribute('data-category');
          if (category === 'all' || groupCat === category) {
            group.classList.remove('is-hidden');
            group.style.opacity = '1';
          } else {
            group.classList.add('is-hidden');
            group.style.opacity = '0';
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Video Controller (Strict Muting & Intersection Observer Autoplay)
     ------------------------------------------------------------------------ */
  const summitVideos = document.querySelectorAll('.video-frame video');

  if (summitVideos.length > 0) {
    summitVideos.forEach((video) => {
      const enforceMute = () => {
        video.muted = true;
        video.volume = 0;
      };

      enforceMute();
      video.addEventListener('volumechange', enforceMute);
      video.addEventListener('play', enforceMute);

      if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.intersectionRatio >= 0.5) {
                enforceMute();
                video.play().catch(() => {
                  // Autoplay blocked by browser policy; user can tap play button
                });
              } else {
                video.pause();
              }
            });
          },
          { threshold: [0, 0.5, 1.0] }
        );

        videoObserver.observe(video);
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Contact & Join Form (Client-Side Validation & Formspree Submission)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    const fullNameInput = document.getElementById('full-name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const submitBtn = document.getElementById('submit-btn');

    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const subjectError = document.getElementById('subject-error');
    const messageError = document.getElementById('message-error');

    const isValidEmail = (email) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const setupClearOnInput = (input, errorEl) => {
      if (!input || !errorEl) return;
      input.addEventListener('input', () => {
        errorEl.textContent = '';
        input.removeAttribute('aria-invalid');
        input.classList.remove('is-invalid');
      });
    };

    setupClearOnInput(fullNameInput, nameError);
    setupClearOnInput(emailInput, emailError);
    setupClearOnInput(subjectInput, subjectError);
    setupClearOnInput(messageInput, messageError);

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      let hasError = false;

      if (!fullNameInput.value.trim()) {
        nameError.textContent = 'Please enter your full name.';
        fullNameInput.setAttribute('aria-invalid', 'true');
        fullNameInput.classList.add('is-invalid');
        hasError = true;
      } else {
        nameError.textContent = '';
        fullNameInput.removeAttribute('aria-invalid');
        fullNameInput.classList.remove('is-invalid');
      }

      if (!emailInput.value.trim()) {
        emailError.textContent = 'Please enter your email address.';
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.classList.add('is-invalid');
        hasError = true;
      } else if (!isValidEmail(emailInput.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.classList.add('is-invalid');
        hasError = true;
      } else {
        emailError.textContent = '';
        emailInput.removeAttribute('aria-invalid');
        emailInput.classList.remove('is-invalid');
      }

      if (!subjectInput.value.trim()) {
        subjectError.textContent = 'Please enter a subject.';
        subjectInput.setAttribute('aria-invalid', 'true');
        subjectInput.classList.add('is-invalid');
        hasError = true;
      } else {
        subjectError.textContent = '';
        subjectInput.removeAttribute('aria-invalid');
        subjectInput.classList.remove('is-invalid');
      }

      if (!messageInput.value.trim()) {
        messageError.textContent = 'Please enter your message.';
        messageInput.setAttribute('aria-invalid', 'true');
        messageInput.classList.add('is-invalid');
        hasError = true;
      } else {
        messageError.textContent = '';
        messageInput.removeAttribute('aria-invalid');
        messageInput.classList.remove('is-invalid');
      }

      if (hasError) {
        formStatus.textContent = 'Please correct the highlighted errors before submitting.';
        formStatus.className = 'form-status-box is-error';
        const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formStatus.textContent = 'Sending message...';
      formStatus.className = 'form-status-box';
      formStatus.style.display = 'block';
      if (submitBtn) submitBtn.disabled = true;

      try {
        const formData = new FormData(contactForm);
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          formStatus.textContent = 'Thank you, your message has been sent.';
          formStatus.className = 'form-status-box is-success';
          contactForm.reset();
        } else {
          const result = await response.json().catch(() => null);
          const errorMsg = result && result.errors && result.errors.length
            ? result.errors.map(err => err.message).join(', ')
            : 'There was a problem sending your message. Please try again or email us directly.';
          formStatus.textContent = errorMsg;
          formStatus.className = 'form-status-box is-error';
        }
      } catch (err) {
        formStatus.textContent = 'There was a connection error sending your message. Please try again or email us directly.';
        formStatus.className = 'form-status-box is-error';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
