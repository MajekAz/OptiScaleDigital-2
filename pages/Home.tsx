import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Code, Bot, TrendingUp, ShieldCheck, Zap,
  CheckCircle2, Search, FileText, Rocket, BarChart3,
  Target, BookOpen, ExternalLink
} from 'lucide-react';
import { Button } from '../components/Button';
import { NewsletterForm } from '../components/NewsletterForm';
import { IMAGES } from '../assets';
import { SEO } from '../components/SEO';
import { trackLeadGeneration } from '../utils/analytics';
import { EBOOK_SHOP_URL } from '../constants';

const FEATURED_EBOOKS = [
  {
    title: 'Learn to Use AI from Scratch in 7 Days',
    cover: 'https://shop.optiscaledigital.co.uk/wp-content/uploads/2026/12/optiscale-ai-Front-768x1086.jpg',
    url: 'https://shop.optiscaledigital.co.uk/product/learn-to-use-ai-from-scratch-in-7-days/',
    topic: 'AI & Productivity',
  },
  {
    title: 'Mastering WordPress',
    cover: 'https://shop.optiscaledigital.co.uk/wp-content/uploads/2026/12/OSD-WP-2026-cover-768x1102.png',
    url: 'https://shop.optiscaledigital.co.uk/product/mastering-wordpress-a-step-by-step-guide-to-designing-beautiful-websites/',
    topic: 'Web Design',
  },
  {
    title: 'Delicious Nigerian Cuisine',
    cover: 'https://shop.optiscaledigital.co.uk/wp-content/uploads/2026/12/OSD-FOOD-2026-cover-768x1102.png',
    url: 'https://shop.optiscaledigital.co.uk/product/delicious-nigerian-cuisine-50-authentic-recipes-for-restaurants-and-hotels/',
    topic: 'Culinary Guide',
  },
];

