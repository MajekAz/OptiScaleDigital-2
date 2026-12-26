
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Loader2, Share2, Clock, CheckCircle, Facebook, Linkedin, Twitter, Link2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { BlogPost } from '../types';
import { Button } from '../components/Button';
import { NewsletterForm } from '../components/NewsletterForm';
import { IMAGES } from '../assets';

import DOMPurify from 'dompurify';
import { BLOG_POSTS } from '../data/blogPosts';

export const BlogPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const shareLinks = [
    {
      name: 'Facebook',
      icon: <Facebook size={20} />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      color: 'hover:bg-[#1877F2] hover:text-white'
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin size={20} />,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      color: 'hover:bg-[#0A66C2] hover:text-white'
    },
    {
      name: 'X',
      icon: <Twitter size={20} />,
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post?.title || '')}`,
      color: 'hover:bg-black hover:text-white'
    }
  ];

  useEffect(() => {
    let active = true;
    const fetchPost = async () => {
      if (!id) {
        if (active) {
          setPost(null);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setPost(null);

      try {
        const response = await fetch(`/api/blog.php?id=${encodeURIComponent(id)}`, {
          cache: 'no-store',
        });

        // Genuine 404 from PHP API -> article does not exist (never show an unrelated fallback)
        if (response.status === 404) {
          if (active) setPost(null);
          return;
        }

        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('application/json')) {
          throw new Error('API unavailable');
        }

        const data = await response.json();
        const foundPost = Array.isArray(data)
          ? data.find((p: BlogPost) => String(p.id) === id) || null
          : data && typeof data === 'object' && String((data as BlogPost).id) === id
            ? (data as BlogPost)
            : null;

        if (active) {
          setPost(foundPost);
        }
      } catch {
        // Fallback only when PHP API is unreachable (e.g. static dev preview),
        // and strictly match the requested ID — never show BLOG_POSTS[0] for unknown IDs.
        if (active) {
          const foundFallback = BLOG_POSTS.find((p) => String(p.id) === id) || null;
          setPost(foundFallback);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchPost();
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-light flex justify-center items-center">
        <Loader2 className="animate-spin text-brand-blue" size={48} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="w-full bg-white min-h-[70vh] flex items-center justify-center px-4 py-20">
        <SEO
          title="Article Not Found | OptiScale Insights"
          description="The requested article could not be found."
        />
        <div className="max-w-md text-center">
          <h1 className="text-h2 text-brand-navy mb-4">Post Not Found</h1>
          <p className="text-gray-600 mb-8">
            The article you are looking for does not exist or is no longer published.
          </p>
          <Button onClick={() => navigate('/blog')}>Back to Blog</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white min-h-screen pb-20">
      <SEO 
        title={`${post.title} | OptiScale Insights`} 
        description={post.excerpt} 
        image={post.image}
      />

      <section className="relative w-full overflow-hidden bg-brand-navy pt-8 sm:pt-12 lg:pt-16">
        <div className="absolute inset-0 z-0">
          <img 
            src={post.image || IMAGES.blog.heroBg}
            alt={post.title}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/85 via-brand-navy/70 to-brand-navy"></div>
        </div>
        
        <div className="container relative z-10 py-12 sm:py-16 lg:py-24">
          <div className="article-width text-center">
            <Link to="/blog" className="inline-flex items-center text-brand-cyan hover:text-white mb-8 transition-colors font-semibold group min-h-[44px]">
              <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Insights
            </Link>

            <div className="space-y-5">
              <span className="text-small font-bold uppercase tracking-[0.25em] text-brand-cyan block">
                {post.category}
              </span>
              <h1 className="text-h1 text-white leading-tight mx-auto text-balance">{post.title}</h1>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-slate-200 text-sm sm:text-base pt-6 mt-6 border-t border-white/15 max-w-xl mx-auto">
                <div className="flex items-center gap-2"><User size={18} className="text-brand-cyan shrink-0" /> <span className="font-semibold text-white">{post.author}</span></div>
                <div className="flex items-center gap-2"><Calendar size={18} className="text-brand-cyan shrink-0" /> <span>{post.date}</span></div>
                <div className="flex items-center gap-2"><Clock size={18} className="text-brand-cyan shrink-0" /> <span>5 min read</span></div>
                <button 
                  type="button"
                  onClick={() => {
                    const shareSection = document.getElementById('share-section');
                    if (shareSection) shareSection.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-2 text-brand-cyan hover:text-white transition-colors cursor-pointer min-h-[44px]"
                >
                  <Share2 size={18} /> <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 sm:mt-16 lg:mt-20">
        <div className="container article-width">
          <article className="prose-custom">
             <div
               dangerouslySetInnerHTML={{
                 __html: DOMPurify.sanitize(post.content || post.excerpt || '', {
                   USE_PROFILES: { html: true },
                   FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'input'],
                   FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
                 }),
               }}
             />
          </article>

          <div id="share-section" className="mt-16 pt-10 border-t border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h4 className="text-brand-navy font-bold mb-2">Share this article</h4>
                <p className="text-gray-500 text-sm">Spread the knowledge with your network.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {shareLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 flex items-center justify-center rounded-full bg-gray-50 text-brand-navy transition-all duration-300 ${link.color} shadow-sm`}
                    title={`Share on ${link.name}`}
                  >
                    {link.icon}
                  </a>
                ))}
                <button
                  onClick={handleCopyLink}
                  className={`w-12 h-12 flex items-center justify-center rounded-full bg-gray-50 text-brand-navy transition-all duration-300 hover:bg-brand-blue hover:text-white shadow-sm relative`}
                  title="Copy link"
                >
                  {copySuccess ? <CheckCircle size={20} className="text-emerald-500" /> : <Link2 size={20} />}
                  {copySuccess && (
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-brand-navy text-white text-[10px] py-1 px-2 rounded whitespace-nowrap">
                      Link copied!
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-20">
            <NewsletterForm 
              title="Enjoyed this insight?"
              description="Subscribe to our newsletter for the latest UK tech trends and automation strategies delivered directly to your inbox."
            />
          </div>
        </div>
      </section>

      <style>{`
        .prose-custom { color: #334155; line-height: 1.8; font-size: 1.0625rem; overflow-wrap: break-word; word-wrap: break-word; }
        .prose-custom p { margin-bottom: 1.5rem; }
        .prose-custom img, .prose-custom video, .prose-custom iframe { max-width: 100%; height: auto; border-radius: 1rem; }
        .prose-custom table { display: block; width: 100%; overflow-x: auto; border-collapse: collapse; margin: 1.5rem 0; }
        .prose-custom pre { overflow-x: auto; max-width: 100%; padding: 1rem; border-radius: 0.75rem; background: #0f172a; color: #f8fafc; }
        .prose-custom code { overflow-wrap: anywhere; }
        .prose-custom h2 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: clamp(1.5rem, 3vw, 2.25rem); font-weight: 700; margin-top: 2.75rem; margin-bottom: 1rem; color: #0f172a; line-height: 1.25; }
        .prose-custom h3 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: clamp(1.25rem, 2.2vw, 1.75rem); font-weight: 600; margin-top: 2rem; margin-bottom: 0.875rem; color: #0f172a; line-height: 1.3; }
        @media (max-width: 767px) { .prose-custom { font-size: 1rem; } }
      `}</style>
    </div>
  );
};
