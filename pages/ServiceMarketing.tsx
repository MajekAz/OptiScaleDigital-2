import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { 
  Search, Target, Mail, BarChart, TrendingUp, Zap, 
  ArrowRight, CheckCircle2, Globe, MousePointer2, ShieldCheck,
  Share2, FileText, MousePointerClick
} from 'lucide-react';
import { IMAGES } from '../assets';
import { SEO } from '../components/SEO';
import { trackServicePageView } from '../utils/analytics';

export const ServiceMarketing: React.FC = () => {
  useEffect(() => {
    trackServicePageView('Digital Marketing', '/services/digital-marketing');
  }, []);
  return (
    <div className="w-full">
      <SEO 
        title="Digital Marketing UK | SEO & Performance Marketing"
        description="Data-driven marketing strategies built to deliver measurable revenue growth for UK businesses."
      />

      {/* 1. Hero with Service Promise */}
      <section className="relative py-14 sm:py-20 lg:py-32 bg-brand-secondary text-white overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={IMAGES.services.digitalMarketing} 
            alt="Digital Marketing Background" 
            className="w-full h-full object-cover opacity-20"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-secondary/90 via-brand-secondary/75 to-brand-secondary"></div>
        </div>

        <div className="container relative z-10 text-center">
          <div className="inline-block px-4 py-1.5 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-blue-200 text-xs font-bold uppercase tracking-widest mb-6">
            The Performance Growth Engine
          </div>
          <h1 className="text-h1 mb-5 max-w-4xl mx-auto leading-tight">
            Dominate Your <span className="text-brand-primary">Digital Market.</span>
          </h1>
          <p className="text-lg sm:text-2xl font-medium text-white/95 mb-5 max-w-3xl mx-auto">
            Data-Driven Strategies. Measurable Revenue Growth.
          </p>
          <p className="text-base sm:text-lg text-slate-200 mb-9 max-w-[65ch] mx-auto leading-relaxed">
            We don't just generate "clicks"—we engineer high-intent marketing architectures that capture attention, build authority, and turn your digital presence into a consistent revenue engine.
          </p>
          <div className="flex justify-center">
            <Link to="/booking" className="w-full sm:w-auto">
              <Button variant="primary" className="w-full sm:w-auto px-10 py-4 text-base sm:text-lg min-h-[48px] shadow-2xl shadow-brand-primary/20 hover:shadow-brand-primary/40 transition-all">
                Claim Your Growth Audit
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Problem → Solution Narrative */}
      <section className="py-section bg-white">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div>
              <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">The Problem</span>
              <h2 className="text-h3 text-brand-secondary mt-2 mb-5 max-w-md">Invisible to Your Ideal Customers.</h2>
              <p className="text-brand-textGrey mb-6 leading-relaxed max-w-[65ch]">
                Your brand is high-quality, but your digital footprint is silent. You're spending money on ads that generate "clicks" but zero measurable revenue. In the UK market, being second is being last.
              </p>
            </div>
            <div className="bg-brand-lightGrey p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] border border-brand-primary/20 shadow-xl">
              <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">The Scalable Solution</span>
              <h2 className="text-h3 text-brand-secondary mt-2 mb-6 max-w-md">Data-Backed Growth Frameworks.</h2>
              <p className="text-brand-textGrey mb-8 leading-relaxed max-w-[65ch]">
                We combine technical SEO precision with aggressive PPC targeting to place your brand in front of customers exactly when they are ready to purchase.
              </p>
              <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-brand-borderGrey">
                <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
                   <TrendingUp size={24} />
                </div>
                <div>
                   <p className="font-bold text-brand-secondary">Targeted Intent</p>
                   <p className="text-xs text-brand-textGrey uppercase font-bold">Higher Quality Leads Only</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Deliverables List */}
      <section className="py-section bg-brand-lightGrey">
        <div className="container">
          <div className="text-center mb-24">
            <h2 className="text-h2 text-brand-secondary">Dominate the Digital Landscape</h2>
            <p className="text-brand-textGrey mt-6 max-w-[65ch] mx-auto">
              Our full-suite marketing architecture is engineered to capture attention, build authority, and drive measurable revenue growth.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Deliverable 
              icon={<Target />} 
              title="PPC Ads (Google & Meta)" 
              desc="Laser-targeted campaigns that focus on conversion, not just clicks. We optimize for the lowest CPA and highest lead quality." 
            />
            <Deliverable 
              icon={<Share2 />} 
              title="Social Media Marketing" 
              desc="Build a loyal community and drive organic traffic through high-impact content and data-driven engagement strategies." 
            />
            <Deliverable 
              icon={<Mail />} 
              title="E-Marketing & Newsletters" 
              desc="Turn your database into a revenue engine with automated email sequences and newsletters that nurture leads into repeat buyers." 
            />
            <Deliverable 
              icon={<FileText />} 
              title="Content Marketing" 
              desc="Strategy-led articles, whitepapers, and case studies that establish your brand as a market leader while boosting SEO weight." 
            />
            <Deliverable 
              icon={<Search />} 
              title="Strategic SEO" 
              desc="Climb to Page 1 with rigorous on-page, off-page, and technical audits designed for long-term organic dominance." 
            />
            <Deliverable 
              icon={<MousePointerClick />} 
              title="Conversion Optimization" 
              desc="We don't just send traffic; we turn it into buyers. Continuous A/B testing and heatmap analysis to maximize your site's ROI." 
            />
          </div>
          <div className="mt-20 text-center">
            <Link to="/booking">
              <Button variant="primary" className="px-10 py-5">
                Request Growth Audit
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Process Steps */}
      <section className="py-section bg-brand-secondary text-white">
        <div className="container text-center">
          <h2 className="text-h2 mb-24 max-w-3xl mx-auto">The Road to Market Dominance</h2>
          <div className="grid md:grid-cols-4 gap-12">
            <Step n="1" t="Audit" d="Mapping competitors and current conversion leaks." />
            <Step n="2" t="Blueprint" d="Building a bespoke growth roadmap focused on your KPIs." />
            <Step n="3" t="Execute" d="Launching data-backed campaigns across key channels." />
            <Step n="4" t="Optimise" d="Continuous refinement to maximize your monthly ROI." />
          </div>
        </div>
      </section>

      {/* 5. Benefits */}
      <section className="py-section bg-white">
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-12">
            <Benefit icon={<MousePointer2 />} title="High Intent" desc="We focus on customers ready to buy, minimizing wasted spend." />
            <Benefit icon={<ShieldCheck />} title="Full Transparency" desc="No hidden costs. You see the same metrics we do, in real-time." />
            <Benefit icon={<TrendingUp />} title="Compounding Value" desc="SEO and brand authority that builds momentum every single month." />
          </div>
        </div>
      </section>

      {/* 6. CTA */}
      <section className="py-24 bg-brand-primary text-center">
        <div className="container">
          <h2 className="text-h2 text-white mb-8 max-w-2xl mx-auto">Ready to Own Your Market?</h2>
          <p className="text-xl text-white/80 mb-12 max-w-[65ch] mx-auto">Get a free digital footprint analysis today and see where you're losing to competitors.</p>
          <Link to="/contact">
            <Button variant="secondary" className="px-12 py-5 text-lg">Claim Free Strategy</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

