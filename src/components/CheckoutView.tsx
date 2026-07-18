/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MapPin, CreditCard, Clock, Smartphone, ChevronRight, User, Phone, Mail } from 'lucide-react';
import { Language, UserProfile, CartItem } from '../types';
import { TRANSLATIONS } from '../data';

interface CheckoutViewProps {
  language: Language;
  user: UserProfile;
  cartItems: CartItem[];
  appliedPromo: string;
  onPlaceOrder: (address: string, paymentMethod: string, scheduledTime?: string) => void;
  onBackToCart: () => void;
}

export default function CheckoutView({
  language,
  user,
  cartItems,
  appliedPromo,
  onPlaceOrder,
  onBackToCart
}: CheckoutViewProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  // Address State
  const [address, setAddress] = useState(user.address || 'حي الصحافة، شارع العليا، الرياض');
  const [city, setCity] = useState(user.city || 'الرياض');
  const [phone, setPhone] = useState(user.phone || '0500000000');
  
  // Custom temporary address toggler
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Delivery Scheduling
  const [deliveryType, setDeliveryType] = useState<'now' | 'scheduled'>('now');
  const [scheduledHour, setScheduledHour] = useState('14:30');

  // Payment Options
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card' | 'apple_pay'>('cod');

  // Pricing (similar to Cart for alignment)
  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => {
      let extraCost = 0;
      item.customizations.extras.forEach((ext) => {
        if (ext === 'garlic') extraCost += 1.5;
        if (ext === 'bread') extraCost += 2.0;
        if (ext === 'pickles') extraCost += 1.0;
      });
      return acc + (item.menuItem.price + extraCost) * item.quantity;
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const deliveryFee = subtotal > 0 ? 12.0 : 0;
  const vat = subtotal * 0.15;
  const discountPercent = appliedPromo === 'ALFI20' ? 20 : appliedPromo === 'FRIDAY' ? 15 : 0;
  const discountAmount = subtotal * (discountPercent / 100);
  const finalTotal = subtotal + deliveryFee + vat - discountAmount;

  const handleOrderSubmit = () => {
    if (!address || !phone) {
      alert(t.allFieldsRequired);
      return;
    }
    const sched = deliveryType === 'scheduled' ? scheduledHour : undefined;
    onPlaceOrder(`${city} - ${address}`, paymentMethod, sched);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 select-none">
      {/* Header indices with Back arrow */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToCart}
            className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full text-neutral-600 dark:text-neutral-400"
            id="checkout_back_arrow"
            aria-label="Back to Cart"
          >
            <ArrowLeft className={isRtl ? "rotate-180" : ""} size={18} />
          </button>
          <h2 className="text-base font-black text-neutral-900 dark:text-white">
            {t.checkoutTitle}
          </h2>
        </div>
      </div>

      {/* Form Content body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        
        {/* Contact info card (read-only derived from profile) */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 space-y-3 shadow-sm">
          <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            {isRtl ? 'بيانات المستلم' : 'Receiver Information'}
          </h3>
          <div className="flex items-center gap-3 text-xs text-neutral-800 dark:text-neutral-200">
            <User size={14} className="text-emerald-800 dark:text-emerald-400" />
            <span className="font-bold">{user.name || 'العيل الألفي'}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-neutral-800 dark:text-neutral-200">
            <Phone size={14} className="text-emerald-800 dark:text-emerald-400" />
            <span className="font-mono">{phone}</span>
          </div>
        </div>

        {/* Address Selection with inline input */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <MapPin size={13} className="text-emerald-800 dark:text-emerald-400" />
              {t.deliveryAddress}
            </h3>
            <button
              onClick={() => setIsEditingAddress(!isEditingAddress)}
              className="text-xs font-bold text-emerald-800 dark:text-emerald-400"
              id="edit_checkout_address_btn"
            >
              {isEditingAddress ? t.confirm : isRtl ? 'تغيير' : 'Change'}
            </button>
          </div>

          {isEditingAddress ? (
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={t.addressPlaceholder}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800"
                  id="checkout_address_input"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="flex-1 text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-850 dark:text-neutral-250 focus:outline-none"
                  id="checkout_city_select"
                >
                  <option value="الرياض">الرياض (Riyadh)</option>
                  <option value="جدة">جدة (Jeddah)</option>
                  <option value="الدمام">الدمام (Dammam)</option>
                  <option value="مكة">مكة المكرمة (Makkah)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-neutral-50 dark:bg-neutral-900/60 rounded-xl">
              <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                {city}, {address}
              </p>
            </div>
          )}
        </div>

        {/* Deliver Scheduling Area */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 space-y-3.5 shadow-sm">
          <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1">
            <Clock size={13} className="text-emerald-800 dark:text-emerald-400" />
            {isRtl ? 'وقت التوصيل' : 'Delivery Timing'}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDeliveryType('now')}
              className={`p-3 rounded-xl text-xs font-bold border transition-all text-center ${
                deliveryType === 'now'
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-850 dark:text-emerald-400 font-extrabold'
                  : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
              id="schedule_now_btn"
            >
              {isRtl ? 'التوصيل الآن (أسرع شيء)' : 'Deliver Now (Fastest)'}
            </button>
            <button
              onClick={() => setDeliveryType('scheduled')}
              className={`p-3 rounded-xl text-xs font-bold border transition-all text-center ${
                deliveryType === 'scheduled'
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-850 dark:text-emerald-400 font-extrabold'
                  : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
              id="schedule_later_btn"
            >
              {isRtl ? 'جدولة وقت لاحق' : 'Schedule for Later'}
            </button>
          </div>

          {deliveryType === 'scheduled' && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
                {isRtl ? 'اختر الوقت:' : 'Select Time:'}
              </span>
              <input
                type="time"
                value={scheduledHour}
                onChange={(e) => setScheduledHour(e.target.value)}
                className="text-xs p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 focus:outline-none"
                id="scheduled_time_picker"
              />
            </div>
          )}
        </div>

        {/* Payment Methods selector */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 space-y-3 shadow-sm">
          <h3 className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1">
            <CreditCard size={13} className="text-emerald-800 dark:text-emerald-400" />
            {t.paymentMethod}
          </h3>

          <div className="space-y-2">
            {[
              { id: 'cod', label: t.cashOnDelivery, icon: MapPin },
              { id: 'card', label: t.creditCard, icon: CreditCard },
              { id: 'apple_pay', label: t.applePay, icon: Smartphone }
            ].map((option) => {
              const isSelected = paymentMethod === option.id;
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => setPaymentMethod(option.id as any)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-start ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-850 dark:text-emerald-400 font-extrabold'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200/60 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                  id={`pay_method_${option.id}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} />
                    <span className="text-xs">{option.label}</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? 'border-emerald-600 dark:border-emerald-400'
                        : 'border-neutral-300 dark:border-neutral-700'
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2 h-2 bg-emerald-800 dark:bg-emerald-400 rounded-full"></div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Place Order Checkout sticky footer */}
      <div className="p-5 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 space-y-3.5 shrink-0">
        {/* Simple sum recap */}
        <div className="flex justify-between items-baseline text-xs text-neutral-500 dark:text-neutral-400">
          <span>{isRtl ? 'المبلغ الإجمالي للتسديد:' : 'Total amount due:'}</span>
          <div className="flex items-baseline gap-0.5">
            <span className="text-lg font-black text-emerald-800 dark:text-emerald-400">
              {finalTotal.toFixed(2)}
            </span>
            <span className="text-xs text-emerald-800 dark:text-emerald-400 font-black">
              {isRtl ? 'ر.س' : 'SAR'}
            </span>
          </div>
        </div>

        <button
          onClick={handleOrderSubmit}
          className="w-full bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 dark:hover:bg-emerald-500 text-white font-black py-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          id="place_order_btn"
        >
          <span>{t.orderNow}</span>
        </button>
      </div>
    </div>
  );
}

// Inline ArrowLeft implementation inside CheckoutView
function ArrowLeft({ className, size }: { className?: string; size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size || 24}
      height={size || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="19" y1="12" x2="5" y2="12"></line>
      <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
  );
}
