// File: frontend/src/js/index.js

import '../styles/styles.css';

console.log('TrashGu Frontend Started from src/js/index.js!');

const API_BASE_URL = 'http://127.0.0.1:5000';

// --- Helpers: Session & Avatar Resolution ---
function getStoredSession() {
  const authToken = localStorage.getItem('authToken');
  const currentUserString = localStorage.getItem('currentUser');
  let currentUser = null;

  if (currentUserString) {
    try {
      currentUser = JSON.parse(currentUserString);
    } catch (e) {
      console.error('Error parsing currentUser from localStorage:', e);
      clearSessionStorage();
      return { authToken: null, currentUser: null };
    }
  }

  if (authToken && !currentUser) {
    clearSessionStorage();
    return { authToken: null, currentUser: null };
  }

  return { authToken, currentUser };
}

function clearSessionStorage() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('userAvatar');
}

function getUserDisplayName(currentUser) {
  if (!currentUser) return 'User';
  if (currentUser.namaPengguna && currentUser.namaPengguna.trim()) {
    return currentUser.namaPengguna.trim();
  }
  if (currentUser.email && currentUser.email.includes('@')) {
    return currentUser.email.split('@')[0];
  }
  return 'User';
}

function getUserInitials(name) {
  const cleaned = (name || 'U').trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function resolveAvatarUrl(currentUser) {
  const rawAvatar =
    (currentUser && typeof currentUser.avatarUrl === 'string' && currentUser.avatarUrl.trim()) ||
    (localStorage.getItem('userAvatar') || '').trim();

  if (!rawAvatar) return null;
  if (/^https?:\/\//i.test(rawAvatar)) return rawAvatar;
  if (rawAvatar.startsWith('/')) return `${API_BASE_URL}${rawAvatar}`;
  return `${API_BASE_URL}/${rawAvatar}`;
}

function applyAvatarElement(imgEl, fallbackEl, currentUser) {
  const displayName = getUserDisplayName(currentUser);
  const initials = getUserInitials(displayName);
  const resolvedUrl = resolveAvatarUrl(currentUser);

  if (fallbackEl) {
    fallbackEl.textContent = initials;
  }

  if (!imgEl) return;

  if (resolvedUrl) {
    imgEl.onerror = () => {
      imgEl.classList.add('hidden');
      imgEl.removeAttribute('src');
      if (fallbackEl) fallbackEl.classList.remove('hidden');
    };
    imgEl.onload = () => {
      imgEl.classList.remove('hidden');
      if (fallbackEl) fallbackEl.classList.add('hidden');
    };
    imgEl.src = resolvedUrl;
    imgEl.alt = `Avatar ${displayName}`;
    imgEl.classList.remove('hidden');
    if (fallbackEl) fallbackEl.classList.add('hidden');
  } else {
    imgEl.classList.add('hidden');
    imgEl.removeAttribute('src');
    if (fallbackEl) fallbackEl.classList.remove('hidden');
  }
}

// Expose shared helpers for dashboard.html without altering API contracts
window.TrashGuSession = {
  API_BASE_URL,
  getStoredSession,
  clearSessionStorage,
  getUserDisplayName,
  getUserInitials,
  resolveAvatarUrl,
  applyAvatarElement,
};

// --- Public Site Header: Auth State, Profile Dropdown, Mobile Menu, Logout ---
function initPublicHeaderAuthAndMenus() {
  const header = document.querySelector('.trashgu-site-header');
  if (!header) return;

  const { authToken, currentUser } = getStoredSession();

  const navAuthGuest = document.getElementById('nav-auth-guest');
  const navAuthUser = document.getElementById('nav-auth-user');
  const userProfileButton = document.getElementById('user-profile-button');
  const userProfileDropdown = document.getElementById('user-profile-dropdown');
  const navbarUserNameShort = document.getElementById('navbar-user-name-short');
  const navbarUserAvatar = document.getElementById('navbar-user-avatar');
  const navbarUserAvatarFallback = document.getElementById('navbar-user-avatar-fallback');
  const navbarLogoutButton = document.getElementById('navbar-logout-button');

  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileNavAuthGuest = document.getElementById('mobile-nav-auth-guest');
  const mobileNavAuthUser = document.getElementById('mobile-nav-auth-user');
  const mobileNavbarUserName = document.getElementById('mobile-navbar-user-name');
  const mobileNavbarLogoutButton = document.getElementById('mobile-navbar-logout-button');
  const mobileNavProfileLink = document.getElementById('mobile-nav-profile-link');
  const mobileNavDashboardLink = document.querySelector('#mobile-menu a[href="./dashboard.html"]');

  const closeProfileDropdown = (returnFocus = false) => {
    if (!userProfileDropdown || userProfileDropdown.classList.contains('hidden')) return;
    userProfileDropdown.classList.add('hidden');
    userProfileButton?.setAttribute('aria-expanded', 'false');
    if (returnFocus) userProfileButton?.focus();
  };

  const closeMobileMenu = (returnFocus = false) => {
    if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
    mobileMenu.classList.add('hidden');
    mobileMenuButton?.setAttribute('aria-expanded', 'false');
    mobileMenuButton?.setAttribute('aria-label', 'Buka navigasi');
    if (returnFocus) mobileMenuButton?.focus();
  };

  if (authToken && currentUser) {
    const displayName = getUserDisplayName(currentUser);
    if (navAuthGuest) navAuthGuest.classList.add('hidden');
    if (navAuthUser) navAuthUser.classList.remove('hidden');
    if (navbarUserNameShort) navbarUserNameShort.textContent = displayName;
    applyAvatarElement(navbarUserAvatar, navbarUserAvatarFallback, currentUser);

    if (mobileNavAuthGuest) mobileNavAuthGuest.classList.add('hidden');
    if (mobileNavAuthUser) mobileNavAuthUser.classList.remove('hidden');
    if (mobileNavbarUserName) mobileNavbarUserName.textContent = displayName;
    if (mobileNavProfileLink) mobileNavProfileLink.classList.remove('hidden');
    if (mobileNavDashboardLink) mobileNavDashboardLink.classList.remove('hidden');
  } else {
    if (navAuthGuest) navAuthGuest.classList.remove('hidden');
    if (navAuthUser) navAuthUser.classList.add('hidden');

    if (mobileNavAuthGuest) mobileNavAuthGuest.classList.remove('hidden');
    if (mobileNavAuthUser) mobileNavAuthUser.classList.add('hidden');
    if (mobileNavProfileLink) mobileNavProfileLink.classList.add('hidden');
    if (mobileNavDashboardLink) mobileNavDashboardLink.classList.add('hidden');
  }

  const handleLogout = (event) => {
    event.preventDefault();
    clearSessionStorage();
    window.location.href = './login.html';
  };

  navbarLogoutButton?.addEventListener('click', handleLogout);
  mobileNavbarLogoutButton?.addEventListener('click', handleLogout);

  if (userProfileButton && userProfileDropdown) {
    userProfileButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = userProfileDropdown.classList.contains('hidden');
      closeMobileMenu(false);
      userProfileDropdown.classList.toggle('hidden', !willOpen);
      userProfileButton.setAttribute('aria-expanded', String(willOpen));
    });
  }

  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = mobileMenu.classList.contains('hidden');
      closeProfileDropdown(false);
      mobileMenu.classList.toggle('hidden', !willOpen);
      mobileMenuButton.setAttribute('aria-expanded', String(willOpen));
      mobileMenuButton.setAttribute('aria-label', willOpen ? 'Tutup navigasi' : 'Buka navigasi');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMobileMenu(false));
    });
  }

  document.addEventListener('click', (event) => {
    if (
      userProfileDropdown &&
      !userProfileDropdown.classList.contains('hidden') &&
      !userProfileButton?.contains(event.target) &&
      !userProfileDropdown.contains(event.target)
    ) {
      closeProfileDropdown(false);
    }
    if (
      mobileMenu &&
      !mobileMenu.classList.contains('hidden') &&
      !mobileMenuButton?.contains(event.target) &&
      !mobileMenu.contains(event.target)
    ) {
      closeMobileMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (userProfileDropdown && !userProfileDropdown.classList.contains('hidden')) {
      closeProfileDropdown(true);
    }
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      closeMobileMenu(true);
    }
  });
}

