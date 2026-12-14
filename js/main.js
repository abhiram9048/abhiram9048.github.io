(() => {
  'use strict';

  /* =========================================================
     1. Cyber Network Background Canvas
  ========================================================= */
  function initCyberCanvas() {
    const canvas = document.getElementById('cyber-canvas');
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let width = 0;
    let height = 0;
    const mouse = { x: null, y: null };
    let nodes = [];

    function createNodes() {
      const count = Math.min(48, Math.max(20, Math.floor((width * height) / 28000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 1.5 + 1,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const maxDistance = 145;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        node.x += node.vx;
        node.y += node.vy;

        if (node.x <= 0 || node.x >= width) node.vx *= -1;
        if (node.y <= 0 || node.y >= height) node.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dist = Math.hypot(node.x - other.x, node.y - other.y);
          if (dist < maxDistance) {
            const opacity = (1 - dist / maxDistance) * 0.22;
            ctx.strokeStyle = `rgba(16, 185, 129, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dist = Math.hypot(node.x - mouse.x, node.y - mouse.y);
          if (dist < 170) {
            const opacity = (1 - dist / 170) * 0.35;
            ctx.strokeStyle = `rgba(52, 211, 153, ${opacity})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    resize();
    draw();

    window.addEventListener('beforeunload', () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    });
  }

  /* =========================================================
     2. Fixed Navbar, Active Link & Mobile Drawer
  ========================================================= */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const iconMenu = document.getElementById('icon-menu');
    const iconClose = document.getElementById('icon-close');
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const backToTopBtn = document.getElementById('back-to-top');

    function handleScroll() {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('scrolled', y > 24);
      }
      if (backToTopBtn) {
        backToTopBtn.hidden = y <= 420;
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    function setDrawerOpen(open) {
      if (!drawer || !toggleBtn) return;
      drawer.hidden = !open;
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (iconMenu) iconMenu.hidden = open;
      if (iconClose) iconClose.hidden = !open;
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        setDrawerOpen(drawer.hidden);
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawerOpen(false));
      });
    }

    const sectionIds = ['home', 'about', 'skills', 'projects', 'certifications', 'contact'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const activeId = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('data-nav-link') === activeId);
              });
            }
          });
        },
        { rootMargin: '-40% 0px -50% 0px' }
      );

      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* =========================================================
     3. Animated Hero Terminal
  ========================================================= */
  function initHeroTerminal() {
    const commandEl = document.getElementById('terminal-command-text');
    const linesEl = document.getElementById('terminal-lines');
    const modeButtons = document.querySelectorAll('[data-terminal-mode]');
    if (!commandEl || !linesEl || !modeButtons.length) return;

    const terminalModes = {
      profile: {
        command: 'cat /etc/abhiram/profile.json',
        lines: [
          { cls: 't-key', text: '{' },
          { cls: 't-val', text: '  "name": "Abhiram S.",' },
          { cls: 't-val', text: '  "degree": "B.E. Cybersecurity (Anna University)",' },
          { cls: 't-val', text: '  "cgpa": 7.92,' },
          { cls: 't-val', text: '  "focus": ["Ethical Hacking", "Web App Security"],' },
          { cls: 't-val', text: '  "tooling": ["Kali Linux", "Burp Suite", "Python/Flask"]' },
          { cls: 't-key', text: '}' },
        ],
      },
      scanner: {
        command: 'python framework.py --capabilities',
        lines: [
          { cls: 't-info', text: '[*] Automated Web Application Penetration Testing' },
          { cls: 't-ok', text: '[+] Module: Automated Reconnaissance & Scanning' },
          { cls: 't-ok', text: '[+] Check : SQL Injection & Blind SQL Injection' },
          { cls: 't-ok', text: '[+] Check : Cross-Site Scripting (XSS)' },
          { cls: 't-ok', text: '[+] Check : Authentication Flaws' },
          { cls: 't-ok', text: '[+] Check : Security Misconfigurations' },
          { cls: 't-info', text: '[*] Output: Attack Analysis & Documentation' },
        ],
      },
    };

    let timerId = null;

    function renderMode(modeKey) {
      const mode = terminalModes[modeKey] || terminalModes.profile;
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }

      modeButtons.forEach((btn) => {
        const isSelected = btn.getAttribute('data-terminal-mode') === modeKey;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-selected', String(isSelected));
      });

      commandEl.textContent = mode.command;
      linesEl.innerHTML = '';

      let index = 0;
      timerId = window.setInterval(() => {
        if (index >= mode.lines.length) {
          window.clearInterval(timerId);
          timerId = null;
          return;
        }
        const item = mode.lines[index];
        const row = document.createElement('div');
        row.className = `t-line ${item.cls}`;
        row.textContent = item.text;
        linesEl.appendChild(row);
        index += 1;
      }, 180);
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        renderMode(btn.getAttribute('data-terminal-mode'));
      });
    });

    renderMode('profile');
  }

  /* =========================================================
     4. Skills Category Filter
  ========================================================= */
  function initSkillFilters() {
    const filterButtons = document.querySelectorAll('[data-skill-filter]');
    const skillCards = document.querySelectorAll('[data-skill-category]');
    const skillsGrid = document.getElementById('skills-grid');
    if (!filterButtons.length || !skillCards.length || !skillsGrid) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-skill-filter');

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        let visibleCount = 0;
        skillCards.forEach((card) => {
          const show = selected === 'all' || card.getAttribute('data-skill-category') === selected;
          card.hidden = !show;
          if (show) visibleCount += 1;
        });

        skillsGrid.classList.toggle('single-col', visibleCount === 1);
      });
    });
  }

  /* =========================================================
     5. Project Interactive Tabs & GitHub Placeholder Notice
  ========================================================= */
  function initProjects() {
    const tabButtons = document.querySelectorAll('[data-project-tab]');
    const panels = document.querySelectorAll('[data-project-panel]');
    const repoBtn = document.getElementById('github-repo-btn');
    const repoNotice = document.getElementById('repo-notice');
    const repoNoticeClose = document.getElementById('repo-notice-close');

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-project-tab');

        tabButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute('data-project-panel') !== target;
        });
      });
    });

    if (repoBtn && repoNotice) {
      repoBtn.addEventListener('click', () => {
        repoNotice.hidden = !repoNotice.hidden;
      });
    }

    if (repoNoticeClose && repoNotice) {
      repoNoticeClose.addEventListener('click', () => {
        repoNotice.hidden = true;
      });
    }
  }

  /* =========================================================
     6. Contact Email Copy & Form Submission
  ========================================================= */
  function initContact() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyIcon = document.getElementById('copy-icon');
    const copiedIcon = document.getElementById('copied-icon');
    const form = document.getElementById('contact-form');
    const statusBox = document.getElementById('form-status');
    const emailAddress = 'abhiram3130@gmail.com';

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(emailAddress);
          if (copyIcon) copyIcon.hidden = true;
          if (copiedIcon) copiedIcon.hidden = false;
          window.setTimeout(() => {
            if (copyIcon) copyIcon.hidden = false;
            if (copiedIcon) copiedIcon.hidden = true;
          }, 2200);
        } catch {
          // Clipboard API unavailable
        }
      });
    }

    if (form && statusBox) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const subject = form.elements.subject.value.trim();
        const message = form.elements.message.value.trim();

        if (!name || !email || !subject || !message) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please complete all fields before sending your message.';
          statusBox.hidden = false;
          return;
        }

        const mailSubject = encodeURIComponent(subject);
        const mailBody = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\n\n${message}`
        );

        window.location.href = `mailto:${emailAddress}?subject=${mailSubject}&body=${mailBody}`;

        statusBox.className = 'form-status success';
        statusBox.textContent =
          'Your email client has been opened with your message pre-filled. You can also reach me directly at abhiram3130@gmail.com.';
        statusBox.hidden = false;
        form.reset();
      });
    }
  }

  /* =========================================================
     7. Footer Year & Initialization
  ========================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    initCyberCanvas();
    initNavigation();
    initHeroTerminal();
    initSkillFilters();
    initProjects();
    initContact();
  });
})();
