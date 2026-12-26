import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Mail, Phone, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { COMPANY_EMAIL, COMPANY_PHONE, COMPANY_ADDRESS } from '../constants';
import { IMAGES } from '../assets';
import { SEO } from '../components/SEO';
import { trackContactFormSubmitted, trackPhone, trackEmail } from '../utils/analytics';

export const Contact: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Web Design",
    message: "",
    consent: false
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const payload = {
      name: formData.name || "",
      email: formData.email || "",
      message: formData.message || "",
      service: formData.service || "",
      formType: "contact",
      phone: formData.phone || "",
      consent: formData.consent === true
    };

    try {
      await fetch("https://script.google.com/macros/s/AKfycbwH5UNssa1lJV0_xeGx2D4Wh9j3_dkzhdT7qddjyrKrYE5Uv2lHvAjxzDWo81eGHdCCpA/exec", {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });
 
      // Fire contact form conversion event only after successful CRM transmission
      trackContactFormSubmitted({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        service: formData.service,
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        service: "Web Design",
        message: "",
        consent: false
      });

      navigate("/thank-you");

    } catch (err) {
      console.error("Submission error:", err);
      setError("Failed to send message. Please try again or email us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <SEO 
        title="Contact Us | OptiScale Digital London"
        description="Get in touch with OptiScale Digital. Based in Covent Garden, London. Call us for a quote on web design or AI automation projects."
        keywords="Contact OptiScale, London Web Agency Contact, Hire Developers UK, Digital Agency Phone Number"
      />

      {/* SECTION 1: Hero */}
      <section className="relative py-14 sm:py-20 lg:py-28 bg-brand-navy overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={IMAGES.contact.heroBg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/90 via-brand-navy/80 to-brand-light/10"></div>
        </div>
        <div className="container relative z-10 text-center">
          <h1 className="text-h1 text-white mb-4 sm:mb-6 max-w-4xl mx-auto">
            Get in <span className="text-brand-cyan">Touch</span>
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-200 max-w-[60ch] mx-auto leading-relaxed">
            Ready to start your project? Let&apos;s discuss how we can help your business grow.
          </p>
        </div>
      </section>

      <section className="py-section bg-brand-light transition-colors duration-300">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-brand-navy dark:text-white mb-8">Contact Information</h2>
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm text-brand-blue dark:text-brand-cyan">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Our Office</h3>
                    <p className="text-gray-600 dark:text-gray-300">{COMPANY_ADDRESS}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm text-brand-blue dark:text-brand-cyan">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Email Us</h3>
                    <a
                      href={`mailto:${COMPANY_EMAIL}`}
                      onClick={() => trackEmail(COMPANY_EMAIL, 'Contact Page')}
                      className="text-gray-600 hover:text-brand-blue break-all"
                    >
                      {COMPANY_EMAIL}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm text-brand-blue dark:text-brand-cyan">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Call Us</h3>
                    <a 
                      href={`tel:${COMPANY_PHONE.replace(/\s/g, '')}`} 
                      onClick={() => trackPhone(COMPANY_PHONE, 'Contact Page')}
                      className="text-gray-600 dark:text-gray-300 hover:text-brand-blue dark:hover:text-brand-cyan"
                    >
                      {COMPANY_PHONE}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                  </div>
                )}
                
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    className="w-full px-4 py-3 text-base rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition-all"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className="w-full px-4 py-3 text-base rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition-all"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">Telephone</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="w-full px-4 py-3 text-base rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition-all"
                    placeholder="+44 7000 000000"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="service" className="block text-sm font-medium text-gray-700 mb-1.5">Service Interested In</label>
                  <select
                    id="service"
                    name="service"
                    className="w-full px-4 py-3 text-base rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition-all"
                    value={formData.service}
                    onChange={handleChange}
                  >
                    <option>Web Design</option>
                    <option>AI Automation</option>
                    <option>Digital Marketing</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    className="w-full px-4 py-3 text-base rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none transition-all resize-none"
                    placeholder="Tell us about your project..."
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="consent"
                    name="consent"
                    required
                    className="mt-0.5 w-5 h-5 shrink-0 text-brand-blue rounded border-gray-300 focus:ring-brand-blue"
                    checked={formData.consent}
                    onChange={handleChange}
                  />
                  <label htmlFor="consent" className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    I agree to OptiScale Digital storing my data for the purpose of this enquiry. See our Privacy Policy for more details.
                  </label>
                </div>

                <Button type="submit" fullWidth disabled={isSubmitting}>
                  {isSubmitting ? <span className="flex items-center gap-2"><Loader2 className="animate-spin" size={20}/> Sending...</span> : "Send Message"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
