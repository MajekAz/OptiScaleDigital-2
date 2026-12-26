import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Code, Bot, TrendingUp, Monitor, Smartphone, 
  Zap, Search, Layers, RefreshCw, PenTool, ShoppingCart, 
  ShieldCheck, CheckCircle2, Clock, Workflow, Database, 
  Target, BarChart3, MousePointer2, Globe, Palette, Instagram, Presentation
} from 'lucide-react';
import { Button } from '../components/Button';
import { IMAGES } from '../assets';
import { SEO } from '../components/SEO';
import { trackLeadGeneration, trackServicePageView, trackPricingCta } from '../utils/analytics';

export const Services: React.FC = () => {
  useEffect(() => {
    trackServicePageView('All Services', '/services');
  }, []);
  return (
    <div className="w-full">
      <SEO 
        title="Our Services | OptiScale Digital - Web, AI & Marketing UK"
        description="Comprehensive digital infrastructure for UK businesses. High-performance Web Design, custom AI Automation, and data-driven Digital Marketing."
      />

      {/* 1. Hero Section */}
      <section className="relative py-14 sm:py-20 lg:py-32 bg-brand-secondary text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={IMAGES.services.heroBg} 
            alt="Strategic Technology" 
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-secondary via-brand-secondary/90 to-brand-secondary"></div>
        </div>
        <div className="container relative z-10 text-center">
          <div className="inline-block px-4 py-1.5 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-blue-200 text-xs font-bold uppercase tracking-widest mb-6">
            Growth Infrastructure for UK Firms
          </div>
          <h1 className="text-h1 mb-5 max-w-4xl mx-auto">
            Strategic Solutions. <br className="hidden sm:block" /><span className="text-brand-primary">Measurable Growth.</span>
          </h1>
          <p className="text-base sm:text-xl text-slate-200 mb-9 max-w-[65ch] mx-auto">
            We engineer high-performance digital assets that solve operational bottlenecks and maximize revenue. Our services are built to work in synergy.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to="/contact" className="w-full sm:w-auto" onClick={() => trackLeadGeneration('Get a Proposal', 'Services Hero')}>
              <Button variant="primary" className="w-full sm:w-auto px-8 py-4 text-base sm:text-lg min-h-[48px]">Get a Proposal</Button>
            </Link>
            <Link to="/booking" className="w-full sm:w-auto" onClick={() => trackLeadGeneration('Book a Discovery Call', 'Services Hero')}>
              <Button variant="outline" className="w-full sm:w-auto px-8 py-4 text-base sm:text-lg min-h-[48px] border-white/25 text-white hover:bg-white/10 hover:border-white">
                Book a Discovery Call
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Core Services Grid */}
      <section className="py-section bg-white border-b border-brand-borderGrey">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <ServiceOverviewCard 
              icon={<Code size={32} />}
              title="Web Design"
              description="High-performance, bespoke React and WordPress sites built for UK speed and conversion."
              link="#web-design"
            />
            <ServiceOverviewCard 
              icon={<TrendingUp size={32} />}
              title="Digital Marketing"
              description="Data-led SEO and PPC campaigns that prioritise revenue over vanity metrics."
              link="#digital-marketing"
            />
            <ServiceOverviewCard 
              icon={<Bot size={32} />}
              title="AI Automation"
              description="Custom agents and workflows that reclaim 20+ hours of team time every single week."
              link="#ai-automation"
            />
            <ServiceOverviewCard 
              icon={<Palette size={32} />}
              title="Creative Services"
              description="High-impact visuals and brand identities that stop the scroll and drive clicks."
              link="#creative-services"
            />
          </div>
        </div>
      </section>

      {/* 3. Website Design Section */}
      <section id="web-design" className="py-section bg-brand-lightGrey">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div>
              <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">The Friction</span>
              <h2 className="text-h2 text-brand-secondary mt-2 mb-5 max-w-md">Your Website is Leaking Revenue.</h2>
              <p className="text-base sm:text-lg text-brand-textGrey mb-7 max-w-[65ch]">
                Most business sites are slow, cluttered, and fail to guide visitors toward a conversion. In the UK market, a 1-second delay in page load equals a 7% drop in conversions.
              </p>
              <div className="space-y-3.5 mb-8">
                <DeliverableItem text="Custom React & Next.js Development" />
                <DeliverableItem text="Conversion Rate Optimisation (CRO)" />
                <DeliverableItem text="Technical SEO Core Architecture" />
                <DeliverableItem text="Bank-Grade Security & SSL" />
              </div>
              <Link to="/services/web-design" className="inline-block w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto min-h-[48px]">Learn More About Web Design</Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <DeliverableCard icon={<Monitor />} title="Blazing Speed" desc="Pages load in <1s." />
              <DeliverableCard icon={<Smartphone />} title="Mobile-First" desc="Native-like UX." />
              <DeliverableCard icon={<Search />} title="Search Ready" desc="Rank higher by default." />
              <DeliverableCard icon={<Layers />} title="UX Focused" desc="Guided user paths." />
            </div>
          </div>
        </div>
      </section>

      {/* 4. AI Automation Section */}
      <section id="ai-automation" className="py-section bg-white">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-1 gap-6">
                <OpportunityCard 
                  title="Lead Nurture Bots" 
                  desc="Qualify leads and book calls on your calendar 24/7 without human intervention."
                />
                <OpportunityCard 
                  title="Zero-Touch CRM Sync" 
                  desc="Automatically sync data between your email, Slack, and HubSpot/Salesforce."
                />
                <OpportunityCard 
                  title="Document Intelligence" 
                  desc="AI that reads, extracts, and categorises data from invoices and contracts."
                />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-brand-accent font-bold uppercase tracking-widest text-xs">The Intelligent Solution</span>
              <h2 className="text-h2 text-brand-secondary mt-2 mb-6 max-w-md">Operational Drag is Optional.</h2>
              <p className="text-lg text-brand-textGrey mb-8 max-w-[65ch]">
                Your team is likely losing 40% of their day to manual data entry and repetitive support queries. We implement "Digital Employees" that handle the drudgery with perfect precision.
              </p>
              <div className="grid grid-cols-2 gap-8 mb-10">
                <div>
                  <h4 className="font-bold text-brand-secondary text-2xl">24/7</h4>
                  <p className="text-sm text-brand-textGrey">Availability</p>
                </div>
                <div>
                  <h4 className="font-bold text-brand-secondary text-2xl">0%</h4>
                  <p className="text-sm text-brand-textGrey">Error Rate</p>
                </div>
              </div>
              <Link to="/services/ai-automation">
                <Button variant="outline">Explore AI Solutions</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Digital Marketing Section */}
      <section id="digital-marketing" className="py-section bg-brand-lightGrey">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Growth Positioning</span>
            <h2 className="text-h2 text-brand-secondary mt-2 mb-6">Marketing That Pays for Itself.</h2>
            <p className="text-lg text-brand-textGrey max-w-[65ch] mx-auto">
              We don't focus on "likes" or impressions. We build a predictable funnel that converts high-intent traffic into qualified sales opportunities.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <MarketingFunnelStep 
              icon={<Search />} 
              step="Traffic" 
              desc="Technical SEO & Performance PPC to capture high-intent users." 
            />
            <MarketingFunnelStep 
              icon={<MousePointer2 />} 
              step="Leads" 
              desc="Optimized landing pages and AI qualifiers that capture data." 
            />
            <MarketingFunnelStep 
              icon={<TrendingUp />} 
              step="Revenue" 
              desc="Closed-loop reporting showing exactly where your ROI comes from." 
            />
          </div>
          <div className="flex justify-center">
            <Link 
              to="/services/digital-marketing"
              onClick={() => trackPricingCta('Marketing Packages', 'Services Page')}
            >
              <Button variant="outline">View Marketing Packages</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Creative Services Section */}
      <section id="creative-services" className="py-section bg-white">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="p-5 sm:p-6 bg-brand-lightGrey rounded-2xl border border-brand-borderGrey">
                  <Palette className="text-brand-primary mb-4" size={30} />
                  <h4 className="font-bold text-brand-secondary mb-2">Brand Identity</h4>
                  <p className="text-xs text-brand-textGrey">Logos and full brand kits.</p>
                </div>
                <div className="p-5 sm:p-6 bg-brand-lightGrey rounded-2xl border border-brand-borderGrey">
                  <Zap className="text-brand-primary mb-4" size={30} />
                  <h4 className="font-bold text-brand-secondary mb-2">Ad Creative</h4>
                  <p className="text-xs text-brand-textGrey">High-conversion display ads.</p>
                </div>
                <div className="p-5 sm:p-6 bg-brand-lightGrey rounded-2xl border border-brand-borderGrey">
                  <Instagram className="text-brand-primary mb-4" size={30} />
                  <h4 className="font-bold text-brand-secondary mb-2">Social Assets</h4>
                  <p className="text-xs text-brand-textGrey">Engaging posts & banners.</p>
                </div>
                <div className="p-5 sm:p-6 bg-brand-lightGrey rounded-2xl border border-brand-borderGrey">
                  <Presentation className="text-brand-primary mb-4" size={30} />
                  <h4 className="font-bold text-brand-secondary mb-2">Pitch Decks</h4>
                  <p className="text-xs text-brand-textGrey">Investor-ready presentations.</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Visual Authority</span>
              <h2 className="text-h2 text-brand-secondary mt-2 mb-6 max-w-md">Design That Stops the Scroll.</h2>
              <p className="text-lg text-brand-textGrey mb-8 max-w-[65ch]">
                In a digital-first world, your visuals are your first impression. We combine AI-driven strategy with world-class creative to build assets that drive clicks and conversions.
              </p>
              <div className="space-y-4 mb-10">
                <DeliverableItem text="Strategic Logo & Brand Identity" />
                <DeliverableItem text="High-Conversion Ad Creatives" />
                <DeliverableItem text="Social Media Asset Packs" />
                <DeliverableItem text="Investor-Ready Pitch Decks" />
              </div>
              <Link to="/services/creative">
                <Button variant="outline">Explore Creative Services</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Synergy Section */}
      <section className="py-section bg-brand-secondary text-white">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-h2 mb-6 max-w-xl">The OptiScale Growth Loop</h2>
              <p className="text-lg text-brand-textGrey mb-10 max-w-[65ch]">
                True scale happens when your services work in synergy. Our "system-based" growth model ensures your infrastructure supports your marketing, and your AI handles the volume.
              </p>
              <div className="space-y-6">
                <SynergyBox 
                  title="Web + Marketing" 
                  desc="SEO-first architecture means your marketing budget goes 2x further with higher quality scores." 
                />
                <SynergyBox 
                  title="Marketing + AI" 
                  desc="AI agents close the gap between a click and a consultation, ensuring zero leads go cold." 
                />
                <SynergyBox 
                  title="AI + Web" 
                  desc="Smart websites that adapt to user behavior to increase conversion rates in real-time." 
                />
              </div>
            </div>
            <div className="relative">
              <div className="bg-brand-primary/10 border border-brand-primary/20 p-6 sm:p-10 lg:p-12 rounded-3xl sm:rounded-[3rem] text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-brand-primary rounded-full flex items-center justify-center shadow-xl">
                    <Target size={34} className="text-white" />
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-4">Unified Strategy</h3>
                <p className="text-slate-200 leading-relaxed">
                  Most businesses hire 3 different agencies for these tasks. We provide one unified technical strategy, reducing friction and maximizing ROI.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA Section */}
      <section className="py-16 sm:py-24 bg-brand-primary relative overflow-hidden">
        <div className="container relative z-10 text-center">
          <h2 className="text-h2 text-white mb-6 max-w-2xl mx-auto">Stop Leaving Revenue on the Table.</h2>
          <p className="text-base sm:text-xl text-white/90 mb-9 max-w-[65ch] mx-auto">
            Our discovery calls aren't sales pitches—they're technical audits. Let's find the bottlenecks in your business today.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to="/contact" className="w-full sm:w-auto" onClick={() => trackLeadGeneration('Claim Your Free Audit', 'Services Final CTA')}>
              <Button variant="secondary" className="w-full sm:w-auto px-10 py-4 text-base sm:text-lg min-h-[48px]">Claim Your Free Audit</Button>
            </Link>
            <Link to="/booking" className="w-full sm:w-auto" onClick={() => trackLeadGeneration('Schedule Call', 'Services Final CTA')}>
              <Button variant="outline" className="w-full sm:w-auto px-10 py-4 text-base sm:text-lg min-h-[48px] border-white text-white hover:bg-white hover:text-brand-primary">Schedule Call</Button>
            </Link>
          </div>
          <p className="mt-7 text-white/80 text-sm font-medium">
            Join 150+ UK businesses scaling with OptiScale.
          </p>
        </div>
      </section>
    </div>
  );
};

