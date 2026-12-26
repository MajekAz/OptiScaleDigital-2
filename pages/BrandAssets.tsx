import React from 'react';
import { Logo } from '../components/Logo';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { ArrowLeft, Download, Share2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BrandAssets: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-10 sm:pt-16 pb-16 sm:pb-20">
      <SEO 
        title="Brand Assets & OG Previews | OptiScale Digital"
        description="Premium social media preview layouts and brand assets for OptiScale Digital."
      />
      
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="mb-10 sm:mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Link to="/" className="inline-flex items-center text-brand-primary hover:underline mb-3 min-h-[44px]">
              <ArrowLeft size={16} className="mr-2" />
              Back to Home
            </Link>
            <h1 className="text-h2 text-brand-secondary tracking-tight">Brand Identity & Social Previews</h1>
            <p className="text-base sm:text-lg text-gray-600 mt-2">Senior Designer curated Open Graph (OG) layouts for LinkedIn, Facebook, and X.</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" className="flex items-center gap-2 min-h-[44px]">
              <Download size={18} />
              Download All
            </Button>
          </div>
        </div>

        <div className="space-y-12 sm:space-y-20">
          {/* Variation 1: The Signature (Dark) */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-bold text-brand-secondary">Variation 1: The Signature (Dark)</h2>
              <span className="text-xs sm:text-sm font-mono text-gray-500">1200 x 630 px</span>
            </div>
            <div className="relative w-full min-h-[260px] sm:aspect-[1200/630] bg-brand-navy rounded-2xl overflow-hidden shadow-2xl border border-white/10 group flex items-center justify-center">
              {/* Background Accents */}
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-primary/10 to-transparent" />
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-primary/5 rounded-full blur-3xl" />
              
              <div className="relative z-10 flex flex-col items-center justify-center p-6 sm:p-12 lg:p-20 text-center">
                <Logo light className="h-12 sm:h-20 lg:h-32 w-auto mb-5 sm:mb-8 lg:mb-10" />
                <div className="h-px w-16 sm:w-24 bg-brand-primary/30 mb-4 sm:mb-8" />
                <h3 className="text-xl sm:text-3xl lg:text-5xl font-black text-white tracking-tight leading-tight max-w-[20ch]">
                  Intelligent Design. <br />
                  <span className="text-brand-primary">AI Automation.</span> <br />
                  Data-Driven Growth.
                </h3>
                <p className="mt-4 sm:mt-8 text-white/60 font-medium tracking-[0.2em] uppercase text-[11px] sm:text-sm">
                  optiscaledigital.co.uk
                </p>
              </div>
            </div>
          </section>

          {/* Variation 2: The Accelerator (Split) */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-bold text-brand-secondary">Variation 2: The Accelerator (Split)</h2>
              <span className="text-xs sm:text-sm font-mono text-gray-500">1200 x 630 px</span>
            </div>
            <div className="relative w-full sm:aspect-[1200/630] bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col sm:flex-row">
              <div className="w-full sm:w-1/2 p-6 sm:p-10 lg:p-16 flex flex-col justify-between gap-6 relative z-10">
                <Logo className="h-10 sm:h-14 lg:h-20 w-auto" />
                <div>
                  <h3 className="text-2xl sm:text-3xl lg:text-5xl font-black text-brand-secondary tracking-tight leading-[0.95] mb-4 sm:mb-6">
                    SCALE YOUR <br />
                    BUSINESS <br />
                    <span className="text-brand-primary">WITH AI.</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="px-3 py-1.5 bg-brand-secondary text-white text-[10px] sm:text-xs font-bold rounded-full uppercase tracking-widest">
                      Web Design
                    </div>
                    <div className="px-3 py-1.5 bg-brand-primary text-white text-[10px] sm:text-xs font-bold rounded-full uppercase tracking-widest">
                      Automation
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-full sm:w-1/2 h-44 sm:h-auto relative">
                <img 
                  src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop" 
                  alt="Tech Background"
                  className="absolute inset-0 w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-brand-secondary/40 backdrop-blur-[2px]" />
                <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent" />
              </div>
            </div>
          </section>

          {/* Variation 3: The Minimalist (Light) */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-bold text-brand-secondary">Variation 3: The Minimalist (Light)</h2>
              <span className="text-xs sm:text-sm font-mono text-gray-500">1200 x 630 px</span>
            </div>
            <div className="relative w-full min-h-[240px] sm:aspect-[1200/630] bg-gray-50 rounded-2xl overflow-hidden shadow-2xl border border-gray-200 flex items-center justify-center p-6 sm:p-12">
              <div className="relative z-10 text-center">
                <div className="mb-6 sm:mb-10 flex justify-center">
                  <Logo className="h-14 sm:h-24 lg:h-32 w-auto" />
                </div>
                <p className="text-brand-secondary font-bold text-sm sm:text-xl lg:text-2xl tracking-widest uppercase opacity-80">
                  Engineering Digital Dominance
                </p>
                <div className="mt-5 flex justify-center gap-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-brand-primary/20" />
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-12 sm:mt-20 p-6 sm:p-10 bg-brand-secondary rounded-3xl text-white text-center">
          <h2 className="text-2xl sm:text-3xl font-black mb-4">Designer's Implementation Note</h2>
          <p className="text-white/80 max-w-[700px] mx-auto leading-relaxed text-sm sm:text-base">
            These Open Graph previews have been engineered using the exact vector-based Logo component to ensure 100% brand fidelity. 
            Unlike AI-generated images which often hallucinate or distort typography, these layouts maintain the precise geometry 
            and weight of the OptiScale identity. 
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-6">
            <div className="flex items-center gap-2 text-sm font-bold text-brand-primary">
              <ExternalLink size={16} />
              LinkedIn Optimized
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-brand-primary">
              <ExternalLink size={16} />
              Facebook Ready
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-brand-primary">
              <ExternalLink size={16} />
              X (Twitter) Large Card
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
