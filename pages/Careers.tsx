import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Sparkles, Clock } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { COMPANY_EMAIL } from '../constants';

const OPEN_ROLES = [
  {
    title: 'Senior React & TypeScript Engineer',
    location: 'London / Hybrid UK',
    type: 'Full-Time',
    summary: 'Build fast, accessible, conversion-focused web platforms and client portals using React, Vite, and Tailwind CSS.',
  },
  {
    title: 'AI Automation Specialist',
    location: 'Remote (UK)',
    type: 'Full-Time / Contract',
    summary: 'Design custom Google Workspace, Make.com, and API automation systems that save UK SMEs hours every week.',
  },
  {
    title: 'Performance Marketing Strategist',
    location: 'London / Hybrid UK',
    type: 'Full-Time',
    summary: 'Lead technical SEO, Google Ads, and Meta campaigns focused on measurable revenue and lead quality.',
  },
];

export const Careers: React.FC = () => {
  return (
    <div className="w-full bg-brand-lightGrey min-h-screen">
      <SEO
        title="Careers | OptiScale Digital"
        description="Join OptiScale Digital in London or remotely across the UK. Explore open roles in web engineering, AI automation, and digital marketing."
      />

      <section className="bg-brand-secondary text-white py-14 sm:py-20 lg:py-24">
        <div className="container text-center">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-brand-accent mb-4">
            Join Our Team
          </p>
          <h1 className="text-h1 text-white max-w-3xl mx-auto mb-5">
            Build Digital Systems That Matter.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-[60ch] mx-auto leading-relaxed">
            We are a UK-based team of engineers, strategists, and creatives helping ambitious businesses scale with clarity and precision.
          </p>
        </div>
      </section>

      <section className="py-section">
        <div className="container max-w-4xl">
          <h2 className="text-h3 text-brand-secondary mb-6 sm:mb-8">Current Opportunities</h2>

          <div className="space-y-5">
            {OPEN_ROLES.map((role) => (
              <div
                key={role.title}
                className="bg-white rounded-2xl border border-brand-borderGrey p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-brand-secondary mb-2">{role.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-brand-textGrey mb-3">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-brand-primary" aria-hidden="true" />
                      {role.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} className="text-brand-primary" aria-hidden="true" />
                      {role.type}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-brand-textGrey leading-relaxed max-w-[58ch]">
                    {role.summary}
                  </p>
                </div>
                <a
                  href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                  className="shrink-0 w-full sm:w-auto"
                >
                  <Button variant="primary" className="w-full sm:w-auto gap-2 min-h-[44px] whitespace-nowrap">
                    Apply Now <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                </a>
              </div>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 bg-brand-navy text-white rounded-2xl p-6 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-brand-primary/20 text-brand-accent flex items-center justify-center mx-auto mb-4">
              <Sparkles size={24} aria-hidden="true" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3">Don&apos;t see your exact role?</h3>
            <p className="text-sm sm:text-base text-slate-300 max-w-lg mx-auto mb-6 leading-relaxed">
              We are always keen to meet talented developers, designers, and growth specialists. Send your portfolio or CV and tell us what you build.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent('Speculative Application')}`} className="w-full sm:w-auto">
                <Button variant="primary" className="w-full sm:w-auto gap-2 min-h-[44px]">
                  <Mail size={16} aria-hidden="true" /> Send Your CV
                </Button>
              </a>
              <Link to="/contact" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 hover:text-white min-h-[44px]">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