// Sub-components
const ServiceOverviewCard: React.FC<{icon: any, title: string, description: string, link: string}> = ({ icon, title, description, link }) => (
  <a href={link} className="group p-8 bg-brand-lightGrey rounded-3xl border border-brand-borderGrey hover:border-brand-primary transition-all shadow-sm hover:shadow-xl">
    <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3 text-brand-secondary">{title}</h3>
    <p className="text-brand-textGrey text-sm mb-6 leading-relaxed max-w-[65ch]">{description}</p>
    <div className="flex items-center gap-2 text-brand-primary font-bold text-xs tracking-widest uppercase">
      Learn More <ArrowRight size={14} />
    </div>
  </a>
);

const DeliverableItem: React.FC<{text: string}> = ({ text }) => (
  <div className="flex items-center gap-3 text-brand-secondary font-medium">
    <CheckCircle2 size={20} className="text-brand-primary" /> {text}
  </div>
);

const DeliverableCard: React.FC<{icon: any, title: string, desc: string}> = ({ icon, title, desc }) => (
  <div className="p-6 bg-white rounded-2xl border border-brand-borderGrey shadow-sm">
    <div className="text-brand-primary mb-4">{React.cloneElement(icon, { size: 28 })}</div>
    <h4 className="font-bold text-brand-secondary text-sm mb-1">{title}</h4>
    <p className="text-xs text-brand-textGrey">{desc}</p>
  </div>
);

