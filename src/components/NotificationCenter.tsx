/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Bell, Check, Trash2, Tag, ShoppingBag, Info, ShieldCheck } from 'lucide-react';
import { Language, Notification } from '../types';
import { TRANSLATIONS } from '../data';
import { motion } from 'motion/react';

interface NotificationCenterProps {
  language: Language;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onBackToHome: () => void;
  onTriggerTestNotif: () => void;
}

export default function NotificationCenter({
  language,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onBackToHome,
  onTriggerTestNotif
}: NotificationCenterProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 select-none">
      {/* Header index */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <h2 className="text-base font-black text-neutral-900 dark:text-white flex items-center gap-2">
          <Bell size={18} className="text-emerald-800 dark:text-emerald-400" />
          {t.notificationsTitle}
        </h2>

        {notifications.length > 0 && (
          <div className="flex gap-2.5">
            <button
              onClick={onMarkAllRead}
              className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 hover:underline"
              id="notif_mark_all_read"
            >
              {t.markAllRead}
            </button>
            <span className="text-neutral-300">|</span>
            <button
              onClick={onClearAll}
              className="text-[10px] font-bold text-rose-500 hover:underline"
              id="notif_clear_all"
            >
              {isRtl ? 'حذف الكل' : 'Clear All'}
            </button>
          </div>
        )}
      </div>

      {/* Main lists body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        
        {/* Helper Action to Trigger Push Notification inside emulator */}
        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-2xl flex items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-400">
              {isRtl ? 'جرّب الإشعارات الفورية!' : 'Test Push Notifications!'}
            </h4>
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-tight">
              {isRtl
                ? 'اضغط لإرسال إشعار محاكاة فوري لخدمة التوصيل أو كود خصم جديد.'
                : 'Tap to trigger a simulated instant status notification overlay.'}
            </p>
          </div>
          <button
            onClick={onTriggerTestNotif}
            className="bg-emerald-800 dark:bg-emerald-600 text-white text-[10px] font-black py-2 px-3 rounded-xl shadow-sm transition-all active:scale-95 shrink-0"
            id="trigger_test_notif_btn"
          >
            {isRtl ? 'إرسال إشعار 🔔' : 'Trigger Notif 🔔'}
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="flex-1 py-12 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-neutral-400">
              <Bell size={24} />
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t.notificationsEmpty}
            </p>
          </div>
        ) : (
          <div className="space-y-3" id="notif_list">
            {notifications.map((notif) => {
              const title = isRtl ? notif.titleAr : notif.titleEn;
              const body = isRtl ? notif.bodyAr : notif.bodyEn;

              return (
                <motion.div
                  layout
                  key={notif.id}
                  onClick={() => onMarkRead(notif.id)}
                  className={`p-3.5 rounded-2xl border transition-all flex gap-3 relative cursor-pointer ${
                    notif.isRead
                      ? 'bg-white dark:bg-neutral-800/40 border-neutral-100 dark:border-neutral-850 opacity-75'
                      : 'bg-white dark:bg-neutral-800/80 border-emerald-500/20 shadow-sm ring-1 ring-emerald-500/5'
                  }`}
                  id={`notif_item_${notif.id}`}
                >
                  {/* Left indicator bar */}
                  {!notif.isRead && (
                    <div className={`absolute top-0 bottom-0 w-1.5 bg-emerald-600 rounded-l-2xl ${isRtl ? 'right-0 rounded-r-2xl rounded-l-none' : 'left-0'}`}></div>
                  )}

                  {/* Icon depending on notification type */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    notif.type === 'order'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400'
                      : notif.type === 'promo'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                      : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}>
                    {notif.type === 'order' && <ShoppingBag size={14} />}
                    {notif.type === 'promo' && <Tag size={14} />}
                    {notif.type === 'system' && <Info size={14} />}
                  </div>

                  {/* Text details */}
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-xs truncate ${notif.isRead ? 'font-semibold text-neutral-700 dark:text-neutral-300' : 'font-black text-neutral-900 dark:text-white'}`}>
                        {title}
                      </h4>
                      <span className="text-[9px] text-neutral-400 shrink-0 mt-0.5">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1 leading-normal">
                      {body}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
