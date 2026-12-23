import React from 'react';

export function Logo({ size = 'md', dark = false, showTagline = false }) {
  const iconSize = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12' }[size] || 'w-10 h-10';
  const textSize = { sm: 'text-base', md: 'text-xl', lg: 'text-2xl' }[size] || 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center shadow-sm ${
          dark
            ? 'bg-gradient-to-br from-forest-500 to-forest-700 text-white'
            : 'bg-gradient-to-br from-forest-800 to-forest-600 text-white'
        }`}
      >
        <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.5 5 5.5v5.6c0 4.6 3 8.8 7 10.4 4-1.6 7-5.8 7-10.4V5.5l-7-3z" />
          <path d="M9 14c1-3.5 3.5-5.5 6.5-5.5-.5 3.5-2.5 5.8-6.5 5.5z" fill="currentColor" fillOpacity="0.22" />
          <path d="M9 14c1.2-1.2 2.4-2.1 3.8-2.8" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`${textSize} font-extrabold tracking-tight ${dark ? 'text-white' : 'text-forest-950'}`}>
          Pest<span className={dark ? 'text-leaf-300' : 'text-forest-600'}>Patrol</span>
        </div>
        {showTagline && (
          <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? 'text-forest-200' : 'text-forest-700/75'}`}>
            Identify. Protect. Prevent.
          </p>
        )}
      </div>
    </div>
  );
}
