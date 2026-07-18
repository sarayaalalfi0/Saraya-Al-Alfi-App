/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, UtensilsCrossed, Heart, ShoppingBag, User } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';
import { motion } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  language: Language;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  language
}: NavbarProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  const tabs = [
    { id: 'home', label: isRtl ? 'الرئيسية' : 'Home', icon: Home },
    { id: 'menu', label: t.menuTitle, icon: UtensilsCrossed },
    { id: 'favorites', label: t.favoritesTitle, icon: Heart },
    { id: 'cart', label: t.cartTitle, icon: ShoppingBag, badge: cartCount },
    { id: 'profile', label: t.profileTitle, icon: User }
  ];

  return (
    <div className="w-full bg-neutral-50/95 dark:bg-neutral-950/95 backdrop-blur-md border-t border-neutral-200/50 dark:border-neutral-800/50 px-2 py-1.5 flex justify-around items-center select-none z-30 shrink-0">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex flex-col items-center justify-center flex-1 relative py-1 focus:outline-none group"
            id={`navbar_tab_${tab.id}`}
            aria-label={tab.label}
          >
            {/* Pill Indicator (Material Design 3 style) */}
            <div className="relative flex items-center justify-center">
              {isActive && (
                <motion.div
                  layoutId="activePill"
                  className="absolute inset-0 bg-emerald-100 dark:bg-emerald-950/80 rounded-full -mx-4 -my-1"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              
              <div className="relative z-10 p-1 flex items-center justify-center">
                <Icon
                  size={20}
                  className={`transition-colors duration-250 ${
                    isActive
                      ? 'text-emerald-800 dark:text-emerald-400 stroke-[2.5]'
                      : 'text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200'
                  }`}
                />
                
                {/* Badge Indicator */}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm ring-1 ring-white dark:ring-neutral-950 animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </div>
            </div>

            {/* Label */}
            <span
              className={`text-[10px] font-medium tracking-tight mt-1 transition-all ${
                isActive
                  ? 'text-emerald-800 dark:text-emerald-400 font-semibold scale-105'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