// --- Semantic Active Navigation State (Desktop + Mobile Synchronized) ---
function initActiveNavigation() {
  const header = document.querySelector('.trashgu-site-header');
  if (!header) return;

  const navLinks = [...header.querySelectorAll('[data-nav-key]')];
  if (!navLinks.length) return;

  const pathname = window.location.pathname.split('/').pop() || 'index.html';
  const isHomePage = pathname === '' || pathname === 'index.html';
  const sectionKeys = ['tentang', 'fitur', 'artikel'];

  const setActiveKey = (activeKey, isSectionLocation = false) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.navKey === activeKey;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', isSectionLocation ? 'location' : 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (!isHomePage) {
    if (pathname === 'klasifikasi.html' || pathname === 'hasil-klasifikasi.html') {
      setActiveKey('klasifikasi', false);
    } else if (pathname === 'tim-teknologi.html') {
      setActiveKey('tim-teknologi', false);
    }
    return;
  }

  // Homepage: resolve by hash first, then keep synchronized on scroll, hashchange, and popstate
  const resolveFromHash = () => {
    const hash = window.location.hash.replace(/^#/, '');
    if (sectionKeys.includes(hash)) {
      setActiveKey(hash, true);
      return true;
    }
    return false;
  };

  const resolveFromScroll = () => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const headerHeight = header.getBoundingClientRect().height || 64;
    const probeY = scrollY + headerHeight + 120;

    if (scrollY < 80) {
      setActiveKey('beranda', false);
      return;
    }

    let matchedSection = null;
    for (const key of sectionKeys) {
      const sectionEl = document.getElementById(key);
      if (!sectionEl) continue;
      const top = sectionEl.offsetTop;
      const bottom = top + sectionEl.offsetHeight;
      if (probeY >= top && probeY < bottom) {
        matchedSection = key;
        break;
      }
    }

    // Check if scrolled past #cara-penggunaan into #artikel or near bottom
    if (!matchedSection) {
      for (let i = sectionKeys.length - 1; i >= 0; i--) {
        const sectionEl = document.getElementById(sectionKeys[i]);
        if (sectionEl && probeY >= sectionEl.offsetTop) {
          matchedSection = sectionKeys[i];
          break;
        }
      }
    }

    if (matchedSection) {
      setActiveKey(matchedSection, true);
    } else {
      setActiveKey('beranda', false);
    }
  };

  let lockUntil = 0;

  if (!resolveFromHash()) {
    resolveFromScroll();
  } else {
    lockUntil = Date.now() + 450;
  }

  navLinks.forEach((link) => {
    const key = link.dataset.navKey;
    if (sectionKeys.includes(key)) {
      link.addEventListener('click', () => {
        lockUntil = Date.now() + 600;
        setActiveKey(key, true);
      });
    } else if (key === 'beranda') {
      link.addEventListener('click', () => {
        lockUntil = Date.now() + 600;
        setActiveKey('beranda', false);
      });
    }
  });

  window.addEventListener('hashchange', () => {
    lockUntil = Date.now() + 450;
    if (!resolveFromHash()) {
      resolveFromScroll();
    }
  });

  window.addEventListener('popstate', () => {
    lockUntil = Date.now() + 450;
    if (!resolveFromHash()) {
      resolveFromScroll();
    }
  });

  let scrollRaf = null;
  window.addEventListener(
    'scroll',
    () => {
      if (Date.now() < lockUntil) return;
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = null;
        resolveFromScroll();
      });
    },
    { passive: true }
  );
}

