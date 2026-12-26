import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, ExternalLink } from 'lucide-react';
import { NAV_LINKS, COMPANY_LINKEDIN } from '../constants';
import { Logo } from './Logo';
import { trackLeadGeneration } from '../utils/analytics';

export const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false);
    setDropdownOpen(false);
    setMobileServicesOpen(false);
  }, [location.pathname, location.search]);

  // Close mobile menu when resizing into desktop breakpoint
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsOpen(false);
        setMobileServicesOpen(false);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Lock background page scroll while mobile menu is open (iOS Safari safe)
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const originalBodyStyle = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    // Move focus to close button when drawer opens
    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = originalBodyStyle.overflow;
      document.body.style.position = originalBodyStyle.position;
      document.body.style.top = originalBodyStyle.top;
      document.body.style.width = originalBodyStyle.width;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  // Keyboard Escape handler & click-outside handler for desktop dropdown
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isOpen) {
          setIsOpen(false);
          menuButtonRef.current?.focus();
        }
        if (dropdownOpen) {
          setDropdownOpen(false);
        }
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, dropdownOpen]);

  // Ensure dark mode is removed if previously set by user
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('theme');
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
  }, []);

  const isActivePath = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-[100] bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between gap-4 h-16 lg:h-[72px]"
        >
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center shrink-0 focus-visible:rounded-md"
            onClick={() => setIsOpen(false)}
          >
            <Logo className="h-9 sm:h-10 lg:h-10 xl:h-11 w-auto" />
          </Link>

          {/* Desktop Navigation (1024px and up) */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0">
            {NAV_LINKS.map((link) => (
              <div key={link.path} className="relative shrink-0">
                {link.subLinks ? (
                  <div
                    ref={dropdownRef}
                    className="relative flex items-center"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <Link
                      to={link.path}
                      className={`text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors py-2 ${
                        isActivePath(link.path)
                          ? 'text-brand-blue font-semibold'
                          : 'text-gray-700 hover:text-brand-blue'
                      }`}
                    >
                      {link.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      aria-expanded={dropdownOpen}
                      aria-haspopup="true"
                      aria-label="Toggle Services submenu"
                      className="p-1 ml-0.5 text-gray-600 hover:text-brand-blue transition-colors rounded"
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {dropdownOpen && (
                      <div
                        role="menu"
                        className="absolute top-full left-0 w-52 pt-2 z-[120]"
                      >
                        <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100 py-1">
                          {link.subLinks.map((sub) => (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              role="menuitem"
                              onClick={() => setDropdownOpen(false)}
                              className={`block px-4 py-2.5 text-sm transition-colors ${
                                location.pathname === sub.path
                                  ? 'bg-brand-lightGrey text-brand-blue font-semibold'
                                  : 'text-gray-700 hover:bg-brand-lightGrey hover:text-brand-blue'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : link.external ? (
                  <a
                    href={link.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] xl:text-sm font-medium text-gray-700 hover:text-brand-blue whitespace-nowrap transition-colors py-2"
                  >
                    {link.label}
                    <ExternalLink size={12} className="opacity-60" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={link.path}
                    className={`text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors py-2 ${
                      isActivePath(link.path)
                        ? 'text-brand-blue font-semibold underline underline-offset-8 decoration-2'
                        : 'text-gray-700 hover:text-brand-blue'
                    }`}
                  >
                    {link.label}
                  </Link>
                )}
              </div>
            ))}

            <Link
              to="/booking"
              onClick={() => trackLeadGeneration('Book Consultation', 'Desktop Header')}
              className="shrink-0 ml-1"
            >
              <span className="inline-flex items-center justify-center px-4 xl:px-5 py-2.5 text-[13px] xl:text-sm font-semibold bg-brand-blue text-white rounded-lg hover:bg-brand-hover transition-colors shadow-sm whitespace-nowrap">
                Book Consultation
              </span>
            </Link>
          </div>

          {/* Mobile & Tablet Hamburger Trigger (< 1024px) */}
          <button
            ref={menuButtonRef}
            type="button"
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-lg text-brand-navy hover:bg-gray-100 transition-colors shrink-0"
            onClick={() => setIsOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            <Menu size={26} aria-hidden="true" />
          </button>
        </nav>
      </div>
      </header>

      {/* Mobile & Tablet Drawer (rendered outside <header> so backdrop-blur-md cannot clip position:fixed) */}
      {isOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 h-[100dvh] z-[150] lg:hidden bg-brand-navy text-white flex flex-col"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/10 shrink-0">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="flex items-center shrink-0"
            >
              <Logo light className="h-9 sm:h-10 w-auto" />
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setIsOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            >
              <X size={26} aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Links */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-6">
            <ul className="space-y-1 max-w-md mx-auto">
              {NAV_LINKS.map((link) => (
                <li key={link.path} className="border-b border-white/5 last:border-b-0">
                  {link.subLinks ? (
                    <div>
                      <button
                        type="button"
                        onClick={() => setMobileServicesOpen((prev) => !prev)}
                        aria-expanded={mobileServicesOpen}
                        aria-controls="mobile-services-submenu"
                        className={`w-full flex items-center justify-between py-3.5 px-2 text-lg font-semibold min-h-[48px] text-left transition-colors ${
                          isActivePath(link.path) ? 'text-brand-accent' : 'text-white hover:text-brand-accent'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ChevronDown
                          size={20}
                          className={`transition-transform duration-200 ${
                            mobileServicesOpen ? 'rotate-180 text-brand-accent' : 'text-white/70'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {mobileServicesOpen && (
                        <ul
                          id="mobile-services-submenu"
                          className="pb-3 pl-4 space-y-1"
                        >
                          <li>
                            <Link
                              to={link.path}
                              onClick={() => setIsOpen(false)}
                              className={`block py-2.5 px-3 rounded-lg text-base font-medium min-h-[44px] transition-colors ${
                                location.pathname === link.path
                                  ? 'bg-white/10 text-brand-accent'
                                  : 'text-white/80 hover:bg-white/5 hover:text-white'
                              }`}
                            >
                              All Services
                            </Link>
                          </li>
                          {link.subLinks.map((sub) => (
                            <li key={sub.path}>
                              <Link
                                to={sub.path}
                                onClick={() => setIsOpen(false)}
                                className={`block py-2.5 px-3 rounded-lg text-base font-medium min-h-[44px] transition-colors ${
                                  location.pathname === sub.path
                                    ? 'bg-white/10 text-brand-accent'
                                    : 'text-white/80 hover:bg-white/5 hover:text-white'
                                }`}
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : link.external ? (
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-between py-3.5 px-2 text-lg font-semibold text-white hover:text-brand-accent min-h-[48px] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink size={16} className="text-white/60" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center py-3.5 px-2 text-lg font-semibold min-h-[48px] transition-colors ${
                        isActivePath(link.path) ? 'text-brand-accent' : 'text-white hover:text-brand-accent'
                      }`}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {/* Mobile Primary Action & Footer */}
            <div className="max-w-md mx-auto mt-8 pt-6 border-t border-white/10">
              <Link
                to="/booking"
                onClick={() => {
                  setIsOpen(false);
                  trackLeadGeneration('Book Consultation', 'Mobile Menu');
                }}
                className="flex items-center justify-center w-full py-3.5 px-6 text-base font-bold bg-brand-accent text-brand-navy rounded-xl hover:bg-emerald-400 transition-colors min-h-[48px]"
              >
                Book Consultation
              </Link>

              <div className="mt-6 flex items-center justify-center gap-6 text-sm text-white/70">
                <a
                  href={COMPANY_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-accent transition-colors py-1"
                >
                  LinkedIn
                </a>
                <a
                  href="https://twitter.com/optiscale"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-accent transition-colors py-1"
                >
                  X (Twitter)
                </a>
                <a
                  href="https://www.facebook.com/optiscale"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-accent transition-colors py-1"
                >
                  Facebook
                </a>
              </div>

              <p className="mt-5 text-center text-xs text-white/50">
                © {new Date().getFullYear()} OptiScale Digital LTD · London, UK
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
