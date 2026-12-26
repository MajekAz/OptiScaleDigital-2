import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="w-full min-h-[70vh] flex items-center justify-center bg-brand-lightGrey py-16">
      <SEO
        title="Page Not Found | OptiScale Digital"
        description="The page you are looking for could not be found. Return to the OptiScale Digital homepage."
      />
      <div className="container max-w-xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-primary mb-3 tabular-nums">
          404 Error
        </p>
        <h1 className="text-h2 text-brand-secondary mb-4">Page Not Found</h1>
        <p className="text-base text-brand-textGrey mb-8 leading-relaxed">
          Sorry, we couldn&apos;t find the page you were looking for. It may have been moved or the link might be out of date.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="primary" className="w-full sm:w-auto gap-2 min-h-[48px]">
              <Home size={18} aria-hidden="true" /> Return Home
            </Button>
          </Link>
          <Link to="/services" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto gap-2 min-h-[48px]">
              Explore Services <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
