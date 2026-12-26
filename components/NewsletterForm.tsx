
import React, { useState } from 'react';
import { Loader2, CheckCircle, Send } from 'lucide-react';
import { Button } from './Button';
import { CRM_ENDPOINT } from '../constants';
import { trackNewsletterSignup } from '../utils/analytics';

interface NewsletterFormProps {
  className?: string;
  title?: string;
  description?: string;
}

export const NewsletterForm: React.FC<NewsletterFormProps> = ({ 
  className = '', 
  title = "Join the OptiScale Inner Circle",
  description = "Get exclusive UK digital growth insights, AI automation strategies, and high-performance design tips delivered to your inbox."
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // Using text/plain to avoid CORS preflight issues with no-cors mode
      await fetch(CRM_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          formType: 'newsletter',
          source: 'Newsletter Opt-in Form',
          timestamp: new Date().toISOString()
        }),
      });

      // Track genuine newsletter conversion outcome
      trackNewsletterSignup('Newsletter Form');

      // Since no-cors doesn't allow reading the response, we assume success
      setIsSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
    } catch (err) {
      console.error('Newsletter submission error:', err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={`bg-brand-navy p-6 sm:p-10 rounded-2xl sm:rounded-3xl text-center border border-brand-primary/20 shadow-xl animate-fade-in ${className}`}>
        <div className="w-16 h-16 bg-brand-accent/15 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={32} className="text-brand-accent" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">You&apos;re In!</h3>
        <p className="text-slate-300 max-w-md mx-auto text-sm sm:text-base">
          Welcome to the circle. We&apos;ll be in touch soon with high-performance insights.
        </p>
        <button
          type="button"
          onClick={() => setIsSuccess(false)}
          className="mt-6 text-brand-cyan text-sm font-semibold hover:text-white transition-colors min-h-[44px] px-4"
        >
          Subscribe another email
        </button>
      </div>
    );
  }

  return (
    <div className={`bg-brand-navy p-6 sm:p-10 lg:p-14 rounded-2xl sm:rounded-3xl border border-white/10 shadow-xl relative overflow-hidden ${className}`}>
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-56 h-56 bg-brand-primary/15 rounded-full blur-3xl -mr-28 -mt-28 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-56 h-56 bg-brand-accent/10 rounded-full blur-3xl -ml-28 -mb-28 pointer-events-none"></div>

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <h2 className="text-h3 lg:text-4xl font-bold text-white mb-3 sm:mb-4">{title}</h2>
        <p className="text-sm sm:text-base lg:text-lg text-slate-300 mb-7 sm:mb-8 leading-relaxed">
          {description}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 max-w-xl mx-auto text-left">
          <input type="hidden" name="formType" value="newsletter" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
            <div>
              <label htmlFor="newsletter-name" className="sr-only">Your Name</label>
              <input
                id="newsletter-name"
                type="text"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3.5 text-base rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/50 transition-all"
              />
            </div>
            <div>
              <label htmlFor="newsletter-email" className="sr-only">Work Email</label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="Work Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 text-base rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/50 transition-all"
              />
            </div>
          </div>
          <div>
            <label htmlFor="newsletter-phone" className="sr-only">Telephone (optional)</label>
            <input
              id="newsletter-phone"
              type="tel"
              placeholder="Telephone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3.5 text-base rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/50 transition-all"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-10 py-3.5 mt-1 whitespace-nowrap group self-center text-base min-h-[48px]"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Get Insights <Send size={18} className="ml-2 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </Button>
        </form>

        {error && <p role="alert" className="text-rose-400 text-sm mt-4">{error}</p>}

        <p className="text-xs text-slate-400 mt-5">
          No spam. Just engineering-grade growth strategies.
        </p>
      </div>
    </div>
  );
};
