import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MapPin, PlaySquare, BarChart3 } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'होम', icon: Home, end: true },
  { to: '/national', label: 'राज्य', icon: MapPin },
  { to: '/#web-stories', label: 'वीडियो', icon: PlaySquare, isHash: true },
  { to: '/elections', label: 'चुनाव डेटा', icon: BarChart3 },
];

export default function MobileBottomNav() {
  return (
    <nav
      aria-label="मोबाइल नेविगेशन बार"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-4 h-[60px]">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          if (item.isHash) {
            return (
              <a
                key={item.label}
                href={item.to}
                className="flex flex-col items-center justify-center gap-0.5 text-[11.5px] font-semibold text-gray-600 hover:text-brand-primary transition-colors"
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </a>
            );
          }
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11.5px] font-semibold transition-colors ${
                  isActive
                    ? 'text-brand-primary'
                    : 'text-gray-600 hover:text-brand-primary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`p-1 rounded-full transition-colors ${
                      isActive ? 'bg-brand-primary-light' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
                  </div>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
