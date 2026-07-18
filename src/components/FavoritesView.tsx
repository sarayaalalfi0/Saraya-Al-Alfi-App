/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { MouseEvent } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { MenuItem, Language } from '../types';
import { TRANSLATIONS } from '../data';
import ProductCard from './ProductCard';

interface FavoritesViewProps {
  language: Language;
  favorites: MenuItem[];
  onFavoriteToggle: (id: string, e: MouseEvent) => void;
  onSelect: (item: MenuItem) => void;
  onGoToMenu: () => void;
}

export default function FavoritesView({
  language,
  favorites,
  onFavoriteToggle,
  onSelect,
  onGoToMenu
}: FavoritesViewProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  if (favorites.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-neutral-50/50 dark:bg-neutral-900/30">
        <div className="w-18 h-18 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-5 text-neutral-400">
          <Heart size={32} />
        </div>
        <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200 mb-2">
          {isRtl ? 'قائمة المفضلة فارغة' : 'Your Favorites list is Empty'}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[260px] leading-relaxed mb-6">
          {t.noFavsYet}
        </p>
        <button
          onClick={onGoToMenu}
          className="bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-950 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow-sm transition-all active:scale-95"
          id="favs_go_to_menu_btn"
        >
          {isRtl ? 'عرض المأكولات' : 'Browse Menu'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 select-none">
      {/* Header index */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <h2 className="text-base font-black text-neutral-900 dark:text-white flex items-center gap-2">
          <Heart size={18} fill="currentColor" className="text-rose-500" />
          {t.favoritesTitle}
        </h2>
        <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full">
          {favorites.length} {isRtl ? 'وجبات' : 'items'}
        </span>
      </div>

      {/* Grid of Favorited items */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-2 gap-4" id="favorites_grid">
          {favorites.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              language={language}
              isFavorite={true}
              onFavoriteToggle={onFavoriteToggle}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
