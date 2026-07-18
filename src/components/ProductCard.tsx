/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { MouseEvent } from 'react';
import { Star, Clock, Flame, Leaf, Award, Heart, Plus } from 'lucide-react';
import { MenuItem, Language } from '../types';
import { TRANSLATIONS } from '../data';

export interface ProductCardProps {
  key?: string | number;
  item: MenuItem;
  language: Language;
  isFavorite: boolean;
  onFavoriteToggle: (id: string, e: MouseEvent) => void;
  onSelect: (item: MenuItem) => void;
}

export default function ProductCard({
  item,
  language,
  isFavorite,
  onFavoriteToggle,
  onSelect
}: ProductCardProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  const name = isRtl ? item.nameAr : item.nameEn;
  const description = isRtl ? item.descriptionAr : item.descriptionEn;

  return (
    <div
      onClick={() => onSelect(item)}
      className="bg-white dark:bg-neutral-800/60 rounded-3xl border border-neutral-100 dark:border-neutral-700/40 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer group relative active:scale-[0.99]"
      id={`product_card_${item.id}`}
    >
      {/* Favorite Floating Button */}
      <button
        onClick={(e) => onFavoriteToggle(item.id, e)}
        className="absolute top-3 right-3 z-20 p-2 bg-white/95 dark:bg-neutral-900/90 rounded-full shadow-md hover:scale-110 active:scale-95 transition-all text-rose-500 hover:text-rose-600 border border-neutral-100 dark:border-neutral-800"
        id={`fav_btn_${item.id}`}
        aria-label="Toggle Favorite"
      >
        <Heart
          size={16}
          fill={isFavorite ? 'currentColor' : 'none'}
          className={isFavorite ? 'scale-105' : 'opacity-80'}
        />
      </button>

      {/* Badges Overlay */}
      <div className={`absolute top-3 left-3 z-10 flex flex-col gap-1 ${isRtl ? 'items-start' : 'items-start'}`}>
        {item.isPopular && (
          <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <Award size={10} />
            {isRtl ? 'مميز' : 'Best Seller'}
          </span>
        )}
        {item.isSpicy && (
          <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <Flame size={10} />
            {isRtl ? 'حار' : 'Spicy'}
          </span>
        )}
        {item.isVegetarian && (
          <span className="bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <Leaf size={10} />
            {isRtl ? 'نباتي' : 'Veg'}
          </span>
        )}
      </div>

      {/* Image Container */}
      <div className="w-full aspect-[4/3] bg-neutral-100 dark:bg-neutral-900 overflow-hidden relative">
        <img
          src={item.image}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
      </div>

      {/* Details Container */}
      <div className="p-4 flex flex-col flex-1">
        {/* Rating & Prep Time */}
        <div className="flex items-center gap-3 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
          <span className="flex items-center gap-0.5 text-amber-500">
            <Star size={12} fill="currentColor" />
            {item.rating}
          </span>
          <span className="flex items-center gap-0.5">
            <Clock size={12} />
            {item.prepTime} {t.minutes}
          </span>
          <span>{item.calories} {t.calories}</span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-neutral-900 dark:text-white text-sm line-clamp-1 mb-1 tracking-tight">
          {name}
        </h3>

        {/* Description */}
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-4 flex-1">
          {description}
        </p>

        {/* Price & Add Row */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-neutral-900 dark:text-white">
              {item.price.toFixed(2)}
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
              {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>

          {/* Add Button */}
          <div
            className="p-1.5 bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 dark:hover:bg-emerald-500 text-white rounded-xl shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
            id={`add_btn_${item.id}`}
            aria-label="Customize and Add to Cart"
          >
            <Plus size={16} className="stroke-[2.5]" />
          </div>
        </div>
      </div>
    </div>
  );
}
