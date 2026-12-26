
import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_NAME, COMPANY_ADDRESS, COMPANY_EMAIL, COMPANY_PHONE, COMPANY_LINKEDIN, EBOOK_SHOP_URL } from '../constants';
import { Linkedin, Twitter, Facebook, ExternalLink, Lock, MapPin, Mail, Phone } from 'lucide-react';
import { Logo } from './Logo';
import { openCookiePreferences } from '../utils/consentManager';
import { trackEmail, trackPhone } from '../utils/analytics';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-navy text-white pt-14 sm:pt-16 pb-8">
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="mb-5 flex items-center">
              <Logo light={true} className="h-11 md:h-12 w-auto" />
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-6 max-w-xs">
              Transforming UK businesses through intelligent design, AI automation, and data-driven marketing strategies.
            </p>
            <div className="flex gap-3">
              <a
                href={COMPANY_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 text-gray-300 hover:text-brand-cyan hover:bg-white/10 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </a>
              <a
                href="https://twitter.com/optiscale"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 text-gray-300 hover:text-brand-cyan hover:bg-white/10 transition-colors"
                aria-label="Twitter"
              >
                <Twitter size={18} />
              </a>
              <a
                href="https://www.facebook.com/optiscale"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 text-gray-300 hover:text-brand-cyan hover:bg-white/10 transition-colors"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold mb-4 text-brand-cyan">Services</h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link to="/services/web-design" className="inline-block py-0.5 hover:text-white transition-colors">Website Design</Link></li>
              <li><Link to="/services/digital-marketing" className="inline-block py-0.5 hover:text-white transition-colors">Digital Marketing</Link></li>
              <li><Link to="/services/ai-automation" className="inline-block py-0.5 hover:text-white transition-colors">AI Automation</Link></li>
              <li><Link to="/services/creative" className="inline-block py-0.5 hover:text-white transition-colors">Creative Services</Link></li>
              <li><Link to="/services" className="inline-block py-0.5 hover:text-white transition-colors">All Services</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold mb-4 text-brand-cyan">Company</h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link to="/about" className="inline-block py-0.5 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/portfolio" className="inline-block py-0.5 hover:text-white transition-colors">Our Portfolio</Link></li>
              <li><Link to="/blog" className="inline-block py-0.5 hover:text-white transition-colors">Insights Blog</Link></li>
              <li>
                <a
                  href={EBOOK_SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 py-0.5 group"
                >
                  E-book Shop <ExternalLink size={13} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li><Link to="/contact" className="inline-block py-0.5 hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/careers" className="inline-block py-0.5 hover:text-white transition-colors">Careers</Link></li>
              <li>
                <a
                  href="https://lookerstudio.google.com/reporting/50782672-741f-4283-a62f-923200aa6b44"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 py-0.5 group"
                >
                  Client Portal <ExternalLink size={13} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li>
                <Link to="/onboarding" className="inline-block py-0.5 hover:text-white transition-colors">
                  Client Onboarding
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-gray-400">
                  <Lock size={12} /> Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold mb-4 text-brand-cyan">Contact</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-brand-cyan shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{COMPANY_ADDRESS}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-brand-cyan shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  onClick={() => trackEmail(COMPANY_EMAIL, 'Footer')}
                  className="hover:text-white break-all"
                >
                  {COMPANY_EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-brand-cyan shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${COMPANY_PHONE.replace(/\s/g, '')}`}
                  onClick={() => trackPhone(COMPANY_PHONE, 'Footer')}
                  className="hover:text-white"
                >
                  {COMPANY_PHONE}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 mt-8 flex flex-col lg:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <div className="text-center lg:text-left">
            <p>&copy; {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</p>
            <p className="mt-1">Registration No. Registered in England &amp; Wales: 16937899</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-end items-center">
            <Link to="/privacy-policy" className="hover:text-white transition-colors py-1">Privacy Policy</Link>
            <Link to="/cookie-policy" className="hover:text-white transition-colors py-1">Cookie Policy</Link>
            <button
              type="button"
              onClick={openCookiePreferences}
              className="hover:text-brand-cyan text-gray-300 hover:underline transition-colors py-1"
            >
              Cookie Preferences
            </button>
            <Link to="/terms" className="hover:text-white transition-colors py-1">Terms of Service</Link>
            <Link to="/data-security" className="hover:text-white transition-colors py-1">Data Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
