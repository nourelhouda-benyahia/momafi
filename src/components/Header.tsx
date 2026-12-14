import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Translations } from '../i18n/translations';

interface HeaderProps {
  user: User | null;
  isAdmin: boolean;
  viewMode: 'storefront' | 'admin';
  t: Translations;
  onSignIn: () => void;
  onSignOut: () => void;
  onJumpToOrder: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  isAdmin,
  viewMode,
  t,
  onSignIn,
  onSignOut,
  onJumpToOrder,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#F5F4F0]/95 dark:bg-[#111317]/95 backdrop-blur-sm border-b border-[#E2DFD9] dark:border-slate-800">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Mark + Single-Line Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B84A27] rounded"
        >
          {!logoFailed ? (
            <img
              src="/src/assets/images/momafi_logo_1797267340345.jpg"
              alt="Momafi emblem"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="w-8 h-8 rounded object-cover border border-[#E2DFD9] dark:border-slate-700"
            />
          ) : (
            <span className="w-8 h-8 rounded bg-[#181B20] dark:bg-[#B84A27] text-white font-display text-sm font-bold flex items-center justify-center">
              M
            </span>
          )}
          <span className="font-display text-xl font-bold tracking-tight text-[#181B20] dark:text-white">
            {t.brandName}
          </span>
        </a>

        {/* Zone 2: 4 Single-Line Nav Links */}
        {viewMode === 'admin' && isAdmin ? (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#admin-kpis"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navStats}
            </a>
            <a
              href="#admin-diagram"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navProduction}
            </a>
            <a
              href="#admin-orders"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navOrders}
            </a>
            <a
              href="#admin-ratings"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navRatings}
            </a>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#product"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navProduct}
            </a>
            <a
              href="#order-form"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navOrder}
            </a>
            <a
              href="#ratings"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navRatings}
            </a>
            <a
              href="#contact"
              className="hover:text-[#181B20] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navContact}
            </a>
          </nav>
        )}

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] dark:hover:bg-[#9C3B1C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.signIn}
            </button>
          ) : isAdmin ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-sm font-medium text-white bg-[#181B20] dark:bg-slate-800 hover:bg-[#2A2F38] dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={onJumpToOrder}
              className="px-4 py-2 text-sm font-medium text-white bg-[#B84A27] hover:bg-[#9C3B1C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.orderBricksBtn}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
