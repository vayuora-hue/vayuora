import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, X, ArrowRight } from 'lucide-react';
import { WEB_STORIES } from '../data/articles';
import PhotoWatermark from './PhotoWatermark';

export default function WebStoriesCarousel() {
  const [activeStory, setActiveStory] = useState(null);

  return (
    <section id="web-stories" aria-label="वीडियो व वेब स्टोरीज़" className="scroll-mt-16">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary flex items-center gap-2">
          <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
          वीडियो व वेब स्टोरीज़ (9:16)
        </h2>
        <Link
          to="/social"
          className="text-[13px] font-bold text-gray-700 hover:text-brand-primary transition-colors"
        >
          सभी वीडियो देखें
        </Link>
      </div>

      {/* Horizontal Scroll on Mobile, 4-Column Grid on Desktop */}
      <div className="flex md:grid md:grid-cols-4 gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar pb-2 md:pb-0 snap-x snap-mandatory">
        {WEB_STORIES.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveStory(story)}
            className="group relative text-left shrink-0 w-[68vw] sm:w-[44vw] md:w-auto aspect-[9/16] rounded-xl overflow-hidden bg-brand-charcoal shadow-card hover:shadow-card-hover transition-all snap-start focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            <img
              src={story.image}
              alt={story.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

            {/* Vayuora™ Brand Logo (Top Left) */}
            <img
              src="/logos/vayuora-watermark-dark.svg"
              alt="Vayuora™ Media"
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-2.5 left-2.5 h-5 w-auto opacity-95 notranslate"
            />

            {/* Subtle Top Play Button */}
            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white group-hover:bg-brand-breaking transition-colors">
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </div>

            {/* Bottom Caption Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4">
              <p className="text-[11.5px] font-semibold text-white/90 num-tabular mb-1">
                {story.duration} <span className="mx-1">•</span> {story.type}
              </p>
              <h3 className="text-[15.5px] sm:text-[16.5px] font-bold text-white leading-snug line-clamp-3">
                {story.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Story Preview Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
        >
          <div
            className="relative w-full max-w-[360px] aspect-[9/16] max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeStory.image}
              alt={activeStory.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/40" />

            {/* Story Progress Bar */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                <div className="w-2/3 h-full bg-white rounded-full" />
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="स्टोरी बंद करें"
                className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Content */}
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white space-y-2.5">
              <span className="inline-block text-[11px] font-bold bg-brand-breaking px-2.5 py-0.5 rounded-full num-tabular">
                {activeStory.type} • {activeStory.duration}
              </span>
              <h3 className="text-xl font-extrabold leading-snug">{activeStory.title}</h3>
              <p className="text-sm text-gray-200 leading-relaxed">{activeStory.summary}</p>
              <Link
                to={`/article/${activeStory.articleSlug}`}
                onClick={() => setActiveStory(null)}
                className="inline-flex items-center gap-1.5 bg-brand-primary hover:bg-brand-primary-dark text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors mt-1"
              >
                पूरी रिपोर्ट पढ़ें <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