export const Home: React.FC = () => {
  return (
    <div className="w-full">
      <SEO
        title="OptiScale Digital | UK Web Design & AI Automation Agency"
        description="Scale your UK business with high-performance web design and custom AI automation. We build the infrastructure for your success."
      />

      {/* 1. Hero Section — compact above-the-fold on mobile, full executive presence on desktop */}
      <section className="relative flex items-center bg-brand-secondary text-white py-12 sm:py-16 md:py-20 lg:py-24 lg:min-h-[min(82vh,740px)] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={IMAGES.home.heroBg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-105 animate-slow-zoom opacity-45"
          />
          <div className="absolute inset-0 bg-brand-secondary/75"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-brand-secondary via-brand-secondary/60 to-brand-secondary/35"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary via-transparent to-transparent"></div>
        </div>

        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-brand-accent mb-4 sm:mb-6">
              UK&apos;s Data-Driven Growth Agency
            </p>
            <h1 className="font-heading font-extrabold tracking-tight text-white mb-5 sm:mb-6 text-[clamp(1.85rem,4.6vw+0.7rem,4.1rem)] leading-[1.12] [text-wrap:balance] break-words">
              The Unified Web, AI, and Marketing{' '}
              <span className="gradient-text">Infrastructure Built to Drive Revenue.</span>
            </h1>
            <p className="text-[15px] sm:text-lg lg:text-xl text-slate-200 mb-7 sm:mb-10 max-w-[62ch] mx-auto leading-relaxed">
              UK SMEs are losing thousands to outdated websites, wasted ad spend, and manual workflows. We eliminate the friction by combining high-performance Web Design, AI Automation, and Strategic Marketing into one unified growth engine.
            </p>
            <div className="flex flex-col items-center gap-4">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center w-full sm:w-auto">
                <Link
                  to="/booking"
                  onClick={() => trackLeadGeneration('Claim Your Free Strategy Call', 'Hero Section')}
                  className="w-full sm:w-auto"
                >
                  <Button variant="primary" className="px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base lg:text-lg gap-2 w-full min-h-[48px] whitespace-nowrap">
                    Claim Your Free Strategy Call <ArrowRight size={18} className="shrink-0" />
                  </Button>
                </Link>
                <Link to="/services" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base lg:text-lg border-white/30 text-white hover:bg-white/10 hover:border-white hover:text-white w-full min-h-[48px]"
                  >
                    Learn More
                  </Button>
                </Link>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                No pitch, just a 15-minute discovery chat
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Core Scaling Pillars */}
      <section className="py-section bg-white">
        <div className="container">
          <div className="text-center mb-10 sm:mb-14 lg:mb-16">
            <h2 className="text-h2 text-brand-secondary mb-4">Our Core Scaling Pillars</h2>
            <p className="text-base sm:text-lg text-brand-textGrey max-w-[60ch] mx-auto leading-relaxed">
              Integrated technical solutions built to scale operations and maximize revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <ServiceCard
              icon={<Code size={28} />}
              title="Turn Traffic into Buyers"
              description="We engineer high-speed digital storefronts that load in milliseconds and guide visitors directly to checkout or consultation."
              link="/services/web-design"
            />
            <ServiceCard
              icon={<Bot size={28} />}
              title="Cut Manual Work by 65%"
              description="Deploy custom AI agents that handle lead qualification, data entry, and customer support 24/7 without human intervention."
              link="/services/ai-automation"
            />
            <ServiceCard
              icon={<TrendingUp size={28} />}
              title="Dominate UK Search Results"
              description="Data-led SEO and PPC campaigns built to capture high-intent traffic and deliver measurable revenue growth, not just clicks."
              link="/services/digital-marketing"
            />
          </div>
        </div>
      </section>

      {/* 3. OptiScale Digital Books */}
      <section id="os-library" aria-labelledby="os-heading" className="py-section bg-brand-lightGrey border-y border-brand-borderGrey">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 text-center lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-primary mb-3">
                OptiScale Digital Books
              </p>
              <h2 id="os-heading" className="text-h2 text-brand-secondary mb-4">
                Pick your next practical guide
              </h2>
              <p className="text-base text-brand-textGrey leading-relaxed mb-6 max-w-[50ch] mx-auto lg:mx-0">
                Try your first AI project, build a WordPress website or cook a Nigerian favourite. Browse e-books by Azeez Majekodunmi and download your guide as a PDF.
              </p>
              <a
                href={EBOOK_SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-primary text-white text-sm font-semibold hover:bg-brand-hover transition-colors min-h-[44px]"
              >
                Explore all e-books <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
              {FEATURED_EBOOKS.map((book) => (
                <EbookCard key={book.url} book={book} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Trust and Differentiation */}
      <section className="py-section bg-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="relative">
              <div className="aspect-[4/3] w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl bg-slate-100">
                <img
                  src={IMAGES.home.feature}
                  alt="OptiScale strategic team"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-right-4 bg-brand-accent p-5 sm:p-6 rounded-2xl shadow-lg inline-block">
                <p className="text-brand-secondary font-black text-3xl sm:text-4xl leading-none">100%</p>
                <p className="text-brand-secondary/90 text-xs uppercase font-bold tracking-wider mt-1">UK-Based Team</p>
              </div>
            </div>
            <div>
              <h2 className="text-h2 mb-6 sm:mb-8 text-brand-secondary">Trust and Differentiation</h2>
              <div className="space-y-6 sm:space-y-8">
                <WhyItem
                  icon={<ShieldCheck className="text-brand-primary" />}
                  title="Compliance as Standard"
                  description="We prioritize UK GDPR compliance and bank-grade data security in every line of code we write."
                />
                <WhyItem
                  icon={<Zap className="text-brand-accent" />}
                  title="Blazing Fast Execution"
                  description="Our lean engineering stack ensures your site loads in milliseconds and your AI responds in real-time."
                />
                <WhyItem
                  icon={<Target className="text-brand-primary" />}
                  title="Revenue-First Mindset"
                  description="We don't focus on vanity metrics. Every project is measured by its impact on your bottom line."
                />
              </div>
              <div className="mt-8 sm:mt-10">
                <Link
                  to="/booking"
                  onClick={() => trackLeadGeneration('Book Your Audit', 'Why OptiScale Section')}
                  className="inline-block w-full sm:w-auto"
                >
                  <Button variant="primary" className="w-full sm:w-auto px-8 py-3.5 min-h-[48px]">
                    Book Your Audit
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The OptiScale Growth Framework */}
      <section className="py-section bg-brand-secondary text-white">
        <div className="container">
          <div className="text-center mb-10 sm:mb-14 lg:mb-16">
            <h2 className="text-h2 max-w-3xl mx-auto">The OptiScale Growth Framework</h2>
            <p className="text-slate-300 mt-4 text-base sm:text-lg max-w-[60ch] mx-auto">
              A proven 4-step roadmap to digital maturity.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <ProcessStep num="01" title="Discover" desc="Deep audit of your current digital infrastructure and bottlenecks." icon={<Search />} />
            <ProcessStep num="02" title="Strategise" desc="Bespoke engineering roadmap with projected ROI and timelines." icon={<FileText />} />
            <ProcessStep num="03" title="Implement" desc="Rapid development and seamless integration into your operations." icon={<Rocket />} />
            <ProcessStep num="04" title="Optimise" desc="Continuous performance monitoring and data-driven scaling." icon={<BarChart3 />} />
          </div>
        </div>
      </section>

      {/* 6. Why Choose OptiScale? */}
      <section className="py-section bg-brand-lightGrey">
        <div className="container">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-h2 text-brand-secondary mb-4">Why Choose OptiScale?</h2>
            <p className="text-base sm:text-lg text-brand-textGrey max-w-[60ch] mx-auto">
              We combine cutting-edge technology with strategic insight to deliver measurable business growth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <FeatureCard
              title="AI-Driven Efficiency"
              subtitle="Automate the Mundane"
              description="Reclaim your team's time by automating repetitive tasks with custom AI solutions tailored to your business needs."
              benefits={[
                '24/7 Lead Qualification',
                'Automated Data Entry',
                'Smart Customer Support',
              ]}
            />
            <FeatureCard
              title="High-Performance Design"
              subtitle="Built for Conversion"
              description="We don't just build websites; we engineer digital storefronts that load instantly and turn visitors into loyal customers."
              benefits={[
                'React-Powered Speed',
                'SEO-Optimized Structure',
                'Mobile-First Architecture',
              ]}
            />
            <FeatureCard
              title="Strategic Growth"
              subtitle="Data-Backed Results"
              description="Leverage our expertise in digital marketing to scale your reach and maximize your return on investment through precision targeting."
              benefits={[
                'Advanced SEO Strategies',
                'PPC Performance Tracking',
                'Conversion Rate Optimization',
              ]}
            />
          </div>
        </div>
      </section>

      {/* 7. AI Powered Consultation Section */}
      <section className="py-section bg-white">
        <div className="container">
          <NewsletterForm
            title="AI Powered Consultation"
            description="Enter your details below to receive an AI-generated growth roadmap for your UK business."
          />
        </div>
      </section>

      {/* 8. Ready to Scale Your Business? */}
      <section className="py-14 sm:py-20 lg:py-24 bg-brand-primary relative overflow-hidden">
        <div className="container relative z-10 text-center">
          <h2 className="text-h2 text-white mb-5 max-w-2xl mx-auto">Ready to Scale Your Business?</h2>
          <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-8 sm:mb-10 max-w-[60ch] mx-auto leading-relaxed">
            Book your free digital growth audit today and let&apos;s discuss how we can transform your operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center max-w-md sm:max-w-none mx-auto">
            <Link
              to="/booking"
              onClick={() => trackLeadGeneration('Book Free Audit', 'CTA Section')}
              className="w-full sm:w-auto"
            >
              <Button variant="secondary" className="w-full sm:w-auto px-8 sm:px-10 py-4 text-base sm:text-lg min-h-[48px]">
                Book Free Audit
              </Button>
            </Link>
            <Link to="/contact" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:w-auto px-8 sm:px-10 py-4 text-base sm:text-lg border-white/40 text-white hover:bg-white hover:text-brand-primary min-h-[48px]"
              >
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// Sub-components
const ServiceCard: React.FC<{ icon: React.ReactNode; title: string; description: string; link: string }> = ({
  icon,
  title,
  description,
  link,
}) => (
  <Link
    to={link}
    className="group flex flex-col p-6 sm:p-8 bg-white rounded-2xl border border-brand-borderGrey hover:border-brand-primary hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
  >
    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-5 sm:mb-6">
      {icon}
    </div>
    <h3 className="text-xl sm:text-2xl font-bold mb-3 text-brand-secondary">{title}</h3>
    <p className="text-brand-textGrey mb-6 leading-relaxed text-sm sm:text-base flex-grow">{description}</p>
    <div className="flex items-center gap-2 text-brand-primary font-semibold text-sm group-hover:underline underline-offset-4">
      Learn More <ArrowRight size={16} aria-hidden="true" />
    </div>
  </Link>
);

const EbookCard: React.FC<{
  book: { title: string; cover: string; url: string; topic: string };
}> = ({ book }) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  return (
    <a
      href={book.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col bg-white rounded-2xl border border-brand-borderGrey overflow-hidden hover:border-brand-primary hover:shadow-md transition-all duration-200 max-w-[280px] sm:max-w-none mx-auto w-full"
    >
      <div className="aspect-[768/1086] w-full bg-slate-100 overflow-hidden relative flex items-center justify-center">
        {!imgFailed ? (
          <img
            src={book.cover}
            alt={book.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-navy to-brand-primary p-5 flex flex-col items-center justify-center text-center text-white">
            <BookOpen size={36} className="mb-3 text-brand-accent" aria-hidden="true" />
            <span className="font-heading font-bold text-sm leading-snug">{book.title}</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <p className="text-xs text-brand-textGrey mb-1">{book.topic}</p>
        <h3 className="text-sm font-bold text-brand-secondary group-hover:text-brand-primary transition-colors leading-snug flex-grow">
          {book.title}
        </h3>
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">
          View guide <ExternalLink size={12} aria-hidden="true" />
        </span>
      </div>
    </a>
  );
};

const FeatureCard: React.FC<{
  title: string;
  subtitle: string;
  description: string;
  benefits: string[];
}> = ({ title, subtitle, description, benefits }) => (
  <div className="p-6 sm:p-8 bg-white rounded-2xl border border-brand-borderGrey hover:border-brand-primary hover:shadow-md transition-all duration-200 flex flex-col">
    <div className="mb-4">
      <p className="text-brand-primary font-semibold text-xs uppercase tracking-wider mb-1">{subtitle}</p>
      <h3 className="text-xl sm:text-2xl font-bold text-brand-secondary">{title}</h3>
    </div>
    <p className="text-brand-textGrey mb-5 leading-relaxed text-sm sm:text-base">{description}</p>
    <ul className="space-y-2.5 mt-auto">
      {benefits.map((benefit, idx) => (
        <li key={idx} className="flex items-start gap-2.5 text-sm text-brand-secondary">
          <CheckCircle2 size={17} className="text-brand-accent shrink-0 mt-0.5" aria-hidden="true" />
          <span>{benefit}</span>
        </li>
      ))}
    </ul>
  </div>
);

const WhyItem: React.FC<{ icon: React.ReactElement<{ size?: number }>; title: string; description: string }> = ({
  icon,
  title,
  description,
}) => (
  <div className="flex gap-4 sm:gap-5 items-start">
    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-brand-lightGrey border border-brand-borderGrey rounded-xl flex items-center justify-center shrink-0">
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <div className="min-w-0">
      <h4 className="text-lg sm:text-xl font-bold mb-1.5 text-brand-secondary">{title}</h4>
      <p className="text-sm sm:text-base text-brand-textGrey leading-relaxed">{description}</p>
    </div>
  </div>
);

const ProcessStep: React.FC<{
  num: string;
  title: string;
  desc: string;
  icon: React.ReactElement<{ size?: number }>;
}> = ({ num, title, desc, icon }) => (
  <div className="relative text-center p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/10">
    <div className="w-14 h-14 bg-brand-primary/15 rounded-xl mx-auto mb-4 flex items-center justify-center text-blue-300">
      {React.cloneElement(icon, { size: 26 })}
    </div>
    <p className="text-xs font-semibold text-brand-accent tabular-nums mb-1">Step {num}</p>
    <h4 className="text-lg sm:text-xl font-bold mb-2 text-white">{title}</h4>
    <p className="text-sm text-slate-300 leading-relaxed">{desc}</p>
  </div>
);
