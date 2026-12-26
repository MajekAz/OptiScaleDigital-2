import React from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, Info, CheckCircle, HelpCircle } from 'lucide-react';
import { SEO } from '../components/SEO';
import { IMAGES } from '../assets';
import { COMPANY_EMAIL, COMPANY_PHONE } from '../constants';

export const ClientOnboarding: React.FC = () => {
  return (
    <div className="w-full bg-slate-50 min-h-screen">
      <SEO 
        title="Client Onboarding Form | OptiScale Digital"
        description="Complete the OptiScale Digital client onboarding form to provide your business details, project requirements, goals, and technical information before your project begins."
      />

      {/* Hero Section */}
      <section className="relative py-14 sm:py-20 lg:py-28 bg-brand-navy overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={IMAGES.about.heroBg} 
            alt="Onboarding Background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/90 via-brand-navy/85 to-slate-50/10"></div>
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest text-brand-cyan uppercase bg-brand-cyan/10 rounded-full">
              Client Portal
            </span>
            <h1 className="text-h1 text-white mb-5 tracking-tight max-w-4xl mx-auto">
              Client Onboarding <span className="text-brand-cyan">Form</span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-slate-200 max-w-[70ch] mx-auto leading-relaxed mb-6 font-medium">
              Welcome to OptiScale Digital. Please complete the onboarding form below so we can understand your business, project requirements, goals, and technical details before we begin.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-white/15 backdrop-blur-sm max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm text-slate-200">
                This form helps us prepare your project properly, avoid delays, and deliver a more accurate service.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-10 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-[950px] mx-auto">
            
            {/* Instruction Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white border border-gray-100 p-5 sm:p-6 md:p-8 rounded-2xl shadow-md mb-8 sm:mb-12"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 bg-brand-cyan/10 text-brand-blue rounded-xl shrink-0 mt-0.5">
                  <Info size={22} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-brand-navy mb-3">
                    Before you start:
                  </h2>
                  <ul className="space-y-3 text-gray-600 text-sm md:text-base">
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-blue mt-0.5 select-none">•</span>
                      <span>Please provide accurate business and contact details.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-blue mt-0.5 select-none">•</span>
                      <span>Include your website, social media, login/access notes, and project goals where required.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-blue mt-0.5 select-none">•</span>
                      <span>If a question does not apply to your project, write <strong className="text-brand-navy font-semibold">“N/A”</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-blue mt-0.5 select-none">•</span>
                      <span>After submission, our team will review your response and contact you with the next steps.</span>
                    </li>
                  </ul>
                  <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                    <span className="text-gray-500">On mobile and prefer full screen?</span>
                    <a
                      href="https://docs.google.com/forms/d/e/1FAIpQLSeIIZZOi1U2RDg8bzOOuseo26nchCXw-zEDPPDTcjKtmujBkg/viewform"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-primary underline underline-offset-4 hover:text-brand-navy"
                    >
                      Open form in new tab
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Embedded Form Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative w-full overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 p-2 sm:p-4 mb-8 sm:mb-12 flex flex-col items-center"
            >
              {/* Decorative Header Bar */}
              <div className="w-full py-2.5 px-3 sm:px-4 bg-slate-50 border-b border-gray-100 rounded-t-xl mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 bg-red-400 rounded-full"></span>
                  <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full"></span>
                  <span className="w-2.5 h-2.5 bg-green-400 rounded-full"></span>
                </div>
                <span className="text-[11px] sm:text-xs text-gray-500 font-mono truncate">secure-onboarding-gateway.html</span>
                <span className="w-4 shrink-0 hidden sm:block"></span>
              </div>

              {/* Loader Placeholder */}
              <div className="absolute inset-0 -z-10 flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-gray-500 font-medium font-sans">Loading Secure Onboarding Form...</span>
                </div>
              </div>

              {/* The Iframe */}
              <div className="w-full overflow-x-auto flex justify-center">
                <iframe 
                  src="https://docs.google.com/forms/d/e/1FAIpQLSeIIZZOi1U2RDg8bzOOuseo26nchCXw-zEDPPDTcjKtmujBkg/viewform?embedded=true" 
                  width="100%" 
                  height="3200" 
                  className="w-full max-w-[900px] h-[2800px] sm:h-[3200px] border-0 rounded-xl bg-white"
                  title="OptiScale Digital Client Onboarding Form"
                >
                  Loading…
                </iframe>
              </div>
            </motion.div>

            {/* Help Section below the form */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-brand-navy border border-white/10 p-6 sm:p-8 rounded-2xl shadow-lg relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 text-brand-cyan/5 w-64 h-64 select-none pointer-events-none">
                <HelpCircle size={256} className="transform translate-x-12 -translate-y-12" />
              </div>

              <div className="relative z-10 text-center md:text-left md:flex items-center justify-between gap-6 sm:gap-8 h-full">
                <div className="mb-6 md:mb-0">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2 flex items-center justify-center md:justify-start gap-2">
                    Need help completing the form?
                  </h3>
                  <p className="text-slate-300 text-sm max-w-lg leading-relaxed">
                    Our team is always on standby. If you have any questions or experience issues filling out the onboarding form, please reach out to us.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0 justify-center">
                  <a 
                    href={`mailto:${COMPANY_EMAIL}`} 
                    className="flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/15 transition-all text-sm break-all"
                  >
                    <Mail size={16} className="text-brand-cyan shrink-0" />
                    <span>info@optiscaledigital.co.uk</span>
                  </a>
                  <a 
                    href={`tel:${COMPANY_PHONE.replace(/\s/g, '')}`} 
                    className="flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] bg-brand-cyan text-brand-navy hover:bg-white hover:text-brand-navy font-bold rounded-xl transition-all text-sm shrink-0"
                  >
                    <Phone size={16} className="shrink-0" />
                    <span>+44 7440 323065</span>
                  </a>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>
    </div>
  );
};