const OpportunityCard: React.FC<{title: string, desc: string}> = ({ title, desc }) => (
  <div className="p-8 bg-brand-lightGrey rounded-3xl border border-brand-borderGrey">
    <h4 className="text-lg font-bold text-brand-secondary mb-3">{title}</h4>
    <p className="text-brand-textGrey text-sm leading-relaxed max-w-[65ch]">{desc}</p>
  </div>
);

const MarketingFunnelStep: React.FC<{icon: any, step: string, desc: string}> = ({ icon, step, desc }) => (
  <div className="text-center">
    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand-primary shadow-md border border-brand-borderGrey">
      {React.cloneElement(icon, { size: 28 })}
    </div>
    <h4 className="text-xl font-bold mb-2 text-brand-secondary">{step}</h4>
    <p className="text-brand-textGrey text-sm leading-relaxed px-6 max-w-[65ch] mx-auto">{desc}</p>
  </div>
);

const SynergyBox: React.FC<{title: string, desc: string}> = ({ title, desc }) => (
  <div className="flex gap-4 p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
    <div className="shrink-0 pt-1">
      <Zap size={20} className="text-brand-primary" />
    </div>
    <div>
      <h4 className="font-bold mb-1">{title}</h4>
      <p className="text-sm text-brand-textGrey leading-relaxed max-w-[65ch]">{desc}</p>
    </div>
  </div>
);