const Deliverable = ({ icon, title, desc }: any) => (
  <div className="p-6 sm:p-8 lg:p-10 bg-white rounded-3xl border border-brand-borderGrey hover:border-brand-primary transition-all shadow-sm hover:shadow-xl group">
    <div className="text-brand-primary mb-5 transition-transform group-hover:scale-110">{React.cloneElement(icon, { size: 32 })}</div>
    <h4 className="text-lg sm:text-xl font-bold mb-3 text-brand-secondary">{title}</h4>
    <p className="text-brand-textGrey text-sm leading-relaxed max-w-[65ch]">{desc}</p>
  </div>
);

const Step = ({ n, t, d }: any) => (
  <div className="text-center">
    <div className="text-5xl font-black text-white/15 mb-4">{n}</div>
    <h4 className="text-xl font-bold mb-2">{t}</h4>
    <p className="text-sm text-slate-300 leading-relaxed">{d}</p>
  </div>
);

const Benefit = ({ icon, title, desc }: any) => (
  <div className="text-center p-6 sm:p-8 bg-brand-lightGrey rounded-3xl border border-brand-borderGrey">
    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand-primary shadow-md">
      {React.cloneElement(icon, { size: 32 })}
    </div>
    <h4 className="text-xl sm:text-2xl font-bold mb-3 text-brand-secondary">{title}</h4>
    <p className="text-brand-textGrey leading-relaxed max-w-[65ch] mx-auto">{desc}</p>
  </div>
);
