/**
 * PORTFOLIO — script.js
 * Jordan Blake · Full-Stack Developer
 *
 * Sections:
 *  1.  Theme Toggle (light/dark + localStorage)
 *  2.  Navigation (active link, mobile drawer, sticky shadow)
 *  3.  Scroll Reveal Animation
 *  4.  Skill Bar Animation
 *  5.  Contact Form (validation + localStorage storage)
 *  6.  Admin Panel (login, logout, render responses)
 *  7.  Footer Year
 *  8.  Init
 */

'use strict';

/* ================================================
   1. THEME TOGGLE
   ================================================ */
const ThemeManager = (() => {
  const STORAGE_KEY = 'portfolio_theme';
  const htmlEl      = document.documentElement;
  const toggleBtn   = document.getElementById('themeToggle');

  /** Apply a theme and persist it */
  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  /** Read stored preference, defaulting to 'light' */
  function init() {
    const saved = localStorage.getItem(STORAGE_KEY) || 'light';
    applyTheme(saved);

    toggleBtn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  return { init };
})();


/* ================================================
   2. NAVIGATION
   ================================================ */
const NavManager = (() => {
  const header       = document.getElementById('site-header');
  const navLinks     = document.querySelectorAll('.nav-link');
  const hamburgerBtn = document.getElementById('hamburger');
  const sections     = document.querySelectorAll('section[id]');

  // --- Mobile Drawer ---
  function buildMobileDrawer() {
    const drawer = document.createElement('nav');
    drawer.classList.add('mobile-drawer');
    drawer.id = 'mobileDrawer';
    drawer.setAttribute('aria-label', 'Mobile navigation');

    navLinks.forEach(link => {
      const a = document.createElement('a');
      a.href        = link.href;
      a.textContent = link.textContent;
      a.addEventListener('click', closeMobileDrawer);
      drawer.appendChild(a);
    });

    header.insertAdjacentElement('afterend', drawer);
  }

  function openMobileDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    drawer.classList.add('open');
    hamburgerBtn.classList.add('open');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    hamburgerBtn.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  // --- Active Link on Scroll ---
  function updateActiveLink() {
    let currentId = '';

    sections.forEach(section => {
      const offsetTop    = section.offsetTop - 100;
      const offsetBottom = offsetTop + section.offsetHeight;
      if (window.scrollY >= offsetTop && window.scrollY < offsetBottom) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${currentId}`
      );
    });
  }

  // --- Sticky Header Shadow ---
  function updateHeaderStyle() {
    if (window.scrollY > 10) {
      header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
    } else {
      header.style.boxShadow = 'none';
    }
  }

  function init() {
    buildMobileDrawer();

    hamburgerBtn.addEventListener('click', () => {
      const drawer = document.getElementById('mobileDrawer');
      if (drawer.classList.contains('open')) {
        closeMobileDrawer();
      } else {
        openMobileDrawer();
      }
    });

    // Close drawer when clicking outside
    document.addEventListener('click', e => {
      if (
        !header.contains(e.target) &&
        !document.getElementById('mobileDrawer')?.contains(e.target)
      ) {
        closeMobileDrawer();
      }
    });

    window.addEventListener('scroll', () => {
      updateActiveLink();
      updateHeaderStyle();
    }, { passive: true });

    updateActiveLink();
  }

  return { init };
})();


/* ================================================
   3. SCROLL REVEAL
   ================================================ */
const RevealManager = (() => {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.12 }
  );

  function init() {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  return { init };
})();


/* ================================================
   4. SKILL BAR ANIMATION
   ================================================ */
const SkillBars = (() => {
  let animated = false;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          document.querySelectorAll('.skill-row[data-pct]').forEach(row => {
            const pct = row.getAttribute('data-pct');
            const bar = row.querySelector('.skill-bar');
            if (bar) bar.style.width = pct + '%';
          });
        }
      });
    },
    { threshold: 0.3 }
  );

  function init() {
    const skillsSection = document.getElementById('skills');
    if (skillsSection) observer.observe(skillsSection);
  }

  return { init };
})();


/* ================================================
   5. CONTACT FORM — Validation + localStorage
   ================================================ */
const ContactForm = (() => {
  const STORAGE_KEY = 'portfolio_submissions';

  // Email regex — RFC 5322-inspired, practical
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Form elements
  const form          = document.getElementById('contactForm');
  const successPanel  = document.getElementById('formSuccess');
  const sendAgainBtn  = document.getElementById('sendAnotherBtn');

  // Field definitions: { id, errorId, validate(value) => errorMessage|'' }
  const fields = [
    {
      id:       'fname',
      errorId:  'fname-err',
      validate: v => v.trim().length > 0 ? '' : 'Please enter your first name.'
    },
    {
      id:       'lname',
      errorId:  'lname-err',
      validate: v => v.trim().length > 0 ? '' : 'Please enter your last name.'
    },
    {
      id:       'email',
      errorId:  'email-err',
      validate: v => {
        if (!v.trim()) return 'Email address is required.';
        if (!EMAIL_RE.test(v.trim())) return 'Please enter a valid email (e.g. you@example.com).';
        return '';
      }
    },
    {
      id:       'message',
      errorId:  'message-err',
      validate: v => v.trim().length >= 10
        ? ''
        : 'Message must be at least 10 characters.'
    }
  ];

  /** Show or clear an error for a single field */
  function setFieldState(fieldDef, errorMsg) {
    const input = document.getElementById(fieldDef.id);
    const errEl = document.getElementById(fieldDef.errorId);
    if (!input || !errEl) return;

    if (errorMsg) {
      input.classList.add('is-error');
      errEl.textContent = errorMsg;
    } else {
      input.classList.remove('is-error');
      errEl.textContent = '';
    }
  }

  /** Validate all fields; returns true if valid */
  function validateAll() {
    let allValid = true;
    fields.forEach(f => {
      const input = document.getElementById(f.id);
      const error = f.validate(input ? input.value : '');
      setFieldState(f, error);
      if (error) allValid = false;
    });
    return allValid;
  }

  /** Persist a submission to localStorage */
  function saveSubmission(data) {
    const existing = getSubmissions();
    existing.unshift(data); // newest first
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  }

  /** Retrieve all submissions from localStorage */
  function getSubmissions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  /** Show the success state, hide the form */
  function showSuccess() {
    form.style.display = 'none';
    successPanel.removeAttribute('hidden');
    successPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /** Reset everything back to the empty form */
  function resetForm() {
    form.reset();
    fields.forEach(f => setFieldState(f, ''));
    successPanel.setAttribute('hidden', '');
    form.style.display = '';
  }

  /** Attach live-validation so errors clear as the user types */
  function attachLiveValidation() {
    fields.forEach(f => {
      const input = document.getElementById(f.id);
      if (!input) return;
      input.addEventListener('input', () => {
        // Only clear, never show new errors while typing
        const error = f.validate(input.value);
        if (!error) setFieldState(f, '');
      });
      input.addEventListener('blur', () => {
        // Show error when leaving the field
        const error = f.validate(input.value);
        setFieldState(f, error);
      });
    });
  }

  function init() {
    if (!form) return;

    attachLiveValidation();

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateAll()) return;

      const fname   = document.getElementById('fname').value.trim();
      const lname   = document.getElementById('lname').value.trim();
      const email   = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();

      const submission = {
        id:        crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36),
        name:      `${fname} ${lname}`,
        email,
        message,
        timestamp: new Date().toISOString()
      };

      saveSubmission(submission);
      showSuccess();

      // Refresh admin count badge if the panel is open
      if (typeof AdminPanel !== 'undefined') {
        AdminPanel.refreshCount();
      }
    });

    if (sendAgainBtn) {
      sendAgainBtn.addEventListener('click', resetForm);
    }
  }

  return { init, getSubmissions };
})();


/* ================================================
   6. ADMIN PANEL
   ================================================ */
const AdminPanel = (() => {
  // Demo credentials — in a real app these would be server-side
  const CREDENTIALS = { username: 'admin', password: 'admin123' };

  const revealBtn   = document.getElementById('adminRevealBtn');
  const panel       = document.getElementById('adminPanel');
  const loginView   = document.getElementById('adminLogin');
  const dashView    = document.getElementById('adminDash');
  const loginBtn    = document.getElementById('loginBtn');
  const logoutBtn   = document.getElementById('logoutBtn');
  const userInput   = document.getElementById('adminUser');
  const passInput   = document.getElementById('adminPass');
  const loginErrEl  = document.getElementById('loginErr');
  const countEl     = document.getElementById('submissionCount');
  const listEl      = document.getElementById('responsesList');

  let isLoggedIn = false;

  /** Toggle panel visibility */
  function togglePanel() {
    const isHidden = panel.hasAttribute('hidden');
    if (isHidden) {
      panel.removeAttribute('hidden');
      revealBtn.setAttribute('aria-expanded', 'true');
      refreshCount();
    } else {
      panel.setAttribute('hidden', '');
      revealBtn.setAttribute('aria-expanded', 'false');
    }
  }

  /** Show a login error message */
  function showLoginError(msg) {
    loginErrEl.textContent = msg;
    loginErrEl.removeAttribute('hidden');
    passInput.value = '';
    passInput.focus();
    passInput.classList.add('is-error');
    setTimeout(() => passInput.classList.remove('is-error'), 1200);
  }

  /** Attempt login with current field values */
  function attemptLogin() {
    const user = userInput.value.trim();
    const pass = passInput.value;

    if (!user || !pass) {
      showLoginError('Please enter both username and password.');
      return;
    }

    if (user === CREDENTIALS.username && pass === CREDENTIALS.password) {
      loginErrEl.setAttribute('hidden', '');
      loginView.style.display = 'none';
      dashView.removeAttribute('hidden');
      isLoggedIn = true;
      renderResponses();
    } else {
      showLoginError('Incorrect username or password. Try: admin / admin123');
    }
  }

  /** Log out and return to login form */
  function logout() {
    isLoggedIn = false;
    dashView.setAttribute('hidden', '');
    loginView.style.display = '';
    userInput.value = '';
    passInput.value = '';
    loginErrEl.setAttribute('hidden', '');
  }

  /** Format an ISO timestamp for display */
  function formatDate(iso) {
    const d = new Date(iso);
    const date = d.toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
    const time = d.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit'
    });
    return `${date} at ${time}`;
  }

  /** Escape HTML to prevent XSS */
  function esc(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Build HTML for one response card */
  function buildCard(submission) {
    return `
      <div class="response-card" data-id="${esc(submission.id)}">
        <div class="response-meta">
          <div class="response-sender">
            <strong>${esc(submission.name)}</strong>
            <em>${esc(submission.email)}</em>
          </div>
          <div class="response-time">${formatDate(submission.timestamp)}</div>
        </div>
        <p class="response-msg">${esc(submission.message)}</p>
      </div>`;
  }

  /** Render all stored submissions into the list */
  function renderResponses() {
    const submissions = ContactForm.getSubmissions();
    refreshCount(submissions.length);

    if (submissions.length === 0) {
      listEl.innerHTML = `
        <div class="no-messages">
          <div class="no-messages-icon">📭</div>
          <p>No submissions yet.<br>Messages from the contact form will appear here.</p>
        </div>`;
      return;
    }

    listEl.innerHTML = submissions.map(buildCard).join('');
  }

  /** Update the count badge without re-rendering cards */
  function refreshCount(count) {
    const total = count !== undefined ? count : ContactForm.getSubmissions().length;
    if (countEl) {
      countEl.textContent = `${total} submission${total !== 1 ? 's' : ''} total`;
    }
  }

  function init() {
    if (!revealBtn || !panel) return;

    revealBtn.addEventListener('click', togglePanel);

    loginBtn.addEventListener('click', attemptLogin);

    // Allow Enter key in password field to trigger login
    passInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') attemptLogin();
    });
    userInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') attemptLogin();
    });

    logoutBtn.addEventListener('click', logout);

    refreshCount();
  }

  return { init, refreshCount };
})();


/* ================================================
   7. FOOTER YEAR
   ================================================ */
function setFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}


/* ================================================
   8. INIT — runs after DOM is ready
   ================================================ */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  NavManager.init();
  RevealManager.init();
  SkillBars.init();
  ContactForm.init();
  AdminPanel.init();
  setFooterYear();
});