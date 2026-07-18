/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ShoppingBag, Trash2, Tag, Plus, Minus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CartItem, Language } from '../types';
import { TRANSLATIONS, OFFERS } from '../data';
import { motion } from 'motion/react';

interface CartSheetProps {
  cartItems: CartItem[];
  language: Language;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
  appliedPromo: string;
  onApplyPromo: (promoCode: string, discountPercent: number) => void;
  onClearPromo: () => void;
}

export default function CartSheet({
  cartItems,
  language,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  appliedPromo,
  onApplyPromo,
  onClearPromo
}: CartSheetProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  // Calculations
  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => {
      let extraCost = 0;
      // Calculate extras
      item.customizations.extras.forEach((extraId) => {
        if (extraId === 'garlic') extraCost += 1.5;
        if (extraId === 'bread') extraCost += 2.0;
        if (extraId === 'pickles') extraCost += 1.0;
      });
      return acc + (item.menuItem.price + extraCost) * item.quantity;
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const deliveryFee = subtotal > 0 ? 12.0 : 0; // Flat delivery fee
  const vat = subtotal * 0.15; // 15% Saudi VAT

  // Check if a promo is applied
  const appliedOffer = OFFERS.find((o) => o.code === appliedPromo);
  const discountPercent = appliedOffer ? appliedOffer.discountPercent : 0;
  const discountAmount = subtotal * (discountPercent / 100);
  const finalTotal = Math.max(0, subtotal + deliveryFee + vat - discountAmount);

  const handleApplyPromo = () => {
    setPromoError('');
    setPromoSuccess('');
    const matchedOffer = OFFERS.find(
      (o) => o.code.toUpperCase() === promoInput.trim().toUpperCase()
    );

    if (matchedOffer) {
      onApplyPromo(matchedOffer.code, matchedOffer.discountPercent);
      setPromoSuccess(
        isRtl
          ? `تم تطبيق الكود بنجاح! خصم ${matchedOffer.discountPercent}%`
          : `Promo code applied! ${matchedOffer.discountPercent}% discount`
      );
      setPromoInput('');
    } else {
      setPromoError(
        isRtl
          ? 'كود الخصم غير صحيح أو منتهي الصلاحية'
          : 'Invalid or expired promo code'
      );
    }
  };

  const getExtrasNames = (extras: string[]) => {
    return extras
      .map((extId) => {
        if (extId === 'garlic') return isRtl ? 'ثومية إضافية' : 'Extra Garlic';
        if (extId === 'bread') return isRtl ? 'خبز صاج إضافي' : 'Extra Saj Bread';
        if (extId === 'pickles') return isRtl ? 'مخلل إضافي' : 'Extra Pickles';
        return extId;
      })
      .join(', ');
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-neutral-50/50 dark:bg-neutral-900/30">
        <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-6 text-neutral-400">
          <ShoppingBag size={36} />
        </div>
        <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200 mb-2">
          {isRtl ? 'سلة المشتريات فارغة' : 'Your Shopping Cart is Empty'}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[260px] leading-relaxed">
          {t.cartEmpty}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 select-none">
      {/* Header index */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <h2 className="text-base font-black text-neutral-900 dark:text-white flex items-center gap-2">
          <ShoppingBag size={18} className="text-emerald-800 dark:text-emerald-400" />
          {t.cartTitle}
        </h2>
        <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full">
          {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} {isRtl ? 'وجبات' : 'items'}
        </span>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {cartItems.map((item, index) => {
          const name = isRtl ? item.menuItem.nameAr : item.menuItem.nameEn;
          let extraCost = 0;
          item.customizations.extras.forEach((ext) => {
            if (ext === 'garlic') extraCost += 1.5;
            if (ext === 'bread') extraCost += 2.0;
            if (ext === 'pickles') extraCost += 1.0;
          });
          const itemSingleTotal = item.menuItem.price + extraCost;

          return (
            <motion.div
              layout
              key={`${item.menuItem.id}-${index}`}
              className="bg-white dark:bg-neutral-800/60 p-3.5 rounded-2xl border border-neutral-100 dark:border-neutral-800 flex gap-3 relative shadow-sm"
              id={`cart_item_${item.menuItem.id}`}
            >
              {/* Product Thumbnail */}
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 shrink-0">
                <img
                  src={item.menuItem.image}
                  alt={name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Info */}
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                <div>
                  <h4 className="font-bold text-neutral-900 dark:text-white text-xs truncate leading-tight">
                    {name}
                  </h4>
                  
                  {/* Dynamic Customization Pills info */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.customizations.spiciness !== 'none' && (
                      <span className="bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-md text-[9px] font-bold">
                        {item.customizations.spiciness === 'low' && (isRtl ? 'شطة خفيفة' : 'Mild')}
                        {item.customizations.spiciness === 'medium' && (isRtl ? 'شطة متوسطة' : 'Medium')}
                        {item.customizations.spiciness === 'high' && (isRtl ? 'حار جداً 🔥' : 'Extra Spicy 🔥')}
                      </span>
                    )}
                    {item.customizations.extras.length > 0 && (
                      <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded-md text-[9px] font-semibold max-w-[140px] truncate">
                        +{getExtrasNames(item.customizations.extras)}
                      </span>
                    )}
                    {item.customizations.notes && (
                      <span className="bg-neutral-100 dark:bg-neutral-850 text-neutral-600 dark:text-neutral-400 px-1.5 py-0.5 rounded-md text-[9px] max-w-[140px] truncate">
                        "{item.customizations.notes}"
                      </span>
                    )}
                  </div>
                </div>

                {/* Pricing & Control Row */}
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-neutral-50 dark:border-neutral-800">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xs font-black text-neutral-900 dark:text-white">
                      {(itemSingleTotal * item.quantity).toFixed(2)}
                    </span>
                    <span className="text-[9px] text-emerald-800 dark:text-emerald-400 font-bold">
                      {isRtl ? 'ر.س' : 'SAR'}
                    </span>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center gap-2.5 bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-xl">
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                      className="p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-md active:scale-90 transition-all text-neutral-600 dark:text-neutral-400"
                      id={`cart_minus_${item.menuItem.id}`}
                      aria-label="Decrease Quantity"
                    >
                      <Minus size={11} className="stroke-[3]" />
                    </button>
                    <span className="text-[11px] font-black text-neutral-900 dark:text-white min-w-[12px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      className="p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-md active:scale-90 transition-all text-neutral-600 dark:text-neutral-400"
                      id={`cart_plus_${item.menuItem.id}`}
                      aria-label="Increase Quantity"
                    >
                      <Plus size={11} className="stroke-[3]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Trash Quick Button */}
              <button
                onClick={() => onRemoveItem(index)}
                className="p-1.5 text-neutral-400 hover:text-rose-500 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/20 active:scale-95 transition-all self-start ml-1"
                id={`cart_remove_${item.menuItem.id}`}
                aria-label="Remove Item"
              >
                <Trash2 size={13} />
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Checkout Calculation and Voucher Footer */}
      <div className="p-5 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 space-y-4 shrink-0">
        {/* Promo Voucher block */}
        <div className="relative">
          {appliedPromo ? (
            <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-500/25 rounded-2xl">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                <CheckCircle2 size={16} />
                <span className="text-xs font-bold">
                  {isRtl ? `كود مفعل: ${appliedPromo}` : `Coupon Active: ${appliedPromo}`}
                </span>
                <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-black">
                  -{discountPercent}%
                </span>
              </div>
              <button
                onClick={onClearPromo}
                className="text-xs font-black text-rose-600 hover:text-rose-700 cursor-pointer"
                id="clear_promo_btn"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={t.promoCode}
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  className="flex-1 text-xs p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-800/10 focus:border-emerald-800 dark:focus:border-emerald-600"
                  id="promo_input"
                />
                <button
                  onClick={handleApplyPromo}
                  className="bg-neutral-800 dark:bg-neutral-700 hover:bg-neutral-900 dark:hover:bg-neutral-600 text-white font-bold py-3.5 px-5 rounded-2xl text-xs transition-all active:scale-95"
                  id="promo_apply_btn"
                >
                  {t.applyPromo}
                </button>
              </div>
              {promoError && (
                <p className="text-[10px] text-rose-500 font-bold ml-1">{promoError}</p>
              )}
              {promoSuccess && (
                <p className="text-[10px] text-emerald-600 font-bold ml-1">{promoSuccess}</p>
              )}
            </div>
          )}
        </div>

        {/* Pricing breakdown */}
        <div className="space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex justify-between">
            <span>{t.subtotal}</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {subtotal.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>
          {appliedPromo && (
            <div className="flex justify-between text-rose-600 dark:text-rose-400 font-medium">
              <span>{isRtl ? 'خصم الكود' : 'Coupon Discount'}</span>
              <span>
                -{discountAmount.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>{t.deliveryFee}</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {deliveryFee.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{t.tax}</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {vat.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>
          <div className="h-[1px] bg-neutral-100 dark:bg-neutral-800 my-1"></div>
          <div className="flex justify-between text-sm font-black text-neutral-900 dark:text-white pt-1">
            <span>{t.total}</span>
            <span className="text-base text-emerald-800 dark:text-emerald-400 font-black">
              {finalTotal.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>
        </div>

        {/* Checkout CTA */}
        <button
          onClick={onProceedToCheckout}
          className="w-full bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 dark:hover:bg-emerald-500 text-white font-black py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          id="cart_checkout_btn"
        >
          <span>{t.checkoutBtn}</span>
        </button>
      </div>
    </div>
  );
}
