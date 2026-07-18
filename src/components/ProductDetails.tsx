/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { X, Star, Clock, Flame, Minus, Plus, ShoppingBag } from 'lucide-react';
import { MenuItem, Language, CartItem } from '../types';
import { TRANSLATIONS } from '../data';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailsProps {
  item: MenuItem | null;
  language: Language;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export default function ProductDetails({
  item,
  language,
  onClose,
  onAddToCart
}: ProductDetailsProps) {
  if (!item) return null;

  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  const name = isRtl ? item.nameAr : item.nameEn;
  const description = isRtl ? item.descriptionAr : item.descriptionEn;

  // Configuration States
  const [quantity, setQuantity] = useState(1);
  const [spiciness, setSpiciness] = useState<'none' | 'low' | 'medium' | 'high'>('none');
  const [extras, setExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Extras configuration with prices
  const extrasList = [
    { id: 'garlic', nameAr: 'ثومية إضافية', nameEn: 'Extra Garlic Dip', price: 1.5 },
    { id: 'bread', nameAr: 'خبز صاج إضافي', nameEn: 'Extra Saj Bread', price: 2.0 },
    { id: 'pickles', nameAr: 'مخلل إضافي', nameEn: 'Extra Pickles', price: 1.0 }
  ];

  const toggleExtra = (id: string) => {
    if (extras.includes(id)) {
      setExtras(extras.filter((e) => e !== id));
    } else {
      setExtras([...extras, id]);
    }
  };

  const calculateItemPrice = () => {
    let base = item.price;
    extras.forEach((extraId) => {
      const extra = extrasList.find((e) => e.id === extraId);
      if (extra) base += extra.price;
    });
    return base * quantity;
  };

  const handleAdd = () => {
    const cartItem: CartItem = {
      menuItem: item,
      quantity,
      customizations: {
        spiciness,
        notes,
        extras
      }
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 select-none">
      {/* Backdrop tap to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose}></div>

      {/* Sheet Content Container */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="w-full max-h-[85%] bg-white dark:bg-neutral-900 rounded-t-[36px] overflow-hidden flex flex-col shadow-2xl relative border-t border-neutral-100 dark:border-neutral-800"
        id="product_details_sheet"
      >
        {/* Top Handle bar */}
        <div className="w-full flex justify-center py-3 shrink-0">
          <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full cursor-pointer" onClick={onClose}></div>
        </div>

        {/* Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-neutral-100 dark:bg-neutral-800 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 active:scale-95 transition-all text-neutral-600 dark:text-neutral-300"
          id="close_details_btn"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Scrollable Customization Form */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-5">
          {/* Main Hero Image */}
          <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 relative mt-1.5 shadow-sm">
            <img
              src={item.image}
              alt={name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title & Price Header */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-black text-neutral-900 dark:text-white leading-tight">
                {name}
              </h2>
              <div className="flex items-baseline gap-0.5 shrink-0 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-xl">
                <span className="text-lg font-black text-emerald-800 dark:text-emerald-400">
                  {item.price.toFixed(2)}
                </span>
                <span className="text-xs text-emerald-800 dark:text-emerald-400 font-bold">
                  {isRtl ? 'ر.س' : 'SAR'}
                </span>
              </div>
            </div>

            {/* Subheadings indices */}
            <div className="flex items-center gap-4 text-xs font-semibold text-neutral-500 dark:text-neutral-400 mt-2">
              <span className="flex items-center gap-1 text-amber-500">
                <Star size={14} fill="currentColor" />
                {item.rating}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {item.prepTime} {t.minutes}
              </span>
              <span>
                {item.calories} {t.calories}
              </span>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-3 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Spiciness Level Section */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-3 flex items-center gap-1.5">
              <Flame size={16} className="text-amber-600" />
              {t.spicinessTitle}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {(['none', 'low', 'medium', 'high'] as const).map((level) => {
                const isSelected = spiciness === level;
                const labels = {
                  none: isRtl ? 'بارد' : 'No Spice',
                  low: isRtl ? 'خفيف' : 'Mild',
                  medium: isRtl ? 'متوسط' : 'Medium',
                  high: isRtl ? 'حار 🔥' : 'Hot 🔥'
                };
                return (
                  <button
                    key={level}
                    onClick={() => setSpiciness(level)}
                    className={`py-2 px-1 rounded-xl text-xs font-bold text-center transition-all ${
                      isSelected
                        ? 'bg-emerald-800 dark:bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-800/20'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-750'
                    }`}
                    id={`spicy_level_${level}`}
                  >
                    {labels[level]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extras Selection Section */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-3">
              {t.extrasTitle}
            </h4>
            <div className="space-y-2">
              {extrasList.map((extra) => {
                const isChecked = extras.includes(extra.id);
                const extraName = isRtl ? extra.nameAr : extra.nameEn;
                return (
                  <label
                    key={extra.id}
                    className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all border ${
                      isChecked
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-neutral-50/50 dark:bg-neutral-800/20 border-neutral-100 dark:border-neutral-800'
                    }`}
                    id={`extra_label_${extra.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleExtra(extra.id)}
                        className="w-4 h-4 rounded text-emerald-800 focus:ring-emerald-500 border-neutral-300 dark:border-neutral-700 accent-emerald-800 dark:accent-emerald-600"
                        id={`extra_checkbox_${extra.id}`}
                      />
                      <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                        {extraName}
                      </span>
                    </div>
                    <span className="text-xs font-black text-emerald-800 dark:text-emerald-400">
                      +{extra.price.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Notes Section */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <h4 className="text-sm font-bold text-neutral-900 dark:text-white mb-2.5">
              {isRtl ? 'ملاحظات خاصة للطهي' : 'Special Culinary Notes'}
            </h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.customNotes}
              rows={2}
              className="w-full text-xs p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-800/20 focus:border-emerald-800 dark:focus:border-emerald-600 resize-none"
              id="notes_textarea"
            ></textarea>
          </div>
        </div>

        {/* Bottom Total & Actions sticky drawer */}
        <div className="p-5 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/90 backdrop-blur-md flex items-center justify-between gap-4 shrink-0">
          {/* Quantity Controls */}
          <div className="flex items-center gap-3 bg-neutral-200/60 dark:bg-neutral-800/60 px-3 py-2 rounded-2xl">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-1 hover:bg-neutral-300 dark:hover:bg-neutral-700 rounded-lg active:scale-90 transition-all text-neutral-700 dark:text-neutral-300"
              id="qty_minus_btn"
              aria-label="Decrease Quantity"
            >
              <Minus size={14} className="stroke-[2.5]" />
            </button>
            <span className="text-sm font-black text-neutral-900 dark:text-white min-w-[20px] text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-1 hover:bg-neutral-300 dark:hover:bg-neutral-700 rounded-lg active:scale-90 transition-all text-neutral-700 dark:text-neutral-300"
              id="qty_plus_btn"
              aria-label="Increase Quantity"
            >
              <Plus size={14} className="stroke-[2.5]" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            onClick={handleAdd}
            className="flex-1 bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 dark:hover:bg-emerald-500 text-white font-black py-3 px-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
            id="add_to_cart_cta"
          >
            <ShoppingBag size={16} className="group-hover:translate-y-[-1px] transition-transform" />
            <span>{t.addToCart}</span>
            <span className="h-4 w-[1px] bg-white/35 mx-1"></span>
            <span>
              {calculateItemPrice().toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
