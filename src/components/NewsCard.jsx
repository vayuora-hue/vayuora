import React from 'react';
import { Link } from 'react-router-dom';
import PhotoWatermark from './PhotoWatermark';

export default function NewsCard({ article, compact = false }) {
  return (
    <article className="group glossy-card border border-gray-200/80 hover:border-brand-primary/35 rounded-xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-0.5">
      <Link to={`/article/${article.slug}`} className="relative block overflow-hidden aspect-[16/10] bg-gray-100">
        <img
          src={article.image}
          alt={article.title}
          loading="lazy"
          className={`w-full h-full object-cover ${article.isPortrait ? 'object-top' : ''} group-hover:scale-105 transition-transform duration-500`}
        />
        {!article.hideWatermark && (
          <PhotoWatermark variant={article.watermarkVariant || 'badge'} size="sm" />
        )}
      </Link>
      <div className={`${compact ? 'p-3' : 'p-3.5'} flex-1 flex flex-col`}>
        <p className="text-[11.5px] font-bold text-brand-primary mb-1">
          {article.subLabel || article.categoryLabel}
        </p>
        <h3
          className={`${
            compact ? 'text-[15px]' : 'text-[15.5px] sm:text-[16px]'
          } font-bold text-brand-charcoal leading-snug group-hover:text-brand-primary transition-colors line-clamp-2`}
        >
          <Link to={`/article/${article.slug}`}>{article.title}</Link>
        </h3>
        {!compact && article.summary && (
          <p className="text-[13px] text-gray-600 mt-1.5 line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
        )}
      </div>
    </article>
  );
}
