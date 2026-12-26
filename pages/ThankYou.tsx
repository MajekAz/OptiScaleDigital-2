import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, Home } from 'lucide-react';
import { Button } from '../components/Button';
import { SEO } from '../components/SEO';
import { trackBlogCta } from '../utils/analytics';

export const ThankYou: React.FC = () => {
  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center bg-brand-lightGrey">
      <SEO 
        title="Thank You | OptiScale Digital"
        description="Thank you for contacting OptiScale Digital. We have received your enquiry and will be in touch shortly."
      />

      <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
        <div className="max-w-2xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-gray-100">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600" size={36} />
          </div>
          
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-navy mb-4">
            Message Received!
          </h1>
          
          <p className="text-gray-600 text-base sm:text-lg mb-8 leading-relaxed">
            Thank you for contacting OptiScale Digital. We have received your enquiry and a member of our team will get back to you within 24 hours.
          </p>

          <div className="bg-brand-lightGrey p-5 sm:p-6 rounded-xl mb-8 text-left">
            <h3 className="font-semibold text-brand-navy mb-3">What happens next?</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-2.5">
                <span className="bg-brand-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">1</span>
                <span>We will review your project requirements.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-brand-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">2</span>
                <span>We'll schedule a brief discovery call to discuss your goals.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="bg-brand-blue text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0 mt-0.5">3</span>
                <span>We'll provide a tailored proposal and roadmap.</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to="/" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[48px]">
                <Home size={18} /> Return Home
              </Button>
            </Link>
            <Link 
              to="/blog"
              className="w-full sm:w-auto"
              onClick={() => trackBlogCta('Read Our Blog', 'Thank You Page')}
            >
              <Button className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[48px]">
                Read Our Blog <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};