// --- Scroll-to-Top Behavior ---
function initScrollToTop() {
  const scrollToTopBtn =
    document.getElementById('scrollToTopBtn') ||
    document.getElementById('scrollToTopBtnTimPage') ||
    document.getElementById('scrollToTopBtnKlasifikasi') ||
    document.getElementById('scrollToTopBtnHasil') ||
    document.getElementById('scrollToTopBtnDashboard');

  if (!scrollToTopBtn) return;

  const mainScrollArea = document.querySelector('main.flex-1.overflow-y-auto');
  const scrollElement = mainScrollArea || window;

  const handleScroll = () => {
    const scrollTop = mainScrollArea
      ? mainScrollArea.scrollTop
      : document.documentElement.scrollTop || document.body.scrollTop;
    if (scrollTop > 300) {
      scrollToTopBtn.classList.remove('hidden', 'opacity-0', 'visibility-hidden');
      scrollToTopBtn.classList.add('opacity-100', 'visibility-visible');
    } else {
      scrollToTopBtn.classList.remove('opacity-100', 'visibility-visible');
      scrollToTopBtn.classList.add('hidden', 'opacity-0', 'visibility-hidden');
    }
  };

  scrollElement.addEventListener('scroll', handleScroll, { passive: true });
  scrollToTopBtn.addEventListener('click', () => {
    scrollElement.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

let trashguInitialized = false;

function bootstrapTrashGuShell() {
  if (trashguInitialized) return;
  trashguInitialized = true;
  initPublicHeaderAuthAndMenus();
  initActiveNavigation();
  initScrollToTop();
}

// Execute immediately when deferred bundle runs after HTML parse to prevent first-render auth/nav flashes
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapTrashGuShell, { once: true });
} else {
  bootstrapTrashGuShell();
}
