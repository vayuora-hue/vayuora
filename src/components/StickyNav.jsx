import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_CATEGORIES } from '../data/categories';

export default function StickyNav() {
  return (
    <nav
      aria-label="मुख्य समाचार श्रेणियां"
      className="sticky top-0 z-40 bg-gradient-to-r from-[#083B21] via-[#0D5C34] to-[#0A4F2C] backdrop-blur-md shadow-[0_4px_16px_rgba(9,67,38,0.28)] border-t border-white/15 border-b border-[#062C18]"
    >
      <div className="max-w-[1320px] mx-auto px-2 sm:px-4">
        <div className="flex items-center overflow-x-auto no-scrollbar h-11 gap-0.5 sm:gap-1">
          {NAV_CATEGORIES.map((cat) => (
            <NavLink
              key={cat.id}
              to={cat.path}
              end={cat.path === '/'}
              className={({ isActive }) =>
                `relative inline-flex items-center h-full px-3 sm:px-3.5 text-[14px] sm:text-[14.5px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'text-white bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] after:content-[""] after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[3px] after:bg-amber-300 after:rounded-t-full'
                    : cat.isSpecial
                    ? 'text-amber-200 hover:text-white hover:bg-white/10'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {cat.shortLabel}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
